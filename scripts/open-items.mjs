#!/usr/bin/env node
// Açık iş doğrulayıcı: durum.d/ devir notlarındaki `Açık: …` maddeleri, nota gömülü koşullarla kendiliğinden doğrulanır.
//   node scripts/open-items.mjs            rapor (kapanabilir / bekliyor / kontrolsüz-bayat)
//   node scripts/open-items.mjs --kapat    koşulları sağlanan notlarda `Açık: …` → `Açık: yok (otomatik doğrulandı GG.AA.YYYY)`
//   npm run durum:dogrula [-- --kapat]
// Koşul (nota görünmez yorum olarak yazılır; `npm run durum:add -- --dogrula "…"` ekler):
//   <!-- doğrula: dosya:<yol>; içerir:<yol>=<metin>; yok:<yol> -->
//   dosya:  yol mevcut      içerir: dosya metni içerir      yok: yol artık yok
// Yalnız depo içi göreli yollar okunur (`..` ve mutlak yol reddedilir); ağ yok, komut çalıştırılmaz. Kişisel veri yok.
// Hiçbir koşul yoksa madde "kontrolsüz"dür: yalnız yaşı izlenir (OPEN_STALE_DAYS gün sonra bekçi raporunda "bayat").
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { stripHtmlComments } from "./vault-lib.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const DURUM_DIR = "durum.d";
export const OPEN_STALE_DAYS = 14;
const MAX_FILE = 2 * 1024 * 1024;
const DAY = 86400000;
const KINDS = new Set(["dosya", "içerir", "yok"]);

/** `Açık: …` cümlesi (yorumlar ve biçim işaretleri atılır); yoksa ya da "yok/—" ise "". */
export function openText(raw) {
  const body = stripHtmlComments(raw).replace(/\s+/g, " ").trim();
  const m = /A[çÇ]ık(?:\s+i[şŞ](?:ler)?)?\s*:\s*(.+)$/u.exec(body);
  const x = m ? m[1].replace(/[[\]|]/g, "").trim() : "";
  return !x || /^(?:(?:yok|none)(?![\p{L}\p{N}])|[—–-](?![\p{L}\p{N}]))/iu.test(x) ? "" : x;
}

/** Güvenli göreli yol: mutlak, `..`, boş ve NUL reddedilir. */
export function safeRel(p) {
  const s = String(p || "").trim().replace(/\\/g, "/");
  if (!s || s.includes("\0") || s.startsWith("/") || /^[a-zA-Z]:/.test(s) || s.split("/").includes("..")) return null;
  return s;
}

/** Nottaki `<!-- doğrula: … -->` koşulları: [{ kind, path, text? }] (geçersiz olanlar `error` taşır). */
export function parseChecks(raw) {
  const m = /<!--\s*do[ğg]rula:\s*([^>]*?)\s*-->/u.exec(raw);
  if (!m) return [];
  return m[1].split(";").map((s) => s.trim()).filter(Boolean).map((part) => {
    const i = part.indexOf(":");
    const kind = (i < 0 ? part : part.slice(0, i)).trim().toLowerCase().replace("icerir", "içerir");
    const rest = i < 0 ? "" : part.slice(i + 1).trim();
    if (!KINDS.has(kind)) return { kind, error: `bilinmeyen koşul: ${kind}` };
    if (kind === "içerir") {
      const j = rest.indexOf("=");
      const path = safeRel(j < 0 ? rest : rest.slice(0, j));
      const text = j < 0 ? "" : rest.slice(j + 1).trim();
      if (!path || !text) return { kind, error: "içerir: <yol>=<metin> biçiminde olmalı" };
      return { kind, path, text };
    }
    const path = safeRel(rest);
    return path ? { kind, path } : { kind, error: "geçersiz yol (göreli ve depo içi olmalı)" };
  });
}

