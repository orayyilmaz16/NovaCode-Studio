// render-bench.mjs saf yardımcıları: tavan hesabı, düzleştirme, bütçe aşımı, kanca kaynağı. Tarayıcı gerektirmez.
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const m = await import(pathToFileURL(path.join(__dirname, '..', 'render-bench.mjs')).href);
  let n = 0;
  const ok = (c, msg) => { assert.ok(c, msg); n++; };
  ok(m.ceilingOf(100, 'sidebar_renders') === 160, 'çizim tavanı 1,5x + 10');
  ok(m.ceilingOf(0, 'idle_renders') === 10, 'sıfır ölçümde bile gürültü payı');
  ok(m.ceilingOf(1000, 'startup_js_kb') === 1270, 'JS tavanı 1,25x + 20');
  const flat = m.flatten({ startup: { js_kb: 500 }, scenarios: { load: { commits: 2, renders: 30 }, typing: { skipped: 'x' }, idle: { commits: 0, renders: 0 } } });
  ok(flat.load_renders === 30 && flat.load_commits === 2, 'senaryo metrikleri düzleşir');
  ok(!('typing_renders' in flat), 'atlanan senaryo metrik üretmez');
  ok(flat.startup_js_kb === 500 && flat.idle_renders === 0, 'başlangıç JS ve sıfır değerler korunur');
  const bad = m.overBudget({ a: 11, b: 5, c: 9 }, { a: 10, b: 5, z: 1 });
  ok(bad.length === 1 && bad[0].key === 'a' && bad[0].value === 11, 'yalnız tavanı aşan raporlanır; eşit değer geçer, ölçülmeyen tavan atlanır');
  const top = m.topOf({ x: 1, y: 5, z: 5, w: 2 }, 3);
  ok(top.length === 3 && top[0][0] === 'y' && top[1][0] === 'z', 'çizim sayısına göre azalan, eşitlikte ada göre');
  ok(/__REACT_DEVTOOLS_GLOBAL_HOOK__/.test(m.HOOK_SOURCE) && /onCommitFiberRoot/.test(m.HOOK_SOURCE), 'kanca kaynağı DevTools arayüzünü uygular');
  ok(!/https?:\/\//.test(m.HOOK_SOURCE), 'kanca dış adres içermez');
  new Function(m.HOOK_SOURCE.replace(/window/g, 'globalThis'));
  ok(true, 'kanca kaynağı geçerli JS');
  console.log(`render-bench: ${n} denetim geçti`);
})().catch((e) => { console.error(e); process.exit(1); });
