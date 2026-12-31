#!/usr/bin/env node
// main ile birleştirme ve bilinen çakışmaları otomatik çözme (kural ve gerekçe: docs/brain/actions/merge-conflicts.md)
//
//   npm run sync:main              → origin/main'i dala birleştirir, bilinen çakışmaları çözer, üretilen belgeleri yeniden üretir, merge commit atar
//   npm run sync:main -- --continue → elle çözülen birleştirmeyi bitirir (kalan çakışmalar çözülmüşse)
//   npm run sync:main -- --no-commit → çözer ama commit atmaz
//
// Push YAPMAZ. Bilinmeyen çakışmaya dokunmaz: birleştirme açık kalır, dosyalar listelenir, çıkış kodu 2.
//
// Neden çakışır? Birkaç dosya hem dalda hem main'de otomatik yazılır (sürüm blokları, CHANGELOG Unreleased → sürüm bölümü,
// AGENT.md Durum notları, STATE.md, LOG.md, kasa üretimi: MAP, dizinler, aksiyon blokları, karar arşivi, AUDIT). İçerikleri birbirinden türetilir ya da yalnız eklenir; çözüm kuralı dosya başına bellidir.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { splitDecisions, sortDecisions } from "./vault.mjs";

// ---------- Çakışma bloğu ayrıştırma ----------
/** Metni parçalara böler: { text } düz metin, { ours, theirs, inBlock } çakışma bloğu. diff3 taban bölümü atılır. */
export function parseConflicts(text) {
  const lines = text.split("\n");
  const parts = [];
  let buf = [];
  let open = null; // açık <!-- ad:start --> bloğu adı
  const flush = () => { if (buf.length) { parts.push({ text: buf.join("\n") }); buf = []; } };
  const track = (l) => {
    const s = l.match(/<!--\s*([\w-]+):start\s*-->/); if (s) open = s[1];
    const e = l.match(/<!--\s*([\w-]+):end\s*-->/); if (e && e[1] === open) open = null;
  };
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].startsWith("<<<<<<< ")) { buf.push(lines[i]); track(lines[i]); continue; }
    flush();
    const ours = []; const theirs = []; let side = "o"; const inBlock = open;
    for (i++; i < lines.length; i++) {
      const l = lines[i];
      if (l.startsWith("||||||| ")) { side = "b"; continue; }
      if (l === "=======") { side = "t"; continue; }
      if (l.startsWith(">>>>>>> ")) break;
      if (side === "o") ours.push(l); else if (side === "t") theirs.push(l);
    }
    parts.push({ ours, theirs, inBlock });
  }
  flush();
  return parts;
}

const isGenBlock = (h) => !!h.inBlock || [...h.ours, ...h.theirs].some((l) => /<!--\s*[\w-]+:(start|end)\s*-->/.test(l));
const unionLines = (a, b) => { const seen = new Set(a); return [...a, ...b.filter((l) => !seen.has(l) || l.trim() === "")]; };

