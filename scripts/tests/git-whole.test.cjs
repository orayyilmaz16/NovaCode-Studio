// Yeni / silinen / izlenmeyen dosyada satır seçimi + satır sonu uyarısı: saf yardımcılar ve gerçek git ile uçtan uca.
// Çalıştırma: node scripts/tests/git-whole.test.cjs
const Module = require('module');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile, execFileSync } = require('child_process');

const handlers = {};
const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (req === 'electron') return { ipcMain: { handle: (n, fn) => (handlers[n] = fn) } };
  return origLoad.call(this, req, ...rest);
};
const root = path.join(__dirname, '..', '..');
const lines = require(path.join(root, 'electron/git/git-lines.cjs'));
const hunksMod = require(path.join(root, 'electron/git/git-hunks.cjs'));
const gparse = require(path.join(root, 'electron/git/git-parse.cjs'));

function runGit(args, cwd, { raw = false } = {}) {
  return new Promise((resolve) => {
    execFile('git', args, { cwd, env: { ...process.env, LC_ALL: 'C', GIT_TERMINAL_PROMPT: '0' }, windowsHide: true, maxBuffer: 1e7 }, (error, stdout, stderr) => {
      resolve({ success: !error, stdout: stdout ? (raw ? stdout : stdout.trim()) : '', stderr: stderr ? stderr.trim() : error ? error.message : '' });
    });
  });
}
require(path.join(root, 'electron/git/git.cjs')).register({ runGit, github: { isConnected: () => false }, isValidPath: (p) => typeof p === 'string' && p.length > 0 && !p.includes('\0') });
const call = (n, ...a) => handlers[n]({}, ...a);
let fails = 0;
const ok = (c, m, extra) => { console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); if (!c) { fails++; process.exitCode = 1; } };

