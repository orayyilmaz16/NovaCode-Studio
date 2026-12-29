// memory-soak.mjs saf yardımcıları: büyüme hesabı ve tavan denetimi. Tarayıcı gerektirmez.
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const m = await import(pathToFileURL(path.join(__dirname, '..', 'memory-soak.mjs')).href);
  let n = 0;
  const ok = (c, msg) => { assert.ok(c, msg); n++; };
  const g = m.growth({ heap: 10 * 1048576, nodes: 1000, listeners: 300 }, { heap: 10 * 1048576 + 512 * 1024, nodes: 1020, listeners: 301 });
  ok(g.heap_kb === 512 && g.nodes === 20 && g.listeners === 1, 'büyüme: yığın KB, düğüm ve dinleyici farkı');
  ok(m.overLimits(g).length === 0, 'ölçülen normal büyüme tavan içinde');
  const leak = m.overLimits({ heap_kb: 5000, nodes: 700, listeners: 31 });
  ok(leak.length === 3 && leak.map((x) => x.key).join() === 'heap_kb,nodes,listeners', 'sızıntı gibi büyüme üç metrikte de yakalanır');
  ok(m.overLimits({ heap_kb: m.LIMITS.heap_kb, nodes: 0, listeners: 0 }).length === 0, 'tavana eşit değer geçer');
  ok(m.LIMITS.heap_kb > 363 && m.LIMITS.nodes > 28 && m.LIMITS.listeners > 1, 'tavanlar ölçülen gerçek büyümenin üstünde (yanlış alarm yok)');
  ok(m.overLimits({ heap_kb: -5, nodes: -1, listeners: 0 }).length === 0, 'küçülme (negatif büyüme) sorun değil');
  console.log(`memory-soak: ${n} denetim geçti`);
})().catch((e) => { console.error(e); process.exit(1); });
