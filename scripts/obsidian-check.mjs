#!/usr/bin/env node
// Obsidian kasası denetimi: depo kökü kasa olarak açılır (.obsidian/). [[wikilink]] bağlantıları Obsidian kurallarıyla çözülür
// (dosya adı veya yol; | takma ad, # başlık, ^ blok yok sayılır; kod blokları atlanır). Çözülemeyen, belirsiz bağlantı ve kasa ayarı hatası
// çıkış kodu 1 verir. Ağ yok, yapay zekâ yok. Kullanım: node scripts/obsidian-check.mjs [--json]   (npm run obsidian:check)
// Kural ve kurulum: docs/brain/actions/obsidian.md
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { basename } from "node:path";
import { makeIgnore } from "./obsidian-lib.mjs";

const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 1 << 28 });
// Kasa dışı klasörler .obsidian/app.json → userIgnoreFilters (Obsidian'ın "Excluded files" ayarı); onlar taranmaz
const ignoreFilters = (() => { try { return JSON.parse(readFileSync(".obsidian/app.json", "utf8")).userIgnoreFilters ?? []; } catch { return []; } })();
const isIgnored = makeIgnore(ignoreFilters);
const files = git("-c", "core.quotepath=off", "ls-files", "-co", "--exclude-standard", "--", "*.md")
  .split(/\r?\n/).filter(Boolean).filter((f) => !isIgnored(f) && existsSync(f)); // git'te kayıtlı ama diskten silinmiş (arşivlenen durum notu) dosya okunmaz

// Kasa ayarı: çıkarılması gereken klasörler (Obsidian onları indekslemesin)
const MUST_IGNORE = ["node_modules/", "dist/", "release/", ".git/", "dist-electron/"];
// Gizli dosyalar kasada görünmemeli: bu örnek yollar süzgeçlerle gizlenmiş olmalı
const MUST_HIDE = [".env", ".env.local", "server/deploy/.env", "keys/server.pem", "certs/id.key", "a/b/secrets.json", "credentials.json", "github-token.bin", "sertifika.pfx"];
const MUST_GITIGNORE = [".obsidian/workspace.json", ".obsidian/workspaces.json", ".obsidian/cache"];

const errors = [];
const warnings = [];

// --- ad dizini
const byName = new Map();
for (const f of files) {
  const n = basename(f, ".md").toLowerCase();
  if (!byName.has(n)) byName.set(n, []);
  byName.get(n).push(f);
}
const byPath = new Set(files.map((f) => f.replace(/\.md$/i, "").toLowerCase()));

function stripCode(text) {
  return text.replace(/```[\s\S]*?```/g, "").replace(/~~~[\s\S]*?~~~/g, "").replace(/`[^`\n]*`/g, "");
}

let linkCount = 0;
const unresolved = [];
const ambiguous = [];
for (const f of files) {
  const text = stripCode(readFileSync(f, "utf8"));
  for (const m of text.matchAll(/!?\[\[([^\]\n]+)\]\]/g)) {
    linkCount++;
    let t = m[1].split("|")[0].split("#")[0].split("^")[0].trim();
    if (!t) continue; // [[#başlık]]: aynı dosya
    t = t.replace(/\.md$/i, "");
    const key = t.toLowerCase();
    if (/\.(png|jpe?g|gif|svg|webp|pdf|canvas|base)$/i.test(t)) continue; // ekler (görsel, tuval, Base): md değil, vault-lib.resolveLink ile aynı kural
    if (t.includes("/")) {
      if (!byPath.has(key) && ![...byPath].some((p) => p.endsWith("/" + key))) unresolved.push(`${f} → [[${t}]]`);
      continue;
    }
    const hit = byName.get(key);
    if (!hit) unresolved.push(`${f} → [[${t}]]`);
    else if (hit.length > 1) ambiguous.push(`${f} → [[${t}]] (${hit.join(" | ")})`);
  }
}
for (const u of unresolved) errors.push(`çözülemeyen bağlantı: ${u}`);
for (const a of ambiguous) errors.push(`belirsiz bağlantı (aynı ada sahip birden çok dosya): ${a}`);

// --- ön yazı (frontmatter): açıkça başlayıp kapanmayan blok
for (const f of files) {
  const t = readFileSync(f, "utf8").replace(/^\uFEFF/, "");
  if (t.startsWith("---\n") || t.startsWith("---\r\n")) {
    if (!/\r?\n---\s*(\r?\n|$)/.test(t.slice(4))) errors.push(`ön yazı kapanmıyor: ${f}`);
  }
}

// --- kasa ayarı
const readJson = (p) => { try { return JSON.parse(readFileSync(p, "utf8")); } catch (e) { errors.push(`${p} okunamadı/geçersiz JSON: ${e.message}`); return null; } };
if (!existsSync(".obsidian/app.json")) errors.push(".obsidian/app.json yok");
else {
  const app = readJson(".obsidian/app.json");
  if (app) {
    const ign = app.userIgnoreFilters;
    if (!Array.isArray(ign)) errors.push("app.json: userIgnoreFilters yok (node_modules vb. indekslenir, Obsidian yavaşlar)");
    else for (const m of MUST_IGNORE) if (!ign.includes(m)) errors.push(`app.json: userIgnoreFilters içinde ${m} yok`);
    if (Array.isArray(ign)) { const ig = makeIgnore(ign); for (const h of MUST_HIDE) if (!ig(h)) errors.push(`app.json: gizli dosya kasada görünür (süzgeç yok): ${h}`); }
    if (app.useMarkdownLinks === true) warnings.push("app.json: useMarkdownLinks açık; proje [[wikilink]] kullanır (brain.mjs bunları denetler)");
  }
}
for (const f of [".obsidian/core-plugins.json", ".obsidian/graph.json"]) if (existsSync(f)) readJson(f);
const gi = existsSync(".gitignore") ? readFileSync(".gitignore", "utf8") : "";
for (const g of MUST_GITIGNORE) if (!gi.split(/\r?\n/).some((l) => l.trim() === g)) errors.push(`.gitignore'da ${g} yok (kişisel pencere durumu repoya sızar)`);
// Kasa içinde izlenen kişisel/gizli dosya olmamalı
const tracked = git("ls-files", "--", ".obsidian").split(/\r?\n/).filter(Boolean);
for (const t of tracked) if (/workspace|cache|plugins\/.+\/data\.json|\.env/i.test(t)) errors.push(`izlenen kişisel/önbellek dosyası: ${t}`);

const result = { notes: files.length, links: linkCount, unresolved: unresolved.length, ambiguous: ambiguous.length, tracked, errors, warnings };
if (process.argv.includes("--json")) console.log(JSON.stringify(result, null, 2));
else {
  console.log(`Obsidian kasası: ${files.length} not, ${linkCount} bağlantı, ${unresolved.length} çözülemeyen, ${ambiguous.length} belirsiz`);
  for (const w of warnings) console.log(`  uyarı: ${w}`);
  for (const e of errors) console.log(`  HATA: ${e}`);
  if (!errors.length) console.log("Kasa hazır.");
}
process.exit(errors.length ? 1 : 0);
