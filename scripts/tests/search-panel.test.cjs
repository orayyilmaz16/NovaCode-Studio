// Arama paneli testleri: eşleşme kurucu (düz/regex/tam sözcük), geçersiz regex, ilk çizim (sunucu tarafı), son aramalar. Vite SSR ile gerçek .tsx yüklenir.
// Çalıştırma: node scripts/tests/search-panel.test.cjs
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] }, plugins: [(await import('@vitejs/plugin-react')).default()] });
  try {
    const store = new Map();
    globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
    const M = await vite.ssrLoadModule('/src/components/SearchPanel.tsx');
    const SM = await vite.ssrLoadModule('/src/services/searchSmart.ts');
    const m = (q, re, w, c) => SM.buildMatcher(q, re, w, c);
    ok(m('a.b', false, false, false).test('xa.by') && !m('a.b', false, false, false).test('xaxb'), 'düz aramada özel karakterler kaçırılır (a.b ≠ axb)');
    ok(m('(x', false, false, false) instanceof RegExp, 'düz aramada açık parantez regex hatası vermez');
    ok(m('(x', true, false, false) === null, 'geçersiz regex null döner (vurgusuz)');
    ok(m('cat', false, true, false).test('a cat.') && !(() => { const r = m('cat', false, true, false); r.lastIndex = 0; return r.test('concatenate'); })(), 'tam sözcük: cat ≠ concatenate');
    ok(m('Abc', false, false, true).flags.includes('g') && !m('Abc', false, false, true).flags.includes('i'), 'büyük/küçük duyarlıysa i bayrağı yok');
    ok(m('abc', false, false, false).flags.includes('i'), 'duyarsızsa i bayrağı var');

    const React = require('react');
    const { renderToString } = require('react-dom/server');
    const el = (props) => React.createElement(M.SearchPanel, { onOpenResult: () => {}, ...props });
    const noFolder = renderToString(el({ hasFolder: false }));
    ok(noFolder.length > 0, 'klasör yokken panel çizilir');
    const withFolder = renderToString(el({ hasFolder: true }));
    ok(/overflow-x-hidden/.test(withFolder) && /min-w-0/.test(withFolder), 'taşma koruması sınıfları var (overflow-x-hidden, min-w-0)');
    ok(!/mt-1 flex items-center gap-1 bg-nv-input/.test(withFolder), 'eski tek satır sıkışık düzen kalmadı');
    store.set('nova.search.history.v1', JSON.stringify(['useState', 'x', 5, 'a'.repeat(300), 'fetch(']));
    const hist = renderToString(el({ hasFolder: true }));
    ok(hist.includes('useState') && hist.includes('fetch('), 'son aramalar listelenir');
    ok(!hist.includes('a'.repeat(300)) && !/>x</.test(hist), 'çok kısa/çok uzun/geçersiz geçmiş kayıtları elenir');
    // Modlar: kalıcı seçim okunur, mod seçici ve AI düğmesi çizilir; Tam modda değiştir düğmesi vardır
    const exactHtml = renderToString(el({ hasFolder: true }));
    ok(/aria-pressed="true" aria-label="(Tam|Exact)"/.test(exactHtml) && !/aria-pressed="true" aria-label="(AI|Akıllı|Smart)"/.test(exactHtml), 'varsayılan mod Tam (Exact) seçili');
    store.set('nova.search.mode.v1', 'ai');
    const aiHtml = renderToString(el({ hasFolder: true }));
    ok(/Doğal dille sor|Ask in plain words/.test(aiHtml), 'AI modunda doğal dil yer tutucusu görünür');
    ok(!/title="[^"]*(Değiştirme|Replace)[^"]*"[^>]*aria-expanded/.test(aiHtml), 'AI modunda değiştir açma düğmesi yok');
    store.set('nova.search.mode.v1', 'bozuk');
    ok(renderToString(el({ hasFolder: true })).length > 0, 'bozuk mod değeri Tam’a düşer, çökmez');
    store.delete('nova.search.mode.v1');
    store.set('nova.search.history.v1', '{bozuk');
    ok(renderToString(el({ hasFolder: true })).length > 0, 'bozuk geçmiş verisi çökertmez');
  } finally {
    await vite.close();
  }
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm arama paneli testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
