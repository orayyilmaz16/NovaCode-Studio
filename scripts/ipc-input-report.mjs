#!/usr/bin/env node
// IPC girdi doğrulama raporu (yalnız RAPOR, hiçbir dosyayı değiştirmez, çıkış kodu hep 0).
// Her `ipcMain.handle('kanal', (_event, ...args) => ...)` için: parametre var mı, gövdede doğrulama işareti var mı,
// dosya yolu gibi adlanan parametre yol doğrulayıcısına (isValidPath, guards, relInside, resolveIn…) giriyor mu.
// Sezgiseldir (statik metin): "doğrulama işareti yok" = incelenecek aday, kesin açık değil. Karar insana kalır.
//   node scripts/ipc-input-report.mjs [--json] [--all] [--perf <perf-ipc.json>]   |   npm run ipc:girdi
// --perf: NOVA_PERF_IPC=1 çıktısı (kanal adı + sayı/ms/KB; içerik yok) ile birleştirir: adaylar çalışma zamanında kullanılıp kullanılmadığıyla işaretlenir, görülmeyen kanal sayısı yazılır.
// KVKK: yalnız kaynak kodu okunur; veri gitmez.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SIGNS = /\b(isValidPath|createGuards|guards?\.|relInside|realpathNearest|resolveIn\w*|safeHttpsUrl|typeof\s|Array\.isArray|Number\.(?:isFinite|isInteger)|instanceof|validate\w*|assert\w*|sanitize\w*|allow\w*|\.has\(|\.test\(|new URL\(|safeId|clamp\w*|Math\.(?:min|max)\(|branchOk|refOk|tagOk|safeRelPaths|applyCommit|fromMain\(|guard\(e\b|\bid\(\w+\)|=== (?:true|false)|String\([^)]*\)\.slice\()/;
const PATH_SIGNS = /\b(isValidPath|guards?\b|guard\(|writable\(|readable\(|safeRelPaths|cleanPosix|safeRel\w*|relInside|realpathNearest|resolveIn\w*|assertInside|insideRoot|checkPath|inWorkspace|isRemote|\.startsWith\()/;
const PATHY = /^(?:p|path|paths?|file|files|filePath|dir|dirPath|folder|folderPath|cwd|root|rootPath|rel|relPath)$/i;

/** Saf: kaynak metninden işleyici listesi çıkarır ve sınıflar. */
export function classify(text, file = "?") {
  const out = [];
  const re = /ipcMain\.handle\(\s*(['"`])([^'"`]+)\1\s*,\s*(?:async\s*)?\(?\s*([^)=]*?)\)?\s*=>/g;
  const marks = [...text.matchAll(re)];
  marks.forEach((m, i) => {
    const params = m[3].split(",").map((s) => s.trim()).filter(Boolean);
    const args = params.slice(1).map((a) => a.replace(/^\.\.\./, "").replace(/\s*=.*$/, ""));
    const start = m.index + m[0].length;
    const end = i + 1 < marks.length ? marks[i + 1].index : text.length;
    const body = text.slice(start, Math.min(end, start + 2500));
    const pathArgs = args.filter((a) => PATHY.test(a));
    const validated = args.length === 0 ? null : SIGNS.test(body);
    const pathChecked = pathArgs.length === 0 ? null : PATH_SIGNS.test(body);
    const line = text.slice(0, m.index).split("\n").length;
    out.push({ file, line, channel: m[2], args, validated, pathArgs, pathChecked });
  });
  return out;
}

/** Saf: incelenmiş listede olmayan işaretsiz işleyiciler (bekleyenler) ve listede olup artık var olmayan kanallar (bayat). */
export function pending(noCheck, allRows, reviewed) {
  const known = new Set(Object.keys(reviewed).filter((k) => !k.startsWith("_")));
  const exist = new Set(allRows.map((r) => r.channel));
  return { pending: noCheck.filter((r) => !known.has(r.channel)), stale: [...known].filter((k) => !exist.has(k)) };
}

function loadReviewed() {
  try { return JSON.parse(readFileSync(join(ROOT, "scripts", "ipc-reviewed.json"), "utf8")); } catch { return {}; }
}

function walk(dir, out = []) {
  for (const e of readdirSync(join(ROOT, dir))) {
    const rel = `${dir}/${e}`;
    if (statSync(join(ROOT, rel)).isDirectory()) walk(rel, out);
    else if (/\.cjs$/.test(e)) out.push(rel);
  }
  return out;
}

function main() {
  const files = [...readdirSync(ROOT).filter((f) => /^electron-(?!preload).*\.cjs$/.test(f)), ...walk("electron")];
  const rows = files.flatMap((f) => classify(readFileSync(join(ROOT, f), "utf8"), f));
  const withArgs = rows.filter((r) => r.args.length);
  const noCheckAll = withArgs.filter((r) => r.validated === false);
  const reviewed = loadReviewed();
  const { pending: noCheck, stale } = pending(noCheckAll, rows, reviewed);
  const known = new Set(Object.keys(reviewed).filter((k) => !k.startsWith("_")));
  const pathNoAll = withArgs.filter((r) => r.pathChecked === false);
  const pathNo = pathNoAll.filter((r) => !known.has(r.channel));
  if (process.argv.includes("--json")) { console.log(JSON.stringify({ toplam: rows.length, argumanli: withArgs.length, doğrulamasız: noCheck, yolDoğrulamasız: pathNo }, null, 2)); return; }
  console.log(`İnceleme: ${noCheckAll.length - noCheck.length} işleyici elle incelenmiş (scripts/ipc-reviewed.json)${stale.length ? `, bayat kayıt: ${stale.join(", ")}` : ""}`);
  console.log(`IPC işleyici: ${rows.length}; argüman alan: ${withArgs.length}; gövdede hiç doğrulama işareti olmayan: ${noCheck.length}; yol adlı argüman alıp yol doğrulayıcısı görünmeyen ve incelenmemiş: ${pathNo.length} (toplam ${pathNoAll.length})`);
  // --perf: çalışma zamanı kullanımı (yalnız kanal adı + sayılar). perf-ipc.json yalnız en çok kullanılan 15'i içerir; tam liste için NOVA_PERF_IPC_FILE ile birden çok koşu birleştirilebilir.
  const pi = process.argv.indexOf("--perf");
  let seen = null;
  if (pi >= 0 && process.argv[pi + 1]) {
    try { const j = JSON.parse(readFileSync(process.argv[pi + 1], "utf8")); seen = new Map(); for (const k of ["byCalls", "byTime", "byBytes"]) for (const r of j[k] || []) seen.set(r.channel, r); console.log(`Çalışma zamanı: ${j.channels} kanal çağrıldı (özet ${seen.size} kanalı listeliyor); ${rows.length} kanaldan %${Math.round((j.channels / rows.length) * 100)}'ı bu koşuda denendi`); } catch { console.log("Çalışma zamanı verisi okunamadı (--perf)"); }
  }
  const tag = (r) => (seen ? (seen.has(r.channel) ? `  [çalışma zamanı: ${seen.get(r.channel).calls} çağrı, ${seen.get(r.channel).totalMs} ms]` : "  [bu koşuda görülmedi]") : "");
  const show = (title, list) => { if (!list.length) return; console.log(`\n${title}`); for (const r of list) console.log(`  ${r.channel.padEnd(34)} ${r.file}:${r.line}  (${r.args.join(", ")})${tag(r)}`); };
  show("Yol adlı argüman, yol doğrulayıcısı görünmüyor (önce bunlara bak):", pathNo);
  if (process.argv.includes("--all")) show("Hiç doğrulama işareti yok:", noCheck.filter((r) => !pathNo.includes(r)));
  console.log("\nNot: sezgisel rapor; işaret yoksa kesin açık demek değildir (doğrulama yardımcı işlevde olabilir). Kod değiştirilmedi.");
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
