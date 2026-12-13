#!/usr/bin/env node
// Devir/karar notu TASLAĞI: değişen dosya yollarından üretilir, onaylanmadan commit'e girmez.
//   npm run taslak                          → docs/brain/notlar/taslaklar/<zaman>-taslak.md yazar (git dışı)
//   npm run taslak:onayla -- <dosya> --slug ad  → doldurulmuş taslağı durum.d notuna (+ varsa karar günlüğüne) çevirir, taslağı siler
//   node scripts/draft-notes.mjs --list     → bekleyen taslaklar
// KVKK/gizlilik: yalnız dosya YOLLARI ve satır sayıları kullanılır; istem, sohbet ya da dosya içeriği yok. İçerik UYDURULMAZ:
// "ne yapıldı / ne DENENMEDİ / açık" alanları <…> yer tutucusudur, doldurulmadan onaylanamaz.
// Alan eşlemesi aksiyon ön yazısındaki `watches` ve `enforcedBy` (test) alanlarından gelir (scripts/vault.mjs ile aynı kaynak).
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { frontmatter } from "./vault-lib.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const DRAFT_DIR = "docs/brain/notlar/taslaklar";
const RISKY = /(^|\/)(\.env(\..*)?|.*\.(pem|key|pfx|p12|enc|jks|keystore)|id_rsa.*|credentials.*|secrets?\..*|github-token\.bin)$/i;
const CODE = /^(src\/|server\/|electron-[^/]+\.cjs$|electron\/|scripts\/|\.github\/)/;
export const PLACEHOLDER = /<(…|\.\.\.)>/;

const today = (d = new Date()) => `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;

/** Aksiyonlar: [{ name, watches }] (ön yazı `watches`). */
export function readActions(root = ROOT) {
  const dir = join(root, "docs/brain/actions");
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((n) => n.endsWith(".md")).map((n) => { const fm = frontmatter(readFileSync(join(dir, n), "utf8")); return { name: n.slice(0, -3), watches: [...(fm.watches || []), ...(fm.enforcedBy || [])] }; });
}

const under = (path, w) => path === w || path.startsWith(w.endsWith("/") ? w : w + "/");
/** Dosyaları izleyen aksiyonlara eşler (en çok dosyayı kapsayan önce). Eşleşmeyen dosya sayısı da döner. */
export function matchAreas(files, actions) {
  const hit = new Map();
  let none = 0;
  for (const f of files) {
    const names = actions.filter((a) => a.watches.some((w) => under(f, w))).map((a) => a.name);
    if (!names.length) none++;
    for (const n of names) hit.set(n, (hit.get(n) || 0) + 1);
  }
  return { areas: [...hit].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([n]) => n), none };
}

/** Taslak metni. files: [{ path, add, del }] */
export function buildDraft({ files, areas, none = 0, date = today() }) {
  const shown = files.slice(0, 8).map((f) => `\`${f.path}\`${f.add || f.del ? ` +${f.add} −${f.del}` : ""}`).join(", ");
  return [
    "---",
    "type: taslak",
    `areas: [${areas.join(", ")}]`,
    "---",
    `# Taslak: devir notu (${date})`,
    "",
    "> Otomatik taslak (`npm run taslak`): yalnız değişen dosya yollarından üretildi, sohbet ya da dosya içeriği yok. **Git dışıdır, onaylamadan commit'e girmez.** `<…>` yer tutucularını doldur (uydurma yok), gereksiz bölümü sil, sonra: `npm run taslak:onayla -- <bu dosya> --slug <kisa-ad>`.",
    "",
    "## Devir notu",
    `Alanlar: ${areas.length ? areas.join(", ") : "(izleyen aksiyon bulunamadı)"}${none ? ` (+${none} dosya hiçbir aksiyonun watches alanında değil)` : ""}`,
    `Dosyalar (${files.length}): ${shown}${files.length > 8 ? ` …(+${files.length - 8})` : ""}`,
    "Ne yapıldı: <…>",
    "Ne DENENMEDİ: <…>",
    "Açık: <…>",
    "",
    "## Karar (yoksa bu bölümü sil)",
    `## ${date} — <…>`,
    "Karar: <…> Neden: <…> Sonuç: <…>",
    "",
    "## Sürüm notu",
    "Kullanıcıya görünen değişiklik varsa: `npm run changelog:add -- --tag <fix|feat|improve|docs> --slug <ad> --tr \"…\" --en \"…\"`",
    "",
  ].join("\n");
}

/** Taslağı ayrıştırır: { areas, fields: {yapildi, denenmedi, acik}, decision: string|null, missing: string[] } */
export function parseDraft(text) {
  const t = text.replace(/\r\n/g, "\n");
  const fm = frontmatter(t);
  const sec = (name) => { const m = new RegExp(`^## ${name}.*\\n([\\s\\S]*?)(?=^## (?!\\d)|(?![\\s\\S]))`, "m").exec(t); return m ? m[1] : null; };
  const dev = sec("Devir notu") || "";
  const get = (label) => { const m = new RegExp(`^${label}:\\s*(.*)$`, "m").exec(dev); return m ? m[1].trim() : ""; };
  const fields = { yapildi: get("Ne yapıldı"), denenmedi: get("Ne DENENMEDİ"), acik: get("Açık") };
  const missing = Object.entries({ "Ne yapıldı": fields.yapildi, "Ne DENENMEDİ": fields.denenmedi, "Açık": fields.acik }).filter(([, v]) => !v || PLACEHOLDER.test(v)).map(([k]) => k);
  let decision = null;
  const dm = /^## Karar[^\n]*\n([\s\S]*?)(?=^## Sürüm notu|(?![\s\S]))/m.exec(t);
  if (dm && dm[1].trim()) decision = dm[1].trim();
  return { areas: fm.areas || [], fields, decision, missing };
}

