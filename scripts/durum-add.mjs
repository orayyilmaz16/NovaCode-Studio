#!/usr/bin/env node
// AGENT.md Durum notu ekler: durum.d/<zaman>-<ad>-<4hane>.md (AGENT.md'ye elle yazılmaz; blok `npm run docs:sync` ile güncellenir).
//   npm run durum:add -- --slug kisa-ad --text "Ne yapıldı, ne DENENMEDİ, açık iş" [--area mcp,ui-design] [--dogrula "dosya:yol; içerir:yol=metin; yok:yol"]
// --dogrula: `Açık: …` maddesinin kendiliğinden doğrulanması için koşullar (scripts/open-items.mjs); sağlanınca `npm run durum:dogrula -- --kapat` maddeyi kapatır.
// --area: ilgili aksiyon(lar) (docs/brain/actions/<ad>.md). Nota görünmez <!-- alan: … --> olarak yazılır; kasa dizini (scripts/vault.mjs)
// notu tahmin yerine bu aksiyonlara bağlar. Bilinmeyen ad hatadır (yazım yanlışı sessizce kaybolmasın).
// Tarih (GG.AA.YYYY) başa otomatik eklenir. En eski notlar DURUM_KEEP üstünde silinir; açık maddeli (`Açık: …`) notlar DURUM_HARD_MAX'e kadar korunur.
import { mkdirSync, writeFileSync, existsSync, readdirSync, readFileSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { randomBytes } from "node:crypto";
import { DURUM_DIR, durumToPrune } from "./changelog-lib.mjs";
import { parseChecks } from "./open-items.mjs";

const a = process.argv.slice(2);
const val = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined; };
// Metin zaten "GG.AA.YYYY:" ile başlıyorsa tarih ikinci kez eklenmez (eskiden "12.12.2026: 12.12.2026: …" oluyordu)
const text = (val("--text") || "").trim().replace(/^\d{2}\.\d{2}\.\d{4}:\s*/, "");
if (!text) { console.error('Kullanım: npm run durum:add -- --slug <ad> --text "not"'); process.exit(1); }
const areas = (val("--area") || "").split(/[,\s]+/).map((x) => x.trim()).filter(Boolean);
const ACTIONS_DIR = process.env.NOVA_ACTIONS_DIR || "docs/brain/actions";
const unknown = areas.filter((x) => !/^[a-z0-9-]+$/.test(x) || !existsSync(join(ACTIONS_DIR, `${x}.md`)));
if (unknown.length) { console.error(`Bilinmeyen alan: ${unknown.join(", ")} (${ACTIONS_DIR}/<ad>.md olmalı)`); process.exit(1); }
const dogrula = (val("--dogrula") || "").trim();
if (dogrula) {
  const bad = parseChecks(`<!-- doğrula: ${dogrula} -->`).filter((c) => c.error);
  if (bad.length) { console.error(`Geçersiz --dogrula: ${bad.map((b) => b.error).join("; ")}`); process.exit(1); }
  if (!/A[çÇ]ık(?:\s+i[şŞ](?:ler)?)?\s*:/u.test(text)) { console.error("--dogrula yalnız `Açık: …` içeren notla kullanılır."); process.exit(1); }
}
const slug = (val("--slug") || "not").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "not";
const now = new Date();
const stamp = now.toISOString().replace(/\.\d+Z$/, "").replace(/[-:]/g, "").replace("T", "-");
const d = `${String(now.getDate()).padStart(2, "0")}.${String(now.getMonth() + 1).padStart(2, "0")}.${now.getFullYear()}`;
mkdirSync(DURUM_DIR, { recursive: true });
let file;
do file = `${DURUM_DIR}/${stamp}-${slug}-${randomBytes(2).toString("hex")}.md`; while (existsSync(file));
if (/A[çÇ]ık(?:\s+i[şŞ](?:ler)?)?\s*:\s*(?!yok\b|—)\S/u.test(text) && !dogrula) console.warn("Uyarı: `Açık: …` var ama --dogrula yok; bu madde yalnız yaşı izlenir (kontrolsüz) ve 14 gün sonra bayat sayılır. Mümkünse --dogrula \"dosya:yol; içerir:yol=metin\" ekle.");
writeFileSync(file, `- ${d}: ${text}${areas.length ? ` <!-- alan: ${[...new Set(areas)].join(", ").replace(/[<>]/g, "")} -->` : ""}${dogrula ? ` <!-- doğrula: ${dogrula.replace(/[<>]/g, "")} -->` : ""}\n`);
const all = readdirSync(DURUM_DIR).filter((n) => n.endsWith(".md") && !/^readme\.md$/i.test(n)).sort();
for (const old of durumToPrune(all, (n) => readFileSync(`${DURUM_DIR}/${n}`, "utf8"))) unlinkSync(`${DURUM_DIR}/${old}`);
console.log(`Yazıldı: ${file}`);
