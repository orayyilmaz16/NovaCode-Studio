#!/usr/bin/env node
// CI süre trendi: son N günün BAŞARILI ci-cd koşularının duvar saati (PR / main push ayrı) ve en yavaş işlerin ortancası.
//   node scripts/ci-trend.mjs [--repo sahip/ad] [--days 7] [--jobs 15]    çıktı: Markdown (stdout). GH_TOKEN ortamdan.
// Haftalık `ci-trend.yml` bunu tek bir "CI süre trendi" issue'suna yorum olarak ekler; yavaşlama haftalar içinde görünür olur.
// Kişisel veri yok: yalnız iş adı, olay türü ve süre.
import { execFileSync } from "node:child_process";

export const median = (a) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2); };
export const pct = (a, p) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.ceil((p / 100) * s.length) - 1)]; };
const sec = (a, b) => (a && b ? Math.max(0, Math.round((Date.parse(b) - Date.parse(a)) / 1000)) : 0);
const fmt = (s) => (s >= 60 ? `${Math.floor(s / 60)} dk ${String(s % 60).padStart(2, "0")} sn` : `${s} sn`);

/** runs: API `workflow_runs`; jobsByRun: { [id]: jobs[] }. → { byEvent: {event: {n, median, p90}}, jobs: [{name, median, n}] }. Saf, testli. */
export function buildTrend(runs, jobsByRun = {}) {
  const ev = {};
  for (const r of runs) {
    if (r.conclusion !== "success") continue;
    const w = sec(r.run_started_at || r.created_at, r.updated_at);
    if (w > 0) (ev[r.event] ||= []).push(w);
  }
  const byEvent = Object.fromEntries(Object.entries(ev).map(([k, v]) => [k, { n: v.length, median: median(v), p90: pct(v, 90) }]));
  const per = {};
  for (const jobs of Object.values(jobsByRun)) for (const j of jobs || []) { const s = sec(j.started_at, j.completed_at); if (s > 0 && j.conclusion === "success") (per[j.name] ||= []).push(s); }
  const jobs = Object.entries(per).map(([name, v]) => ({ name, median: median(v), n: v.length })).sort((a, b) => b.median - a.median).slice(0, 8);
  return { byEvent, jobs };
}
/** Tüm iş akışları: koşu sayısı, hata/iptal/atlanan, toplam süre (dk). 24 saatten uzun koşu takılı sayılır ve toplama girmez. Saf, testli. */
export function buildHealth(runs) {
  const per = {};
  for (const r of runs) {
    const w = sec(r.run_started_at || r.created_at, r.updated_at);
    const x = (per[r.name] ||= { n: 0, fail: 0, cancel: 0, skip: 0, stuck: 0, sec: 0 });
    x.n++;
    if (r.conclusion === "failure") x.fail++;
    else if (r.conclusion === "cancelled") x.cancel++;
    else if (r.conclusion === "skipped") x.skip++;
    if (w > 86400) x.stuck++; else x.sec += w;
  }
  return Object.entries(per).map(([name, v]) => ({ name, ...v, min: Math.round(v.sec / 60) })).sort((a, b) => b.min - a.min);
}
export function healthMd(h, days) {
  const L = ["", `### İş akışı sağlığı (son ${days} gün, tüm iş akışları)`, ""];
  if (!h.length) return L.concat("Koşu yok.\n").join("\n");
  const tot = h.reduce((a, x) => a + x.n, 0), mins = h.reduce((a, x) => a + x.min, 0), fail = h.reduce((a, x) => a + x.fail, 0);
  L.push(`Toplam ${tot} koşu, ${mins} dk, ${fail} hata (%${tot ? Math.round((fail / tot) * 100) : 0}).`, "", "| iş akışı | koşu | hata | iptal | atlanan | takılı | dk |", "|---|---|---|---|---|---|---|");
  for (const x of h.slice(0, 12)) L.push(`| ${x.name} | ${x.n} | ${x.fail} | ${x.cancel} | ${x.skip} | ${x.stuck} | ${x.min} |`);
  const noisy = h.filter((x) => x.n >= 10 && x.skip / x.n >= 0.8).map((x) => x.name);
  if (noisy.length) L.push("", `Çoğu koşusu atlanan (gürültü adayı): ${noisy.join(", ")}`);
  return L.join("\n") + "\n";
}
export function trendMd(t, days) {
  const L = [`### CI süre trendi (son ${days} gün, başarılı koşular)`, ""];
  const ev = Object.entries(t.byEvent);
  if (!ev.length) L.push("Bu aralıkta başarılı koşu yok.");
  for (const [k, v] of ev) L.push(`- **${k}:** ${v.n} koşu, ortanca ${fmt(v.median)}, p90 ${fmt(v.p90)}`);
  if (t.jobs.length) { L.push("", "En yavaş işler (ortanca):"); for (const j of t.jobs) L.push(`- ${j.name} — ${fmt(j.median)} (${j.n} koşu)`); }
  return L.join("\n") + "\n";
}

const gh = (path) => JSON.parse(execFileSync("gh", ["api", path], { encoding: "utf8", maxBuffer: 1 << 26 }));
function main(argv) {
  const opt = (k, d) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
  const repo = opt("--repo", process.env.GITHUB_REPOSITORY), days = Number(opt("--days", 7)) || 7, nj = Number(opt("--jobs", 15)) || 15;
  const since = new Date(Date.now() - days * 86400e3).toISOString().slice(0, 10);
  const runs = gh(`repos/${repo}/actions/workflows/ci-cd.yml/runs?status=success&per_page=100&created=>=${since}`).workflow_runs || [];
  const jobsByRun = {};
  for (const r of runs.filter((x) => x.event === "pull_request").slice(0, nj)) jobsByRun[r.id] = gh(`repos/${repo}/actions/runs/${r.id}/jobs?per_page=100`).jobs;
  let health = "";
  try { health = healthMd(buildHealth(gh(`repos/${repo}/actions/runs?per_page=100&created=>=${since}`).workflow_runs || []), days); } catch { /* sağlık bölümü bilgi amaçlı */ }
  process.stdout.write(trendMd(buildTrend(runs, jobsByRun), days) + health);
}
if (process.argv[1] && /ci-trend\.mjs$/.test(process.argv[1].replace(/\\/g, "/"))) main(process.argv.slice(2));
