// Önizleme adres doğrulayıcıları (src/services/previewUrl.ts): bilinen durumlar + tohumlu fuzz (değişmezler). Vite SSR ile gerçek .ts çalışır.
const assert = require('assert');
const path = require('path');
const ok = (c, m) => { assert.ok(c, m); console.log('ok   ' + m); };
const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const { safeExternalUrl: ext, safeLocalUrl: loc } = await vite.ssrLoadModule('/src/services/previewUrl.ts');
    ok(ext('https://example.com/a?b=1#c') === 'https://example.com/a?b=1#c' && ext('http://localhost:3000/x') === 'http://localhost:3000/x' && ext('http://127.0.0.1:5173/') === 'http://127.0.0.1:5173/', 'dış bağlantı: https ve döngü adresinde http kabul');
    for (const bad of ['http://example.com/', 'javascript:alert(1)', 'file:///c:/x', 'https://u:p@example.com/', 'https://example.com/\\evil', 'https://exa mple.com/', 'https://example.com/\n', 'data:text/html,<x>', '', 'x'.repeat(2049), 'https://' + 'a'.repeat(2045)])
      assert.strictEqual(ext(bad), null, 'reddedilmeli: ' + JSON.stringify(bad).slice(0, 60));
    ok(true, 'dış bağlantı: kötü girdiler (http, javascript:, file:, kimlik bilgisi, ters bölü, boşluk, satır sonu, uzun) reddedilir');
    const APP = 'http://localhost:5173';
    ok(loc('http://localhost:3000/', APP) === 'http://localhost:3000/' && loc('  http://127.0.0.1:8080/x ', APP) === 'http://127.0.0.1:8080/x', 'yerel sunucu: localhost/127.0.0.1 kabul (boşluk kırpılır)');
    ok(loc('http://localhost:5173/', APP) === null && loc('https://localhost:3000/', APP) === null && loc('http://[::1]:3000/', APP) === null && loc('http://evil.com/', APP) === null && loc('http://localhost.evil.com/', APP) === null && loc('http://user@localhost:3000/', APP) === null, 'yerel sunucu: uygulamanın kendi kökeni, https, [::1], yabancı ve kimlik bilgili adres reddedilir');
    // fuzz
    const r = rng(20261230), pick = (a) => a[Math.floor(r() * a.length)];
    const parts = ['http://', 'https://', 'HTTP://', 'localhost', '127.0.0.1', '[::1]', 'evil.com', '.evil.com', '@', ':', ':3000', ':0', '/', '\\', '..', '%2e', '%00', '#', '?', 'a', ' ', '\n', '\t', '\u0000', 'ğ', 'xn--80ak6aa92e.com', '0x7f.1', '2130706433', '127.1', 'x'.repeat(200)];
    let accE = 0, accL = 0;
    for (let i = 0; i < 8000; i++) {
      let s = ''; for (let k = 0, n = 1 + Math.floor(r() * 6); k < n; k++) s += pick(parts);
      const e = ext(s), l = loc(s, APP);
      if (e !== null) { accE++; const u = new URL(e); assert.ok((u.protocol === 'https:' || (u.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname))) && !u.username && !u.password && !/[\u0000-\u0020\u007f\\]/.test(e) && ext(e) === e, 'dış bağlantı değişmezi: ' + JSON.stringify(s)); }
      if (l !== null) { accL++; const u = new URL(l); assert.ok(u.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(u.hostname) && !u.username && u.origin !== APP && !/[\u0000-\u0020\u007f\\]/.test(l) && loc(l, APP) === l, 'yerel sunucu değişmezi: ' + JSON.stringify(s)); }
    }
    ok(accE > 20 && accL > 20, `fuzz: 8000 girdi, dış ${accE} / yerel ${accL} kabul, değişmezler korundu`);
  } finally { await vite.close(); }
  console.log('\nTüm önizleme adres testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
