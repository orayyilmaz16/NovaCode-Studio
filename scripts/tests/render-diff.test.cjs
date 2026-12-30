// scripts/render-bench.mjs diffTable: PR yorumu için tabana göre fark tablosu (saf işlev).
const assert = require("assert");
const path = require("path");
const { pathToFileURL } = require("url");
const ok = (c, m) => { assert.ok(c, m); console.log("ok   " + m); };
(async () => {
  const { diffTable } = await import(pathToFileURL(path.join(__dirname, "..", "render-bench.mjs")).href);
  let md = diffTable({ a: 10, b: 5, c: 1 }, { a: 10, b: 3 }, { a: 100, b: 100, c: 1 });
  ok(md.startsWith("<!-- nova-render-bench -->") && md.includes("| b | 3 | 5 | +2 | 100 |") && !md.includes("| a |"), "değişmeyen ve tavandan uzak satır yazılmaz, işaretli başlık var");
  ok(md.includes("| c | — | 1 | yeni | 1 ⚠ |"), "yeni metrik ve tavana yakın satır ⚠ ile gösterilir");
  md = diffTable({ a: 1 }, { a: 1 }, { a: 100 });
  ok(md.includes("Tabana göre değişiklik yok"), "fark yoksa kısa not");
  ok(diffTable({ a: 4 }, { a: 5 }, { a: 100 }).includes("| a | 5 | 4 | -1 |"), "azalma eksi işaretli");
})().catch((e) => { console.error(e); process.exit(1); });
