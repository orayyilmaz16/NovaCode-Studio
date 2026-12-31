#!/usr/bin/env node
// Karar günlüğünde ara (DECISIONS.md + decisions/ arşivi) ve bir dosya yolunu etkileyen kararları/aksiyonları göster. Yalnız okur, ağa gitmez.
//   npm run karar -- "egress"            metin araması (başlık + gövde, büyük/küçük harf yok sayılır)
//   npm run karar -- --ekle "Başlık" "Karar: … Neden: … Sonuç: … Geri dönüş: …"   günlüğün en üstüne bugünün tarihiyle yeni kayıt ekler (şablon: sablon-karar)
//   npm run karar -- --yol electron/ai/ai.cjs   o dosyayı anan kararlar + onu izleyen aksiyonlar (`watches`)
import { readFileSync, readdirSync, existsSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Saf: günlük metnini `## ` girdilerine böler → [{ title, body }]. */
export function parseEntries(text, source = "") {
  const out = [];
  let cur = null;
  for (const line of String(text).replace(/\r\n/g, "\n").split("\n")) {
    if (/^## /.test(line)) { if (cur) out.push(cur); cur = { title: line.slice(3).trim(), body: [], source }; } else if (cur) cur.body.push(line);
  }
  if (cur) out.push(cur);
  return out.map((e) => ({ ...e, body: e.body.join("\n").trim() }));
}
/** Saf: girdilerde metin ara (kelimelerin hepsi geçmeli). */
export function search(entries, query) {
  const words = String(query).toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return entries.filter((e) => { const h = (e.title + "\n" + e.body).toLowerCase(); return words.every((w) => h.includes(w)); });
}
/** Saf: bir yolu anan girdiler (yol tam ya da üst klasör olarak geçer). */
export function byPath(entries, p) {
  const norm = String(p).replace(/\\/g, "/").replace(/^\.\//, "");
  const parts = norm.split("/");
  // Üst klasörler yalnız en az 2 düzeyde ("electron/workspace/"); "electron/" ya da "src/" her şeyi eşlerdi
  const keys = [norm, ...parts.slice(0, -1).map((_, i) => parts.slice(0, i + 1).join("/") + "/").filter((k) => k.split("/").length > 2)];
  return entries.filter((e) => keys.some((k) => (e.title + "\n" + e.body).includes(k)));
}
/** Saf: günlüğe en üste (ilk `## ` girdisinin önüne) tarihli yeni kayıt ekler. Başlık boşsa ya da gövde yoksa hata fırlatır. */
export function insertEntry(text, title, body, date) {
  const t0 = String(title ?? "").trim(), b0 = String(body ?? "").trim();
  if (!t0 || !b0) throw new Error("başlık ve gövde gerekli");
  if (/^## /m.test(b0)) throw new Error("gövde `## ` ile başlayan satır içeremez");
  const nl = String(text).includes("\r\n") ? "\r\n" : "\n";
  const src = String(text).replace(/\r\n/g, "\n");
  const at = src.search(/^## /m);
  const entry = `## ${date} — ${t0}\n${b0}\n\n`;
  return (at < 0 ? src.replace(/\n*$/, "\n\n") + entry : src.slice(0, at) + entry + src.slice(at)).replace(/\n/g, nl);
}
const today = (d = new Date()) => `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
export function loadEntries(root = ROOT) {
  const files = [join(root, "docs/brain/DECISIONS.md")];
  for (const sub of ["decisions", "arsiv"]) { // arsiv: 12 aydan eski aylık arşivler (scripts/kasa-arsiv.mjs); aranabilir kalır
    const dir = join(root, "docs/brain", sub);
    if (existsSync(dir)) for (const f of readdirSync(dir).filter((x) => x.endsWith(".md")).sort()) files.push(join(dir, f));
  }
  return files.filter(existsSync).flatMap((f) => parseEntries(readFileSync(f, "utf8"), f.slice(root.length + 1).replace(/\\/g, "/")));
}
export function watchers(root, p) {
  const dir = join(root, "docs/brain/actions");
  if (!existsSync(dir)) return [];
  const norm = String(p).replace(/\\/g, "/").replace(/^\.\//, "");
  const out = [];
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".md"))) {
    const m = readFileSync(join(dir, f), "utf8").match(/^watches:\s*\[([\s\S]*?)\]/m);
    if (!m) continue;
    const w = m[1].split(",").map((x) => x.trim()).filter(Boolean);
    if (w.some((x) => norm === x || (x.endsWith("/") && norm.startsWith(x)))) out.push(f.replace(/\.md$/, ""));
  }
  return out;
}
const show = (list) => list.map((e) => `- ${e.title}  (${e.source})`).join("\n") || "Eşleşme yok.";

if (process.argv[1] && /karar\.mjs$/.test(process.argv[1].replace(/\\/g, "/"))) {
  const a = process.argv.slice(2);
  const entries = loadEntries();
  if (a[0] === "--ekle") {
    const file = join(ROOT, "docs/brain/DECISIONS.md");
    try { writeFileSync(file, insertEntry(readFileSync(file, "utf8"), a[1], a.slice(2).join(" "), today())); console.log("Karar eklendi (en üstte). Sonra: npm run brain"); } catch (e) { console.error("Eklenemedi: " + e.message); process.exitCode = 1; }
  } else if (a[0] === "--yol" && a[1]) {
    console.log(`Aksiyonlar (watches): ${watchers(ROOT, a[1]).join(", ") || "—"}\n\nKararlar:\n${show(byPath(entries, a[1]))}`);
  } else if (a.length) console.log(show(search(entries, a.join(" "))));
  else console.log("Kullanım: npm run karar -- \"metin\"   |   npm run karar -- --yol <dosya>");
}
