#!/usr/bin/env node
// Bağımlılıksız test kapsamı (PROJE-YOL-HARITASI E4): Node'un yerleşik V8 kapsamıyla (NODE_V8_COVERAGE) testleri koşar, ana süreç ve betik dosyalarının
// BAYT kapsamını özetler. Alt süreçler de (testler betikleri çocuk süreç olarak başlatır) çevre değişkenini devralır, hepsi birleştirilir.
// Kullanım: npm run coverage            (tam test + rapor, yaklaşık 4 dk)   |  npm run coverage -- --report   (var olan coverage/v8 verisinden rapor)
//           npm run coverage -- --filter vault   (yalnız ilgili testler; run-tests süzgeci)
// Çıktı: konsolda en düşük kapsamlı 15 dosya + toplam; coverage/summary.json. Eşik/kapı YOK (yalnız bilgi): kapsam sayısı kaliteyi tek başına ölçmez.
// KVKK: yalnız yerel dosya okur/yazar; ağ yok. coverage/ .gitignore'dadır.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIR = join(ROOT, "coverage", "v8");
const argv = process.argv.slice(2);

/** Saf: V8 aralıklarından (dış → iç sıralı) bayt dizisi doldurur; birden çok koşu OR ile birleşir. */
export function applyRanges(mask, functions) {
  for (const fn of functions) {
    for (const r of fn.ranges) {
      const end = Math.min(r.endOffset, mask.length);
      const v = r.count > 0 ? 1 : 0;
      for (let i = r.startOffset; i < end; i++) mask[i] = v;
    }
  }
}

/** Saf: { dosya: Uint8Array(kapsananlar) } içinden yüzde ve sıralı liste. */
export function summarize(files) {
  const rows = Object.entries(files).map(([file, m]) => {
    let cov = 0;
    for (let i = 0; i < m.length; i++) cov += m[i];
    return { file, bytes: m.length, covered: cov, pct: m.length ? (100 * cov) / m.length : 100 };
  });
  const total = rows.reduce((a, r) => a + r.bytes, 0);
  const covered = rows.reduce((a, r) => a + r.covered, 0);
  return { rows: rows.sort((a, b) => a.pct - b.pct), total, covered, pct: total ? (100 * covered) / total : 100 };
}

const TRACKED = (rel) => /^(electron\/.+\.cjs|electron-main\.cjs|electron-preload\.cjs|server\/.+\.mjs|scripts\/(?!tests\/).+\.(mjs|cjs))$/.test(rel);

export function collect(dir = DIR) {
  const files = {};
  for (const f of existsSync(dir) ? readdirSync(dir) : []) {
    if (!f.endsWith(".json")) continue;
    let j;
    try { j = JSON.parse(readFileSync(join(dir, f), "utf8")); } catch { continue; }
    for (const s of j.result || []) {
      if (!s.url || !s.url.startsWith("file://")) continue;
      let abs;
      try { abs = fileURLToPath(s.url); } catch { continue; }
      const rel = relative(ROOT, abs).replace(/\\/g, "/");
      if (rel.startsWith("..") || !TRACKED(rel)) continue;
      const size = readFileSync(abs).length;
      const run = new Uint8Array(size);
      applyRanges(run, s.functions || []);
      const m = (files[rel] ||= new Uint8Array(size));
      for (let i = 0; i < Math.min(m.length, run.length); i++) if (run[i]) m[i] = 1;
    }
  }
  return files;
}

// Koşulmayan dosyalar da listeye girsin (kapsam %0): izlenen tüm dosyalar
function untouched(files) {
  const walk = (d, out = []) => { for (const e of readdirSync(join(ROOT, d), { withFileTypes: true })) { const rel = d ? `${d}/${e.name}` : e.name; if (e.isDirectory()) { if (!["node_modules", "tests", "coverage"].includes(e.name)) walk(rel, out); } else out.push(rel); } return out; };
  for (const d of ["electron", "server", "scripts"]) for (const rel of walk(d)) if (TRACKED(rel) && !files[rel]) files[rel] = new Uint8Array(readFileSync(join(ROOT, rel)).length);
  return files;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!argv.includes("--report")) {
    rmSync(DIR, { recursive: true, force: true });
    mkdirSync(DIR, { recursive: true });
    const fi = argv.indexOf("--filter");
    const args = ["scripts/run-tests.mjs", ...(fi >= 0 ? [argv[fi + 1]] : [])];
    console.log("Testler V8 kapsamıyla koşuluyor…");
    const r = spawnSync(process.execPath, args, { cwd: ROOT, stdio: "inherit", env: { ...process.env, NODE_V8_COVERAGE: DIR } });
    if (r.status) console.warn(`Uyarı: testlerde başarısızlık var (çıkış ${r.status}); kapsam yine de raporlanır.`);
  }
  const sum = summarize(untouched(collect()));
  writeFileSync(join(ROOT, "coverage", "summary.json"), JSON.stringify({ pct: +sum.pct.toFixed(1), files: sum.rows.length, rows: sum.rows.map((x) => ({ file: x.file, pct: +x.pct.toFixed(1), bytes: x.bytes })) }, null, 1));
  console.log(`\nBayt kapsamı (ana süreç + sunucu + betikler): %${sum.pct.toFixed(1)} · ${sum.rows.length} dosya`);
  console.log("En düşük 15 dosya:");
  for (const x of sum.rows.slice(0, 15)) console.log(`  %${x.pct.toFixed(0).padStart(3)}  ${(x.bytes / 1024).toFixed(0).padStart(4)} KB  ${x.file}`);
  console.log("\nNot: bilgi amaçlı, eşik yok. Ayrıntı: coverage/summary.json");
}
