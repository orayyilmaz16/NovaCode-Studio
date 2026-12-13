#!/usr/bin/env node
// Dış bağlantı denetimi: belgelerdeki (README, SECURITY, docs/wiki, docs/brain, CLAUDE, AGENT) http(s) adreslerinin yaşadığını doğrular.
// İç bağlantılar `npm run brain:check`'te; bu betik yalnız DIŞ adresler içindir. Kural: docs/brain/actions/obsidian.md
//   node scripts/check-links.mjs                 yerelde çalıştır (ağ gerekir)
//   node scripts/check-links.mjs --summary <dosya>  sonucu Markdown olarak dosyaya da yazar (CI: $GITHUB_STEP_SUMMARY)
//   node scripts/check-links.mjs --json          makine okunur çıktı
//   node scripts/check-links.mjs --list          yalnız toplanan adresleri yazdırır (ağa çıkmaz)
// Sonuç sınıfları: ok · kırık (404/410/DNS yok: çıkış kodu 1) · uyarı (bot engeli 403/429, 5xx, zaman aşımı: çıkış kodu 0, raporda görünür).
// Gizlilik/KVKK: yalnız repodaki halka açık adreslere GET/HEAD gider; çerez, kimlik, depo içeriği ya da kişisel veri gönderilmez
// (genel bir User-Agent). Yer tutucu (<…>, {…}, $…), yerel/özel adresler ve örnek alan adları atlanır. Bu betik CI'da haftalık çalışır, uygulamada değil.
import { readdirSync, readFileSync, statSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const UA = "nova-linkcheck/1.0";
const SKIP_HOST = /^(localhost|127\.|0\.0\.0\.0|10\.|192\.168\.|169\.254\.|\[::1\])|(^|\.)(example\.(com|org|net)|example|invalid|test|localhost|local|internal)$/i;

/** Metinden http(s) adreslerini çıkarır: sondaki noktalama kırpılır, yer tutucu/yerel/örnek olanlar atlanır, tekrarsız. */
export function extractUrls(text) {
  const out = new Set();
  for (const m of String(text).matchAll(/https?:\/\/[^\s<>"'`\])}]+/gi)) {
    let u = m[0].replace(/[.,;:!?*_]+$/, "").replace(/\)+$/, "");
    if (/[<{$|]|%7B|%3C/i.test(u) || /\.\.\.|…/.test(u)) continue; // yer tutucu / kısaltılmış
    let host;
    try { host = new URL(u).hostname; } catch { continue; }
    if (!host.includes(".") || SKIP_HOST.test(host)) continue;
    out.add(u.replace(/#.*$/, ""));
  }
  return [...out];
}

// Giriş gerektiren GitHub sayfaları (özel proje, güvenlik bildirimi): anonim istekte 404 döner, kırık sayılmaz
export const LOGIN_ONLY = /^https:\/\/github\.com\/(users|orgs)\/[^/]+\/projects\/|^https:\/\/github\.com\/[^/]+\/[^/]+\/(security\/advisories\/new|settings)\b/;

/** HTTP durumu/hata → sınıf. */
export function classify(status, error) {
  if (error) return /ENOTFOUND|EAI_AGAIN.*NXDOMAIN|NXDOMAIN/.test(error) ? "kırık" : "uyarı";
  if (status >= 200 && status < 400) return "ok";
  if (status === 404 || status === 410) return "kırık";
  return "uyarı"; // 401/403/429/999 (bot engeli), 5xx (geçici)
}

/** Tek adres: HEAD, olmazsa GET; bir kez yeniden dener. `fetchFn` verilebilir (test). */
export async function checkUrl(url, { fetchFn = fetch, timeoutMs = 12000, retries = 1 } = {}) {
  let last = { status: 0, error: "" };
  for (let k = 0; k <= retries; k++) {
    for (const method of ["HEAD", "GET"]) {
      try {
        const r = await fetchFn(url, { method, redirect: "follow", signal: AbortSignal.timeout(timeoutMs), headers: { "user-agent": UA, accept: "*/*" } });
        try { await r.body?.cancel?.(); } catch { /* gövde okunmaz */ }
        last = { status: r.status, error: "" };
        if (method === "HEAD" && [400, 403, 405, 501].includes(r.status)) continue; // HEAD desteklenmiyor olabilir: GET dene
        break;
      } catch (e) { last = { status: 0, error: String((e && (e.cause?.code || e.cause?.message)) || e?.message || e) }; break; }
    }
    if (classify(last.status, last.error) !== "uyarı") break; // kesin sonuç: yeniden deneme
  }
  const cls = classify(last.status, last.error);
  return { url, ...last, cls: cls === "kırık" && LOGIN_ONLY.test(url) ? "uyarı" : cls };
}

/** Sınırlı eşzamanlılıkla tüm adresleri dener. */
export async function checkAll(urls, opts = {}, jobs = 6) {
  const res = new Array(urls.length);
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(jobs, urls.length) }, async () => {
    while (i < urls.length) { const k = i++; res[k] = await checkUrl(urls[k], opts); }
  }));
  return res;
}

const SKIP_DIRS = new Set(["node_modules", "dist", "release", ".git", "decisions"]); // karar arşivleri tarihsel kayıt: eski adresler kırılmış olabilir, bakım yükü
const SKIP_FILES = /(^|\/)(LOG|STATE|AUDIT)\.md$/;
export function docFiles(root = ROOT) {
  const out = ["README.md", "SECURITY.md", "CLAUDE.md", "AGENT.md"].filter((f) => existsSync(join(root, f)));
  const walk = (dir) => {
    const abs = join(root, dir);
    if (!existsSync(abs)) return;
    for (const e of readdirSync(abs, { withFileTypes: true })) {
      const rel = `${dir}/${e.name}`;
      if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) walk(rel); }
      else if (e.name.endsWith(".md") && !SKIP_FILES.test(rel) && statSync(join(root, rel)).isFile()) out.push(rel);
    }
  };
  walk("docs/wiki"); walk("docs/brain");
  return out;
}