(async () => {
  // ---------- Saf ----------
  const syn = lines.synthesizeNewFile('a\nb\nc\n');
  ok(syn.supported && syn.kind === 'new' && syn.hunks[0].added.length === 3, 'synthesizeNewFile: tek blok');
  ok(!lines.synthesizeNewFile('a\nb').supported && !lines.synthesizeNewFile('a\0b\n').supported, 'sonu satır sonsuz / ikili desteklenmez');
  const w1 = lines.wholeFileResult('new', 'stage', syn.hunks[0], [{ h: 0, a: [0, 2] }], null);
  ok(w1.ok && w1.lines.join() === 'a,c' && !w1.remove && w1.selected === 2, 'new+stage: seçilen satırlar');
  ok(lines.wholeFileResult('new', 'discard', syn.hunks[0], [{ h: 0, a: [0] }], null).error === 'unsupported-discard', 'discard desteklenmez');
  ok(lines.wholeFileResult('new', 'unstage', syn.hunks[0], [{ h: 0, a: [0] }], ['x']).error === 'stale', 'taban uyuşmazsa stale');
  ok(lines.wholeFileResult('new', 'stage', syn.hunks[0], [{ h: 0, r: [0] }], null).ok === false, 'yeni dosyada kaldırılan satır seçimi reddedilir');
  ok(gparse.eolWarning(gparse.parseEol('i/lf    w/crlf  attr/\tf')) === 'mismatch', 'eolWarning: uyuşmazlık');

  // ---------- Gerçek git ----------
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-whole-'));
  const g = (...a) => execFileSync('git', a, { cwd: dir, windowsHide: true }).toString();
  const w = (f, t) => fs.writeFileSync(path.join(dir, f), t);
  const idx = (f) => { try { return g('show', ':' + f).replace(/\r/g, ''); } catch { return null; } };
  g('init', '-b', 'main'); g('config', 'user.email', 't@example.invalid'); g('config', 'user.name', 'T'); g('config', 'core.autocrlf', 'false');
  w('keep.txt', 'k\n'); g('add', '.'); g('commit', '-qm', 'base');
  const st = (file, staged) => call('git:hunks', dir, { path: file, staged, lines: true });

  // İzlenmeyen dosya: 2. ve 4. satır sahnelenir
  w('new.txt', 'n1\nn2\nn3\nn4\n');
  let h = await st('new.txt', false);
  ok(h.success && h.supported && h.kind === 'new' && h.hunks.length === 1 && h.hunks[0].addedLines.length === 4, 'izlenmeyen dosya: sanal blok', JSON.stringify(h));
  let r = await call('git:applyLines', dir, { path: 'new.txt', mode: 'stage', stamp: h.stamp, selection: [{ h: 0, a: [1, 3] }] });
  ok(r.success && r.lines === 2 && idx('new.txt') === 'n2\nn4\n', 'izlenmeyen: seçilen satırlar indekste', JSON.stringify(r) + idx('new.txt'));
  ok(fs.readFileSync(path.join(dir, 'new.txt'), 'utf8') === 'n1\nn2\nn3\nn4\n', 'çalışma ağacına dokunulmadı');
  ok((await call('git:applyLines', dir, { path: 'new.txt', mode: 'stage', stamp: h.stamp, selection: [{ h: 0, a: [0] }] })).stderr === 'stale', 'eski damga reddedilir');
  // Sahnelenmiş yeni dosya: sahneden çıkar (n2 çıkar → n4 kalır)
  h = await st('new.txt', true);
  ok(h.supported && h.kind === 'new', 'sahnede yeni dosya türü', JSON.stringify(h));
  r = await call('git:applyLines', dir, { path: 'new.txt', mode: 'unstage', stamp: h.stamp, selection: [{ h: 0, a: [0] }] });
  ok(r.success && idx('new.txt') === 'n4\n', 'unstage: seçilen satır indeksten çıktı', JSON.stringify(r));
  h = await st('new.txt', true);
  r = await call('git:applyLines', dir, { path: 'new.txt', mode: 'unstage', stamp: h.stamp, selection: [{ h: 0, a: [0] }] });
  ok(r.success && idx('new.txt') === null && g('status', '--porcelain').includes('?? new.txt'), 'hepsi çıkarılınca dosya izlenmeyene döner', JSON.stringify(r));

  // Silinen dosya
  w('del.txt', 'd1\nd2\nd3\n'); g('add', 'del.txt'); g('commit', '-qm', 'del'); fs.unlinkSync(path.join(dir, 'del.txt'));
  h = await st('del.txt', false);
  ok(h.supported && h.kind === 'deleted' && h.hunks[0].removedLines.length === 3, 'silinen dosya bloğu', JSON.stringify(h));
  r = await call('git:applyLines', dir, { path: 'del.txt', mode: 'stage', stamp: h.stamp, selection: [{ h: 0, r: [0, 1, 2] }] });
  ok(r.success && idx('del.txt') === null, 'silinen: hepsi seçilince girdi indeksten kalkar', JSON.stringify(r));
  h = await st('del.txt', true);
  ok(h.kind === 'deleted', 'sahnede silinen dosya', JSON.stringify(h));
  r = await call('git:applyLines', dir, { path: 'del.txt', mode: 'unstage', stamp: h.stamp, selection: [{ h: 0, r: [1] }] });
  ok(r.success && idx('del.txt') === 'd2\n', 'unstage silinen: seçilen satır geri gelir', JSON.stringify(r) + idx('del.txt'));
  r = await call('git:applyLines', dir, { path: 'del.txt', mode: 'discard', stamp: (await st('del.txt', false)).stamp, selection: [{ h: 0, r: [0] }] });
  ok(!r.success, 'yeni/silinen dosyada discard reddedilir', JSON.stringify(r));

  // Güvenlik
  w('.env', 'A=1\nB=2\n');
  h = await st('.env', false);
  r = await call('git:applyLines', dir, { path: '.env', mode: 'stage', stamp: h.stamp, selection: [{ h: 0, a: [0] }] });
  ok(!r.success && r.stderr === 'secret-file' && idx('.env') === null, 'gizli dosya satır satır sahnelenmez', JSON.stringify(r));
  ok(!(await call('git:applyLines', dir, { path: '../x', mode: 'stage', stamp: 'a'.repeat(64), selection: [{ h: 0, a: [0] }] })).success, 'path traversal reddedilir');
  w('noeol.txt', 'a\nb');
  ok(!(await st('noeol.txt', false)).supported, 'sonu satır sonsuz izlenmeyen dosya desteklenmez');
  fs.mkdirSync(path.join(dir, 'sub')); w('sub/x.txt', 'x\n');
  ok(!(await st('sub', false)).hunks.length, 'dizin için blok üretilmez');

  // CRLF uyarısı: indeks LF, çalışma ağacı CRLF
  w('crlf.txt', 'a\nb\nc\n'); g('add', 'crlf.txt'); g('commit', '-qm', 'crlf');
  w('crlf.txt', 'a\r\nB\r\nc\r\n');
  h = await st('crlf.txt', false);
  r = await call('git:applyLines', dir, { path: 'crlf.txt', mode: 'stage', stamp: h.stamp, selection: [{ h: 0, r: [0], a: [0] }] });
  ok((r.success && r.eol === 'mismatch') || (!r.success && r.stderr === 'patch-check') || h.supported === false, 'CRLF uyuşmazlığı: uyarı döner ya da güvenle reddedilir', JSON.stringify(r))
  console.log('   crlf sonucu:', JSON.stringify(r), h.supported);
  const wc = await call('git:hunks', dir, { path: 'crlf.txt', staged: false });
  ok(wc.success, 'crlf dosyası blok listesi hatasız');

  fs.rmSync(dir, { recursive: true, force: true });
  console.log(fails ? `\n${fails} test başarısız` : '\nTüm testler geçti');
})();
