#!/usr/bin/env node
// Test koşucusu: scripts/tests/*.test.{cjs,mjs} dosyalarını kendisi bulur, paralel çalıştırır,
// yalnız kırılan testin çıktısını basar ve süre özeti verir. Yeni test = dosyayı ekle, listeye yazma yok.
//   npm test                         hepsi (paralel)
//   npm test -- git mcp              adında "git" veya "mcp" geçenler
//   npm test -- --serial | -j 2      sıralı / iş sayısı
//   npm test -- --verbose            geçen testlerin çıktısını da bas
//   npm test -- --retries 0          yeniden denemeyi kapat (varsayılan 1: yük altında bir kez daha dener, geçse de "kararsız" diye raporlar)
//   npm test -- --list               yalnız listele
//   npm test -- --shard 2/3          testleri süreye göre dengeli 3 parçaya böler, 2. parçayı koşar (CI matrisi; her test tam bir parçada)
//   npm test -- --write-weights      tam koşudan sonra scripts/test-weights.json'u (test süreleri, sn) yeniler; parça dengesi için
//   npm test -- --changed [--base R] değişen dosyalara başvuran testler (hızlı ön kontrol; tam koşu CI'da). Eşlenemeyen değişiklikte hepsi koşar
// Saf yardımcılar dışa açıktır (scripts/tests/run-tests.test.cjs).
import { execFileSync, spawn } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync, mkdirSync, appendFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const TEST_DIR = join(ROOT, "scripts", "tests");
export const TEST_RE = /\.test\.(c|m)?js$/;

export function parseArgs(argv, cpus = 4) {
  const o = { filters: [], jobs: Math.max(1, Math.min(8, cpus - 1)), verbose: false, list: false, timeoutMs: 180_000, tail: 60, retries: 1, changed: false, base: "origin/main", shard: null, writeWeights: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const num = () => {
      const n = Number(argv[++i]);
      if (!Number.isInteger(n) || n < 1) throw new Error(`${a} pozitif tam sayı ister`);
      return n;
    };
    if (a === "--serial") o.jobs = 1;
    else if (a === "-j" || a === "--jobs") o.jobs = num();
    else if (a === "--verbose" || a === "-v") o.verbose = true;
    else if (a === "--list") o.list = true;
    else if (a === "--changed") o.changed = true;
    else if (a === "--shard") o.shard = parseShard(argv[++i]);
    else if (a === "--write-weights") o.writeWeights = true;
    else if (a === "--base") { const v = argv[++i]; if (!v || v.startsWith("-")) throw new Error("--base bir git ref ister"); o.base = v; o.changed = true; }
    else if (a === "--timeout") o.timeoutMs = num() * 1000;
    else if (a === "--retries") { const n = Number(argv[++i]); if (!Number.isInteger(n) || n < 0) throw new Error("--retries 0 veya pozitif tam sayı ister"); o.retries = n; }
    else if (a.startsWith("-")) throw new Error(`bilinmeyen seçenek: ${a}`);
    else o.filters.push(a.toLowerCase());
  }
  return o;
}

/** "2/3" → { k: 2, n: 3 } (1 ≤ k ≤ n). Geçersizse hata verir. */
export function parseShard(v) {
  const m = /^(\d+)\/(\d+)$/.exec(String(v ?? ""));
  const k = m ? Number(m[1]) : 0, n = m ? Number(m[2]) : 0;
  if (!m || n < 1 || k < 1 || k > n) throw new Error("--shard K/N ister (ör. 2/3; 1 ≤ K ≤ N)");
  return { k, n };
}
/**
 * Sıralı listeden K. parça: ağırlığa göre dengeli dağıtım (en ağır önce, her test o an en hafif parçaya; "LPT").
 * Ağırlık `scripts/test-weights.json` (saniye; `--write-weights` yeniler); bilinmeyen test medyan ağırlıkta sayılır, ağırlık yoksa hepsi eşit
 * (dönüşümlü dağıtıma denk). Parçalar ayrık ve birleşimi listenin tamamıdır; sonuç yalnız listeye ve ağırlığa bağlıdır (deterministik).
 */
