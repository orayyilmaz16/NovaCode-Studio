#!/usr/bin/env node
// Belge gizli bilgi taraması: belgelere (README, SECURITY, docs/, durum.d/, changelog.d/, release-notes/) yanlışlıkla yazılmış
// API anahtarı/token, sunucu IP'si, e-posta adresi ve UUID (gerçek kullanıcı ID'si olabilir) arar. Org kuralı: bunlar belgeye yazılmaz,
// <API_KEY> gibi yer tutucu kullanılır. gitleaks kodu tarar; bu betik belge tarafını kapatır.
//   node scripts/doc-secrets.mjs            uyarı listesi (çıkış 0: yanlış alarm CI'ı kırmasın)
//   node scripts/doc-secrets.mjs --strict   bulgu varsa çıkış 1 (yalnız "key" türü sert hata; ip/e-posta/uuid uyarı)
//   node scripts/doc-secrets.mjs --json     makine okunur
// İzin: satırın sonuna `<!-- gizli-izin -->` (bilerek yazılmış örnek). Tür bazlı yer tutucu/örnek değerler otomatik atlanır.
// KVKK: betik yalnız yerel dosyaları okur, hiçbir şey göndermez; bulgularda değerin kendisi YAZILMAZ (maskeli ön ek), rapor da sızıntı olmasın.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const ALLOW_MARK = "gizli-izin";

const KEY_RES = [
  ["sk- anahtarı", /\bsk-(?:ant-|proj-)?[A-Za-z0-9_-]{24,}/],
  ["GitHub token", /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}|\bgithub_pat_[A-Za-z0-9_]{40,}/],
  ["AWS anahtarı", /\bAKIA[0-9A-Z]{16}\b/],
  ["Slack token", /\bxox[abprs]-[A-Za-z0-9-]{20,}/],
  ["JWT", /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/],
  ["özel anahtar", /-----BEGIN (?:RSA |EC |OPENSSH |DSA |PGP )?PRIVATE KEY-----/],
  ["Bearer token", /\bBearer\s+(?!<|\$|\{|token\b|xxx|YOUR|<API)[A-Za-z0-9._~+/=-]{30,}/],
];
const IP_RE = /(?<![\w.])(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)(?![\w.]*\w)(?!\.\d)/g;
const EMAIL_RE = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}\b/g;
const UUID_RE = /\b[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\b/gi;

/** Genel/örnek IP'ler: yerel, özel ağ, belgeleme aralıkları, maske/geçerlilik dışı. */
export function isBenignIp(ip) {
  const o = ip.split(".").map(Number);
  if (o.some((n) => !Number.isInteger(n) || n > 255)) return true;
  const [a, b] = o;
  return a === 0 || a === 127 || a === 10 || a === 255 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 169 && b === 254) ||
    (a === 192 && b === 0 && o[2] === 2) || (a === 198 && b === 51 && o[2] === 100) || (a === 203 && b === 0 && o[2] === 113) || (a === 100 && b >= 64 && b <= 127);
}
const BENIGN_MAIL = /(^|[.@])(example\.(com|org|net)|users\.noreply\.github\.com|noreply\.github\.com|localhost|test|invalid)$|^(noreply|no-reply|donotreply)@|^git@github\.com$/i;
export const isBenignMail = (m) => BENIGN_MAIL.test(m);

/** Metni tarar: [{ line, kind, level: 'hata'|'uyarı', hint }] (değer YAZILMAZ). */
export function scanText(text) {
  const out = [];
  const lines = String(text).split(/\r?\n/);
  lines.forEach((ln, i) => {
    if (ln.includes(ALLOW_MARK)) return;
    const n = i + 1;
    for (const [kind, re] of KEY_RES) {
      const m = re.exec(ln);
      if (m && !/<[A-Z_]+>|YOUR_|xxxx/i.test(m[0])) out.push({ line: n, kind, level: "hata", hint: `${m[0].slice(0, 4)}…` });
    }
    for (const m of ln.matchAll(IP_RE)) {
      if (isBenignIp(m[0]) || /\b(v|sürüm|version|chrome|chromium|electron|node)\s*[:=]?\s*$/i.test(ln.slice(Math.max(0, m.index - 12), m.index))) continue;
      out.push({ line: n, kind: "IP adresi", level: "uyarı", hint: `${m[0].split(".")[0]}.x.x.x` });
    }
    for (const m of ln.matchAll(EMAIL_RE)) {
      if (isBenignMail(m[0]) || /^@/.test(m[0]) || /\.(png|jpe?g|gif|svg|webp|woff2?)$/i.test(m[0])) continue;
      out.push({ line: n, kind: "e-posta", level: "uyarı", hint: `…@${m[0].split("@")[1]}` });
    }
    for (const m of ln.matchAll(UUID_RE)) out.push({ line: n, kind: "UUID (kullanıcı kimliği olabilir)", level: "uyarı", hint: `${m[0].slice(0, 4)}…` });
  });
  return out;
}

const SKIP = new Set(["node_modules", "dist", "release", ".git", "decisions"]);
const ROOT_FILES = ["README.md", "SECURITY.md", "CLAUDE.md", "AGENT.md", "CHANGELOG.md"];
export function docFiles(root = ROOT) {
  const out = ROOT_FILES.filter((f) => existsSync(join(root, f)));
  const walk = (dir) => {
    const abs = join(root, dir);
    if (!existsSync(abs)) return;
    for (const e of readdirSync(abs, { withFileTypes: true })) {
      const rel = `${dir}/${e.name}`;
      if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(rel); }
      else if (e.name.endsWith(".md") && statSync(join(root, rel)).isFile()) out.push(rel);
    }
  };
  for (const d of ["docs", "durum.d", "changelog.d", "release-notes"]) walk(d);
  return out;
}

export function scanDocs(root = ROOT) {
  const res = [];
  for (const f of docFiles(root)) for (const x of scanText(readFileSync(join(root, f), "utf8"))) res.push({ file: f, ...x });
  return res;
}

export function toMarkdown(findings) {
  if (!findings.length) return "Belgelerde gizli bilgi şüphesi yok.";
  const row = (x) => `| \`${x.file}:${x.line}\` | ${x.kind} | ${x.hint} |`;
  return ["| Yer | Tür | İpucu (değer yazılmaz) |", "|---|---|---|", ...findings.map(row)].join("\n");
}

function main() {
  const args = process.argv.slice(2);
  const f = scanDocs();
  if (args.includes("--json")) console.log(JSON.stringify(f, null, 1));
  else { console.log(`${docFiles().length} belge tarandı: ${f.filter((x) => x.level === "hata").length} hata, ${f.filter((x) => x.level === "uyarı").length} uyarı.`); if (f.length) console.log(toMarkdown(f)); }
  if (f.some((x) => x.level === "hata") || (args.includes("--strict") && f.length)) process.exit(1);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
