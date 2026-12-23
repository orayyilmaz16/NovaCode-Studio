#!/usr/bin/env node
// Üst belge senkronu: README.md ve SECURITY.md'deki türetilebilir bilgileri işaretli bloklarda günceller,
// README/SECURITY/CLAUDE/AGENT/LICENSE arasındaki tutarlılığı denetler. LICENSE'a ASLA yazmaz (kurucu onayı gerekir).
// Kural: docs/brain/actions/doc-sync.md.
//   node scripts/top-docs.mjs [sync]   → blokları günceller (varsayılan)
//   node scripts/top-docs.mjs check    → güncelleme gerekiyorsa çıkış 1, yazmaz
//   node scripts/top-docs.mjs lint     → tutarlılık denetimi; hata varsa çıkış 1 (npm run brain:check bunu çağırır)
// Bütün yollar çalışma klasörüne göredir (testler geçici depoda çalıştırır).
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// Beklenmedik çökme sessiz geçmesin: lint çıktısını okuyanlar (brain:check) "HATA:" satırı bekler.
process.on("uncaughtException", (e) => { console.error(`HATA: top-docs çöktü: ${e && e.message ? e.message : e}`); process.exit(1); });

const MODE = process.argv[2] || "sync";
if (!["sync", "check", "lint"].includes(MODE)) { console.error("kullanım: top-docs.mjs sync|check|lint"); process.exit(2); }

const LANGS = ["tr", "en", "de", "ru", "ar", "es", "fr", "az"];
const read = (p) => readFileSync(p, "utf8");
const norm = (s) => s.replace(/\r\n/g, "\n");
const pkg = JSON.parse(read("package.json"));
// Ön sürüm (vX.Y.Z-beta.N) package.json'da olsa bile README/SECURITY "güncel sürüm" bloğu KARARLI sürümü gösterir (beta kanalı: versioning.md)
const rawVer = String(pkg.version || "");
const stableFromVersions = () => { try { return /^\| v(\d+\.\d+\.\d+) \|/m.exec(norm(read("docs/brain/VERSIONS.md")))?.[1]; } catch { return undefined; } };
const ver = /-/.test(rawVer) ? stableFromVersions() || rawVer.split("-")[0] : rawVer;

// ---------- Türetilen bloklar ----------
function repoUrl() {
  const raw = typeof pkg.repository === "string" ? pkg.repository : pkg.repository?.url || "";
  const m = raw.match(/github\.com[/:]([^/]+\/[^/.\s]+)/);
  if (m) return `https://github.com/${m[1]}`;
  const r = existsSync("README.md") ? read("README.md").match(/https:\/\/github\.com\/[^/\s)]+\/[^/\s)]+(?=\/releases)/) : null;
  return r ? r[0] : "";
}
const REPO = repoUrl();

function actionList() {
  const dir = "docs/brain/actions";
  if (!existsSync(dir)) return "";
  const rows = [];
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".md")).sort()) {
    const name = f.slice(0, -3);
    const fm = norm(read(join(dir, f))).match(/^---\n([\s\S]*?)\n---/);
    const purpose = fm?.[1].match(/^purpose:\s*(.+)$/m)?.[1].trim() ?? "";
    rows.push(`- [\`${name}\`](${dir}/${f})${purpose ? `: ${purpose}` : ""}`);
  }
  return rows.join("\n");
}

import { readDurum } from "./changelog-lib.mjs";
const BLOCKS = [
  // Bağlantı depodaki sürüm notu dosyasına gider: sürüm PR'ında etiket henüz yokken bile ölü bağlantı oluşmaz.
  // Not dosyası yoksa (örn. ilk sürüm öncesi) son release sayfasına düşer.
  { file: "README.md", name: "latest", text: () => `Şu anki sürüm: **v${ver}**${existsSync(`release-notes/v${ver}.md`) ? ` · [sürüm notları](release-notes/v${ver}.md)` : REPO ? ` · [sürüm notları](${REPO}/releases/latest)` : ""}` },
  { file: "README.md", name: "actions", text: actionList },
  { file: "AGENT.md", name: "durum", text: () => readDurum(".").join("\n") },
  { file: "SECURITY.md", name: "supported", text: () => `Güncel sürüm: **v${ver}**. Güvenlik düzeltmesi alan tek sürüm budur.` },
  { file: "SECURITY.md", name: "supported-en", text: () => `Current version: **v${ver}**. It is the only version that receives security fixes.` },
];

function applyBlock(s, name, text) {
  const re = new RegExp(`(<!-- ${name}:start -->)[\\s\\S]*?(<!-- ${name}:end -->)`);
  if (!re.test(s)) return null;
  const eol = s.includes("\r\n") ? "\r\n" : "\n"; // dosyanın satır sonunu koru
  return s.replace(re, (_m, a, z) => `${a}${eol}${text.replace(/\r?\n/g, eol)}${eol}${z}`);
}

function sync(write) {
  const changed = [];
  const files = new Map();
  for (const b of BLOCKS) {
    if (!existsSync(b.file)) continue;
    const cur = files.get(b.file) ?? read(b.file);
    const next = applyBlock(cur, b.name, b.text());
    if (next === null) continue; // işaret yoksa dokunma (lint bunu hata sayar)
    files.set(b.file, next);
  }
  for (const [file, next] of files) {
    if (next !== read(file)) { changed.push(file); if (write) writeFileSync(file, next); }
  }
  return changed;
}