export function shardTests(tests, shard, weights = {}) {
  if (!shard) return tests;
  const known = tests.map((t) => weights[t]).filter(Number.isFinite).sort((x, y) => x - y);
  const med = known.length ? known[Math.floor(known.length / 2)] : 1;
  const w = (t) => (Number.isFinite(weights[t]) ? weights[t] : med);
  const load = Array(shard.n).fill(0), owner = new Map();
  for (const t of [...tests].sort((x, y) => w(y) - w(x) || x.localeCompare(y))) {
    const i = load.indexOf(Math.min(...load));
    load[i] += w(t);
    owner.set(t, i);
  }
  return tests.filter((t) => owner.get(t) === shard.k - 1);
}
const WEIGHTS_FILE = join(ROOT, "scripts", "test-weights.json");
const loadWeights = () => { try { return JSON.parse(readFileSync(WEIGHTS_FILE, "utf8")); } catch { return {}; } };

export function selectTests(files, filters = []) {
  const all = files.filter((f) => TEST_RE.test(f)).sort();
  if (!filters.length) return all;
  return all.filter((f) => filters.some((q) => f.toLowerCase().includes(q)));
}

// ---------- --changed: değişen dosyalara başvuran testler (saf, testli: scripts/tests/run-tests.test.cjs) ----------
const DOC_PATH = /^(docs\/|changelog\.d\/|durum\.d\/|release-notes\/|\.obsidian\/|CHANGELOG\.md$|README\.md$|SECURITY\.md$|AGENT\.md$|CLAUDE\.md$|LICENSE)|\.md$/;
const DOC_TESTS = /vault|obsidian|docsync|doc-|wiki|changelog|durum|brain|top-docs|open-items|kasa|egress|release|triage|audit/;
const ALL_PATH = /^(package-lock\.json|scripts\/run-tests\.mjs|vite\.config\.[mc]?[jt]s|tsconfig.*\.json)$/;
/**
 * Değişen dosya listesinden çalıştırılacak testleri seçer. Güvenli taraf: bir dosyanın hiçbir teste bağı kanıtlanamıyorsa `all: true`.
 *   changed   değişen yollar (depo köküne göre, `/` ayraçlı)
 *   tests     [{ file, text }] test dosyaları ve metinleri (başvurdukları yolları aramak için)
 *   actions   [{ watches: [], enforcedBy: [] }] aksiyon ön yazıları (watches → enforcedBy testleri)
 * Eşleşme: test metni dosyanın tam yolunu ya da adını (uzantıyla) içeriyorsa; ayrıca aksiyonun `watches` yolu altındaysa onun `enforcedBy` testleri.
 */
