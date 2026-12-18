#!/usr/bin/env node
// Şablon güncelliği: React/Flask şablonlarının bağımlılık aralıkları hâlâ yayımlanmış bir sürümle karşılanıyor mu?
//   node scripts/template-fresh.mjs            (npm view + pip index çalıştırır; yalnız CI'da haftalık: .github/workflows/template-fresh.yml)
// Gizlilik/ağ: depo içeriği ve kişisel veri gönderilmez; yalnız paket adı + aralık sorulur (npm/PyPI genel kayıtları, kendi istemcileri üzerinden).
// Betikte URL yok (egress envanteri değişmez). Aralık kontrolü saftır ve testlidir (scripts/tests/template-fresh.test.cjs).
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);

const parseVer = (v) => { const m = /^(\d+)(?:\.(\d+))?(?:\.(\d+))?/.exec(v); return m ? [Number(m[1]), Number(m[2] ?? 0), Number(m[3] ?? 0)] : null; };
const cmp = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];

/** pip tarzı aralık (">=3.1,<4", "==2.0.1"); ön sürüm ve yerel etiketler sürüm listesinde zaten elenir. Bilinmeyen operatör → false (güvenli taraf). */
export function satisfiesPip(range, version) {
  const v = parseVer(version);
  if (!v) return false;
  return range.split(",").map((s) => s.trim()).filter(Boolean).every((c) => {
    const m = /^(>=|<=|==|>|<|~=)\s*([\d.]+)$/.exec(c);
    if (!m) return false;
    const r = parseVer(m[2]);
    if (!r) return false;
    const d = cmp(v, r);
    switch (m[1]) {
      case ">=": return d >= 0; case "<=": return d <= 0; case "==": return d === 0; case ">": return d > 0; case "<": return d < 0;
      case "~=": return d >= 0 && v[0] === r[0] && (m[2].split(".").length <= 2 || v[1] === r[1]);
      default: return false;
    }
  });
}

/** requirements.txt metninden { paket: aralık }. Yorum/boş satır atılır. */
export function parseRequirements(text) {
  const out = {};
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.split("#")[0].trim();
    const at = line.search(/[<>=~!]/);
    if (at <= 0) continue;
    const name = line.slice(0, at).trim();
    if (!/^[A-Za-z0-9_.-]+$/.test(name)) continue;
    // Dallanmasız denetim: her virgüllü parça tek işleç + sürüm (iç içe niceleyici yok, ReDoS'a açık değil)
    const clauses = line.slice(at).split(",").map((c) => c.replace(/\s+/g, ""));
    if (clauses.every((c) => /^(?:>=|<=|==|~=|!=|>|<)\d+(?:\.\d+)*$/.test(c))) out[name] = clauses.join(",");
  }
  return out;
}

/** pip index çıktısındaki sürümler ("Available versions: 3.1.2, 3.1.1, …"). */
export function parsePipVersions(out) {
  const m = /Available versions:\s*(.+)/.exec(out);
  return m ? m[1].split(",").map((s) => s.trim()).filter((s) => /^\d+(\.\d+)*$/.test(s)) : [];
}

function npmHas(name, range) {
  try {
    const out = execFileSync("npm", ["view", `${name}@${range}`, "version", "--json"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], shell: process.platform === "win32" }).trim();
    return out.length > 2;
  } catch { return false; }
}
function pipVersions(name) {
  const py = process.platform === "win32" ? "python" : "python3";
  try { return parsePipVersions(execFileSync(py, ["-m", "pip", "index", "versions", name], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })); } catch { return []; }
}

function main() {
  const { TEMPLATES } = require(join(ROOT, "electron", "workspace", "templates.cjs"));
  const bad = [];
  let checked = 0;
  for (const t of TEMPLATES) {
    const pkg = t.files["package.json"];
    if (pkg) {
      const j = JSON.parse(pkg.replace(/\{\{name\}\}/g, "x"));
      for (const [n, r] of Object.entries({ ...j.dependencies, ...j.devDependencies })) { checked++; if (!npmHas(n, r)) bad.push(`${t.id}: npm ${n}@${r} karşılayan yayımlanmış sürüm yok`); }
    }
    const req = t.files["requirements.txt"];
    if (req) {
      for (const [n, r] of Object.entries(parseRequirements(req))) {
        checked++;
        const vs = pipVersions(n);
        if (!vs.length) bad.push(`${t.id}: pip ${n} sürüm listesi alınamadı (ağ/pip?)`);
        else if (!vs.some((v) => satisfiesPip(r, v))) bad.push(`${t.id}: pip ${n}${r} karşılayan yayımlanmış sürüm yok`);
      }
    }
  }
  const md = bad.length ? `## Şablon güncelliği: ${bad.length} sorun\n${bad.map((b) => `- ${b}`).join("\n")}\n` : `## Şablon güncelliği: ${checked} bağımlılık aralığı güncel\n`;
  console.log(md);
  if (process.env.GITHUB_STEP_SUMMARY) { try { require("node:fs").appendFileSync(process.env.GITHUB_STEP_SUMMARY, md); } catch { /* özet yazılamadı */ } }
  if (bad.length) process.exit(1);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
