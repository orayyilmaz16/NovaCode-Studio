// scripts/changelog-gate.mjs: sürüm notu denetimi (saf işlev).
const assert = require("assert");
const path = require("path");
const { pathToFileURL } = require("url");
const ok = (c, m) => { assert.ok(c, m); console.log("ok   " + m); };
(async () => {
  const g = await import(pathToFileURL(path.join(__dirname, "..", "changelog-gate.mjs")).href);
  ok(g.checkChangelog(["src/App.tsx"]).needs === true, "arayüz değişti, not yok: uyarı");
  ok(g.checkChangelog(["src/App.tsx", "changelog.d/20261229-x-1.md"]).needs === false, "arayüz + changelog.d parçası: uyarı yok");
  ok(g.checkChangelog(["electron/app/update.cjs", "CHANGELOG.md"]).needs === false, "ana süreç + CHANGELOG.md: uyarı yok");
  ok(g.checkChangelog(["docs/brain/actions/ci-cd.md", ".github/workflows/ci-cd.yml", "scripts/x.mjs"]).needs === false, "yalnız belge/CI/betik: not gerekmez");
  ok(g.checkChangelog(["public/vs/loader.js"]).needs === false && g.checkChangelog(["public/icon.png"]).needs === true, "public/vs (Monaco kopyası) hariç, diğer public görünür");
  ok(g.checkChangelog(["changelog.d/README.md", "src/a.ts"]).needs === true, "changelog.d/README not sayılmaz");
  ok(g.checkChangelog(["src\\a.ts"]).visible.length === 1 && g.checkChangelog([]).needs === false, "Windows ayraçlı yol ve boş liste");
})().catch((e) => { console.error(e); process.exit(1); });
