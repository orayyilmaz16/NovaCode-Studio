// scripts/merge-weights.mjs: koşu ağırlıklarının en düşüğü ve parça dengesizliği (saf işlevler + uçtan uca).
const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { pathToFileURL } = require("url");
const ok = (c, m) => { assert.ok(c, m); console.log("ok   " + m); };

(async () => {
  const m = await import(pathToFileURL(path.join(__dirname, "..", "merge-weights.mjs")).href);
  const merged = m.minWeights([{ a: 5, b: 2 }, { a: 3, b: 9, c: 1 }, { a: 4 }]);
  ok(JSON.stringify(merged) === '{"a":3,"b":2,"c":1}', "minWeights: test başına en düşük, adlara göre sıralı");
  const tests = ["t0", "t1", "t2", "t3", "t4", "t5"];
  const truth = { t0: 30, t1: 1, t2: 30, t3: 1, t4: 1, t5: 1 };
  const stale = { t0: 10, t1: 10, t2: 1, t3: 1, t4: 1, t5: 1 };
  ok(m.imbalance(tests, truth, truth, 2) < 0.05, "imbalance: doğru ağırlıkla dağıtım dengeli");
  ok(m.imbalance(tests, stale, truth, 2) > 0.15, "imbalance: eski (yanlış) ağırlıkla ağır testler aynı parçaya düşer, dengesizlik görünür");
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "mw-"));
  try {
    fs.writeFileSync(path.join(d, "a.json"), JSON.stringify(truth));
    fs.writeFileSync(path.join(d, "b.json"), JSON.stringify({ ...truth, t0: 40 }));
    fs.writeFileSync(path.join(d, "cur.json"), JSON.stringify(stale));
    const out = execFileSync(process.execPath, [path.join(__dirname, "..", "merge-weights.mjs"), path.join(d, "a.json"), path.join(d, "b.json"), "--out", path.join(d, "yeni.json"), "--current", path.join(d, "cur.json"), "--parts", "2"], { encoding: "utf8" });
    const r = JSON.parse(out);
    ok(r.tests === 6 && typeof r.imbalance === "number" && JSON.parse(fs.readFileSync(path.join(d, "yeni.json"), "utf8")).t0 === 30, "uçtan uca: en düşük t0=30 yazıldı, JSON özeti basıldı");
    ok(r.update === (r.imbalance > 0.15), "uçtan uca: update = eşik aşımı");
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
})().catch((e) => { console.error(e); process.exit(1); });
