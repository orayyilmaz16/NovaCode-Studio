// src/services/savedSearches.ts: kayıtlı aramalar (GZ6).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const S = await vite.ssrLoadModule('/src/services/savedSearches.ts');
    const a = S.sanitizeSaved({ name: ' TODO ara ', query: 'TODO|FIXME', regex: true, include: 'src/**', exclude: 'dist', evil: 'x' });
    ok(a && a.name === 'TODO ara' && a.regex === true && a.caseSensitive === false && a.include === 'src/**' && !('evil' in a), 'kayıt temizlenir: ad kırpılır, bilinmeyen alan atılır');
    ok(S.sanitizeSaved({ name: '', query: 'x' }) === null && S.sanitizeSaved({ name: 'a', query: '  ' }) === null && S.sanitizeSaved(null) === null && S.sanitizeSaved('x') === null, 'boş ad/sorgu ve geçersiz tür reddedilir');
    ok(S.sanitizeSaved({ name: 'a\u0000b', query: 'x\ny' }).query === 'x y', 'denetim karakterleri boşluğa çevrilir');
    ok(S.sanitizeSaved({ name: 'x'.repeat(100), query: 'q'.repeat(500) }).name.length === 40 && S.sanitizeSaved({ name: 'x', query: 'q'.repeat(500) }).query.length === 200, 'uzunluk sınırları 40/200');
    let l = [];
    for (let i = 0; i < 25; i++) l = S.upsert(l, { name: 'a' + i, query: 'q' + i, caseSensitive: false, regex: false, wholeWord: false, include: '', exclude: '' });
    ok(l.length === S.MAX_SAVED && l[0].name === 'a24' && !l.some((x) => x.name === 'a0'), 'en çok 20, yeni başta, en eski düşer');
    l = S.upsert(l, { ...l[5], name: 'A10', query: 'yeni' });
    ok(l.filter((x) => x.name.toLowerCase() === 'a10').length === 1 && l[0].query === 'yeni', 'aynı ad (büyük/küçük harf duyarsız) güncellenir, çoğalmaz');
    ok(S.removeByName(l, 'A10').length === l.length - 1, 'silme');
    ok(S.sanitizeList([{ name: 'a', query: 'x' }, { name: 'A', query: 'y' }, 5, null]).length === 1, 'yinelenen ad ve bozuk öğe listeden atılır');
    const keys = JSON.parse(fs.readFileSync(path.join(root, 'scripts/storage-keys.json'), 'utf8'));
    ok(keys['nova.search.saved.v1']?.tur === 'icerik', 'depo anahtarı içerik sınıfında (yerel, KVKK)');
    const sp = fs.readFileSync(path.join(root, 'src/components/SearchPanel.tsx'), 'utf8');
    ok(/mode === 'exact' && <SavedSearchMenu/.test(sp) && /setInc\(sv\.include\)/.test(sp) && /setPreset\(null\)/.test(sp), 'arama panelinde menü bağlı; uygulayınca önayar sıfırlanır');
    console.log(`saved-searches: ${n} denetim geçti`);
  } finally { await vite.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
