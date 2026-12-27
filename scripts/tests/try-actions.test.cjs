// "Denemek için tıkla" bağlantıları (src/services/tryActions.ts): yalnız sabit eylem listesi; Markdown/App/WhatsNew bağlantıları.
// Çalışma: node scripts/tests/try-actions.test.cjs
const { appSource } = require('./_app-src.cjs');
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
global.CustomEvent = class { constructor(t, o) { this.type = t; this.detail = o && o.detail; } };
const seen = [];
global.window = { dispatchEvent: (e) => { seen.push(e); return true; } };
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const A = await vite.ssrLoadModule('/src/services/tryActions.ts');
    ok(A.TRY_ACTIONS.every((id) => A.parseTryLink(`nova-try:${id}`) === id), 'listedeki her kimlik çözülür');
    const evil = ['nova-try:', 'nova-try:Palette', 'nova-try:palette ', 'nova-try:palette/x', 'nova-try:palette;rm', 'nova-try:__proto__', 'nova-try:constructor', 'nova-try:toString', 'NOVA-TRY:palette', 'https://x', 'javascript:alert(1)', 'nova-try:' + 'a'.repeat(60), '', null, undefined, 5, {}];
    ok(evil.every((u) => A.parseTryLink(u) === null), 'liste dışı, büyük harf, ek parça, prototip adları, başka şema ve tür hatası → null');
    A.requestTry('palette');
    ok(seen.length === 1 && seen[0].type === 'nova:try' && seen[0].detail === 'palette', 'requestTry olay yayar');
    const md = rd('src/components/Markdown.tsx');
    ok(/const act = parseTryLink\(url\)/.test(md) && /if \(act\) requestTry\(act\)/.test(md) && /\^https:\\\/\\\//.test(md), 'Markdown: https dışarı, nova-try yalnız ayrıştırıcıdan geçerse eyleme gider (başka şema açılmaz)');
    const app = appSource();
    const blk = app.slice(app.indexOf('addEventListener(TRY_EVENT'), app.indexOf('addEventListener(TRY_EVENT') + 50);
    ok(/id === 'palette'/.test(app) && /id === 'snippets'/.test(app) && /id === 'timeline'/.test(app) && /else return;/.test(app) && blk.length > 0, 'App: bilinen kimlikler eşlenir, bilinmeyen sessizce atlanır');
    ok(A.TRY_ACTIONS.every((id) => new RegExp(`id === '${id}'`).test(app)), 'listedeki her eylemin App karşılığı var');
    ok(/addEventListener\(TRY_EVENT, onClose\)/.test(rd('src/components/WhatsNew.tsx')), 'Yenilikler penceresi eylem başlayınca kapanır');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\ntry-actions testleri geçti');
})();
