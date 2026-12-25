// Başarısız test kurtarma döngüsü (G48): src/services/testFix.ts + TestPanel bağlantısı. Çalıştırma: node scripts/tests/test-fix.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const F = await vite.ssrLoadModule('/src/services/testFix.ts');
    ok(F.failSignature(['B test', 'a test', 'b test', ' ']) === 'a test\nb test' && F.failSignature([]) === '', 'imza: sıralı, küçük harf, tekrarsız, boşlar atılır');
    const L = F.createFixLimiter(3);
    const r = [1, 2, 3, 4, 5].map(() => L.attempt('x'));
    ok(r.map((x) => x.n).join() === '1,2,3,4,5' && r.map((x) => x.allowed).join() === 'true,true,true,false,false', 'aynı küme: 3 denemeye izin, sonra durur');
    ok(L.attempt('y').n === 1 && L.attempt('y').n === 2 && L.attempt('x').n === 1, 'küme değişince (ilerleme) sayaç 1\'e döner');
    L.attempt('z'); L.attempt('z'); L.attempt('z'); L.attempt('z');
    const f = L.force('z');
    ok(f.allowed && f.n === 1 && L.attempt('z').n === 2, '"yine de dene" sayacı 1\'e çeker');
    L.reset(); ok(L.attempt('z').n === 1, 'reset');
    ok(L.attempt('').n === 1 && L.attempt('').n === 1, 'boş imza hiç biriktirmez');
    ok(F.MAX_FIX_ATTEMPTS === 3, 'varsayılan sınır 3');
    const out = ['FAIL src/a.test.ts > topla', '  at C:\\p\\tests\\b.spec.tsx:12:3', 'x ./lib/c.test.js:5', 'tests/test_d.py::t FAILED', 'pkg/e_test.go:9: boom', '../dış/f.test.ts', 'src/a.test.ts tekrar', 'g.test.ts', 'h.spec.ts'].join('\n');
    const files = F.testFilesOf(out);
    ok(files.join() === 'src/a.test.ts,C:/p/tests/b.spec.tsx,lib/c.test.js,tests/test_d.py,pkg/e_test.go', 'test dosyaları: Windows/Unix/py/go, "./" atılır, tekrarsız, en çok 5', files.join());
    ok(!F.testFilesOf(out, 20).some((p) => p.includes('..')), '".." içeren yol elenir');
    ok(F.testFilesOf('hiçbir dosya yok').length === 0 && F.testFilesOf('').length === 0, 'dosya yoksa boş');
    ok(F.testFilesOf('x'.repeat(5000) + '.test.ts').length === 0, 'aşırı uzun yol elenir');
    const parts = { instruction: 'Düzelt.', rerun: 'Çalıştır:', filesLabel: 'Dosyalar:', attemptLabel: 'Deneme:' };
    const p = F.buildFixPrompt(parts, 'BAĞLAM', 'npm test', ['a.test.ts'], 2, 3);
    ok(p === 'Düzelt.\nDeneme: 2/3\nDosyalar: a.test.ts\nÇalıştır: npm test\n\nBAĞLAM', 'istem biçimi', p);
    const p2 = F.buildFixPrompt(parts, 'C', '', [], 1, 3);
    ok(p2 === 'Düzelt.\nDeneme: 1/3\n\nC', 'komut/dosya yoksa o satırlar yazılmaz');
    ok(!F.buildFixPrompt(parts, 'C', 'npm test\nrm -rf /\u0007', [], 1, 3).split('\n').some((l) => l.startsWith('rm')), 'komut satır sonu enjeksiyonu: tek satıra indirilir');
  } finally { await vite.close(); }
  const tp = rd('src/components/TestPanel.tsx');
  ok(/fixLimiter\.attempt\(sig\)/.test(tp) && /fixLimiter\.force\(sig\)/.test(tp) && /data-fix-limit/.test(tp) && /run\.command, testFilesOf\(text\)/.test(tp), 'panel: sınır, zorlama, uyarı, komut ve dosyalar istemde');
  ok(/fixLimiter\.reset\(\)/.test(tp), 'testler geçince sayaç sıfırlanır');
  ok(/'agent'\)/.test(tp.slice(tp.indexOf('buildFixPrompt('))), 'ajan kipi (onay/izin kuralları aynen geçerli)');
  const tx = rd('src/i18n/uiTextDev.ts');
  ok(['pnlTestFixRerun', 'pnlTestFixFiles', 'pnlTestFixAttempt', 'pnlTestFixLimit'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\ntest-fix testleri geçti');
})();
