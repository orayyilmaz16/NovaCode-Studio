// Test çıktısı ayrıştırma testleri (src/services/testParse.ts): runner özetleri, canlı test satırları, hata ayrıntısı, nihai özet.
// Çalıştırma: node scripts/tests/testparse.test.cjs
const fs = require('fs');
const path = require('path');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

(async () => {
  // TypeScript 7'nin JS API'si yok: modül Vite'ın dönüştürücüsüyle (oxc) JS'e çevrilip yüklenir.
  const file = path.join(__dirname, '..', '..', 'src', 'services', 'testParse.ts');
  const { transformWithOxc } = await import('vite');
  const out = await transformWithOxc(fs.readFileSync(file, 'utf8'), file, { lang: 'ts' });
  const m = await import('data:text/javascript;base64,' + Buffer.from(out.code).toString('base64'));
  const { parseTestOutput, liveTests, countLive, failureSnippet, finalSummary, isTestTask, stripAnsi } = m;
  const eq = (a, b, msg) => ok(JSON.stringify(a) === JSON.stringify(b), msg, `\n   beklenen: ${JSON.stringify(b)}\n   gelen   : ${JSON.stringify(a)}`);

  // 1) Runner özetleri
  const node = 'ℹ tests 6\nℹ pass 5\nℹ fail 1\nℹ skipped 0\nℹ duration_ms 123.4\n';
  const n = parseTestOutput(node);
  ok(n && n.runner === 'node' && n.passed === 5 && n.failed === 1 && n.total === 6, 'node test runner özeti');
  const j = parseTestOutput('Tests:       1 failed, 2 skipped, 5 passed, 8 total\nTime:        1.234 s\n');
  ok(j && j.runner === 'jest' && j.passed === 5 && j.failed === 1 && j.skipped === 2 && j.total === 8, 'jest özeti');
  const v = parseTestOutput('   Tests  1 failed | 5 passed | 1 skipped (7)\n   Duration  1.23s\n');
  ok(v && v.runner === 'vitest' && v.total === 7, 'vitest özeti');
  const p = parseTestOutput('=== 1 failed, 5 passed, 2 skipped in 0.12s ===');
  ok(p && p.runner === 'pytest' && p.failed === 1 && p.passed === 5 && p.skipped === 2, 'pytest özeti');
  ok(parseTestOutput('merhaba dünya') === null, 'özet satırı yoksa null');

  // 2) ANSI temizliği
  eq(stripAnsi('\u001b[32m✔\u001b[0m geçti'), '✔ geçti', 'ANSI renk kodları temizlenir');

  // 3) Canlı test satırları
  const spec = '✔ toplama (1.2ms)\n✖ çıkarma (0.4ms)\n  AssertionError: 1 !== 2\n    at line 3\n﹣ atlanan # SKIP\n✔ çarpma\n';
  const t1 = liveTests(spec);
  eq(t1.map((x) => `${x.status}:${x.name}`), ['pass:toplama', 'fail:çıkarma', 'pass:çarpma'], 'spec biçimi: ad, süre kuyruğu atılır');
  const t2 = liveTests('ok   birinci\nok   ikinci\nFAIL üçüncü\n');
  eq(t2.map((x) => x.status), ['pass', 'pass', 'fail'], 'deponun kendi "ok   / FAIL" biçimi');
  const t3 = liveTests('ok 1 - aaa\nnot ok 2 - bbb\nok 3 - ccc # SKIP gerekçe\n');
  eq(t3.map((x) => `${x.status}:${x.name}`), ['pass:aaa', 'fail:bbb', 'skip:ccc'], 'TAP biçimi (+ # SKIP)');
  const t4 = liveTests('tests/a.py::test_x PASSED  [ 50%]\ntests/a.py::test_y FAILED [100%]\nFAILED tests/a.py::test_y - assert 1 == 2\n');
  eq(t4.map((x) => `${x.status}:${x.name}`), ['pass:tests/a.py::test_x', 'fail:tests/a.py::test_y'], 'pytest: satır ve özet tekrarı tek test');
  const t5 = liveTests('✔ a - b durumu\n');
  eq(t5.map((x) => x.name), ['a - b durumu'], 'adı içinde " - " geçen test kesilmez');
  eq(liveTests('ok to proceed\nokay\n').length, 0, '"ok to proceed" gibi düz cümleler test sayılmaz');
  eq(countLive(t1), { passed: 2, failed: 1, skipped: 0 }, 'canlı sayaçlar');
  const dup = liveTests('✔ xx\n✖ xx\n');
  eq(dup.map((x) => x.status), ['fail'], 'aynı ad tekrar ederse son durum geçerli');
  ok(liveTests(Array.from({ length: 2500 }, (_, i) => `✔ t${i}`).join('\n')).length === 2000, 'en çok 2000 test izlenir');

  // 4) Hata ayrıntısı
  const sn = failureSnippet(spec, 'çıkarma');
  ok(/AssertionError: 1 !== 2/.test(sn) && /at line 3/.test(sn), 'hata ayrıntısı altındaki satırlardan alınır', sn);
  ok(!/çarpma/.test(sn), 'ayrıntı sonraki test satırında biter');
  eq(failureSnippet(spec, 'yok'), '', 'olmayan test için boş ayrıntı');
  const long = '✖ uzun\n' + Array.from({ length: 40 }, (_, i) => `satır ${i}`).join('\n');
  ok(failureSnippet(long, 'uzun').split('\n').length <= 16, 'ayrıntı en çok 16 satır');

  // 5) Nihai özet
  const f1 = finalSummary('ok   aa\nFAIL bb\n', 1);
  ok(f1.runner === 'generic' && f1.passed === 1 && f1.failed === 1 && f1.failures[0] === 'bb' && !f1.crashed, 'runner özeti yoksa satırlardan özet');
  const f2 = finalSummary('Error: Cannot find module x\n', 1);
  ok(f2.crashed === true && f2.failed === 0, 'çıkış kodu ≠ 0 ve test satırı yoksa çökme');
  const f3 = finalSummary('ok   aa\n', 0);
  ok(!f3.crashed && f3.passed === 1, 'başarılı koşu çökme değildir');
  const f4 = finalSummary(node, 1);
  ok(f4.runner === 'node' && f4.failed === 1 && !f4.crashed, 'runner özeti varsa o kullanılır');

  // 6) Görev adı
  ok(isTestTask('npm run test') && isTestTask('npm run test:unit') && isTestTask('npm run e2e') && !isTestTask('npm run build'), 'test görevi adı kuralı');

  console.log(fails ? `\n${fails} test başarısız` : '\ntüm test çıktısı ayrıştırma testleri geçti');
})();
