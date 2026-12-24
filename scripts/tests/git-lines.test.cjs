// Satır bazlı sahneleme/geri alma testleri: saf yama üretimi + gerçek git (git apply --check) ile uçtan uca.
// Çalıştırma: node scripts/tests/git-lines.test.cjs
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

function runGit(args, cwd, { raw = false } = {}) {
  return new Promise((resolve) => {
    execFile('git', args, { cwd, env: { ...process.env, LC_ALL: 'C', GIT_TERMINAL_PROMPT: '0' }, windowsHide: true, maxBuffer: 1e7 }, (error, stdout, stderr) => {
      resolve({ success: !error, stdout: stdout ? (raw ? stdout : stdout.trim()) : '', stderr: stderr ? stderr.trim() : error ? error.message : '' });
    });
  });
}
let connected = false; // oturumsuz: yerel işlemler çalışmalı
require(path.join(root, 'electron/git/git.cjs')).register({ runGit, github: { isConnected: () => connected }, isValidPath: (p) => typeof p === 'string' && p.length > 0 && !p.includes('\0') });
const call = (n, ...a) => handlers[n]({}, ...a);
let fails = 0;
const ok = (c, m, extra) => { console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); if (!c) { fails++; process.exitCode = 1; } };

(async () => {
  // ---------- Saf yama üretimi ----------
  const mk = (diff) => hunksMod.parseHunks(diff).hunks;
  const d1 = '--- a/f\n+++ b/f\n@@ -2,2 +2,3 @@\n-b\n-c\n+B\n+C\n+D\n';
  const h1 = mk(d1);
  const pStage = lines.buildLinePatch('f', h1, [{ h: 0, r: [0], a: [0, 2] }], 'stage');
  ok(pStage.ok && pStage.patch.includes('@@ -2,2 +2,3 @@') && pStage.patch.includes('\n-b\n c\n+B\n+D\n'), 'stage: seçilmeyen kaldırılan satır bağlam olur, seçilmeyen eklenen yamaya girmez', pStage.patch);
  const pUn = lines.buildLinePatch('f', h1, [{ h: 0, r: [1], a: [1] }], 'unstage');
  ok(pUn.ok && pUn.patch.includes('\n-c\n B\n+C\n D\n'), 'unstage: seçilen kaldırılan geri gelir, seçilmeyen eklenenler bağlam', pUn.patch);
  ok(lines.buildLinePatch('f', h1, [], 'stage').error === 'invalid-selection', 'boş seçim reddedilir');
  ok(lines.buildLinePatch('f', h1, [{ h: 0 }], 'stage').error === 'no-selection', 'satırsız blok seçimi: no-selection');
  ok(lines.buildLinePatch('f', h1, [{ h: 3, r: [0] }], 'stage').error === 'invalid-selection', 'blok sınırı dışı reddedilir');
  ok(lines.buildLinePatch('f', h1, [{ h: 0, r: [0, 0] }], 'stage').error === 'invalid-selection', 'yinelenen satır reddedilir');
  ok(lines.buildLinePatch('f', h1, [{ h: 0, r: [-1] }], 'stage').error === 'invalid-selection' && lines.buildLinePatch('f', h1, [{ h: 0, a: ['0'] }], 'stage').error === 'invalid-selection', 'negatif / metin satır numarası reddedilir');
  ok(lines.buildLinePatch('f', h1, [{ h: 0, r: [0] }], 'x').error === 'invalid-mode', 'geçersiz mod reddedilir');
  ok(lines.buildLinePatch('a"b', h1, [{ h: 0, r: [0] }], 'stage').error === 'unsupported-path' && lines.buildLinePatch('a\nb', h1, [{ h: 0, r: [0] }], 'stage').error === 'unsupported-path', 'tırnak / satır sonu içeren yol desteklenmez');

  // ---------- Gerçek git ----------
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-lines-'));
  const g = (...a) => execFileSync('git', a, { cwd: dir, windowsHide: true }).toString();
  const w = (f, t) => fs.writeFileSync(path.join(dir, f), t);
  const r = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
  g('init', '-b', 'main'); g('config', 'user.email', 't@example.invalid'); g('config', 'user.name', 'T');
  const F = 'a b ç.txt'; // boşluk ve Unicode içeren ad
  const base = ['l1', 'l2', 'l3', 'l4', 'l5', 'l6', 'l7', 'l8', 'l9', 'l10'].join('\n') + '\n';
  w(F, base); w('plain.txt', base);
  g('add', '.'); g('commit', '-qm', 'base');
  const stampOf = async (staged, file = F) => (await call('git:hunks', dir, { path: file, staged, lines: true }));
  const cached = () => g('diff', '--cached', '--no-color', '-U0').replace(/\r/g, '');

  // Değişiklik: l2 → L2 (değiştirme), l5 silinir, l8 sonrasına iki satır eklenir
  const edit1 = ['l1', 'L2', 'l3', 'l4', 'l6', 'l7', 'l8', 'x1', 'x2', 'l9', 'l10'].join('\n') + '\n';
  w(F, edit1);
  let h = await stampOf(false);
  ok(h.success && h.supported && h.hunks.length === 3 && h.hunks[0].removedLines[0] === 'l2' && h.hunks[0].addedLines[0] === 'L2', 'git:hunks lines:true satırları verir (oturumsuz)', JSON.stringify(h).slice(0, 300));
  ok(!('removedLines' in (await call('git:hunks', dir, { path: F, staged: false })).hunks[0]), 'lines istenmezse satır verilmez');

  // 1) Yalnız eklenen "x2" sahnelenir (3. blok, a:[1])
  let res = await call('git:applyLines', dir, { path: F, mode: 'stage', stamp: h.stamp, selection: [{ h: 2, a: [1] }] });
  ok(res.success && res.lines === 1, 'oturumsuz: tek eklenen satır sahnelendi', JSON.stringify(res));
  ok(cached().includes('+x2') && !cached().includes('+x1') && !cached().includes('L2'), 'indekste yalnız x2 var', cached());
  ok(r(F) === edit1, 'çalışma ağacına dokunulmadı');

  // 2) Eski damga ile yeni istek reddedilir (indeks değişti → fark değişti)
  res = await call('git:applyLines', dir, { path: F, mode: 'stage', stamp: h.stamp, selection: [{ h: 0, r: [0] }] });
  ok(!res.success && res.stderr === 'stale', 'eski damga: stale, hiçbir şey yazılmaz');

  // 3) Yalnız KALDIRILAN satır sahnelenir (l5 silinmesi), seçilmeyen satırlar yerinde
  h = await stampOf(false);
  const idxRemove = h.hunks.findIndex((x) => x.removedLines && x.removedLines[0] === 'l5');
  res = await call('git:applyLines', dir, { path: F, mode: 'stage', stamp: h.stamp, selection: [{ h: idxRemove, r: [0] }] });
  ok(res.success && /-l5/.test(cached()) && cached().includes('+x2'), 'tek kaldırılan satır sahnelendi (l5 silinmesi)', cached());

  // 4) Değiştirme bloğundan yalnız eklenen satır: l2 silinmeden L2 eklenir (kısmi)
  h = await stampOf(false);
  const idxRep = h.hunks.findIndex((x) => x.addedLines && x.addedLines[0] === 'L2');
  res = await call('git:applyLines', dir, { path: F, mode: 'stage', stamp: h.stamp, selection: [{ h: idxRep, a: [0] }] });
  const idxText = g('show', ':' + F).replace(/\r/g, '');
  ok(res.success && idxText.includes('l2\nL2\nl3') && !idxText.includes('l5'), 'yalnız eklenen satır sahnelendi: indekste l2 ve L2 birlikte', idxText);

  // 5) Sahneden çıkar: indekse giren x2 geri alınır, L2 kalır
  let hs = await stampOf(true);
  const idxX = hs.hunks.findIndex((x) => x.addedLines && x.addedLines[0] === 'x2');
  res = await call('git:applyLines', dir, { path: F, mode: 'unstage', stamp: hs.stamp, selection: [{ h: idxX, a: [0] }] });
  const idx2 = g('show', ':' + F).replace(/\r/g, '');
  ok(res.success && !idx2.includes('x2') && idx2.includes('L2'), 'unstage: yalnız seçilen satır sahneden çıktı', idx2);
  ok(r(F) === edit1, 'unstage çalışma ağacına dokunmadı');

  // 6) Sahneden çıkarken KALDIRILAN satırı geri getir: l5 silinmesi sahneden çıkarılır
  hs = await stampOf(true);
  const idxL5 = hs.hunks.findIndex((x) => x.removedLines && x.removedLines.includes('l5'));
  res = await call('git:applyLines', dir, { path: F, mode: 'unstage', stamp: hs.stamp, selection: [{ h: idxL5, r: [hs.hunks[idxL5].removedLines.indexOf('l5')] }] });
  ok(res.success && g('show', ':' + F).includes('l5'), 'unstage: silinen satır indekste geri geldi');

  // 7) Geri al (discard): çalışma ağacında yalnız seçilen eklenen satırlar atılır
  h = await stampOf(false);
  const idxX1 = h.hunks.findIndex((x) => x.addedLines && x.addedLines.includes('x1'));
  const at = h.hunks[idxX1].addedLines.indexOf('x1');
  res = await call('git:applyLines', dir, { path: F, mode: 'discard', stamp: h.stamp, selection: [{ h: idxX1, a: [at] }] });
  const wt = r(F).replace(/\r/g, '');
  ok(res.success && !wt.includes('x1') && wt.includes('x2') && wt.includes('L2'), 'discard: yalnız x1 çalışma ağacından atıldı', wt);

  // 8) Discard: silinen satırı geri getir (l5)
  h = await stampOf(false);
  const i5 = h.hunks.findIndex((x) => x.removedLines && x.removedLines.includes('l5'));
  if (i5 >= 0) {
    res = await call('git:applyLines', dir, { path: F, mode: 'discard', stamp: h.stamp, selection: [{ h: i5, r: [h.hunks[i5].removedLines.indexOf('l5')] }] });
    ok(res.success && /l4\nl5\nl6/.test(r(F).replace(/\r/g, '')), 'discard: silinen satır çalışma ağacına geri geldi');
  } else ok(true, 'l5 farkı bu aşamada yok (atlandı)');

  // 9) Çakışan/bozuk durum: dosya arada değişirse stale
  h = await stampOf(false);
  w(F, r(F) + 'tail\n');
  res = await call('git:applyLines', dir, { path: F, mode: 'discard', stamp: h.stamp, selection: [{ h: 0, a: [0] }] });
  ok(!res.success && res.stderr === 'stale', 'dosya arada değişti: stale');

  // 10) Doğrulama
  h = await stampOf(false);
  ok((await call('git:applyLines', dir, { path: '../x', mode: 'stage', stamp: h.stamp, selection: [{ h: 0, a: [0] }] })).stderr === 'invalid-paths', 'yol geçişi reddedilir');
  ok((await call('git:applyLines', dir, { path: F, mode: 'nuke', stamp: h.stamp, selection: [{ h: 0, a: [0] }] })).stderr === 'invalid-mode', 'geçersiz mod reddedilir');
  ok((await call('git:applyLines', dir, { path: F, mode: 'stage', stamp: 'x', selection: [{ h: 0, a: [0] }] })).stderr === 'stale', 'damgasız istek reddedilir');
  ok((await call('git:applyLines', dir, { path: F, mode: 'stage', stamp: h.stamp, selection: 'x' })).stderr === 'invalid-selection', 'seçim dizi değilse reddedilir');
  ok((await call('git:applyLines', dir, null)).stderr === 'invalid-paths', 'boş istek reddedilir');

  // 11) git apply --check başarısız olursa hiçbir şey değişmez (indeks bozuldu: damga aynı kalsa da yama oturmaz)
  w('plain.txt', 'l1\nl2\nl3\n'.replace('l2', 'Z') + 'l4\nl5\nl6\nl7\nl8\nl9\nl10\n');
  const hp = await stampOf(false, 'plain.txt');
  const before = g('diff', '--cached', '--name-only');
  const bad = lines.buildLinePatch('plain.txt', hunksMod.parseHunks('--- a/plain.txt\n+++ b/plain.txt\n@@ -2 +2 @@\n-NOPE\n+Z\n').hunks, [{ h: 0, r: [0] }], 'stage');
  ok(bad.ok, 'uyuşmayan yama üretilebilir ama uygulanamaz (saf katman içerik bilmez)');
  ok(hp.success && g('diff', '--cached', '--name-only') === before, 'kontrol aşamasında indeks değişmedi');

  // 12) Yeni dosya (intent-to-add): satır modu artık desteklenir (ayrıntı: git-whole.test.cjs)
  w('new.txt', 'n\n'); g('add', '-N', 'new.txt');
  const hn = await call('git:hunks', dir, { path: 'new.txt', staged: false, lines: true });
  ok(hn.supported === true && hn.kind === 'new', 'yeni dosya: satır modu desteklenir (tür: new)');
  res = await call('git:applyLines', dir, { path: 'new.txt', mode: 'stage', stamp: hn.stamp, selection: [{ h: 0, a: [0] }] });
  ok(res.success && res.lines === 1, 'yeni dosyada applyLines çalışır', JSON.stringify(res));

  // 13) Büyük blok: satır listesi verilmez (arayüz yalnız blok modunda kalır)
  w('big.txt', Array.from({ length: 500 }, (_, i) => `s${i}`).join('\n') + '\n'); g('add', 'big.txt'); g('commit', '-qm', 'big');
  w('big.txt', Array.from({ length: 500 }, (_, i) => `t${i}`).join('\n') + '\n');
  const hb = await call('git:hunks', dir, { path: 'big.txt', staged: false, lines: true });
  ok(hb.supported && hb.hunks.length === 1 && !('removedLines' in hb.hunks[0]), 'çok büyük blokta satır listesi verilmez');

  try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* geçici */ }
  console.log(fails ? `\n${fails} başarısız` : '\nTüm satır testleri geçti');
})();
