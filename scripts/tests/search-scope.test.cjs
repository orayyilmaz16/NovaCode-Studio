// Proje araması dosya kapsamı (electron/workspace/search-glob.cjs + search.cjs): glob ayrıştırma, dahil/hariç, gerçek arama ve bul-değiştir önizlemesi.
// Çalıştırma: node scripts/tests/search-scope.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };
const G = require('../../electron/workspace/search-glob.cjs');

// Electron'suz yüklenebilsin diye ipcMain taklit edilir
const Module = require('module');
const origLoad = Module._load;
Module._load = function (req, ...rest) { return req === 'electron' ? { ipcMain: { handle() {} } } : origLoad.call(this, req, ...rest); };
const S = require('../../electron/workspace/search.cjs');
Module._load = origLoad;

(async () => {
  ok(JSON.stringify(G.parseGlobList(' *.ts, src/** ,, ./docs/ ,*.ts')) === '["*.ts","src/**","docs/"]', 'ayrıştırma: kırp, boşları at, "./" soy, yinelenen at');
  ok(G.parseGlobList('a\nb').length === 2, 'satır sonu da ayraç');
  ok(G.parseGlobList('x'.repeat(201)).length === 0 && G.parseGlobList('*a*a*a*a*a*a*a*').length === 0, 'çok uzun ya da çok yıldızlı desen atılır (ReDoS sınırı)');
  ok(G.parseGlobList(Array.from({ length: 150 }, (_, i) => 'p' + i).join(',')).length === G.MAX_PATTERNS, 'en çok MAX_PATTERNS (100) desen');
  ok(G.parseGlobList(5) .length === 0 && G.parseGlobList(null).length === 0, 'dizge olmayan girdi boş liste');

  ok(G.makeScopeFilter('', '') === null && G.makeScopeFilter('  ', ',') === null, 'boş kapsam: süzgeç yok (null)');
  const f = (inc, exc) => G.makeScopeFilter(inc, exc);
  ok(f('*.ts', '')('src/a.ts') && f('*.ts', '')('a.ts') && !f('*.ts', '')('src/a.tsx') && !f('*.ts', '')('src/a.js'), '*.ts her derinlikte ad eşler, uzantı tam');
  ok(f('src/**', '')('src/a/b.ts') && !f('src/**', '')('lib/src/b.ts'), 'src/** kökten eşler, iç içe src eşlemez');
  ok(f('docs', '')('docs/x.md') && f('docs', '')('a/docs/x.md') && !f('a/docs', '')('x/a/docs/y.md'), 'bölüsüz klasör adı her derinlikte, bölülü desen kökten');
  ok(f('**/test/**', '')('a/b/test/c.ts') && f('**/test/**', '')('test/c.ts'), '**/ sıfır ya da çok klasör');
  ok(f('*.{ts,tsx}', '')('a.tsx') && f('*.{ts,tsx}', '')('a.ts') && !f('*.{ts,tsx}', '')('a.js'), '{a,b} seçenek kümesi');
  ok(f('a?.ts', '')('ab.ts') && !f('a?.ts', '')('abc.ts'), '? tek karakter');
  ok(f('*.TS', '')('a.ts'), 'büyük/küçük harf duyarsız');
  ok(!f('*.ts', 'src/legacy/**')('src/legacy/a.ts') && f('*.ts', 'src/legacy/**')('src/new/a.ts'), 'hariç, dahili geçersiz kılar');
  ok(!f('', '**/*.test.ts')('a/b.test.ts') && f('', '**/*.test.ts')('a/b.ts'), 'yalnız hariç: kalanı bırakır');
  ok(f('a.ts', '')('a.ts.bak') === false && f('a.b', '')('axb') === false, 'noktalar düz karakter (kaçışlı)');
  ok(JSON.stringify(G.parseGlobList('*.{ts,tsx}, docs')) === '["*.{ts,tsx}","docs"]', 'küme içindeki virgül ayraç değil');
  ok(G.makeScopeFilter('{a', '')(' x') === false, 'kapanmamış küme deseni atılır, dahil boşalınca hiçbir şey eşmez');
  ok(f('src\\**', '')('src/a.ts'), 'ters bölü bölüye çevrilir (Windows yazımı)');
  const t0 = Date.now(); const evil = f('*a*a*a*a*a*', ''); evil('a'.repeat(5000) + 'b'); ok(Date.now() - t0 < 500, 'kötü niyetli desen hızlı biter');

  // Gerçek arama: geçici çalışma alanı
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-scope-'));
  const w = (rel, body) => { const p = path.join(root, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, body); };
  w('src/a.ts', 'const needle = 1;\n');
  w('src/a.test.ts', 'needle in test\n');
  w('docs/n.md', 'needle docs\n');
  w('lib/b.js', 'needle js\n');
  try {
    const rels = (r) => r.results.map((h) => h.rel).sort().join(',');
    ok(rels(await S.searchText(root, { query: 'needle' })) === 'docs/n.md,lib/b.js,src/a.test.ts,src/a.ts', 'kapsamsız: dört dosya');
    ok(rels(await S.searchText(root, { query: 'needle', include: '*.ts' })) === 'src/a.test.ts,src/a.ts', 'dahil *.ts');
    ok(rels(await S.searchText(root, { query: 'needle', include: 'src/**', exclude: '*.test.ts' })) === 'src/a.ts', 'dahil src/**, hariç testler');
    ok(rels(await S.searchText(root, { query: 'needle', exclude: 'docs, lib' })) === 'src/a.test.ts,src/a.ts', 'hariç klasörler');
    ok(rels(await S.searchText(root, { query: 'needle', include: 42, exclude: { x: 1 } })) === 'docs/n.md,lib/b.js,src/a.test.ts,src/a.ts', 'dizge olmayan kapsam yok sayılır');
    const pv = await S.previewReplace(root, { mode: 'preview', query: 'needle', replacement: 'pin', include: 'docs/**' });
    ok(pv.results.length === 1 && pv.results[0].rel === 'docs/n.md', 'bul-değiştir önizlemesi de kapsama uyar');
    ok(fs.readFileSync(path.join(root, 'src/a.ts'), 'utf8').includes('needle'), 'önizleme diske yazmaz');
    // Akıllı/AI arama (çok terimli) kapsamı: sonuçlar VE dosya adı eşleşmeleri süzülür
    const smartRels = (r) => [...new Set(r.results.map((h) => h.rel))].sort().join(',');
    ok(smartRels(await S.searchMulti(root, { terms: ['needle'] })) === 'docs/n.md,lib/b.js,src/a.test.ts,src/a.ts', 'akıllı arama kapsamsız: dört dosya');
    ok(smartRels(await S.searchMulti(root, { terms: ['needle'], include: 'src/**', exclude: '*.test.ts' })) === 'src/a.ts', 'akıllı arama kapsama uyar');
    const nm = await S.searchMulti(root, { terms: ['b.js'], include: 'src/**' });
    ok(nm.names.length === 0, 'akıllı aramada dosya adı eşleşmesi de kapsamla süzülür');
    // Uzak (SSH) arama kapsamı: yalnız gezilen dosya adlarını eler
    const { searchRemote } = require('../../electron/remote/ssh-search.cjs');
    const tree = { w: { 'a.ts': 'needle', 'a.test.ts': 'needle', docs: { 'n.md': 'needle' }, lib: { 'b.js': 'needle' } } };
    const D = 0o040000, F = 0o100000;
    const call = async (m, p) => { const n = p.split('/').filter(Boolean).reduce((x, k) => (x ? x[k] : undefined), tree); if (m === 'readdir') return Object.entries(n).map(([filename, v]) => ({ filename, attrs: { mode: typeof v === 'object' ? D : F, size: typeof v === 'string' ? v.length : 0 } })); return Buffer.from(n); };
    const remote = async (o) => (await searchRemote({ call, root: '/w', virtualPath: (p) => p, query: 'needle', ...o })).results.map((h) => h.rel).sort().join(',');
    ok(await remote({}) === 'a.test.ts,a.ts,docs/n.md,lib/b.js', 'uzak arama kapsamsız: dört dosya');
    ok(await remote({ include: '*.ts' }) === 'a.test.ts,a.ts', 'uzak arama dahil *.ts');
    ok(await remote({ include: '**', exclude: '*.test.ts, lib' }) === 'a.ts,docs/n.md', 'uzak arama hariç test ve lib');
    ok(await remote({ include: 7, exclude: { x: 1 } }) === 'a.test.ts,a.ts,docs/n.md,lib/b.js', 'uzak arama: dizge olmayan kapsam yok sayılır');
    const outside = await S.scopeFiles(root, [path.join(root, 'src', 'a.ts')], '../**', '');
    ok(outside.length === 0, 'kök dışına çıkan desen yeni yol üretmez');
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
  console.log(fails ? `${fails} test BAŞARISIZ` : 'tüm testler geçti');
})();
