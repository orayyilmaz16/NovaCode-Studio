// scripts/karar.mjs: karar günlüğü arama ve yol eşleme (saf işlevler) + gerçek günlükte duman testi.
const path = require('path');
const { pathToFileURL } = require('url');
const root = path.join(__dirname, '..', '..');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };
(async () => {
  const K = await import(pathToFileURL(path.join(root, 'scripts', 'karar.mjs')).href);
  const txt = '# Karar günlüğü\n\n## 01.01.2026 — Egress engelleme\nhızlı kapı `electron/ai/ai.cjs` ve electron/workspace/preview.cjs\n\n## 02.01.2026 — Başka\nalakasız\n';
  const e = K.parseEntries(txt, 'x.md');
  ok(e.length === 2 && e[0].title.startsWith('01.01.2026') && e[0].source === 'x.md', 'parseEntries: ## girdilerine böler');
  ok(K.search(e, 'EGRESS kapı').length === 1 && K.search(e, 'egress yok').length === 0 && K.search(e, '').length === 0, 'search: tüm kelimeler, büyük/küçük harf yok sayılır, boş sorgu boş');
  ok(K.byPath(e, 'electron/ai/ai.cjs').length === 1 && K.byPath(e, './electron/workspace/other.cjs').length === 1 && K.byPath(e, 'src/x.ts').length === 0, 'byPath: tam yol ya da 2+ düzey üst klasör; "electron/" tek başına eşlemez');
  const all = K.loadEntries(root);
  ok(all.length > 20 && K.search(all, 'harden-runner').length >= 1, 'gerçek günlük: arşiv dahil yüklenir ve aranır (' + all.length + ' girdi)');
  ok(K.watchers(root, 'electron/workspace/preview.cjs').includes('preview'), 'watchers: dosyayı izleyen aksiyon bulunur');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
