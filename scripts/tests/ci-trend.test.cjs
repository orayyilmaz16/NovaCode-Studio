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
  // iş akışı sağlığı: hata/iptal/atlanan sayımı, takılı koşu (>24 sa) süreye girmez, gürültü adayı
  const wr = (name, c, a, b) => ({ name, conclusion: c, run_started_at: a, updated_at: b });
  const H = t.buildHealth([
    wr("CI", "success", "2026-12-29T10:00:00Z", "2026-12-29T10:10:00Z"), wr("CI", "failure", "2026-12-29T11:00:00Z", "2026-12-29T11:05:00Z"),
    wr("Bot", "cancelled", "2026-12-29T10:00:00Z", "2026-12-30T16:00:00Z"),
    ...Array.from({ length: 10 }, () => wr("Atlanan", "skipped", "2026-12-29T10:00:00Z", "2026-12-29T10:00:05Z"))]);
  const ci = H.find((x) => x.name === "CI"), bot = H.find((x) => x.name === "Bot");
  ok(ci.n === 2 && ci.fail === 1 && ci.min === 15 && bot.cancel === 1 && bot.stuck === 1 && bot.min === 0, "sağlık: hata/iptal sayılır, takılı koşu süreye girmez");
  const hm = t.healthMd(H, 7);
  ok(hm.includes("| CI | 2 | 1 |") && hm.includes("Toplam 13 koşu") && hm.includes("gürültü adayı): Atlanan") && t.healthMd([], 7).includes("Koşu yok"), "sağlık: tablo + gürültü adayı + boş");
})().catch((e) => { console.error(e); process.exit(1); });