// ---------- Tutarlılık denetimi ----------
function lint() {
  const errors = [];
  const warnings = [];
  const must = (file) => { if (existsSync(file)) return norm(read(file)); errors.push(`${file} yok`); return ""; };
  const readme = must("README.md");
  const security = must("SECURITY.md");
  const claude = must("CLAUDE.md");
  const agent = must("AGENT.md");
  const license = must("LICENSE");

  // 1) İşaretli bloklar var ve güncel
  for (const b of BLOCKS) {
    const s = { "README.md": readme, "SECURITY.md": security, "AGENT.md": agent }[b.file];
    if (s && !new RegExp(`<!-- ${b.name}:start -->[\\s\\S]*<!-- ${b.name}:end -->`).test(s)) (b.name === "durum" ? warnings : errors).push(`${b.file}: <!-- ${b.name}:start/end --> işareti yok`);
  }
  const stale = sync(false);
  if (stale.length) errors.push(`${stale.join(", ")} güncel değil: node scripts/top-docs.mjs çalıştır`);

  // 2) Sürüm blokları (sözleşme dosyaları) package.json ile aynı
  const cv = claude.match(/Güncel sürüm: \*\*v([\d.]+[^*\s]*)\*\*/)?.[1];
  if (claude && cv !== ver) errors.push(`CLAUDE.md sürüm bloğu (${cv ?? "yok"}) package.json (${ver}) ile aynı değil`);
  const av = agent.match(/Son sürüm v([\d.]+[^*\s]*)\*\*/)?.[1];
  if (agent && av !== ver) errors.push(`AGENT.md sürüm bloğu (${av ?? "yok"}) package.json (${ver}) ile aynı değil`);

  // 3) Yerel bağlantılar ve npm komutları gerçek
  for (const [file, s] of [["README.md", readme], ["SECURITY.md", security]]) {
    for (const m of s.matchAll(/\]\(([^)\s]+)\)/g)) {
      const t = m[1].split("#")[0];
      if (!t || /^(https?:|mailto:)/i.test(t)) continue;
      if (!existsSync(join(dirname(file), t))) errors.push(`${file}: bağlantı hedefi yok: ${t}`);
    }
  }
  const scripts = pkg.scripts ?? {};
  for (const [file, s] of [["README.md", readme], ["AGENT.md", agent], ["CLAUDE.md", claude]]) {
    for (const m of s.matchAll(/npm run ([A-Za-z0-9:_.-]+)/g)) {
      if (!(m[1] in scripts)) errors.push(`${file}: 'npm run ${m[1]}' package.json'da yok`);
    }
    for (const b of ["test", "start"]) {
      if (new RegExp(`npm ${b}\\b`).test(s) && !(b in scripts)) errors.push(`${file}: 'npm ${b}' anılıyor ama package.json'da tanımlı değil`);
    }
  }

  // 4) Dil listesi (kural: 8 dil) README'de eksiksiz
  const langLine = readme.match(/\(([a-z]{2}(?:, [a-z]{2})+)\)/)?.[1];
  if (readme && langLine !== LANGS.join(", ")) errors.push(`README.md: dil listesi "${LANGS.join(", ")}" olmalı (bulunan: ${langLine ?? "yok"})`);

  // 5) Depo adresi README ve SECURITY'de aynı
  const repos = (s) => new Set([...s.matchAll(/github\.com\/([^/\s)]+\/[^/\s)`]+)/g)].map((m) => m[1].replace(/\.git$/, "")).filter((x) => !/\/(releases|security)$/.test(x)));
  const rr = repos(readme), rs = repos(security);
  if (rr.size && rs.size && ![...rs].every((x) => rr.has(x))) errors.push(`SECURITY.md depo adresi README.md ile uyuşmuyor (${[...rs].join(", ")} ≠ ${[...rr].join(", ")})`);

  // 6) Lisans: package.json ile LICENSE uyumlu; LICENSE değişmişse kurucu onayı bekler (hata değil, uyarı)
  if (license && pkg.license && !new RegExp(String(pkg.license).replace(/[-.]/g, "[-. ]?"), "i").test(license.slice(0, 400))) errors.push(`LICENSE metni package.json lisansı (${pkg.license}) ile uyuşmuyor`);
  if (readme && pkg.license && !new RegExp(`\\[${pkg.license}\\]\\(LICENSE\\)`).test(readme)) warnings.push(`README.md lisans bağlantısı [${pkg.license}](LICENSE) biçiminde değil`);
  try {
    if (execFileSync("git", ["status", "--porcelain", "--", "LICENSE"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim()) {
      warnings.push("LICENSE değişmiş: kurucu onayı gerekir; auto-commit onu commit etmez");
    }
  } catch { /* git yoksa atla */ }

  return { errors, warnings };
}

// ---------- Kipler ----------
if (MODE === "lint") {
  const { errors, warnings } = lint();
  for (const w of warnings) console.log(`uyarı: ${w}`);
  for (const e of errors) console.error(`HATA: ${e}`);
  if (!errors.length) console.log("üst belgeler tutarlı");
  process.exit(errors.length ? 1 : 0);
}
const changed = sync(MODE === "sync");
console.log(changed.length ? `üst belge ${MODE === "check" ? "güncel değil" : "güncellendi"}: ${changed.join(", ")}` : "üst belgeler güncel");
process.exit(MODE === "check" && changed.length ? 1 : 0);
