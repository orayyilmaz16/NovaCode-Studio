// scripts/rollout-yml.mjs: kademeli yayın yüzdesi yalnız kendi satırını değiştirir.
const assert = require("assert");
const path = require("path");
const { pathToFileURL } = require("url");
const ok = (c, m) => { assert.ok(c, m); console.log("ok   " + m); };
(async () => {
  const m = await import(pathToFileURL(path.join(__dirname, "..", "rollout-yml.mjs")).href);
  const base = "version: 1.2.3\nfiles:\n  - url: A.exe\n    sha512: abc==\n    size: 10\npath: A.exe\nsha512: abc==\nreleaseDate: '2026-12-30T06:31:01.627Z'\n";
  let t = m.applyStaging(base, 25);
  ok(t.endsWith("stagingPercentage: 25\n") && t.startsWith(base.trimEnd()), "yüzde dosya sonuna eklenir, geri kalan satırlar aynen korunur");
  ok(m.currentStaging(t) === 25 && m.currentStaging(base) === 100, "currentStaging: yoksa 100");
  t = m.applyStaging(t, 50);
  ok((t.match(/stagingPercentage/g) || []).length === 1 && t.includes("stagingPercentage: 50"), "yeniden uygulama tek satır bırakır");
  t = m.applyStaging(t, 100);
  ok(!t.includes("stagingPercentage") && t.trimEnd() === base.trimEnd(), "100 anahtarı kaldırır, özgün dosyaya döner");
  ok(m.applyStaging(base.replace(/\n/g, "\r\n"), 10).includes("\r\nstagingPercentage: 10\r\n"), "CRLF korunur");
  for (const bad of [0, 101, 2.5, NaN]) { let thrown = false; try { m.applyStaging(base, bad); } catch { thrown = true; } ok(thrown, `geçersiz yüzde reddedilir: ${bad}`); }
  let thrown = false; try { m.applyStaging("foo: bar\n", 10); } catch { thrown = true; } ok(thrown, "güncelleme bildirimi olmayan dosya reddedilir");
})().catch((e) => { console.error(e); process.exit(1); });
// İş akışı güvenliği: yalnız elle tetiklenir (otomatik yüzde değişimi yok), etiket doğrulanır, girdiler env ile geçer.
const fs = require("fs");
const wf = fs.readFileSync(path.join(__dirname, "..", "..", ".github", "workflows", "rollout.yml"), "utf8").replace(/\r\n/g, "\n");
const on = wf.slice(wf.indexOf("\non:"), wf.indexOf("\npermissions:"));
ok(/workflow_dispatch:/.test(on) && !/schedule:|push:|pull_request|workflow_run/.test(on), "rollout.yml yalnız workflow_dispatch ile tetiklenir");
ok(/\^v\[0-9\]\+/.test(wf) && !/run:[\s\S]*\$\{\{\s*inputs\./.test(wf.slice(wf.indexOf("    steps:"))), "etiket doğrulanır ve girdiler run içinde doğrudan kullanılmaz (env üzerinden)");
