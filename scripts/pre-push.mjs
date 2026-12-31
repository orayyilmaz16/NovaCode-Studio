#!/usr/bin/env node
// Push öncesi isteğe bağlı gerçek Obsidian denetimi. KAPALI gelir: yalnız `NOVA_PREPUSH_LIVE=1` iken çalışır (her push'u ~30 sn
// yavaşlatmasın, otomatik commit/push akışını da bekletmesin). Yalnızca tuvalleri etkileyen dosyalar değiştiyse tetiklenir.
// Çıkış kodu: kırpılan kutu (1) push'u durdurur; Obsidian yok/başlamadı/ölçüm hatası (0 ya da 2) push'u ENGELLEMEZ, uyarı verir.
// Kurulum: `npm run hooks:install` (core.hooksPath = .githooks). Kaldırma: `git config --unset core.hooksPath`. Kural: docs/brain/actions/obsidian.md
import { execFileSync, spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { scanText } from "./doc-secrets.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const WATCH = [/\.canvas$/, /^scripts\/vault(-lib)?\.mjs$/, /^scripts\/obsidian-live\.mjs$/];

/** Saf: değişen dosyalar tuvalleri etkiliyor mu? */
export const touchesCanvas = (files) => files.some((f) => WATCH.some((re) => re.test(f.replace(/\\/g, "/"))));

/** Saf: `git diff -U0` çıktısından eklenen satırlar ({ file, line, text }); silinenler ve bağlam sayılmaz. */
export function addedLines(diff) {
  const out = [];
  let file = "", n = 0;
  for (const raw of String(diff).split("\n")) {
    if (raw.startsWith("+++ ")) { file = raw.slice(4).replace(/^b\//, ""); continue; }
    const h = /^@@ -\d+(?:,\d+)? \+(\d+)/.exec(raw);
    if (h) { n = Number(h[1]); continue; }
    if (raw.startsWith("+") && !raw.startsWith("+++")) { out.push({ file, line: n, text: raw.slice(1) }); n++; }
  }
  return out;
}

/** Saf: eklenen satırlarda yalnız "hata" düzeyi (anahtar/token/özel anahtar) bulgular; değer YAZILMAZ. Test dosyaları sahte örnek içerebilir, atlanır. */
export function keyFindings(added) {
  const hits = [];
  for (const a of added) {
    if (/^scripts\/tests\//.test(a.file.replace(/\\/g, "/"))) continue;
    for (const f of scanText(a.text)) if (f.level === "hata") hits.push({ file: a.file, line: a.line, kind: f.kind, hint: f.hint });
  }
  return hits;
}

function outgoingDiff() {
  for (const base of ["@{upstream}", "origin/main"]) {
    try { return execFileSync("git", ["diff", "-U0", "--no-color", `${base}..HEAD`], { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }); } catch { /* sıradaki */ }
  }
  return "";
}

function changedFiles() {
  for (const base of ["@{upstream}", "origin/main"]) {
    try { return execFileSync("git", ["diff", "--name-only", `${base}..HEAD`], { cwd: ROOT, encoding: "utf8" }).split("\n").filter(Boolean); } catch { /* sıradaki taban */ }
  }
  return [];
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  // Gizli bilgi: itilecek satırlarda anahtar/token varsa push durur (her zaman açık, yerel, ağ yok; gitleaks CI'da ayrıca tarar).
  const secrets = keyFindings(addedLines(outgoingDiff()));
  if (secrets.length) {
    for (const h of secrets.slice(0, 20)) console.error(`[pre-push] Olası gizli bilgi (${h.kind}): ${h.file}:${h.line} (${h.hint})`);
    console.error("[pre-push] Push durduruldu. Gerçekten örnekse satır sonuna `gizli-izin` işareti koy; değilse anahtarı yenile ve geçmişten çıkar.");
    process.exit(1);
  }
  if (!touchesCanvas(changedFiles())) process.exit(0);
  if (process.env.NOVA_PREPUSH_LIVE !== "1") {
    console.log("[pre-push] Tuvaller değişti. Gerçek Obsidian denetimi için NOVA_PREPUSH_LIVE=1 ile push et ya da `npm run obsidian:live` çalıştır.");
    process.exit(0);
  }
  console.log("[pre-push] Gerçek Obsidian ile tuval denetimi (yaklaşık 30 sn)...");
  const r = spawnSync(process.execPath, [join(ROOT, "scripts", "obsidian-live.mjs")], { cwd: ROOT, stdio: "inherit" });
  if (r.status === 1) { console.error("[pre-push] Kırpılan tuval kutusu var: push durduruldu. Düzeltip tekrar dene."); process.exit(1); }
  if (r.status !== 0) console.warn("[pre-push] Denetim tamamlanamadı (kod " + r.status + "); push engellenmedi.");
  process.exit(0);
}
