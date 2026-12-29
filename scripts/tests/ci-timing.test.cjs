// scripts/ci-timing.mjs: iş/adım süre özeti (saf işlevler).
const assert = require("node:assert/strict");
const test = require("node:test");
(async () => {
  const { summarize, toMarkdown, secs } = await import("../ci-timing.mjs");
  test("secs: iki zaman damgası arası saniye, eksikse 0", () => {
    assert.equal(secs("2026-12-29T10:00:00Z", "2026-12-29T10:01:30Z"), 90);
    assert.equal(secs(null, "2026-12-29T10:01:30Z"), 0);
  });
  test("summarize: işleri süreye göre sıralar, kısa adımı eler", () => {
    const jobs = [
      { name: "kısa", started_at: "2026-12-29T10:00:00Z", completed_at: "2026-12-29T10:00:10Z", conclusion: "success", steps: [] },
      { name: "uzun", started_at: "2026-12-29T10:00:00Z", completed_at: "2026-12-29T10:03:00Z", conclusion: "success",
        steps: [{ name: "a", started_at: "2026-12-29T10:00:00Z", completed_at: "2026-12-29T10:00:05Z" }, { name: "b", started_at: "2026-12-29T10:00:05Z", completed_at: "2026-12-29T10:02:05Z" }] },
      { name: "atlandı", started_at: null, completed_at: null, steps: [] },
    ];
    const r = summarize(jobs, 15);
    assert.deepEqual(r.map((j) => j.name), ["uzun", "kısa"]);
    assert.deepEqual(r[0].steps, [{ name: "b", sec: 120 }]);
  });
  test("toMarkdown: dakika/saniye biçimi", () => {
    const md = toMarkdown([{ name: "x", sec: 211, conclusion: "success", steps: [{ name: "y", sec: 45 }] }], 15);
    assert.match(md, /\*\*x\*\* — 3 dk 31 sn/);
    assert.match(md, /y — 45 sn/);
  });
})();
