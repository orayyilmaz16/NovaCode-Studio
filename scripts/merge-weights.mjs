#!/usr/bin/env node
// Test ağırlıklarını (scripts/test-weights.json) birkaç koşunun EN DÜŞÜĞÜ olarak birleştirir ve mevcut parça dengesini ölçer.
//   node scripts/merge-weights.mjs a.json b.json c.json --out yeni.json [--current scripts/test-weights.json] [--parts 3] [--threshold 0.15]
// Çıktı (stdout, tek satır JSON): { imbalance, update }. `imbalance`: MEVCUT ağırlıkla dağıtılan parçaların GERÇEK (yeni) yüklerindeki
// (en yüklü − en hafif) / ortalama. `update` = imbalance eşiği aşarsa true (iş akışı yalnız o zaman PR açar; gereksiz gürültü olmasın).
// En düşük değer alınır: gürültülü bir koşu (disk/CPU gecikmesi) ağırlığı şişirmesin. Kişisel veri yok.
import { readFileSync, writeFileSync } from "node:fs";
import { shardTests } from "./run-tests.mjs";

/** Koşu ağırlıklarını test başına en düşüğe indirger. Saf, testli. */
export function minWeights(runs) {
  const out = {};
  for (const r of runs) for (const [k, v] of Object.entries(r)) if (Number.isFinite(v)) out[k] = Math.min(out[k] ?? Infinity, v);
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
}
/** `assign` ağırlığıyla n parçaya bölünen testlerin `truth` ağırlığıyla yük dengesizliği: (max − min) / ortalama. Saf, testli. */
export function imbalance(tests, assign, truth, n = 3) {
  const loads = Array.from({ length: n }, (_, i) => shardTests(tests, { k: i + 1, n }, assign).reduce((a, t) => a + (truth[t] ?? 0), 0));
  const avg = loads.reduce((a, b) => a + b, 0) / n;
  return avg ? (Math.max(...loads) - Math.min(...loads)) / avg : 0;
}

function main(argv) {
  const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
  const out = opt("--out"), cur = opt("--current", "scripts/test-weights.json");
  const n = Number(opt("--parts", 3)), th = Number(opt("--threshold", 0.15));
  const skip = new Set(["--out", "--current", "--parts", "--threshold"].flatMap((k) => { const i = argv.indexOf(k); return i >= 0 ? [i, i + 1] : []; }));
  const ins = argv.filter((_, i) => !skip.has(i));
  if (!out || !ins.length) { console.error("kullanım: merge-weights.mjs <koşu1.json> [...] --out <yeni.json> [--current <mevcut.json>]"); process.exit(2); }
  const merged = minWeights(ins.map((f) => JSON.parse(readFileSync(f, "utf8"))));
  let current = {};
  try { current = JSON.parse(readFileSync(cur, "utf8")); } catch { /* mevcut yok: her şey yeni */ }
  const imb = imbalance(Object.keys(merged), current, merged, n);
  writeFileSync(out, JSON.stringify(merged, null, 1) + "\n");
  console.log(JSON.stringify({ imbalance: Math.round(imb * 1000) / 1000, update: imb > th, tests: Object.keys(merged).length }));
}
if (process.argv[1] && /merge-weights\.mjs$/.test(process.argv[1].replace(/\\/g, "/"))) main(process.argv.slice(2));
