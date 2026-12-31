// scripts/coverage-report.mjs saf işlevleri: V8 aralıklarını bayt maskesine uygular, özetler (E4).
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
(async () => {
  const { applyRanges, summarize } = await import(pathToFileURL(path.join(__dirname, '..', 'coverage-report.mjs')).href);
  let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
  const m = new Uint8Array(10);
  applyRanges(m, [{ ranges: [{ startOffset: 0, endOffset: 10, count: 1 }, { startOffset: 4, endOffset: 7, count: 0 }] }]);
  ok(Array.from(m).join('') === '1111000111', 'iç içe aralık: dış kapsanan, iç kapsanmayan');
  const big = new Uint8Array(4);
  applyRanges(big, [{ ranges: [{ startOffset: 2, endOffset: 99, count: 3 }] }]);
  ok(Array.from(big).join('') === '0011', 'dosya sonunu aşan aralık kırpılır');
  const s = summarize({ 'a.cjs': new Uint8Array([1, 1, 1, 1]), 'b.cjs': new Uint8Array([0, 0, 1, 1]), 'c.cjs': new Uint8Array([0, 0, 0, 0]) });
  ok(s.rows[0].file === 'c.cjs' && s.rows[0].pct === 0, 'en düşük kapsam başta');
  ok(s.total === 12 && s.covered === 6 && Math.round(s.pct) === 50, 'toplam bayt ve yüzde');
  ok(summarize({}).pct === 100, 'boş girdi %100 (bölme hatası yok)');
  console.log(`coverage-report: ${n} denetim geçti`);
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
