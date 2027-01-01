// src/services/securityReport.ts: güvenlik tanı raporu (GV9) — gerçek değerlerden üretilir, kişisel yol/ad içermez.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const R = await vite.ssrLoadModule('/src/services/securityReport.ts');
    const info = { app: '1.2.3', electron: '45.0.0', chrome: '140.0', node: '24.0.0', platform: 'win32', arch: 'x64', prefs: { nodeIntegration: false, contextIsolation: true, sandbox: true, webSecurity: true }, trustedFolders: 3 };
    const csp = "default-src 'self'; script-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; connect-src 'self' ws: wss:";
    const good = R.buildSecurityReport(info, csp);
    ok(/App 1\.2\.3 · Electron 45\.0\.0/.test(good) && /contextIsolation: açık \/ on ✓/.test(good) && /nodeIntegration: kapalı \/ off ✓/.test(good), 'sürümler ve güvenli ayarlar ✓ ile');
    ok(/script-src: 'self' ✓/.test(good) && /object-src: 'none' ✓/.test(good) && /: 3$/.test(good), 'CSP özeti ve güvenilen klasör sayısı');
    const bad = R.buildSecurityReport({ ...info, prefs: { nodeIntegration: true, sandbox: false } }, "script-src 'self' 'unsafe-eval'");
    ok(/nodeIntegration: açık \/ on ⚠/.test(bad) && /sandbox: kapalı \/ off ⚠/.test(bad) && /contextIsolation: bilinmiyor/.test(bad) && /script-src: 'self' 'unsafe-eval' ⚠/.test(bad), 'riskli/bilinmeyen değer ⚠ ve "bilinmiyor" (sabit iddia yok)');
    ok(/CSP: yok \/ missing ⚠/.test(R.buildSecurityReport(info, '')), 'CSP yoksa uyarı');
    ok(!/[A-Za-z]:\\|\/Users\/|\/home\//.test(good + bad), 'rapor yol içermez');
    const ipc = fs.readFileSync(path.join(root, 'electron/app/shell-ipc.cjs'), 'utf8');
    const h = /app:securityInfo[\s\S]*?catch \{ return null; \}/.exec(ipc)[0];
    ok(/fromMain\(e\)/.test(h) && /getLastWebPreferences\(\)/.test(h) && /folders\.length/.test(h) && !/\.key|\.label|homedir|userData/.test(h), 'IPC yalnız ana pencereye, gerçek tercihleri okur, klasör adı/yol vermez');
    console.log(`security-report: ${n} denetim geçti`);
  } finally { await vite.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