/** adres → bulunduğu dosyalar. */
export function collect(root = ROOT) {
  const map = new Map();
  for (const f of docFiles(root)) {
    for (const u of extractUrls(readFileSync(join(root, f), "utf8"))) { if (!map.has(u)) map.set(u, new Set()); map.get(u).add(f); }
  }
  return map;
}

export function toMarkdown(results, where) {
  const bad = results.filter((r) => r.cls === "kırık"), warn = results.filter((r) => r.cls === "uyarı");
  const row = (r) => `| ${r.url} | ${r.status || r.error} | ${[...(where.get(r.url) || [])].slice(0, 3).map((f) => `\`${f}\``).join(", ")} |`;
  return [`# Dış bağlantı denetimi`, "", `${results.length} adres: ${results.length - bad.length - warn.length} ok, ${bad.length} kırık, ${warn.length} uyarı (bot engeli/geçici).`, "",
    ...(bad.length ? ["## Kırık", "", "| Adres | Sonuç | Dosya |", "|---|---|---|", ...bad.map(row), ""] : []),
    ...(warn.length ? ["## Uyarı (elle bak)", "", "| Adres | Sonuç | Dosya |", "|---|---|---|", ...warn.map(row), ""] : [])].join("\n");
}

async function main() {
  const args = process.argv.slice(2);
  const where = collect();
  const urls = [...where.keys()].sort();
  if (args.includes("--list")) { console.log(urls.join("\n")); return; }
  console.log(`${urls.length} dış adres, ${docFiles().length} belge taranıyor…`);
  const results = await checkAll(urls);
  const bad = results.filter((r) => r.cls === "kırık"), warn = results.filter((r) => r.cls === "uyarı");
  const md = toMarkdown(results, where);
  if (args.includes("--json")) console.log(JSON.stringify({ total: results.length, broken: bad, warnings: warn }, null, 1));
  else console.log(md);
  const si = args.indexOf("--summary");
  if (si >= 0 && args[si + 1]) writeFileSync(args[si + 1], md + "\n", { flag: "a" });
  if (bad.length) process.exit(1);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch((e) => { console.error(e); process.exit(2); });
