// src/services/helpLinks.ts: Yardım menüsü wiki kısayolları (BS5) — tr/az Türkçe, diğer diller İngilizce sayfa; sayfalar gerçekten var.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const H = await vite.ssrLoadModule('/src/services/helpLinks.ts');
    ok(H.wikiPath('home', 'tr') === '/wiki' && H.wikiPath('home', 'az') === '/wiki' && H.wikiPath('home', 'en') === '/wiki/Home-EN', 'tr/az Türkçe ana sayfa, diğerleri İngilizce');
    ok(['de', 'ru', 'ar', 'es', 'fr', 'zz', ''].every((l) => H.wikiLang(l) === 'en'), 'bilinmeyen/diğer diller İngilizce');
    const pages = new Set(fs.readdirSync(path.join(root, 'docs/wiki')).map((f) => f.replace(/\.md$/, '')));
    const topics = ['home', 'faq', 'shortcuts', 'privacy'];
    const all = topics.flatMap((tp) => ['tr', 'en'].map((l) => H.wikiPath(tp, l)));
    ok(all.every((p) => p === '/wiki' || pages.has(p.replace('/wiki/', ''))), 'eşlenen her wiki sayfası docs/wiki içinde var');
    ok(all.every((p) => /^\/wiki(\/[A-Za-z0-9-]+)?$/.test(p)), 'yollar yalnız güvenli karakter içerir');
    const m = fs.readFileSync(path.join(root, 'src/services/appMenus.ts'), 'utf8');
    ok(/wikiPath\('home', getUiLang\(\)\)/.test(m) && /wikiPath\('faq', getUiLang\(\)\)/.test(m), 'Yardım menüsünde Wiki ve SSS bağlı');
    console.log(`help-links: ${n} denetim geçti`);
  } finally { await vite.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
