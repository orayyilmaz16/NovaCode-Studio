#!/usr/bin/env node
// Kasa sağlık skoru zaman serisi (KASA-YOL-HARITASI S1): skoru hesaplar; --kaydet haftada bir satır ekler (aynı ISO haftaya ikinci satır yazılmaz).
//   node scripts/kasa-skor.mjs            skoru ve hedefi (≥ 95) yazar
//   node scripts/kasa-skor.mjs --kaydet   docs/brain/details/kasa-skor-serisi.md dosyasına haftalık satır ekler
// Skor düşüşü bilgidir, kapı değildir (çıkış kodu 0). Yalnız yerel dosya okur/yazar, ağa çıkmaz.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { health, healthScore } from "./vault.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const TARGET = 95;
export const FILE = "docs/brain/details/kasa-skor-serisi.md";
export const isoWeek = (d) => { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); const y = t.getUTCFullYear(); return `${y}-H${String(Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7)).padStart(2, "0")}`; };
const ddmmyyyy = (d) => `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
const HEAD = `---\ntype: ayrinti\nparent: obsidian\nstatus: güncel\npurpose: Kasa sağlık skorunun haftalık zaman serisi (hedef ≥ 95); npm run kasa:skor -- --kaydet ekler\n---\n# Kasa skoru zaman serisi\n\n> Üst aksiyon: [[actions/obsidian|obsidian]]. Yol haritası: [[KASA-YOL-HARITASI]]; haftalık rapor: [[brain/AUDIT|AUDIT]]. Hedef **≥ ${TARGET}**. Düşüş bilgidir, kapı değildir. \`npm run kasa:skor -- --kaydet\` haftada bir satır ekler (otomatik değil; kasa-bekçi raporuyla birlikte çalıştır).\n\n| Hafta | Tarih | Skor | Ceza nedenleri |\n|---|---|---|---|\n`;
/** Saf: mevcut metne bu haftanın satırını ekler (varsa dokunmaz) → { text, added, prev }. */
export function addRow(text, now, score, parts) {
  const base = text && text.includes("| Hafta |") ? text.replace(/\r\n/g, "\n") : HEAD;
  const wk = isoWeek(now);
  if (base.includes(`| ${wk} |`)) return { text: base, added: false, prev: null };
  const prevM = [...base.matchAll(/^\| \d{4}-H\d{2} \| [^|]+ \| (\d+) \|/gm)].pop();
  const why = parts.length ? parts.map(([k, p]) => `${k} −${p}`).join(", ") : "—";
  return { text: `${base.replace(/\n*$/, "\n")}| ${wk} | ${ddmmyyyy(now)} | ${score} | ${why.replace(/\|/g, "/")} |\n`, added: true, prev: prevM ? Number(prevM[1]) : null };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { score, parts } = healthScore(health(ROOT));
  console.log(`Kasa skoru: ${score}/100 (hedef ≥ ${TARGET})${score < TARGET ? " · hedefin altında: " + parts.map(([k, p]) => `${k} −${p}`).join(", ") : ""}`);
  if (process.argv.includes("--kaydet")) {
    const f = join(ROOT, FILE);
    const r = addRow(existsSync(f) ? readFileSync(f, "utf8") : "", new Date(), score, parts);
    if (r.added) { writeFileSync(f, r.text); console.log(`${FILE}: satır eklendi${r.prev !== null && score < r.prev ? ` (UYARI: önceki ${r.prev}, skor düştü)` : ""}.`); } else console.log("Bu hafta zaten kayıtlı.");
  }
}
