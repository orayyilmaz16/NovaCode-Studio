// scripts/ci-timing.mjs: iş/adım süre özeti (saf işlevler).
const assert = require("node:assert/strict");
const test = require("node:test");
(async () => {
  const { summarize, toMarkdown, secs, wallSeconds, budgetNote, minutesByOs, minutesMd } = await import("../ci-timing.mjs");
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
  test("wallSeconds + budgetNote: duvar saati ve bütçe uyarısı", () => {
    const jobs = [
      { started_at: "2026-12-29T10:00:00Z", completed_at: "2026-12-29T10:01:00Z" },
      { started_at: "2026-12-29T10:00:30Z", completed_at: "2026-12-29T10:03:10Z" },
      { started_at: "0001-01-01T00:00:00Z", completed_at: "0001-01-01T00:00:00Z" },
    ];
    assert.equal(wallSeconds(jobs), 190);
    assert.equal(wallSeconds([]), 0);
    assert.equal(budgetNote(150, 180), "");
    assert.equal(budgetNote(150, 0), "");
    assert.match(budgetNote(190, 180), /bütçesi aşıldı: 3 dk 10 sn \(bütçe 3 dk 00 sn\)/);
  });
  test("minutesByOs: işi yukarı yuvarlar, işletim sistemine göre toplar, çarpanlı özet", () => {
    const j = (labels, a, b) => ({ labels, started_at: a, completed_at: b });
    const m = minutesByOs([
      j(["ubuntu-latest"], "2026-12-29T10:00:00Z", "2026-12-29T10:01:01Z"),
      j(["windows-latest"], "2026-12-29T10:00:00Z", "2026-12-29T10:02:00Z"),
      j(["macos-latest"], "2026-12-29T10:00:00Z", "2026-12-29T10:00:10Z"),
      j(["ubuntu-latest"], null, null),
    ]);
    assert.deepEqual(m, { Linux: 2, Windows: 2, macOS: 1, weighted: 2 + 4 + 10 });
    assert.match(minutesMd(m), /Linux 2, Windows 2, macOS 1.*≈ 16 dk/);
  });
})();