export function selectChanged(changed, tests, actions = []) {
  const picked = new Set(), why = [];
  let all = false, allReason = "";
  const norm = (p) => String(p).replace(/\\/g, "/");
  const under = (p, w) => p === w || p.startsWith(w.endsWith("/") ? w : w + "/");
  for (const raw of changed) {
    const f = norm(raw);
    if (!f) continue;
    if (TEST_RE.test(f) && f.startsWith("scripts/tests/")) { picked.add(basename(f)); why.push(`${f}: kendisi`); continue; }
    if (ALL_PATH.test(f)) { all = true; allReason = `${f}: tüm testleri etkiler`; break; }
    if (DOC_PATH.test(f)) { for (const t of tests) if (DOC_TESTS.test(t.file)) picked.add(t.file); why.push(`${f}: belge`); continue; }
    const name = basename(f);
    const direct = tests.filter((t) => t.text.includes(f) || t.text.includes(name)).map((t) => t.file);
    const viaAction = actions.filter((a) => (a.watches || []).some((w) => under(f, norm(w)))).flatMap((a) => (a.enforcedBy || []).map((x) => basename(norm(x))));
    const hit = [...new Set([...direct, ...viaAction])].filter((x) => tests.some((t) => t.file === x));
    if (!hit.length) { all = true; allReason = `${f}: hiçbir test başvurmuyor (bağ kanıtlanamadı)`; break; }
    hit.forEach((x) => picked.add(x));
    why.push(`${f}: ${hit.length} test`);
  }
  return { all, allReason, tests: [...picked].sort(), why };
}
/** git ile değişen dosyalar: base...HEAD + çalışma ağacı + izlenmeyenler. Base yoksa null (çağıran hepsini koşar). */
export function gitChanged(base, cwd = ROOT) {
  const g = (...a) => execFileSync("git", ["-c", "core.quotepath=off", ...a], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  try {
    g("rev-parse", "--verify", "-q", base);
    const out = [g("diff", "--name-only", `${base}...HEAD`), g("diff", "--name-only", "HEAD"), g("ls-files", "-o", "--exclude-standard")].join("\n");
    return [...new Set(out.split("\n").map((x) => x.trim()).filter(Boolean))];
  } catch { return null; }
}
function loadActions() {
  const dir = join(ROOT, "docs", "brain", "actions");
  try {
    return readdirSync(dir).filter((n) => n.endsWith(".md")).map((n) => {
      const m = /^﻿?---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(join(dir, n), "utf8"));
      const list = (k) => { const l = m && new RegExp(`^${k}:\\s*\\[(.*)\\]\\s*$`, "m").exec(m[1]); return l ? l[1].split(",").map((x) => x.trim().replace(/^["']|["']$/g, "")).filter(Boolean) : []; };
      return { watches: list("watches"), enforcedBy: list("enforcedBy") };
    });
  } catch { return []; }
}

/** Başarısız satırlar (FAIL, hata, zaman aşımı): kısaltılan kuyrukta kaybolmasın diye ayrıca basılır. */
/**
 * Çalıştırma sırası: en uzun süren test önce (kuyruğun sonunda tek uzun test kalıp havuzu boşta bırakmasın).
 * Süresi bilinmeyen (yeni) testler en başa konur: ne kadar süreceği bilinmez. Bilinenler yavaştan hızlıya; eşitlik ada göre.
 */
export function orderBySlowest(tests, durations = {}) {
  const known = (t) => Number.isFinite(durations[t]);
  return [...tests].sort((a, b) => (known(a) === known(b) ? (known(a) ? durations[b] - durations[a] : 0) || a.localeCompare(b) : known(a) ? 1 : -1));
}

/** CI iş özeti için kararsız test tablosu (saf, testli). `flaky`: [{ name, note }]; boşsa boş metin. */
export function flakySummaryMd(flaky, shard = null) {
  if (!flaky.length) return "";
  const head = `### Kararsız testler${shard ? ` (parça ${shard.k}/${shard.n})` : ""}`;
  return [head, "", "İlk denemede düştü, yeniden denemede geçti; gizlenmesin diye raporlanır.", "", ...flaky.map((f) => `- \`${f.name}\` — ${f.note}`), ""].join("\n");
}

/** Kararsız test geçmişi (yerel, node_modules/.cache): son `keep` koşu; kasa bekçisi tekrar eden kararsızları listeler. Saf: testli. */
export function recordRun(history, entry, keep = 100) { return [...(Array.isArray(history) ? history : []), entry].slice(-keep); }
export function flakyStats(history, minCount = 2) {
  const c = new Map();
  for (const h of Array.isArray(history) ? history : []) for (const t of h.flaky || []) c.set(t, (c.get(t) || 0) + 1);
  return [...c.entries()].filter(([, n]) => n >= minCount).sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0])).map(([test, count]) => ({ test, count }));
}
const FLAKY_FILE = join(ROOT, "node_modules", ".cache", "nova-test-flaky.json");
const saveRun = (entry) => { try { let h = []; try { h = JSON.parse(readFileSync(FLAKY_FILE, "utf8")); } catch { /* ilk koşu */ } mkdirSync(dirname(FLAKY_FILE), { recursive: true }); writeFileSync(FLAKY_FILE, JSON.stringify(recordRun(h, entry))); } catch { /* geçmiş yazılamadı: test sonucunu etkilemez */ } };
const TIMES_FILE = join(ROOT, "node_modules", ".cache", "nova-test-times.json");
const loadTimes = () => { try { return JSON.parse(readFileSync(TIMES_FILE, "utf8")); } catch { return {}; } };
const saveTimes = (t) => { try { mkdirSync(dirname(TIMES_FILE), { recursive: true }); writeFileSync(TIMES_FILE, JSON.stringify(t)); } catch { /* önbellek yazılamadı: sıra bir dahaki sefere eski kalır */ } };

export function failLines(text) {
  return text.split(/\r?\n/).filter((l) => !/^ok\s/.test(l.trim()) && /^(FAIL|✗|Error|TypeError|AssertionError)|zaman aşımı|ECONNRESET|EADDRINUSE|EPERM/.test(l.trim())).slice(0, 20);
}

export function tailLines(text, n) {
  const lines = text.replace(/\s+$/, "").split(/\r?\n/);
  return lines.length <= n ? lines.join("\n") : `… (${lines.length - n} satır kısaltıldı)\n` + lines.slice(-n).join("\n");
}

export async function runPool(items, jobs, worker) {
  const results = new Array(items.length);
  let next = 0;
  const lane = async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await worker(items[i], i);
    }
  };
  await Promise.all(Array.from({ length: Math.min(jobs, items.length) }, lane));
  return results;
}

