// scripts/ci-trend.mjs: CI süre trendi (saf işlevler).
const assert = require("assert");
const path = require("path");
const { pathToFileURL } = require("url");
const ok = (c, m) => { assert.ok(c, m); console.log("ok   " + m); };
(async () => {
  const t = await import(pathToFileURL(path.join(__dirname, "..", "ci-trend.mjs")).href);
  ok(t.median([3, 1, 2]) === 2 && t.median([1, 2, 3, 4]) === 3 && t.median([]) === 0, "median: tek/çift/boş");
  ok(t.pct([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 90) === 9 && t.pct([], 90) === 0, "p90");
  const run = (id, ev, a, b, c = "success") => ({ id, event: ev, conclusion: c, run_started_at: a, updated_at: b });
  const runs = [run(1, "pull_request", "2026-12-29T10:00:00Z", "2026-12-29T10:02:00Z"), run(2, "pull_request", "2026-12-29T11:00:00Z", "2026-12-29T11:03:00Z"), run(3, "push", "2026-12-29T12:00:00Z", "2026-12-29T12:06:00Z"), run(4, "push", "2026-12-29T12:00:00Z", "2026-12-29T12:30:00Z", "failure")];
  const jobs = { 1: [{ name: "Testler", conclusion: "success", started_at: "2026-12-29T10:00:00Z", completed_at: "2026-12-29T10:01:00Z" }], 2: [{ name: "Testler", conclusion: "success", started_at: "2026-12-29T11:00:00Z", completed_at: "2026-12-29T11:01:20Z" }] };
  const r = t.buildTrend(runs, jobs);
  ok(r.byEvent.pull_request.n === 2 && r.byEvent.pull_request.median === 150 && r.byEvent.push.n === 1 && r.byEvent.push.median === 360, "olay başına koşu sayısı ve ortanca; başarısız koşu sayılmaz");
  ok(r.jobs[0].name === "Testler" && r.jobs[0].median === 70 && r.jobs[0].n === 2, "iş ortancası");
  const md = t.trendMd(r, 7);
  ok(md.includes("son 7 gün") && md.includes("**pull_request:** 2 koşu, ortanca 2 dk 30 sn") && md.includes("Testler — 1 dk 10 sn"), "Markdown biçimi");
  ok(t.trendMd({ byEvent: {}, jobs: [] }, 7).includes("başarılı koşu yok"), "boş aralık");
})().catch((e) => { console.error(e); process.exit(1); });
