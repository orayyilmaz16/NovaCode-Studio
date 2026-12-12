#!/usr/bin/env node
// Test koşucusu: scripts/tests/*.test.{cjs,mjs} dosyalarını kendisi bulur, paralel çalıştırır,
// yalnız kırılan testin çıktısını basar ve süre özeti verir. Yeni test = dosyayı ekle, listeye yazma yok.
//   npm test                         hepsi (paralel)
//   npm test -- git mcp              adında "git" veya "mcp" geçenler
//   npm test -- --serial | -j 2      sıralı / iş sayısı
//   npm test -- --verbose            geçen testlerin çıktısını da bas
//   npm test -- --list               yalnız listele
// Saf yardımcılar dışa açıktır (scripts/tests/run-tests.test.cjs).
import { spawn } from "node:child_process";
import { readdirSync } from "node:fs";
import { availableParallelism } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const TEST_DIR = join(ROOT, "scripts", "tests");
export const TEST_RE = /\.test\.(c|m)?js$/;

export function parseArgs(argv, cpus = 4) {
  const o = { filters: [], jobs: Math.max(1, Math.min(8, cpus - 1)), verbose: false, list: false, timeoutMs: 180_000, tail: 60 };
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
    else if (a === "--timeout") o.timeoutMs = num() * 1000;
    else if (a.startsWith("-")) throw new Error(`bilinmeyen seçenek: ${a}`);
    else o.filters.push(a.toLowerCase());
  }
  return o;
}

export function selectTests(files, filters = []) {
  const all = files.filter((f) => TEST_RE.test(f)).sort();
  if (!filters.length) return all;
  return all.filter((f) => filters.some((q) => f.toLowerCase().includes(q)));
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
  const tests = selectTests(readdirSync(TEST_DIR), opts.filters);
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
  const results = await runPool(tests, opts.jobs, async (file) => {
    const r = await runOne(file, opts.timeoutMs);
    console.log(`${r.ok ? "✓" : "✗"} ${file.replace(TEST_RE, "")} (${fmt(r.ms)})`);
    if (opts.verbose && r.ok) console.log(r.out.trimEnd());
    return r;
  });
  const failed = results.filter((r) => !r.ok);
  for (const r of failed) {
    console.log(`\n── ${r.file} (çıkış ${r.code}) ──`);
    console.log(tailLines(r.out, opts.tail));
  }
  const slow = [...results].sort((a, b) => b.ms - a.ms).slice(0, 3).map((r) => `${r.file.replace(TEST_RE, "")} ${fmt(r.ms)}`);
  console.log(`\n${results.length - failed.length}/${results.length} geçti, ${fmt(Date.now() - t0)} · en yavaş: ${slow.join(", ")}`);
  if (failed.length) {
    console.log(`kırılan: ${failed.map((r) => r.file).join(", ")}`);
    process.exit(1);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
