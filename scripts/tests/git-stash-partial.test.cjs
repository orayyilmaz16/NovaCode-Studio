// git:stashPush parça seçmeli (GT4): gerçek git, geçici depo; yalnız verilen dosya saklanır, yol doğrulaması çalışır.
const Module = require('module');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile, execFileSync } = require('child_process');
const handlers = {};
const origLoad = Module._load;
Module._load = function (req, ...rest) { return req === 'electron' ? { ipcMain: { handle: (n, fn) => (handlers[n] = fn) } } : origLoad.call(this, req, ...rest); };
function runGit(args, cwd) {
  return new Promise((resolve) => execFile('git', args, { cwd, env: { ...process.env, LC_ALL: 'C', GIT_TERMINAL_PROMPT: '0' }, windowsHide: true, maxBuffer: 1e8 }, (error, stdout, stderr) => resolve({ success: !error, stdout: stdout ? stdout.trim() : '', stderr: stderr ? stderr.trim() : error ? error.message : '' })));
}
require(path.join(__dirname, '..', '..', 'electron/git/git.cjs')).register({ runGit, github: { isConnected: () => false }, isValidPath: (p) => typeof p === 'string' && p.length > 0 && !p.includes('\0') });
const ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) process.exitCode = 1; };
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-stp-'));
  const g = (...a) => execFileSync('git', a, { cwd: dir, windowsHide: true }).toString().trim();
  g('init', '-q', '-b', 'main'); g('config', 'user.email', 'a@b.c'); g('config', 'user.name', 'T');
  fs.writeFileSync(path.join(dir, 'a.txt'), '1\n'); fs.writeFileSync(path.join(dir, 'b.txt'), '1\n');
  g('add', '.'); g('commit', '-q', '-m', 'i');
  fs.writeFileSync(path.join(dir, 'a.txt'), '2\n'); fs.writeFileSync(path.join(dir, 'b.txt'), '2\n'); fs.writeFileSync(path.join(dir, 'new.txt'), 'n\n');
  const r = await handlers['git:stashPush']({}, dir, 'yalniz a', true, ['a.txt']);
  ok(r.success, 'seçili dosya stash edilir');
  const st = g('status', '--porcelain');
  ok(!/a\.txt/.test(st) && /b\.txt/.test(st) && /new\.txt/.test(st), 'diğer dosyalar çalışma ağacında kalır');
  ok(/yalniz a/.test(g('stash', 'list')) && g('stash', 'show', '--name-only', 'stash@{0}') === 'a.txt', 'stash yalnız seçili dosyayı içerir, ad verilir');
  fs.writeFileSync(path.join(dir, 'u.txt'), 'u\n');
  ok((await handlers['git:stashPush']({}, dir, '', true, ['u.txt'])).success && !fs.existsSync(path.join(dir, 'u.txt')), 'izlenmeyen dosya da seçilebilir');
  for (const bad of [['../x'], ['--all'], [''], [], 'a.txt', [path.join(os.tmpdir(), 'x')]]) {
    const b = await handlers['git:stashPush']({}, dir, '', true, bad);
    ok(b.success === false, 'geçersiz yol reddedilir: ' + JSON.stringify(bad).slice(0, 40));
  }
  const before = g('stash', 'list').split('\n').length;
  ok((await handlers['git:stashPush']({}, dir, 'hepsi', true)).success && g('stash', 'list').split('\n').length === before + 1, 'yol verilmezse eski davranış (hepsi) korunur');
  fs.rmSync(dir, { recursive: true, force: true });
})();
