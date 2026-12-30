#!/usr/bin/env node
// Kademeli yayın (B1): electron-updater güncelleme bildirimine (latest*.yml / beta*.yml) en üst düzey `stagingPercentage: N` yazar ya da kaldırır.
// electron-updater istemciyi kararlı kullanıcı kimliğine göre yüzdeye alır; yüzde dışındaki istemci o sürümü henüz görmez. 100 = anahtarı kaldır (herkese).
//   node scripts/rollout-yml.mjs <yüzde 1-100> <dosya.yml>...     dosyaları yerinde günceller. Yalnız bu iki satırı değiştirir; sha512/size/url dokunulmaz.
// Gizlilik: yalnız yayın bildirim dosyası, kişisel veri yok. Kural: docs/brain/details/surum-geri-alma.md, ci-cd-yol-haritasi.md B1
import { readFileSync, writeFileSync } from "node:fs";

/** yml metnine yüzde uygular (saf, testli). pct: tam sayı 1-100. */
export function applyStaging(text, pct) {
  if (!Number.isInteger(pct) || pct < 1 || pct > 100) throw new Error(`yüzde 1-100 tam sayı olmalı: ${pct}`);
  const nl = text.includes("\r\n") ? "\r\n" : "\n";
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  if (!lines.some((l) => /^version:\s*\S+/.test(l))) throw new Error("geçerli bir güncelleme bildirimi değil (version satırı yok)");
  const kept = lines.filter((l) => !/^stagingPercentage:/.test(l));
  while (kept.length && kept[kept.length - 1] === "") kept.pop();
  if (pct < 100) kept.push(`stagingPercentage: ${pct}`);
  return kept.join("\n").replace(/\n/g, nl) + nl;
}
/** Mevcut yüzde (yoksa 100). */
export function currentStaging(text) {
  const m = /^stagingPercentage:\s*(\d+)/m.exec(text);
  return m ? Number(m[1]) : 100;
}
function main(argv) {
  const pct = Number(argv[0]), files = argv.slice(1);
  if (!files.length) { console.error("kullanım: rollout-yml.mjs <yüzde> <dosya.yml>..."); process.exit(1); }
  for (const f of files) {
    const before = readFileSync(f, "utf8");
    const out = applyStaging(before, pct);
    writeFileSync(f, out);
    console.log(`${f}: ${currentStaging(before)}% → ${pct}%`);
  }
}
if (process.argv[1] && /rollout-yml\.mjs$/.test(process.argv[1].replace(/\\/g, "/"))) main(process.argv.slice(2));