function runOne(file, timeoutMs) {
  return new Promise((done) => {
    const t0 = Date.now();
    let out = "";
    let timedOut = false;
    const child = spawn(process.execPath, [join(TEST_DIR, file)], { cwd: ROOT, env: process.env, stdio: ["ignore", "pipe", "pipe"], windowsHide: true });
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGKILL");
    }, timeoutMs);
    const finish = (code, err) => {
      clearTimeout(timer);
      if (err) out += `\n${err.message}`;
      if (timedOut) out += `\nzaman aşımı (${timeoutMs / 1000} sn)`;
      done({ file, code: timedOut ? -1 : code ?? 1, ok: !timedOut && code === 0, ms: Date.now() - t0, out });
    };
    child.on("error", (e) => finish(1, e));
    child.on("close", (code) => finish(code));
  });
}

const fmt = (ms) => (ms / 1000).toFixed(1) + " sn";

async function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2), availableParallelism());
  } catch (e) {
    console.error(`run-tests: ${e.message}`);
    process.exit(2);
  }
  let tests = selectTests(readdirSync(TEST_DIR), opts.filters);
  if (opts.changed) {
    const ch = gitChanged(opts.base);
    if (!ch) console.log(`--changed: '${opts.base}' bulunamadı; tüm testler koşuyor.`);
    else if (!ch.length) { console.log("--changed: değişiklik yok; koşacak test yok."); return; }
    else {
      const sel = selectChanged(ch, tests.map((f) => ({ file: f, text: readFileSync(join(TEST_DIR, f), "utf8") })), loadActions());
      if (sel.all) console.log(`--changed: ${sel.allReason}; tüm testler koşuyor.`);
      else {
        tests = tests.filter((f) => sel.tests.includes(f));
        console.log(`--changed: ${ch.length} değişen dosya → ${tests.length} test (hızlı ön kontrol; tam koşu: npm test).`);
      }
    }
  }
  if (opts.shard) {
    tests = shardTests(tests, opts.shard, loadWeights());
    console.log(`--shard ${opts.shard.k}/${opts.shard.n}: ${tests.length} test.`);
  }
  if (!tests.length) {
    console.error(`run-tests: eşleşen test yok${opts.filters.length ? ` (${opts.filters.join(", ")})` : ""}`);
    process.exit(1);
  }
  if (opts.list) {
    console.log(tests.join("\n"));
    return;
  }
  console.log(`${tests.length} test, ${opts.jobs} paralel iş`);
  const t0 = Date.now();
  const times = loadTimes();
  const ordered = opts.jobs > 1 ? orderBySlowest(tests, times) : tests;
  const results = await runPool(ordered, opts.jobs, async (file) => {
    let r = await runOne(file, opts.timeoutMs);
    // Yük altında kararsız testler: bir kez daha dene; geçse bile "kararsız" diye kaydedilir ki sorun gizlenmesin
    for (let k = 0; !r.ok && k < opts.retries; k++) {
      const first = r;
      console.log(`↻ ${file.replace(TEST_RE, "")} ilk denemede düştü (${fmt(first.ms)}), yeniden deneniyor`);
      r = await runOne(file, opts.timeoutMs);
      r.flaky = r.ok ? failLines(first.out).join(" | ") || `çıkış ${first.code}` : "";
      if (!r.ok) r.firstOut = first.out;
    }
    console.log(`${r.ok ? (r.flaky ? "≈" : "✓") : "✗"} ${file.replace(TEST_RE, "")} (${fmt(r.ms)})`);
    if (opts.verbose && r.ok) console.log(r.out.trimEnd());
    return r;
  });
  // Yalnız geçen koşuların süresi yazılır (çöken test kısa sürer, sırayı bozmasın); filtreli koşu yalnız kendi testlerini günceller
  for (const r of results) if (r.ok) times[r.file] = Math.round(r.ms);
  saveTimes(times);
  if (opts.writeWeights && !opts.changed && !opts.shard && !opts.filters.length && results.every((r) => r.ok)) {
    const w = {};
    for (const r of [...results].sort((x, y) => x.file.localeCompare(y.file))) w[r.file] = Math.round(r.ms / 100) / 10;
    writeFileSync(process.env.NOVA_WEIGHTS_OUT || WEIGHTS_FILE, JSON.stringify(w, null, 1) + "\n");
    console.log(`test-weights.json yenilendi (${results.length} test).`);
  }
  const failed = results.filter((r) => !r.ok);
  const flaky = results.filter((r) => r.flaky !== undefined && r.ok);
  if (!opts.changed && !opts.shard && !opts.filters.length) saveRun({ at: new Date().toISOString().slice(0, 10), ran: results.length, flaky: flaky.map((r) => r.file.replace(TEST_RE, "")), failed: failed.map((r) => r.file.replace(TEST_RE, "")) });
  for (const r of failed) {
    console.log(`\n── ${r.file} (çıkış ${r.code}) ──`);
    const fl = failLines(r.out);
    if (fl.length) console.log(`başarısız satırlar:\n  ${fl.join("\n  ")}\n`);
    console.log(tailLines(r.out, opts.tail));
    if (r.firstOut) { const f1 = failLines(r.firstOut); if (f1.length) console.log(`ilk denemedeki başarısız satırlar:\n  ${f1.join("\n  ")}`); }
  }
  // CI: iş özetine tablo, NOVA_FLAKY_OUT dosyasına ad listesi (iş akışı main'de tekrarlayan kararsızlık için issue açar/günceller)
  if (flaky.length) {
    const list = flaky.map((r) => ({ name: r.file.replace(TEST_RE, ""), note: String(r.flaky) }));
    try {
      if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, flakySummaryMd(list, opts.shard));
      if (process.env.NOVA_FLAKY_OUT) writeFileSync(process.env.NOVA_FLAKY_OUT, list.map((f) => f.name).join("\n") + "\n");
    } catch { /* özet yazılamadı: test sonucunu etkilemez */ }
  }
  if (flaky.length) console.log(`\n≈ kararsız (ilk denemede düştü, ikincide geçti): ${flaky.map((r) => `${r.file.replace(TEST_RE, "")} [${r.flaky}]`).join("; ")}`);
  const slow = [...results].sort((a, b) => b.ms - a.ms).slice(0, 3).map((r) => `${r.file.replace(TEST_RE, "")} ${fmt(r.ms)}`);
  console.log(`\n${results.length - failed.length}/${results.length} geçti${flaky.length ? ` (${flaky.length} kararsız)` : ""}, ${fmt(Date.now() - t0)} · en yavaş: ${slow.join(", ")}`);
  if (failed.length) {
    console.log(`kırılan: ${failed.map((r) => r.file).join(", ")}`);
    process.exit(1);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
