// Test çalıştırıcı (ana süreç): proje test betiğini kendi süreci olarak çalıştırır ve çıktısını Test panelinde canlı akıtır.
// Neden: testler entegre terminalde çalışıp çıktı oradan ayrıştırılıyordu; sonuç terminale karışıyor ve panelde gerçek zamanlı gösterilemiyordu.
// Güvenlik: renderer komut GÖNDEREMEZ, yalnız görev ADI yollar. Görev, açık çalışma klasörünün kendi tanımlarından (package.json scripts,
// .nova/tasks.json) ana süreçte çözülür; yalnız test adlı görevler çalışır, güvenilmeyen klasörde hiçbir şey çalışmaz (electron/security/trust.cjs),
// cwd klasör dışına çıkamaz (göreli, '..' yok, gerçek yol kökün içinde). Aynı anda tek koşu. Çıktı yalnız bu pencereye gider, saklanmaz.
// Kanallar: testrun:start / testrun:cancel (invoke), testrun:event (ana süreç → renderer).

const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { StringDecoder } = require('string_decoder');
const { failedOnlyCommand } = require('./testrun-filter.cjs');

const MAX_OUT = 2_000_000; // bir koşuda renderer'a gidecek en çok karakter
const FLUSH_MS = 40; // çıktı bu aralıkla toplu gönderilir (her satırda IPC yok)
const HARD_TIMEOUT_MS = 30 * 60 * 1000;
const MAX_TASKS = 100;
const SCRIPT_NAME = /^[A-Za-z0-9_:.@/-]{1,80}$/;
// eslint-disable-next-line no-control-regex
const CTRL = /[\u0000-\u001f\u007f]/;
// src/services/testParse.ts → isTestTask ile aynı kural
const TEST_LABEL = /(^|[\s:/_-])(test|tests|vitest|jest|mocha|spec|e2e|coverage|pytest|unittest)([\s:/_-]|$)/i;

let getWindow = () => null;
let getRoot = () => null;
let isTrusted = () => false;
let cur = null; // { id, child, cancelled, timer, hard }
let seq = 0;

const isValidLabel = (v) => typeof v === 'string' && v.trim().length > 0 && v.length <= 80 && !CTRL.test(v);
const isValidCommand = (v) => typeof v === 'string' && v.trim().length > 0 && v.length <= 2000 && !CTRL.test(v);
function isSafeCwd(v) {
  if (typeof v !== 'string' || !v || v.length > 200 || CTRL.test(v)) return false;
  if (/^[\\/]|^[A-Za-z]:|["'`$&|<>^%;]/.test(v)) return false;
  return !v.split(/[\\/]+/).some((seg) => seg === '..');
}

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; }
}

/** Çalışma klasörünün görevleri: önce .nova/tasks.json, sonra package.json scripts (renderer'daki loadTasks ile aynı doğrulama). */
function loadTasks(root) {
  const out = [];
  const nova = readJson(path.join(root, '.nova', 'tasks.json'));
  const list = nova && Array.isArray(nova.tasks) ? nova.tasks.slice(0, MAX_TASKS) : [];
  for (const o of list) {
    if (o && typeof o === 'object' && isValidLabel(o.label) && isValidCommand(o.command) && (o.cwd === undefined || isSafeCwd(o.cwd))) {
      out.push({ label: o.label.trim(), command: o.command.trim(), cwd: o.cwd, source: 'nova' });
    }
  }
  const pkg = readJson(path.join(root, 'package.json'));
  const sc = pkg && typeof pkg === 'object' && pkg.scripts && typeof pkg.scripts === 'object' ? pkg.scripts : {};
  for (const n of Object.keys(sc).slice(0, MAX_TASKS)) {
    if (SCRIPT_NAME.test(n) && typeof sc[n] === 'string') out.push({ label: `npm run ${n}`, command: `npm run ${n}`, source: 'npm' });
  }
  return out;
}

/** Etikete göre test görevi; test adlı olmayan görev reddedilir. */
function resolveTask(root, label) {
  if (!isValidLabel(label) || !TEST_LABEL.test(label)) return null;
  return loadTasks(root).find((x) => x.label === label) || null;
}

/** Görev cwd'si gerçek yolda da kökün içinde mi (sembolik bağ kaçışı yok). */
function safeCwd(root, rel) {
  if (!rel) return root;
  const full = path.resolve(root, rel);
  try {
    const rr = fs.realpathSync(root);
    const rf = fs.realpathSync(full);
    const r = path.relative(rr, rf);
    return r === '' || (!r.startsWith('..') && !path.isAbsolute(r)) ? full : null;
  } catch { return null; }
}

