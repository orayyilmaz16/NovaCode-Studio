// Büyük blok için sayfalı satır listesi (git:hunkLines) ve yeni dosya sahnelemede yürütme biti (100755) testleri: gerçek git.
// Çalıştırma: node scripts/tests/git-paging.test.cjs   (Linux/Windows)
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
function runGit(args, cwd, { raw = false } = {}) {
  return new Promise((resolve) => {
    execFile('git', args, { cwd, env: { ...process.env, LC_ALL: 'C', GIT_TERMINAL_PROMPT: '0' }, windowsHide: true, maxBuffer: 1e7, encoding: 'utf8' }, (error, stdout, stderr) => {
      resolve({ success: !error, stdout: stdout ? (raw ? stdout : stdout.trim()) : '', stderr: stderr ? stderr.trim() : error ? error.message : '' });
    });
  });
}
require(path.join(root, 'electron/git/git.cjs')).register({ runGit, github: { isConnected: () => false }, isValidPath: (p) => typeof p === 'string' && p.length > 0 && !p.includes('\0') });
const call = (n, ...a) => handlers[n]({}, ...a);
let fails = 0;
const ok = (c, m, extra) => { console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); if (!c) { fails++; process.exitCode = 1; } };

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-page-'));
  const g = (...a) => execFileSync('git', a, { cwd: dir, windowsHide: true, encoding: 'utf8' });
  const w = (f, t) => fs.writeFileSync(path.join(dir, f), t);
  g('init', '-b', 'main'); g('config', 'user.email', 't@example.invalid'); g('config', 'user.name', 'T'); g('config', 'core.autocrlf', 'false');
  const N = 1000;
  const lines = (p, n) => Array.from({ length: n }, (_, i) => `${p}${i}`);
  w('keep.txt', 'x\n'); w('big.txt', lines('old', 300).join('\n') + '\n'); g('add', '.'); g('commit', '-qm', 'base');

  // ---- Yeni (izlenmeyen) 1000 satırlık dosya ----
  w('new.txt', lines('n', N).join('\n') + '\n');
  let h = await call('git:hunks', dir, { path: 'new.txt', staged: false, lines: true });
  ok(h.success && h.kind === 'new' && h.hunks.length === 1 && h.hunks[0].added === N && h.hunks[0].addedLines === undefined, 'yeni büyük dosya: tek blok, satırlar toplu gönderilmez (400 üstü)');
  let p = await call('git:hunkLines', dir, { path: 'new.txt', staged: false, stamp: h.stamp, h: 0, offset: 0, limit: 100 });
  ok(p.success && p.total === N && p.items.length === 100 && p.items[0].k === 'a' && p.items[0].n === 0 && p.items[0].text === 'n0' && p.items[99].n === 99, 'sayfa 1: 100 satır, 0..99', JSON.stringify(p).slice(0, 120));
  p = await call('git:hunkLines', dir, { path: 'new.txt', staged: false, stamp: h.stamp, h: 0, offset: 950, limit: 100 });
  ok(p.success && p.items.length === 50 && p.items[49].n === 999 && p.items[49].text === 'n999', 'son sayfa kısmi (50 satır)');
  p = await call('git:hunkLines', dir, { path: 'new.txt', staged: false, stamp: h.stamp, h: 0, offset: 5000, limit: 100 });
  ok(p.success && p.items.length === 0 && p.total === N, 'aralık dışı sayfa boş');
  p = await call('git:hunkLines', dir, { path: 'new.txt', staged: false, stamp: h.stamp, h: 0, offset: 0, limit: 99999 });
  ok(p.success && p.items.length === 200, 'sayfa boyutu 200 ile sınırlı');
  w('new.txt', lines('n', N).join('\n') + '\nekstra\n');
  p = await call('git:hunkLines', dir, { path: 'new.txt', staged: false, stamp: h.stamp, h: 0, offset: 0, limit: 10 });
  ok(!p.success && p.stderr === 'stale', 'dosya değişince eski damga: stale');
  w('new.txt', lines('n', N).join('\n') + '\n');
  h = await call('git:hunks', dir, { path: 'new.txt', staged: false, lines: true });
  const bad = async (o, code) => { const r = await call('git:hunkLines', dir, o); return !r.success && r.stderr === code; };
  ok(await bad({ path: '../x', staged: false, stamp: h.stamp, h: 0, offset: 0, limit: 10 }, 'invalid-paths'), 'yol geçişi reddedilir');
  ok(await bad({ path: 'new.txt', staged: false, stamp: h.stamp, h: 3, offset: 0, limit: 10 }, 'invalid-page'), 'olmayan blok reddedilir');
  ok(await bad({ path: 'new.txt', staged: false, stamp: h.stamp, h: 0, offset: -1, limit: 10 }, 'invalid-page') && await bad({ path: 'new.txt', staged: false, stamp: h.stamp, h: 0, offset: 0, limit: 0 }, 'invalid-page') && await bad({ path: 'new.txt', staged: false, stamp: h.stamp, h: 0, offset: 1.5, limit: 10 }, 'invalid-page') && await bad({ path: 'new.txt', staged: false, stamp: h.stamp, h: '0', offset: 0, limit: 10 }, 'invalid-page'), 'negatif/kesirli/metin sayfa parametreleri reddedilir');
  ok(await bad({ path: 'new.txt', staged: false, stamp: 'x', h: 0, offset: 0, limit: 10 }, 'stale'), 'damgasız istek reddedilir');
  ok((await call('git:hunkLines', '/bad\0', { path: 'new.txt' })).stderr === 'invalid-path' && (await call('git:hunkLines', dir, null)).stderr === 'invalid-paths', 'geçersiz depo yolu / boş istek reddedilir');

  // Sayfadan seçilen satırlar (ikinci sayfanın ortası) + ilk sayfadan bir satır sahnelenir
  const sel = [...Array.from({ length: 11 }, (_, i) => 450 + i), 3];
  let a = await call('git:applyLines', dir, { path: 'new.txt', mode: 'stage', stamp: h.stamp, selection: [{ h: 0, a: sel }] });
  ok(a.success && a.lines === 12, 'sayfalar arası seçim sahnelendi (12 satır)', JSON.stringify(a));
  ok(g('show', ':new.txt') === ['n3', ...lines('n', 11).map((_, i) => `n${450 + i}`)].join('\n') + '\n', 'indeks yalnız seçilen satırları sırayla içerir');
  h = await call('git:hunks', dir, { path: 'new.txt', staged: true, lines: true });
  a = await call('git:applyLines', dir, { path: 'new.txt', mode: 'unstage', stamp: h.stamp, selection: [{ h: 0, a: [0] }] });
  ok(a.success, 'sahneden satır çıkarma (indeks 12 satır, küçük blok)');
  g('reset', '-q'); // temiz başla

  // ---- Değişen dosyada büyük blok: önce kaldırılan, sonra eklenen ----
  w('big.txt', lines('new', 500).join('\n') + '\n');
  h = await call('git:hunks', dir, { path: 'big.txt', staged: false, lines: true });
  ok(h.success && h.kind === 'modify' && h.hunks.length === 1 && h.hunks[0].removed === 300 && h.hunks[0].added === 500 && !h.hunks[0].removedLines, 'değişen dosya: 300 kaldırılan + 500 eklenen tek blok (satırlar toplu gelmez)');
  p = await call('git:hunkLines', dir, { path: 'big.txt', staged: false, stamp: h.stamp, h: 0, offset: 290, limit: 30 });
  ok(p.success && p.total === 800 && p.items[0].k === 'r' && p.items[0].n === 290 && p.items[9].k === 'r' && p.items[9].n === 299 && p.items[10].k === 'a' && p.items[10].n === 0 && p.items[10].text === 'new0', 'sayfa kaldırılandan eklenene geçer (kaldırılan 290..299, eklenen 0..)');
  w('long.txt', ''); // boş dosya adı hatası üretmesin
  fs.rmSync(path.join(dir, 'long.txt'));
  g('checkout', '--', 'big.txt');

  // ---- Yürütme biti ----
  // 1) HEAD'de 100755 olan dosyanın silinmesi sahnelenip satır satır geri alınınca kip HEAD'den korunur (tüm platformlar)
  w('exe.sh', 'l1\nl2\nl3\n'); g('add', 'exe.sh'); g('update-index', '--chmod=+x', 'exe.sh'); g('commit', '-qm', 'exe');
  ok(/^100755 /.test(g('ls-tree', 'HEAD', 'exe.sh')), 'ön koşul: HEAD içinde exe.sh 100755');
  g('rm', '-qf', 'exe.sh');
  h = await call('git:hunks', dir, { path: 'exe.sh', staged: true, lines: true });
  a = await call('git:applyLines', dir, { path: 'exe.sh', mode: 'unstage', stamp: h.stamp, selection: [{ h: 0, r: [0, 1] }] });
  ok(a.success && /^100755 /.test(g('ls-files', '-s', 'exe.sh')), 'silinen yürütülebilir dosyada kısmi geri alma: kip 100755 korunur', JSON.stringify(a) + g('ls-files', '-s', 'exe.sh'));
  g('reset', '-q', '--hard');
  // 2) izlenmeyen yürütülebilir dosya (yalnız POSIX: Windows'ta kip biti anlamsız)
  if (process.platform !== 'win32') {
    w('tool.sh', '#!/bin/sh\necho x\n'); fs.chmodSync(path.join(dir, 'tool.sh'), 0o755);
    h = await call('git:hunks', dir, { path: 'tool.sh', staged: false, lines: true });
    a = await call('git:applyLines', dir, { path: 'tool.sh', mode: 'stage', stamp: h.stamp, selection: [{ h: 0, a: [0, 1] }] });
    ok(a.success && /^100755 /.test(g('ls-files', '-s', 'tool.sh')), 'izlenmeyen yürütülebilir dosya: 100755 ile sahnelenir', JSON.stringify(a) + g('ls-files', '-s', 'tool.sh'));
    w('ita.sh', '#!/bin/sh\necho a\necho b\n'); fs.chmodSync(path.join(dir, 'ita.sh'), 0o755); g('add', '-N', 'ita.sh');
    h = await call('git:hunks', dir, { path: 'ita.sh', staged: false, lines: true });
    a = await call('git:applyLines', dir, { path: 'ita.sh', mode: 'stage', stamp: h.stamp, selection: [{ h: 0, a: [0, 1] }] });
    ok(a.success && /^100755 /.test(g('ls-files', '-s', 'ita.sh')), 'intent-to-add yürütülebilir dosya: kip 100755 korunur', JSON.stringify(a) + g('ls-files', '-s', 'ita.sh'));
    w('plain.txt', 'a\nb\n');
    h = await call('git:hunks', dir, { path: 'plain.txt', staged: false, lines: true });
    a = await call('git:applyLines', dir, { path: 'plain.txt', mode: 'stage', stamp: h.stamp, selection: [{ h: 0, a: [0] }] });
    ok(a.success && /^100644 /.test(g('ls-files', '-s', 'plain.txt')), 'düz dosya: 100644');
    g('config', 'core.fileMode', 'false');
    w('tool2.sh', '#!/bin/sh\n'); fs.chmodSync(path.join(dir, 'tool2.sh'), 0o755);
    h = await call('git:hunks', dir, { path: 'tool2.sh', staged: false, lines: true });
    a = await call('git:applyLines', dir, { path: 'tool2.sh', mode: 'stage', stamp: h.stamp, selection: [{ h: 0, a: [0] }] });
    ok(a.success && /^100644 /.test(g('ls-files', '-s', 'tool2.sh')), 'core.fileMode=false iken kip biti yok sayılır (100644)');
  } else {
    w('plain.txt', 'a\nb\n');
    h = await call('git:hunks', dir, { path: 'plain.txt', staged: false, lines: true });
    a = await call('git:applyLines', dir, { path: 'plain.txt', mode: 'stage', stamp: h.stamp, selection: [{ h: 0, a: [0] }] });
    ok(a.success && /^100644 /.test(g('ls-files', '-s', 'plain.txt')), 'Windows: yeni dosya 100644');
  }

  fs.rmSync(dir, { recursive: true, force: true });
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nSayfalama ve yürütme biti testlerinin hepsi geçti');
})().catch((e) => { console.error('HATA', e); process.exit(1); });
