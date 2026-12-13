#!/usr/bin/env node
// Dış istek (KVKK) envanteri bekçisi: koddaki `https?://konak` değişmezlerini `docs/brain/details/security-dis-istekler.md`
// izin listesiyle karşılaştırır. Liste dışı konak = hata (yeni bir dış istek envantere/KVKK tablosuna yazılmadan eklenmesin);
// listede olup kodda geçmeyen = uyarı (bayat satır). Yalnız yerel dosyaları okur, ağa çıkmaz.
//   node scripts/egress-scan.mjs [--json]
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const INVENTORY = "docs/brain/details/security-dis-istekler.md";
const SKIP_DIRS = new Set(["node_modules", "dist", "release", ".git", "tests"]);
const CODE_RE = /\.(cjs|mjs|js|ts|tsx)$/;
const LOCAL = /^(localhost|127\.|0\.0\.0\.0|10\.|192\.168\.|\[::1\])|\.local$|\.localhost$/i;
const SCHEMA = /^(www\.w3\.org|schemas\.microsoft\.com|json-schema\.org|xmlns\.com|purl\.org)$/i; // ad alanı/şema kimlikleri: ağ isteği değil

/** Metindeki https?://konak değişmezleri → Set<konak> (küçük harf, yerel/şema adresleri hariç). */
export function hostsIn(text) {
  const out = new Set();
  for (const m of String(text).matchAll(/https?:\/\/([a-z0-9][a-z0-9.-]*[a-z0-9])/gi)) {
    const h = m[1].toLowerCase();
    if (/\.[a-z]{2,}$/.test(h) && !LOCAL.test(h) && !SCHEMA.test(h)) out.add(h);
  }
  // şemasız ama tırnaklı konak listeleri ('open-vsx.org'): yalnız bilinen alan sonekleriyle, dosya adı gibi görünenler karışmasın
  for (const m of String(text).matchAll(/['"`]((?:[a-z0-9-]+\.)+(?:com|org|net|io|dev|app|ai|so|sh|co|eu))['"`]/gi)) {
    const h = m[1].toLowerCase();
    if (!LOCAL.test(h) && !SCHEMA.test(h)) out.add(h);
  }
  return out;
}

/** Kod dosyalarındaki konaklar: Map<konak, Set<dosya>>. */
export function collectHosts(root = ROOT) {
  const map = new Map();
  const add = (rel, text) => { for (const h of hostsIn(text)) { if (!map.has(h)) map.set(h, new Set()); map.get(h).add(rel); } };
  const walk = (dir) => {
    const abs = join(root, dir);
    if (!existsSync(abs)) return;
    for (const e of readdirSync(abs, { withFileTypes: true })) {
      const rel = `${dir}/${e.name}`;
      if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) walk(rel); }
      else if (CODE_RE.test(e.name) && !/\.test\./.test(e.name)) add(rel, readFileSync(join(root, rel), "utf8"));
    }
  };
  for (const d of ["electron", "src", "server"]) walk(d);
  for (const f of ["electron-main.cjs", "electron-preload.cjs"]) if (existsSync(join(root, f))) add(f, readFileSync(join(root, f), "utf8"));
  return map;
}

/** İzin listesi: [{ host, kind, note }] (`*.alan.com` joker desteklenir). */
export function parseInventory(text) {
  const m = /<!-- egress:start -->([\s\S]*?)<!-- egress:end -->/.exec(String(text));
  if (!m) return [];
  return m[1].split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => {
    const [host, kind, ...note] = l.split("|").map((x) => x.trim());
    return { host: (host || "").toLowerCase(), kind: kind || "", note: note.join("|") };
  }).filter((x) => x.host);
}
export const allowed = (host, inv) => inv.some((x) => x.host === host || (x.host.startsWith("*.") && host.endsWith(x.host.slice(1))));

/** { unknown: [{host, files}], stale: [host] } */
export function compare(hosts, inv) {
  const unknown = [...hosts].filter(([h]) => !allowed(h, inv)).map(([host, f]) => ({ host, files: [...f].sort() })).sort((a, b) => a.host.localeCompare(b.host));
  const stale = inv.filter((x) => x.kind !== "örnek" && ![...hosts.keys()].some((h) => h === x.host || (x.host.startsWith("*.") && h.endsWith(x.host.slice(1))))).map((x) => x.host);
  return { unknown, stale };
}

export function scan(root = ROOT) {
  const inv = parseInventory(existsSync(join(root, INVENTORY)) ? readFileSync(join(root, INVENTORY), "utf8") : "");
  return { inventory: inv.length, ...compare(collectHosts(root), inv) };
}

function main() {
  const r = scan();
  if (process.argv.includes("--json")) console.log(JSON.stringify(r, null, 1));
  else {
    console.log(`Dış istek envanteri: ${r.inventory} konak listede.`);
    for (const u of r.unknown) console.log(`HATA: ${u.host} envanterde yok (${u.files.slice(0, 2).join(", ")}) → ${INVENTORY} ve security-kvkk tablosuna ekle`);
    for (const s of r.stale) console.log(`uyarı: ${s} envanterde ama kodda geçmiyor (bayat satır)`);
  }
  if (r.unknown.length) process.exit(1);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