/** Durum notu metni (tarih durum-add ekler). */
export function durumText({ areas, fields }) {
  const bits = [];
  if (areas.length) bits.push(`Alanlar: ${areas.join(", ")}.`);
  bits.push(`Ne yapıldı: ${fields.yapildi}`, `Ne DENENMEDİ: ${fields.denenmedi}`, `Açık: ${fields.acik}`);
  return bits.map((b) => b.replace(/\s+$/, "")).join(" ");
}

/** Karar kaydını karar günlüğünün en üstüne ekler (ilk "## " kayıttan önce). */
export function insertDecision(text, entry) {
  const i = text.search(/^## /m);
  return i < 0 ? text.replace(/\s*$/, "\n\n") + entry + "\n" : text.slice(0, i) + entry + "\n\n" + text.slice(i);
}

function changedFiles(root) {
  const run = (...a) => { try { return execFileSync("git", ["-c", "core.quotepath=off", ...a], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer: 1 << 26 }); } catch { return ""; } };
  const num = new Map();
  for (const l of run("diff", "HEAD", "--numstat").split(/\r?\n/)) { const m = /^(\d+|-)\t(\d+|-)\t(.+)$/.exec(l); if (m) num.set(m[3], { add: m[1] === "-" ? 0 : Number(m[1]), del: m[2] === "-" ? 0 : Number(m[2]) }); }
  const out = [];
  for (const line of run("status", "--porcelain", "-uall").split(/\r?\n/)) {
    if (!line.trim()) continue;
    let p = line.slice(3).trim().replace(/^"|"$/g, "").replace(/\\/g, "/");
    if (p.includes(" -> ")) p = p.split(" -> ").pop();
    if (!CODE.test(p) || RISKY.test(p)) continue;
    out.push({ path: p, ...(num.get(p) || { add: 0, del: 0 }) });
  }
  return out;
}

export function generate(root = ROOT) {
  const files = changedFiles(root);
  if (!files.length) return { file: null, files: 0 };
  const { areas, none } = matchAreas(files.map((f) => f.path), readActions(root));
  const d = new Date();
  const stamp = d.toISOString().replace(/\.\d+Z$/, "").replace(/[-:]/g, "").replace("T", "-");
  const file = `${DRAFT_DIR}/${stamp}-taslak.md`;
  mkdirSync(join(root, DRAFT_DIR), { recursive: true });
  writeFileSync(join(root, file), buildDraft({ files, areas, none, date: today(d) }));
  return { file, files: files.length, areas };
}

/** Doldurulmuş taslağı durum notuna (+ karara) çevirir. { ok, error?, durum?, decision? } */
export function approve(root, file, slug, run = spawnSync) {
  const abs = join(root, file);
  if (!file.replace(/\\/g, "/").startsWith(DRAFT_DIR + "/") || !existsSync(abs)) return { ok: false, error: `taslak bulunamadı: ${file} (${DRAFT_DIR}/ altında olmalı)` };
  const d = parseDraft(readFileSync(abs, "utf8"));
  if (d.missing.length) return { ok: false, error: `yer tutucu dolmamış: ${d.missing.join(", ")}` };
  if (d.decision && PLACEHOLDER.test(d.decision)) return { ok: false, error: "karar bölümünde yer tutucu var: doldur ya da bölümü sil" };
  const r = run(process.execPath, [join(ROOT, "scripts/durum-add.mjs"), "--slug", slug, "--text", durumText(d), ...(d.areas.length ? ["--area", d.areas.join(",")] : [])], { cwd: root, encoding: "utf8", env: process.env });
  if (r.status !== 0) return { ok: false, error: `durum-add başarısız: ${(r.stderr || r.stdout || "").trim()}` };
  let decision = false;
  if (d.decision) {
    const dec = join(root, "docs/brain/DECISIONS.md");
    if (existsSync(dec)) { writeFileSync(dec, insertDecision(readFileSync(dec, "utf8").replace(/\r\n/g, "\n"), d.decision)); decision = true; }
  }
  unlinkSync(abs);
  return { ok: true, durum: (r.stdout || "").trim(), decision };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const a = process.argv.slice(2);
  if (a.includes("--list")) {
    const dir = join(ROOT, DRAFT_DIR);
    const l = existsSync(dir) ? readdirSync(dir).filter((n) => n.endsWith(".md")) : [];
    console.log(l.length ? l.map((n) => `${DRAFT_DIR}/${n}`).join("\n") : "Bekleyen taslak yok.");
  } else if (a.includes("--approve")) {
    const i = a.indexOf("--approve");
    const file = a[i + 1];
    const si = a.indexOf("--slug");
    const slug = si >= 0 ? a[si + 1] : "";
    if (!file || !slug) { console.error("Kullanım: npm run taslak:onayla -- <taslak dosyası> --slug <kisa-ad>"); process.exit(1); }
    const r = approve(ROOT, file, slug);
    if (!r.ok) { console.error(r.error); process.exit(1); }
    console.log(`${r.durum}${r.decision ? "\nKarar günlüğüne eklendi (docs/brain/DECISIONS.md); `npm run brain` arşivi/sıralamayı günceller." : ""}\nTaslak silindi.`);
  } else {
    const r = generate();
    console.log(r.file ? `Taslak yazıldı: ${r.file} (${r.files} dosya, alanlar: ${(r.areas || []).join(", ") || "—"}). Doldur, sonra: npm run taslak:onayla -- ${r.file} --slug <kisa-ad>` : "Değişen kod dosyası yok; taslak üretilmedi.");
  }
}