/** Tek koşulu değerlendirir: { ok, why }. */
export function checkOne(c, root = ROOT) {
  if (c.error) return { ok: false, why: c.error };
  const abs = join(root, c.path);
  if (!resolve(abs).startsWith(resolve(root) + sep)) return { ok: false, why: "depo dışı yol" };
  if (c.kind === "dosya") return existsSync(abs) ? { ok: true } : { ok: false, why: `yok: ${c.path}` };
  if (c.kind === "yok") return existsSync(abs) ? { ok: false, why: `hâlâ var: ${c.path}` } : { ok: true };
  try {
    if (statSync(abs).size > MAX_FILE) return { ok: false, why: `çok büyük: ${c.path}` };
    return readFileSync(abs, "utf8").includes(c.text) ? { ok: true } : { ok: false, why: `${c.path} içinde metin yok` };
  } catch { return { ok: false, why: `okunamadı: ${c.path}` }; }
}

const stampOf = (name) => { const m = /^(\d{4})(\d{2})(\d{2})/.exec(name); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : null; };
const trDate = (d) => `${String(d.getUTCDate()).padStart(2, "0")}.${String(d.getUTCMonth() + 1).padStart(2, "0")}.${d.getUTCFullYear()}`;

/**
 * Tüm devir notlarını tarar. state: "kapanabilir" (tüm koşullar sağlandı), "bekliyor" (koşul var, sağlanmadı),
 * "kontrolsuz" (koşul yok). `stale`: kontrolsüz ve OPEN_STALE_DAYS günden eski.
 */
export function scan(root = ROOT, now = new Date()) {
  const dir = join(root, DURUM_DIR);
  if (!existsSync(dir)) return [];
  const out = [];
  for (const name of readdirSync(dir).filter((n) => n.endsWith(".md") && !/^readme\.md$/i.test(n)).sort().reverse()) {
    const raw = readFileSync(join(dir, name), "utf8");
    const text = openText(raw);
    if (!text) continue;
    const checks = parseChecks(raw);
    const results = checks.map((c) => ({ c, ...checkOne(c, root) }));
    const state = !checks.length ? "kontrolsuz" : results.every((r) => r.ok) ? "kapanabilir" : "bekliyor";
    const t = stampOf(name);
    const age = t == null ? 0 : Math.max(0, Math.floor((now.getTime() - t) / DAY));
    out.push({ file: `${DURUM_DIR}/${name}`, name, text, state, results, age, stale: state === "kontrolsuz" && age > OPEN_STALE_DAYS });
  }
  return out;
}

/** `Açık: …` kısmını kapatır (yorumlar korunur). Açık cümle yoksa metin aynen döner. */
export function closeText(raw, date) {
  return raw.replace(/A[çÇ]ık(?:\s+i[şŞ](?:ler)?)?\s*:\s*[^<\r\n]*?(\s*(?:<!--|\r?\n|$))/u, (_m, tail) => `Açık: yok (otomatik doğrulandı ${date}).${tail.startsWith(" ") || tail === "" || /^\r?\n/.test(tail) ? tail : " " + tail}`);
}

function main() {
  const args = process.argv.slice(2);
  const now = new Date();
  const items = scan(ROOT, now);
  const label = { kapanabilir: "✓ kapanabilir", bekliyor: "… bekliyor", kontrolsuz: "· kontrolsüz" };
  if (!items.length) console.log("Açık iş yok.");
  for (const it of items) {
    console.log(`${label[it.state]}${it.stale ? ` (bayat: ${it.age} gün)` : ""}  ${it.file}\n    ${it.text.slice(0, 140)}`);
    for (const r of it.results.filter((x) => !x.ok)) console.log(`    ✗ ${r.why}`);
  }
  if (args.includes("--kapat")) {
    let n = 0;
    for (const it of items.filter((x) => x.state === "kapanabilir")) {
      const p = join(ROOT, it.file);
      const raw = readFileSync(p, "utf8");
      const next = closeText(raw, trDate(now));
      if (next !== raw) { writeFileSync(p, next); n++; console.log(`kapatıldı: ${it.file}`); }
    }
    console.log(n ? `${n} açık iş kapatıldı. Ardından: npm run brain` : "Kapatılacak (doğrulanmış) açık iş yok.");
  }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
