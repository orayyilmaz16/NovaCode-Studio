// Gizli değer sezgisi (src/services/secretScan.ts): anahtar/parola/belirteç/özel anahtar/.env izi. Test değerleri parçalı yazılır (sır tarayıcılarına takılmasın).
// Çalıştırma: node scripts/tests/secret-scan.test.cjs
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const S = await vite.ssrLoadModule('/src/services/secretScan.ts');
    const x = (n) => 'A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6'.slice(0, n);
    ok(S.detectSecret('-----BEGIN ' + 'RSA PRIVATE KEY-----\nabc') === 'private-key', 'özel anahtar bloğu');
    ok(S.detectSecret('token: ' + 'gh' + 'p_' + x(30)) !== null && S.detectSecret('gh' + 'p_' + x(30)) === 'token', 'GitHub belirteci');
    ok(S.detectSecret('anahtar ' + 'sk' + '-' + x(24)) === 'token' && S.detectSecret('AK' + 'IA' + 'ABCDEFGHIJKLMNOP') === 'token', 'sk- ve AWS anahtarı');
    ok(S.detectSecret('eyJ' + 'hbGciOiJIUzI1NiJ9.eyJzdWIiOiIx.abcdefgh12') === 'jwt', 'JWT');
    ok(S.detectSecret('pass' + 'word = ' + 'hunter2hunter2') === 'assignment' && S.detectSecret('api_' + 'key: "' + x(12) + '"') === 'assignment', 'parola/anahtar ataması');
    ok(S.detectSecret('DB_HOST=localhost123\nDB_PASS=abcdefgh12') === 'env-file', 'birden çok AD=değer satırı (.env)');
    ok(S.detectSecret('PORT=8080-long') === null, 'tek AD=değer satırı yetmez');
    ok(S.detectSecret('Kodu incele ve hataları bul') === null && S.detectSecret('') === null && S.detectSecret(undefined) === null, 'düz metin/boş: bulgu yok');
    ok(S.detectSecret('password değişkenini nasıl saklarım?') === null && S.detectSecret('token ne demek') === null, 'kelime geçmesi yeterli değil, değer atanmış olmalı');
    ok(S.hasSecret('pass' + 'word=' + 'abcdefghij') === true && S.hasSecret('merhaba') === false, 'hasSecret');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} hata` : '\nsecret-scan testleri geçti');
})();