/** Dosya başına hunk stratejisi: "theirs" | "ours" | "union" | null (elle). */
export function strategyFor(file, hunk) {
  const f = file.replace(/\\/g, "/");
  if (f === "docs/brain/STATE.md" || f === "docs/brain/VERSIONS.md" || /^release-notes\//.test(f)) return "theirs";
  if (f === "docs/brain/LOG.md") return "union";
  // Kasa üretimi (scripts/vault.mjs, audit-scan): içerik her turda baştan üretilir, çakışmada main'in sürümü alınıp sonra yeniden üretilir
  if (["docs/brain/MAP.md", "docs/brain/MAP.canvas", "docs/brain/KOD.canvas", "docs/brain/AKIS.canvas", "docs/brain/SURUM.canvas", "docs/brain/GUVEN.canvas", "docs/brain/KOD-HARITASI.md", "docs/brain/SURUM-HARITASI.md", "docs/brain/PANO.md", "docs/brain/TEST.canvas", "docs/brain/IPC.canvas", "docs/brain/RAPOR.canvas", "docs/brain/ISAKISI.canvas", "docs/brain/BOT.canvas", "docs/brain/KARAR.canvas", "docs/brain/VERI.canvas", "docs/brain/AUDIT.md", "docs/brain/audit-baseline.json", ".obsidian/graph.json", "durum.d/README.md", "changelog.d/README.md"].includes(f)) return "theirs";
  // Karar günlüğü elle yazılır (iki taraf da en üste kayıt eklemiş olabilir): ikisi de korunur, arşiv bloğu üretimdir
  if (f.startsWith("docs/brain/katalog/")) return "theirs"; // katalog: koddan üretilir (scripts/katalog.mjs), çakışmada main'inki alınır, sonra yeniden üretilir
  if (f === "docs/brain/DECISIONS.md") return isGenBlock(hunk) ? "theirs" : "union";
  // Aksiyon/ayrıntı/wiki dosyalarındaki üretilen vault:* blokları: main'in bloğu, sonra yeniden üretilir
  if (/^(docs\/|durum\.d\/|changelog\.d\/)/.test(f) && isGenBlock(hunk)) return "theirs";
  if (f === "package.json" || f === "package-lock.json") {
    // yalnız "version" satırları çakışıyorsa (sürüm artışı): main'in sürümü geçerli
    return [...hunk.ours, ...hunk.theirs].every((l) => /^\s*"version":/.test(l)) ? "theirs" : null;
  }
  if (["README.md", "SECURITY.md", "CLAUDE.md", "AGENT.md"].includes(f)) {
    if (isGenBlock(hunk)) return "theirs"; // otomatik üretilen işaretli blok; sonra yeniden üretilir
    if (f === "AGENT.md") return "union"; // Durum notları: iki taraf da korunur
    return null;
  }
  return null;
}

/** Karar arşivi (aylık): iki tarafın kayıtları birleşir (tekrar yok), yeniden eskiye sıralanır; başlık ve konu bloğu main'den (sonra yeniden üretilir). */
export function mergeArchive(oursText, theirsText) {
  const o = splitDecisions(oursText);
  const t = splitDecisions(theirsText);
  const seen = new Set(t.entries);
  const merged = sortDecisions([...t.entries, ...o.entries.filter((e) => !seen.has(e))]);
  return t.head.replace(/\s*$/, "\n\n") + merged.join("\n\n") + "\n";
}

export function resolveText(file, text) {
  const parts = parseConflicts(text);
  let unresolved = 0;
  const out = [];
  for (const p of parts) {
    if (p.text !== undefined) { out.push(p.text); continue; }
    const how = strategyFor(file, p);
    if (!how) { unresolved++; out.push(["<<<<<<< ours", ...p.ours, "=======", ...p.theirs, ">>>>>>> theirs"].join("\n")); continue; }
    const lines = how === "theirs" ? p.theirs : how === "ours" ? p.ours : unionLines(p.ours, p.theirs);
    if (lines.length) out.push(lines.join("\n"));
  }
  return { text: out.join("\n"), unresolved };
}

// ---------- CHANGELOG: main'in sürüm bölümünü al, dalın henüz yayımlanmamış maddelerini Unreleased'a geri koy ----------
const bulletsOf = (lines) => {
  const res = []; let cur = null;
  for (const l of lines) {
    if (l.startsWith("- ")) { cur = [l]; res.push(cur); } else if (cur && /^\s+\S/.test(l)) cur.push(l); else cur = null;
  }
  return res.map((b) => b.join("\n"));
};
const keyOf = (b) => { const m = b.match(/\*\*(.+?)\*\*/); return (m ? m[1] : b).toLowerCase().replace(/[\s:]+$/g, "").trim(); };

/** "## Unreleased" bölümünün satır aralığını ve "### tr / ### en" alt başlıklarını bulur. */
function unreleasedOf(lines) {
  const start = lines.findIndex((l) => /^##\s+Unreleased\s*$/i.test(l));
  if (start < 0) return null;
  let end = lines.findIndex((l, i) => i > start && /^##\s/.test(l) && !/^###/.test(l)); if (end < 0) end = lines.length;
  const subs = {};
  for (let i = start + 1; i < end; i++) { const m = lines[i].match(/^###\s+(tr|en)\s*$/i); if (m) subs[m[1].toLowerCase()] = i; }
  return { start, end, subs };
}

export function mergeChangelog(oursText, theirsText) {
  const ours = oursText.split("\n"); const theirs = theirsText.split("\n");
  const ou = unreleasedOf(ours);
  if (!ou) return theirsText;
  const allTheirs = new Set(bulletsOf(theirs).map(keyOf));
  const add = { tr: [], en: [] };
  for (const lang of ["tr", "en"]) {
    if (ou.subs[lang] === undefined) continue;
    const from = ou.subs[lang] + 1;
    const to = Math.min(...[ou.end, ...Object.values(ou.subs).filter((x) => x > ou.subs[lang])]);
    add[lang] = bulletsOf(ours.slice(from, to)).filter((b) => !allTheirs.has(keyOf(b)));
  }
  if (!add.tr.length && !add.en.length) return theirsText;

  let tu = unreleasedOf(theirs);
  if (!tu) { // main'de Unreleased yok: başlığın altına kur
    const h = theirs.findIndex((l) => /^#\s/.test(l));
    theirs.splice(h + 1, 0, "", "## Unreleased", "");
    tu = unreleasedOf(theirs);
  }
  for (const lang of ["en", "tr"]) { // önce en: tr başlığı eklenirse dizinler kaymasın
    if (!add[lang].length) continue;
    tu = unreleasedOf(theirs);
    if (tu.subs[lang] === undefined) {
      theirs.splice(lang === "tr" ? tu.start + 1 : tu.end, 0, "", `### ${lang}`, "");
      tu = unreleasedOf(theirs);
    }
    let at = tu.subs[lang] + 1;
    if (theirs[at] === "") at++; // başlık sonrası boş satırın altına
    const block = add[lang].join("\n").split("\n");
    theirs.splice(at, 0, ...block);
    const next = theirs[at + block.length];
    if (next !== undefined && next !== "" && !next.startsWith("- ")) theirs.splice(at + block.length, 0, "");
  }
  return theirs.join("\n");
}

// ---------- Git yardımcıları ----------
const git = (...a) => execFileSync("git", a, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const tryGit = (...a) => { try { return git(...a).trim(); } catch { return ""; } };
const stage = (n, f) => { try { return execFileSync("git", ["show", `:${n}:${f}`], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).replace(/\r\n/g, "\n"); } catch { return null; } };

function main() {
  const args = new Set(process.argv.slice(2));
  const say = (...m) => console.log(...m);
  const inMerge = existsSync(tryGit("rev-parse", "--git-path", "MERGE_HEAD") || ".git/MERGE_HEAD");

  if (!inMerge) {
    if (args.has("--continue")) { say("Açık birleştirme yok; --continue gereksiz."); process.exit(0); }
    if (tryGit("status", "--porcelain")) { say("Çalışma ağacı temiz değil; önce commit/stash yap."); process.exit(1); }
    git("fetch", "origin", "main");
    const r = spawnSync("git", ["merge", "--no-commit", "--no-ff", "origin/main"], { encoding: "utf8" });
    if (r.status === 0 && /Already up to date/i.test(r.stdout || "")) { say("Dal zaten güncel."); process.exit(0); }
  }

  const conflicted = tryGit("diff", "--name-only", "--diff-filter=U").split("\n").filter(Boolean);
  const done = []; const manual = [];
  for (const file of conflicted) {
    // changelog.d parçası main'de silindi (sürümde tüketildi), dalda düzenlendi: maddeler artık sürüm bölümünde, parça atılır
    if (/^changelog\.d\/[^/]+\.md$/.test(file) && stage(3, file) === null) { git("rm", "-q", "-f", "--", file); done.push(`${file} (main'de tüketilmiş, silindi)`); continue; }
    if (/^docs\/brain\/decisions\/karar-\d{4}-\d{2}\.md$/.test(file)) {
      const o = stage(2, file); const t = stage(3, file);
      if (o !== null && t !== null) { writeFileSync(file, mergeArchive(o, t)); git("add", file); done.push(`${file} (iki tarafın kararları birleşti)`); continue; }
    }
    if (file === "CHANGELOG.md") {
      const o = stage(2, file); const t = stage(3, file);
      if (o !== null && t !== null) { writeFileSync(file, mergeChangelog(o, t)); git("add", file); done.push(`${file} (main + dalın yayımlanmamış maddeleri)`); continue; }
    }
    const raw = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
    const { text, unresolved } = resolveText(file, raw);
    if (unresolved) { writeFileSync(file, text); manual.push(`${file} (${unresolved} çakışma bloğu)`); continue; }
    writeFileSync(file, text); git("add", file); done.push(file);
  }

  if (manual.length) {
    say("Elle çözülecek dosyalar (işaretler <<<<<<< ours / >>>>>>> theirs):\n - " + manual.join("\n - "));
    if (done.length) say("Otomatik çözülenler:\n - " + done.join("\n - "));
    say("Çözünce: npm run sync:main -- --continue");
    process.exit(2);
  }

  // Üretilen belgeleri yeniden üret (STATE.md, README/SECURITY blokları, sürüm blokları)
  for (const cmd of [["scripts/top-docs.mjs", "sync"], ["scripts/brain.mjs", "--quiet"], ["scripts/audit-scan.mjs", "--quiet"]]) {
    if (!existsSync(cmd[0])) continue;
    const r = spawnSync(process.execPath, cmd, { encoding: "utf8" });
    if (r.status !== 0) { say(`Uyarı: node ${cmd.join(" ")} çıkış kodu ${r.status}\n${(r.stdout || "") + (r.stderr || "")}`.trim()); }
  }
  git("add", "-A");
  const chk = existsSync("scripts/brain.mjs") ? spawnSync(process.execPath, ["scripts/brain.mjs", "--check"], { encoding: "utf8" }) : { status: 0 };
  if (chk.status !== 0) { say("brain:check başarısız; commit atılmadı:\n" + ((chk.stdout || "") + (chk.stderr || "")).split("\n").slice(-15).join("\n")); process.exit(3); }

  if (args.has("--no-commit")) { say("Çözüldü, commit atılmadı."); process.exit(0); }
  const msg = `chore: merge origin/main${done.length ? ` (otomatik çözülen: ${done.map((d) => d.split(" ")[0]).join(", ")})` : ""}`;
  git("commit", "-m", msg);
  say(`Tamam: ${msg}\nPush için: git push origin HEAD`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
