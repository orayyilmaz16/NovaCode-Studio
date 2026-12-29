// CI test parçalama bütçesi: parça sayısı (ci-cd.yml) ve ağırlıklar (scripts/test-weights.json) birbirine uygun mu?
// Test sayısı/süresi büyüyünce bu test kırılır ve parça sayısını artırmayı hatırlatır (dinamik plan işi PR süresine +15 sn eklerdi).
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");
const ok = (c, m) => { assert.ok(c, m); console.log("ok   " + m); };
(async () => {
  const root = path.join(__dirname, "..", "..");
  const yml = fs.readFileSync(path.join(root, ".github", "workflows", "ci-cd.yml"), "utf8");
  const sm = /shard:\s*\[([\d,\s]+)\]/.exec(yml);
  const shards = sm[1].split(",").map((x) => Number(x.trim())).filter(Boolean);
  const N = shards.length;
  ok(N >= 1 && shards.join() === Array.from({ length: N }, (_, i) => i + 1).join(), `ci-cd.yml: parça listesi 1..${N}`);
  ok(new RegExp(`--shard \\$\\{\\{ matrix\\.shard \\}\\}/${N}\\b`).test(yml), `ci-cd.yml: \`--shard K/${N}\` komutundaki bölen parça sayısıyla aynı`);
  const run = await import(pathToFileURL(path.join(root, "scripts", "run-tests.mjs")).href);
  const W = JSON.parse(fs.readFileSync(path.join(root, "scripts", "test-weights.json"), "utf8"));
  const all = fs.readdirSync(path.join(root, "scripts", "tests")).filter((f) => run.TEST_RE.test(f)).sort();
  const loads = Array.from({ length: N }, (_, i) => run.shardTests(all, { k: i + 1, n: N }, W).reduce((a, t) => a + (W[t] ?? 0), 0));
  const avg = loads.reduce((a, b) => a + b, 0) / N;
  const BUDGET = 130; // saniye (işlemci toplamı); bugün ≈ 95 → parça başına ≈ 45–60 sn duvar saati
  ok(Math.max(...loads) <= BUDGET, `en ağır parça ${Math.max(...loads).toFixed(0)} sn ≤ ${BUDGET} sn bütçe (aşılırsa ci-cd.yml'de shard listesini ve /${N} bölenini artır)`);
  ok((Math.max(...loads) - Math.min(...loads)) / avg <= 0.25, "parçalar arası yük farkı ≤ %25 (aşılırsa npm test -- --write-weights ile yenile)");
})().catch((e) => { console.error(e); process.exit(1); });
