// Akışlı JSON anahtar/değer araması (src/services/jsonStream.ts matchesQuery/searchStream) ve görünüm bağlantısı.
// Çalışma: node scripts/tests/json-stream-search.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const J = await vite.ssrLoadModule('/src/services/jsonStream.ts');
    // Sahte belge: düğüm kimliği start'ta; sayfa boyutu 2
    const doc = { 1: [{ i: 0, key: 'name', kind: 'string', start: 0, end: 0, count: 0, preview: 'Ada Lovelace' }, { i: 1, key: 'tags', kind: 'array', start: 2, end: 2, count: 3 }, { i: 2, key: 'meta', kind: 'object', start: 3, end: 3, count: 1 }],
      2: [{ i: 0, kind: 'string', start: 0, end: 0, count: 0, preview: 'ada-fan' }, { i: 1, kind: 'string', start: 0, end: 0, count: 0, preview: 'other' }, { i: 2, kind: 'number', start: 0, end: 0, count: 0, preview: '42' }],
      3: [{ i: 0, key: 'Adam', kind: 'boolean', start: 0, end: 0, count: 0, preview: 'true' }] };
    const calls = [];
    const fetchPage = async (n, skip) => { calls.push([n.start, skip]); const all = doc[n.start]; const ch = all.slice(skip, skip + 2); return { children: ch, hasMore: skip + 2 < all.length }; };
    const root0 = { path: '$', start: 1, end: 1, kind: 'object', count: 3 };
    let r = await J.searchStream(root0, 'ada', fetchPage, () => false);
    ok(r.hits.length === 3 && JSON.stringify(r.hits.map((h) => h.steps)) === '[["name"],["tags",0],["meta","Adam"]]' && r.hits[0].where === 'value' && r.hits[2].where === 'key' && !r.truncated && r.scanned === 7, 'değer ve anahtar eşleşir (büyük/küçük harf duyarsız), belge sırasıyla', JSON.stringify(r));
    ok(calls.some((c) => c[0] === 1 && c[1] === 2), 'sayfalama: sonraki sayfa istenir');
    r = await J.searchStream(root0, '42', fetchPage, () => false);
    ok(r.hits.length === 1 && r.hits[0].steps.join('/') === 'tags/2', 'sayı değeri bulunur; dizi adımı sayıdır', JSON.stringify(r.hits));
    ok(typeof r.hits[0].steps[1] === 'number', 'dizi adımı number tipinde');
    r = await J.searchStream(root0, 'yok', fetchPage, () => false);
    ok(r.hits.length === 0 && r.scanned === 7 && !r.failed, 'eşleşme yok: taranan sayısı döner');
    ok((await J.searchStream(root0, '  ', fetchPage, () => false)).scanned === 0, 'boş sorgu hiçbir şey taramaz');
    r = await J.searchStream(root0, 'a', fetchPage, () => false, { maxHits: 2, maxScanned: 1e6, maxPages: 100 });
    ok(r.hits.length === 2 && r.truncated, 'eşleşme sınırı: kesilir ve işaretlenir');
    r = await J.searchStream(root0, 'zzz', fetchPage, () => false, { maxHits: 5, maxScanned: 3, maxPages: 100 });
    ok(r.truncated && r.scanned <= 4, 'tarama sınırı');
    r = await J.searchStream(root0, 'zzz', fetchPage, () => false, { maxHits: 5, maxScanned: 1e6, maxPages: 2 });
    ok(r.truncated, 'sayfa sınırı');
    let n = 0;
    r = await J.searchStream(root0, 'a', fetchPage, () => ++n > 1);
    ok(r.hits.length <= 3 && n > 1, 'iptal edilince durur');
    r = await J.searchStream(root0, 'a', async () => null, () => false);
    ok(r.failed && r.hits.length === 0, 'okuma hatası failed olarak bildirilir');
    ok(J.matchesQuery({ key: 'A', kind: 'object', preview: undefined }, 'a') && !J.matchesQuery({ key: 'x', kind: 'object', preview: 'a' }, 'a') && !J.matchesQuery({ key: 'x', kind: 'string' }, ''), 'kapsayıcı önizlemesi aranmaz; boş sorgu eşleşmez');
    const v = fs.readFileSync(path.join(root, 'src/components/JsonStreamView.tsx'), 'utf8');
    ok(/data-json-find/.test(v) && /searchStream\(/.test(v) && /jumpSteps\(r\.hits\[0\]\.steps/.test(v) && /cancelFind/.test(v), 'görünüm: arama girişi, iptal ve yola gitme bağlı');
    const tx = fs.readFileSync(path.join(root, 'src/i18n/uiTextViewExtra.ts'), 'utf8');
    ok(['vxJsFind', 'vxJsFindRes', 'vxJsFindNone', 'vxJsFindPart', 'vxJsFindBusy', 'vxJsFindPrev', 'vxJsFindNext'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\njson-stream-search testleri geçti');
})();
