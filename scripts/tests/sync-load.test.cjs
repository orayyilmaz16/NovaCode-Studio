// scripts/sync-load.mjs: yüzdelik ve tavan denetimi (saf işlevler; sunucuyu başlatmaz).
const assert = require("assert");
const path = require("path");
const { pathToFileURL } = require("url");
const ok = (c, m) => { assert.ok(c, m); console.log("ok   " + m); };
(async () => {
  const m = await import(pathToFileURL(path.join(__dirname, "..", "sync-load.mjs")).href);
  ok(m.percentile([], 95) === 0 && m.percentile([5], 95) === 5, "percentile: boş ve tek eleman");
  ok(m.percentile([10, 20, 30, 40, 50, 60, 70, 80, 90, 100], 95) === 100 && m.percentile([10, 20, 30, 40, 50, 60, 70, 80, 90, 100], 50) === 50, "percentile: p50/p95");
  const good = { connectP95: 300, fanoutP95: 20, rssMb: 80, failed: 0, missed: 0 };
  ok(m.violations(good).length === 0, "violations: sağlıklı ölçüm temiz");
  ok(m.violations({ ...good, connectP95: 5000, rssMb: 900, failed: 2, missed: 1 }).length === 4, "violations: bağlantı, bellek, başarısız ve kayıp güncelleme ayrı ayrı yakalanır");
})().catch((e) => { console.error(e); process.exit(1); });
