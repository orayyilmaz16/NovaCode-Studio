// Test koşusu ekran okuyucu duyuruları (src/services/testAnnounce.ts) ve testRunStore bağı.
// Çalışma: node scripts/tests/test-announce.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const A = await vite.ssrLoadModule('/src/services/testAnnounce.ts');
    const jest = 'Tests:       1 failed, 4 passed, 5 total\nTest Suites: 1 failed, 1 total\n';
    const vitestPass = ' Test Files  1 passed (1)\n      Tests  7 passed (7)\n';
    const s = A.startAnnouncement('npm test ' + 'x'.repeat(100));
    ok(s.key === 'anTestStart' && s.vars.name.length === 60 && !s.assertive, 'başlama: etiket 60 karaktere kısaltılır, nazik duyuru');
    const f = A.exitAnnouncement(jest, { code: 1, cancelled: false });
    ok(f.key === 'anTestFail' && f.vars.f === '1' && f.vars.n === '5' && f.assertive, 'kırık test: "1 / 5" ve acil (assertive)', JSON.stringify(f));
    const p = A.exitAnnouncement(vitestPass, { code: 0, cancelled: false });
    ok(p.key === 'anTestPass' && p.vars.n === '7' && !p.assertive, 'geçti: toplam sayı, nazik', JSON.stringify(p));
    const c = A.exitAnnouncement('', { code: 0, cancelled: true });
    ok(c.key === 'anTestCancelled' && !c.assertive, 'iptal: durduruldu (hata değil)');
    const x = A.exitAnnouncement('Segmentation fault', { code: 139, cancelled: false });
    ok(x.key === 'anTestCrashed' && x.vars.c === '139' && x.assertive, 'çıkış ≠ 0 ve test sayısı yok: çöktü + çıkış kodu');
    const n = A.exitAnnouncement('hiçbir şey', { code: 0, cancelled: false });
    ok(n.key === 'anTestPassNoCount', 'çıkış 0 ve sayı yoksa sayısız "geçti"');
    const e = A.exitAnnouncement('', { code: 0, cancelled: false, error: 'spawn-failed' });
    ok(e.key === 'anTestCrashed', 'çıkış 0 olsa da başlatma hatası varsa çöktü sayılır');
    ok(!JSON.stringify(f).includes('Suites') && !JSON.stringify(x).includes('Segmentation'), 'duyuru metni test çıktısını/hata satırını içermez (yalnız sayılar)');
    const store = fs.readFileSync(path.join(root, 'src/services/testRunStore.ts'), 'utf8');
    ok(/say\(exitAnnouncement\(state\.raw/.test(store) && /if \(!state\.watch\) say\(startAnnouncement/.test(store), 'testRunStore: bitişte her zaman, başlamada yalnız izleme kapalıyken duyurur');
    const tr = fs.readFileSync(path.join(root, 'src/i18n/uiTextHelp.ts'), 'utf8');
    for (const k of ['anTestStart', 'anTestPass', 'anTestPassNoCount', 'anTestFail', 'anTestCrashed', 'anTestCancelled']) {
      const i = tr.indexOf(`${k}:`); const blk = i < 0 ? '' : tr.slice(i, i + 1500);
      ok(['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(blk.slice(0, blk.search(/\n\s*\},?\s*\n/) > 0 ? blk.search(/\n\s*\},?\s*\n/) : blk.length))), `${k}: 8 dil tam`);
    }
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\ntest-announce testleri geçti');
})();
