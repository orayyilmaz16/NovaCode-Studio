// Port → uygulama içi önizleme (src/services/ports.ts, PortsPanel, App, Preview): olay, yerel adres süzgeci, arayüz bağlantıları.
// Çalışma: node scripts/tests/port-preview.test.cjs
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
    const P = await vite.ssrLoadModule('/src/services/ports.ts');
    ok(P.PREVIEW_URL_EVENT === 'nova:preview-url', 'olay adı sabit');
    P.requestPreviewUrl(5173);
    ok(seen.length === 1 && seen[0].type === 'nova:preview-url' && seen[0].detail === 'http://localhost:5173', 'istek: yalnız localhost + port adresi taşır');
    P.requestPreviewUrl(0); P.requestPreviewUrl(70000); P.requestPreviewUrl(1.5);
    ok(seen.slice(1).every((e) => e.detail === 'http://localhost'), 'geçersiz portta düz localhost (dış adres üretilemez)');
    const app = appSource();
    const m = /http:\\\/\\\/localhost\(:\\d\{1,5\}\)\?\$/.test(app);
    ok(m && /addEventListener\(PREVIEW_URL_EVENT/.test(app) && /setShowRightPanel\('preview'\)/.test(app), 'App: yalnız http://localhost[:port] kabul eder, sağ paneli önizlemeye alır');
    const re = /^http:\/\/localhost(:\d{1,5})?$/;
    ok(re.test('http://localhost:3000') && re.test('http://localhost') && !re.test('http://evil.com') && !re.test('http://localhost.evil.com') && !re.test('http://localhost:3000/x') && !re.test('https://localhost:1') && !re.test('http://localhost@evil.com'), 'süzgeç deseni dış adresleri, alt alan ve @ hilesini reddeder');
    const pv = rd('src/components/Preview.tsx');
    ok(/openRequest\?\.n\]/.test(pv) && /safeLocalUrl\(raw\)/.test(pv), 'Preview: istek her seferinde safeLocalUrl ile yeniden doğrulanır');
    const pp = rd('src/components/PortsPanel.tsx');
    ok(/requestPreviewUrl\(r\.port\)/.test(pp) && /data-port-preview/.test(pp) && /aria-label=\{`\$\{t\('portsPreview'\)\}: \$\{r\.port\}`\}/.test(pp), 'PortsPanel: önizleme düğmesi adlı ve port numarası belirtilir');
    const tx = rd('src/i18n/uiTextEditor.ts'); const i = tx.indexOf('  portsPreview: {'); const blk = i < 0 ? '' : tx.slice(i, tx.indexOf('\n  },', i));
    ok(['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(blk)), 'portsPreview 8 dilde');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\nport-preview testleri geçti');
})();
