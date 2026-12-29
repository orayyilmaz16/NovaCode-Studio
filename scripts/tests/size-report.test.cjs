// scripts/size-report.mjs: klasör boyutu ve taban karşılaştırması.
const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { pathToFileURL } = require("url");
const ok = (c, m) => { assert.ok(c, m); console.log("ok   " + m); };
(async () => {
  const m = await import(pathToFileURL(path.join(__dirname, "..", "size-report.mjs")).href);
  ok(m.evaluate(36, 34).warn === true && m.evaluate(35.5, 34).warn === false, "taban %5'i aşınca uyarır, altında uyarmaz");
  ok(m.evaluate(10, null).warn === false && m.evaluate(10, 0).base === null, "taban yoksa yalnız ölçer");
  ok(Math.abs(m.evaluate(30, 34).growth + 0.1176) < 0.001 && m.evaluate(30, 34).warn === false, "küçülme uyarı değildir");
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "sr-"));
  try {
    fs.mkdirSync(path.join(d, "a")); fs.writeFileSync(path.join(d, "a", "x.bin"), Buffer.alloc(1000)); fs.writeFileSync(path.join(d, "y.bin"), Buffer.alloc(24));
    ok(m.dirBytes(d) === 1024, "dirBytes: alt klasörler dahil toplam bayt");
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
  const base = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "size-baseline.json"), "utf8"));
  ok(base.dist_mb > 0, "size-baseline.json dist_mb tanımlı");
})().catch((e) => { console.error(e); process.exit(1); });
