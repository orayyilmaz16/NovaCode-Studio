#!/usr/bin/env node
// Boyut raporu (bilgi): bir klasörün toplam boyutunu iş özetine yazar; taban (scripts/size-baseline.json) varsa ve %5'ten fazla büyüdüyse uyarır.
//   node scripts/size-report.mjs <klasör> --key dist_mb [--label "Web paketi (dist)"]     çıkış her zaman 0 (yalnız ::warning + özet)
// Taban yoksa ya da null ise yalnız ölçer (CI'daki ilk ölçümden sonra tabana yazılır). Bilinçli büyümede tabanı güncelle. Kişisel veri yok.
import { readdirSync, readFileSync, statSync, appendFileSync, existsSync } from "node:fs";
import { join } from "node:path";

/** Klasörün toplam bayt boyutu (sembolik bağları izlemez). */
export function dirBytes(dir) {
  let n = 0;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isSymbolicLink()) continue;
    n += e.isDirectory() ? dirBytes(p) : statSync(p).size;
  }
  return n;
}
/** Ölçüm (MB) ve taban (MB | null) → { mb, base, growth, warn }. Saf, testli. */
export function evaluate(mb, base, tolerance = 0.05) {
  if (!Number.isFinite(base) || base <= 0) return { mb, base: null, growth: null, warn: false };
  const growth = (mb - base) / base;
  return { mb, base, growth, warn: growth > tolerance };
}

function main(argv) {
  const dir = argv.find((a) => !a.startsWith("--") && argv[argv.indexOf(a) - 1] !== "--key" && argv[argv.indexOf(a) - 1] !== "--label");
  const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
  if (!dir || !existsSync(dir)) { console.log(`size-report: klasör yok (${dir || "?"}), atlandı.`); return; }
  const key = opt("--key", ""), label = opt("--label", dir);
  const mb = Math.round((dirBytes(dir) / 1048576) * 10) / 10;
  let base = null;
  try { base = JSON.parse(readFileSync("scripts/size-baseline.json", "utf8"))[key]; } catch { /* taban yok */ }
  const r = evaluate(mb, base);
  const line = `${label}: ${mb} MB${r.base ? ` (taban ${r.base} MB, ${r.growth >= 0 ? "+" : ""}${(r.growth * 100).toFixed(1)}%)` : " (taban yok)"}`;
  console.log(line);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `- ${line}${r.warn ? " ⚠" : ""}\n`);
  if (r.warn) console.log(`::warning title=Boyut büyüdü::${label} tabana göre %${(r.growth * 100).toFixed(1)} büyüdü (${r.base} → ${mb} MB). Bilinçliyse scripts/size-baseline.json'u güncelle.`);
}
if (process.argv[1] && /size-report\.mjs$/.test(process.argv[1].replace(/\\/g, "/"))) main(process.argv.slice(2));