function send(ev) {
  const w = getWindow();
  if (w && !w.isDestroyed()) w.webContents.send('testrun:event', ev);
}

function killTree(child, force) {
  if (!child || !child.pid) return;
  try {
    if (process.platform === 'win32') spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' });
    else process.kill(-child.pid, force ? 'SIGKILL' : 'SIGTERM');
  } catch { /* zaten kapanmış */ }
}

function start(label, filter) {
  const root = getRoot();
  if (!root) return { success: false, error: 'no-folder' };
  if (!isTrusted()) return { success: false, error: 'untrusted' };
  if (cur) return { success: false, error: 'busy' };
  const found = resolveTask(root, label);
  if (!found) return { success: false, error: 'not-found' };
  const task = { ...found }; // kopya: süzgeçli komut paylaşılan görev listesini değiştirmesin
  if (filter) { // yalnız başarısızlar (HD3): komutu burada kurarız; geçersiz süzgeç koşuyu reddeder (sessizce tüm testleri çalıştırmaz)
    const cmd = failedOnlyCommand(task.command, filter);
    if (!cmd) return { success: false, error: 'bad-filter' };
    task.command = cmd;
  }
  const cwd = safeCwd(root, task.cwd);
  if (!cwd) return { success: false, error: 'bad-cwd' };

  const id = `t${Date.now().toString(36)}${(++seq).toString(36)}`;
  const env = { ...process.env, FORCE_COLOR: '0', NO_COLOR: '1', CI: '1', NPM_CONFIG_COLOR: 'false' };
  const t0 = Date.now();
  let child;
  try {
    child = process.platform === 'win32'
      ? spawn(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', task.command], { cwd, env, windowsHide: true, windowsVerbatimArguments: true })
      : spawn('/bin/sh', ['-c', task.command], { cwd, env, detached: true });
  } catch (e) {
    return { success: false, error: 'spawn-failed' };
  }
  const run = { id, child, cancelled: false, pending: '', sent: 0, truncated: false, timer: null, hard: null };
  cur = run;
  send({ type: 'start', runId: id, label: task.label, command: task.command, at: t0 });

  const flush = () => {
    run.timer = null;
    if (!run.pending) return;
    const text = run.pending;
    run.pending = '';
    send({ type: 'out', runId: id, text });
  };
  const push = (text) => {
    if (run.truncated) return;
    if (run.sent + text.length > MAX_OUT) {
      text = text.slice(0, Math.max(0, MAX_OUT - run.sent));
      run.truncated = true;
    }
    run.sent += text.length;
    run.pending += text;
    if (!run.timer) run.timer = setTimeout(flush, FLUSH_MS);
    if (run.truncated) { flush(); send({ type: 'truncated', runId: id }); }
  };
  const hook = (stream) => {
    const dec = new StringDecoder('utf8');
    stream.on('data', (b) => push(dec.write(b)));
    stream.on('end', () => { const rest = dec.end(); if (rest) push(rest); });
  };
  if (child.stdout) hook(child.stdout);
  if (child.stderr) hook(child.stderr);

  let ended = false;
  const finish = (code, signal, err) => {
    if (ended) return;
    ended = true;
    if (run.timer) clearTimeout(run.timer);
    if (run.hard) clearTimeout(run.hard);
    flush();
    if (cur === run) cur = null;
    send({ type: 'exit', runId: id, code: typeof code === 'number' ? code : -1, signal: signal || null, ms: Date.now() - t0, cancelled: run.cancelled, error: err || undefined });
  };
  child.on('error', (e) => finish(-1, null, String((e && e.message) || e).slice(0, 200)));
  child.on('close', (code, signal) => finish(code, signal));
  run.hard = setTimeout(() => { run.cancelled = true; killTree(child, true); }, HARD_TIMEOUT_MS);
  return { success: true, runId: id, label: task.label };
}

function cancel() {
  if (!cur) return { success: false };
  cur.cancelled = true;
  killTree(cur.child, false);
  const c = cur.child;
  setTimeout(() => { if (cur && cur.child === c) killTree(c, true); }, 2000).unref();
  return { success: true };
}

function killSync() {
  if (cur) { cur.cancelled = true; killTree(cur.child, true); }
}

function register({ ipcMain, getWindow: gw, getRoot: gr, isTrusted: it }) {
  getWindow = gw; getRoot = gr; isTrusted = it;
  ipcMain.handle('testrun:start', (_e, label, filter) => start(label, filter));
  ipcMain.handle('testrun:cancel', () => cancel());
}

module.exports = { register, killSync, _test: { loadTasks, resolveTask, safeCwd, isSafeCwd, running: () => !!cur } };
