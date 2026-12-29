// scripts/ci-report.mjs ve scripts/ci-lint.mjs: saf işlevler.
const assert = require("assert");
const path = require("path");
const { pathToFileURL } = require("url");
const ok = (c, m) => { assert.ok(c, m); console.log("ok   " + m); };
(async () => {
  const R = await import(pathToFileURL(path.join(__dirname, "..", "ci-report.mjs")).href);
  const full = ["NovaCode-Studio-Setup-1.2.3.exe", "NovaCode-Studio-Setup-1.2.3.exe.blockmap", "NovaCode-Studio-1.2.3-mac-x64.dmg", "NovaCode-Studio-1.2.3-mac-arm64.dmg", "NovaCode-Studio-1.2.3-linux-x86_64.AppImage", "NovaCode-Studio-1.2.3-linux-amd64.deb", "latest.yml", "latest-mac.yml", "latest-linux.yml", "sbom.cdx.json"];
  const trend = { byEvent: { pull_request: { n: 3, median: 120, p90: 150 } }, jobs: [] };
  let md = R.reportMd({ trend, issues: [{ number: 7, title: "Kararsız test: ports" }], latest: { tag: "v1.2.3", assets: full } });
  ok(md.includes("**pull_request:** 3 koşu, ortanca 2 dk 00 sn") && md.includes("#7 Kararsız test: ports") && md.includes("zorunlu dosyaların hepsi var"), "rapor: süre, issue ve eksiksiz Release");
  md = R.reportMd({ trend: { byEvent: {}, jobs: [] }, issues: [], latest: { tag: "v1.2.3", assets: full.filter((n) => !n.includes("mac-x64")) } });
  ok(md.includes("Başarılı koşu yok") && md.includes("- Yok.") && md.includes("**EKSİK dosya:** NovaCode-Studio-1.2.3-mac-x64.dmg"), "rapor: boş koşu, issue yok, eksik Intel dmg");
  ok(R.reportMd({ trend, issues: [], latest: null }).includes("Okunamadı"), "rapor: Release okunamazsa belirtir");
  const L = await import(pathToFileURL(path.join(__dirname, "..", "ci-lint.mjs")).href);
  ok(L.TOOLS.map((t) => t.name).join() === "actionlint,zizmor" && L.TOOLS[1].args.includes("--min-severity") && L.has("node-yok-boyle-bir-arac-xyz") === false, "ci-lint: iki araç, CI ile aynı ayar; olmayan araç yok sayılır");
})().catch((e) => { console.error(e); process.exit(1); });
