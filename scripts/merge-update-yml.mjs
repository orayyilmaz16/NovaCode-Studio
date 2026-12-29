#!/usr/bin/env node
// electron-builder güncelleme dosyalarını (latest-mac.yml) birleştirir: macOS x64 ve arm64 ayrı işlerde derlenince her biri yalnız kendi
// dosyalarını listeler; electron-updater ise tek latest-mac.yml içinde iki mimariyi de bekler (mimariyi dosya adından seçer).
//   node scripts/merge-update-yml.mjs <x64.yml> <arm64.yml> --out release/latest-mac.yml
// Çıktı, tek işte iki mimari derleyen electron-builder çıktısıyla aynı sırayı üretir: dosyalar uzantı gruplarına (ilk görülme sırası), grup içinde
// girdi sırasına göre; `path`/`sha512` ilk dosyadan. Sürümler farklıysa hata verir (yarım/karışık yayın yayımlanmasın). Kişisel veri yok.
import { readFileSync, writeFileSync } from "node:fs";

/** Düz electron-builder yml'ini ayrıştırır: { version, files: [{url, sha512, size}], path, sha512, releaseDate }. Saf, testli. */
export function parseUpdateYml(text) {
  const out = { files: [] };
  let cur = null;
  for (const raw of String(text).replace(/\r/g, "").split("\n")) {
    if (!raw.trim()) continue;
    let m;
    if ((m = /^files:\s*$/.exec(raw))) { cur = null; continue; }
    if ((m = /^\s+-\s+url:\s*(.+)$/.exec(raw))) { cur = { url: unq(m[1]) }; out.files.push(cur); continue; }
    if (cur && (m = /^\s+(sha512|size|blockMapSize):\s*(.+)$/.exec(raw))) { cur[m[1]] = unq(m[2]); continue; }
    if ((m = /^([A-Za-z0-9]+):\s*(.+)$/.exec(raw))) { cur = null; out[m[1]] = unq(m[2]); continue; }
    throw new Error(`tanınmayan satır: ${raw.slice(0, 60)}`);
  }
  if (!out.version || !out.files.length) throw new Error("version ya da files yok");
  return out;
}
const unq = (v) => v.trim().replace(/^'(.*)'$/, "$1").replace(/^"(.*)"$/, "$1");
const ext = (u) => (/\.([a-z0-9]+)$/i.exec(u) || [, ""])[1].toLowerCase();

/** parts: parseUpdateYml çıktıları, girdi sırasıyla. Saf, testli. */
export function mergeUpdate(parts) {
  if (!parts.length) throw new Error("birleştirilecek dosya yok");
  const v = parts[0].version;
  for (const p of parts) if (p.version !== v) throw new Error(`sürümler farklı: ${v} ≠ ${p.version}`);
  const order = [];
  const all = parts.flatMap((p) => p.files);
  for (const f of all) if (!order.includes(ext(f.url))) order.push(ext(f.url));
  const seen = new Set();
  const files = order.flatMap((e) => all.filter((f) => ext(f.url) === e)).filter((f) => !seen.has(f.url) && seen.add(f.url));
  const first = files[0];
  return { version: v, files, path: first.url, sha512: first.sha512, releaseDate: parts[0].releaseDate };
}

export function renderUpdateYml(m) {
  const lines = [`version: ${m.version}`, "files:"];
  for (const f of m.files) {
    lines.push(`  - url: ${f.url}`, `    sha512: ${f.sha512}`, `    size: ${f.size}`);
    if (f.blockMapSize) lines.push(`    blockMapSize: ${f.blockMapSize}`);
  }
  lines.push(`path: ${m.path}`, `sha512: ${m.sha512}`);
  if (m.releaseDate) lines.push(`releaseDate: '${m.releaseDate}'`);
  return lines.join("\n") + "\n";
}

function main(argv) {
  const oi = argv.indexOf("--out");
  const out = oi >= 0 ? argv[oi + 1] : null;
  const ins = argv.filter((a, i) => i !== oi && i !== oi + 1);
  if (!out || ins.length < 2) { console.error("kullanım: merge-update-yml.mjs <a.yml> <b.yml> --out <çıktı.yml>"); process.exit(2); }
  const merged = mergeUpdate(ins.map((f) => parseUpdateYml(readFileSync(f, "utf8"))));
  writeFileSync(out, renderUpdateYml(merged));
  console.log(`${out}: ${merged.files.length} dosya, sürüm ${merged.version}`);
}
if (process.argv[1] && /merge-update-yml\.mjs$/.test(process.argv[1].replace(/\\/g, "/"))) main(process.argv.slice(2));
