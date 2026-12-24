// Blok (hunk) bazlı sahneleme testleri: saf mantık + gerçek git (geçici dizin); Electron ipcMain taklit edilir.
// Çalıştırma: node scripts/tests/git-hunks.test.cjs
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

function runGit(args, cwd, { raw = false } = {}) {
  return new Promise((resolve) => {
    execFile('git', args, { cwd, env: { ...process.env, LC_ALL: 'C', GIT_TERMINAL_PROMPT: '0' }, windowsHide: true, maxBuffer: 1e7 }, (error, stdout, stderr) => {
      resolve({ success: !error, stdout: stdout ? (raw ? stdout : stdout.trim()) : '', stderr: stderr ? stderr.trim() : error ? error.message : '' });
    });
  });
}
let connected = true;
const root = path.join(__dirname, '..', '..');
require(path.join(root, 'electron/git/git.cjs')).register({
  runGit,
  github: { isConnected: () => connected },
  isValidPath: (p) => typeof p === 'string' && p.length > 0 && !p.includes('\0')
});
const H = require(path.join(root, 'electron/git/git-hunks.cjs'));
const call = (n, ...a) => handlers[n]({}, ...a);
const ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) process.exitCode = 1; };

// ---------- Saf mantık ----------
{
  const diff = ['diff --git a/f b/f', 'index 111..222 100644', '--- a/f', '+++ b/f', '@@ -2 +2 @@', '-b', '+B', '@@ -5,0 +6,2 @@', '+x', '+y', '@@ -8,2 +9,0 @@', '-h', '-i', ''].join('\n');
  const p = H.parseHunks(diff);
  ok(p.supported && p.hunks.length === 3, 'parseHunks: 3 blok');
  ok(p.hunks[0].oldLines === 1 && p.hunks[0].newLines === 1, 'varsayılan sayım 1');
  ok(p.hunks[1].oldLines === 0 && p.hunks[1].added.length === 2, 'saf ekleme');
  ok(p.hunks[2].newLines === 0 && p.hunks[2].removed.length === 2, 'saf silme');
  ok(H.parseHunks('').supported && H.parseHunks('').hunks.length === 0, 'boş fark: blok yok');
  ok(!H.parseHunks('new file mode 100644\n@@ -0,0 +1 @@\n+a\n').supported, 'yeni dosya desteklenmez');
  ok(H.parseHunks('@@ -1 +1 @@\n-a\n\\ No newline at end of file\n+b\n').reason === 'noEol', 'satır sonu işareti desteklenmez');
  ok(H.parseHunks('@@ -1,2 +1 @@\n-a\n+b\n').reason === 'invalid', 'sayım uyuşmazlığı reddedilir');
  ok(H.parseHunks('@@ -1 +1 @@\n-�\n+b\n').reason === 'encoding', 'UTF-8 dışı içerik reddedilir');
  ok(H.parseHunks('x'.repeat(2 * 1024 * 1024 + 1)).reason === 'tooLarge', 'çok büyük fark reddedilir');
  ok(H.splitLines('a\nb') === null && H.splitLines('a\nb\n').length === 2 && H.splitLines('').length === 0, 'splitLines satır sonu kuralı');

  const base = 'a\nb\nc\nd\ne\nf\ng\nh\ni\n';
  const stage = H.applyHunks(base, p.hunks, [0], 'stage');
  ok(stage.ok && stage.text === 'a\nB\nc\nd\ne\nf\ng\nh\ni\n', 'stage: yalnız 1. blok');
  const all = H.applyHunks(base, p.hunks, [0, 1, 2], 'stage');
  ok(all.ok && all.text === 'a\nB\nc\nd\ne\nx\ny\nf\ng\n', 'stage: üç blok (değiştir, ekle, sil) birlikte doğru uygulanır');
  ok(H.applyHunks(base, p.hunks, [0], 'stage').ok && !H.applyHunks('zzz\n', p.hunks, [0], 'stage').ok, 'beklenen satırlar uyuşmazsa reddedilir (stale)');
  ok(H.applyHunks(base, p.hunks, [0, 0], 'stage').error === 'invalid-indices', 'tekrarlı indeks reddedilir');
  ok(H.applyHunks(base, p.hunks, [3], 'stage').error === 'invalid-indices', 'aralık dışı indeks reddedilir');
  ok(H.applyHunks(base, p.hunks, [-1], 'stage').error === 'invalid-indices', 'negatif indeks reddedilir');
  ok(H.applyHunks(base, p.hunks, [1.5], 'stage').error === 'invalid-indices', 'tamsayı olmayan indeks reddedilir');
  ok(H.applyHunks(base, p.hunks, [], 'stage').error === 'invalid-indices', 'boş seçim reddedilir');
  ok(H.applyHunks(base, p.hunks, [0], 'oops').error === 'invalid-mode', 'geçersiz kip reddedilir');
  ok(H.applyHunks('a\nb', p.hunks, [0], 'stage').error === 'noEol', 'sonda satır sonu olmayan indeks reddedilir');
}

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-hunks-'));
  const g = (...a) => execFileSync('git', a, { cwd: dir, windowsHide: true }).toString();
  const gb = (...a) => execFileSync('git', a, { cwd: dir, windowsHide: true, encoding: 'buffer' });
  g('init', '-b', 'main'); g('config', 'user.email', 't@example.invalid'); g('config', 'user.name', 'T'); g('config', 'core.autocrlf', 'false');
  const write = (f, t) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); };
  const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
  const lines = (n) => Array.from({ length: n }, (_, i) => `line${i + 1}`).join('\n') + '\n';
  const F = 'src/ünicode dosya.txt';

  write(F, lines(30));
  g('add', '-A'); g('commit', '-m', 'init');
  // 3 ayrı değişiklik: değiştir (3), ekle (15 sonrası), sil (27)
  const arr = lines(30).split('\n').slice(0, 30);
  arr[2] = 'CHANGED3';
  arr.splice(26, 1);
  arr.splice(15, 0, 'ADDED-A', 'ADDED-B');
  write(F, arr.join('\n') + '\n');

  let r = await call('git:hunks', dir, { path: F, staged: false });
  ok(r.success && r.supported && r.hunks.length === 3, 'git:hunks: 3 blok bulundu (' + r.hunks.length + ')');
  ok(typeof r.stamp === 'string' && r.stamp.length === 64, 'damga üretildi');
  ok(r.hunks[0].preview === 'CHANGED3', 'önizleme ilk değişen satır');
  const worktreeBefore = read(F);

  // Yalnız 1. bloğu sahnele
  let a = await call('git:applyHunks', dir, { path: F, staged: false, indices: [0], stamp: r.stamp });
  ok(a.success, 'applyHunks (stage 1. blok) ' + a.stderr);
  ok(read(F) === worktreeBefore, 'çalışma ağacı dosyasına dokunulmadı');
  const idx = g('show', ':' + F);
  ok(idx.includes('CHANGED3') && !idx.includes('ADDED-A') && idx.includes('line27'), 'indekste yalnız 1. blok var');
  const cached = await call('git:hunks', dir, { path: F, staged: true });
  ok(cached.supported && cached.hunks.length === 1, 'sahnede 1 blok görünür');
  const rest = await call('git:hunks', dir, { path: F, staged: false });
  ok(rest.hunks.length === 2, 'çalışma ağacında 2 blok kaldı');

  // Eski damga ile uygulanamaz
  a = await call('git:applyHunks', dir, { path: F, staged: false, indices: [0], stamp: r.stamp });
  ok(!a.success && a.stderr === 'stale', 'eski damga reddedildi (stale)');

  // Ekleme ve silme bloklarını sahnele, sonra commit içeriği doğru mu
  a = await call('git:applyHunks', dir, { path: F, staged: false, indices: [0, 1], stamp: rest.stamp });
  ok(a.success, 'kalan 2 blok sahnelendi');
  ok(g('show', ':' + F) === worktreeBefore, 'indeks çalışma ağacıyla aynı oldu');
  const st = await call('git:status', dir);
  const row = st.files.find((f) => f.path === F);
  ok(row && row.index === 'M' && !row.worktree, 'durum: yalnız sahnede M');

  // Sahneden tek blok çıkar
  const c2 = await call('git:hunks', dir, { path: F, staged: true });
  ok(c2.hunks.length === 3, 'sahnede 3 blok');
  a = await call('git:applyHunks', dir, { path: F, staged: true, indices: [1], stamp: c2.stamp });
  ok(a.success, 'ortadaki blok sahneden çıkarıldı ' + a.stderr);
  const left = await call('git:hunks', dir, { path: F, staged: true });
  ok(left.hunks.length === 2, 'sahnede 2 blok kaldı');
  const back = await call('git:hunks', dir, { path: F, staged: false });
  ok(back.hunks.length === 1 && back.hunks[0].preview === 'ADDED-A', 'çıkarılan blok çalışma ağacında geri göründü');
  ok(read(F) === worktreeBefore, 'çıkarma çalışma ağacını değiştirmedi');

  // Commit yalnız sahnelenen bloklar
  const cm = await call('git:commit', dir, 'test: partial');
  ok(cm.success, 'kısmi commit');
  const committed = g('show', 'HEAD:' + F);
  ok(committed.includes('CHANGED3') && !committed.includes('ADDED-A') && !committed.includes('line27'), 'commit yalnız seçili blokları içeriyor');

  // Güvenlik ve geçersiz girdi
  ok(!(await call('git:hunks', dir, { path: '../evil' })).success, 'hunks: path traversal reddedildi');
  ok(!(await call('git:applyHunks', dir, { path: '--all', stamp: 'x', indices: [0] })).success, 'applyHunks: -- ile başlayan yol reddedildi');
  const cur = await call('git:hunks', dir, { path: F, staged: false });
  ok((await call('git:applyHunks', dir, { path: F, staged: false, indices: [9], stamp: cur.stamp })).stderr === 'invalid-indices', 'aralık dışı indeks reddedildi');
  ok((await call('git:applyHunks', dir, { path: F, staged: false, indices: 'all', stamp: cur.stamp })).stderr === 'invalid-indices', 'dizi olmayan indeks reddedildi');
  ok((await call('git:applyHunks', dir, { path: F, staged: false, indices: [0] })).stderr === 'stale', 'damgasız istek reddedildi');
  ok((await call('git:applyHunks', dir, null)).stderr === 'invalid-paths', 'boş istek reddedildi');
  connected = false;
  ok((await call('git:hunks', dir, { path: F, staged: false })).stderr !== 'github-required', 'yerel işlem: GitHub bağlı değilken de çalışır');
  connected = true;

  // Yeni dosya: blok modu yok
  write('yeni.txt', 'a\nb\n');
  g('add', 'yeni.txt');
  const nf = await call('git:hunks', dir, { path: 'yeni.txt', staged: true });
  ok(nf.success && nf.supported && nf.kind === 'new', 'yeni dosya: yalnız satır modu (tür: new)');
  const nfa = await call('git:applyHunks', dir, { path: 'yeni.txt', staged: true, indices: [0], stamp: nf.stamp });
  ok(!nfa.success && nfa.stderr === 'newOrDeleted', 'yeni dosyada blok sahnelemesi reddedilir', JSON.stringify(nfa));
  const untracked = await call('git:hunks', dir, { path: 'hic-yok.txt', staged: false });
  ok(untracked.success && untracked.supported && untracked.hunks.length === 0, 'izlenmeyen/değişmemiş dosya: blok yok');

  // Satır sonu: CRLF korunur; sonunda satır sonu olmayan dosya desteklenmez
  write('crlf.txt', 'a\r\nb\r\nc\r\nd\r\n');
  g('add', 'crlf.txt'); g('commit', '-m', 'crlf');
  write('crlf.txt', 'a\r\nB\r\nc\r\nD\r\n');
  const cr = await call('git:hunks', dir, { path: 'crlf.txt', staged: false });
  ok(cr.supported && cr.hunks.length === 2, 'CRLF: 2 blok');
  a = await call('git:applyHunks', dir, { path: 'crlf.txt', staged: false, indices: [0], stamp: cr.stamp });
  ok(a.success && gb('show', ':crlf.txt').toString() === 'a\r\nB\r\nc\r\nd\r\n', 'CRLF satır sonları korundu');
  write('noeol.txt', 'a\nb');
  g('add', 'noeol.txt'); g('commit', '-m', 'noeol');
  write('noeol.txt', 'a\nB');
  const ne = await call('git:hunks', dir, { path: 'noeol.txt', staged: false });
  ok(ne.success && !ne.supported && ne.reason === 'noEol', 'sonda satır sonu yok: desteklenmiyor');

  // UTF-8 dışı içerik: yeniden yazılmaz
  fs.writeFileSync(path.join(dir, 'latin.txt'), Buffer.from('a\nb\n'));
  g('add', 'latin.txt'); g('commit', '-m', 'latin');
  fs.writeFileSync(path.join(dir, 'latin.txt'), Buffer.concat([Buffer.from('a\n'), Buffer.from([0xe9, 0x0a])]));
  const la = await call('git:hunks', dir, { path: 'latin.txt', staged: false });
  ok(la.success && !la.supported && la.reason === 'encoding', 'UTF-8 dışı dosya: desteklenmiyor');

  // İndeks bozulmadı: fsck temiz
  let fsckOk = true;
  try { g('fsck', '--no-dangling'); } catch { fsckOk = false; }
  ok(fsckOk, 'git fsck temiz (indeks/nesneler bozulmadı)');
  fs.rmSync(dir, { recursive: true, force: true });
})().catch((e) => { console.error(e); process.exit(1); });
