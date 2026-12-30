// ci-cd.yml release-desktop işi (B4): ön sürüm `beta`, kararlı `production` ortamına bağlanır; ifade yalnız tanımlı bağlamları kullanır.
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const ok = (c, m) => { assert.ok(c, m); console.log("ok   " + m); };
const yml = fs.readFileSync(path.join(__dirname, "..", "..", ".github", "workflows", "ci-cd.yml"), "utf8").replace(/\r\n/g, "\n");
const job = yml.slice(yml.indexOf("\n  release-desktop:"), yml.indexOf("\n  verify-release:") > 0 ? yml.indexOf("\n  verify-release:") : undefined);
const m = /environment:\n\s+name: \$\{\{ (.+?) \}\}\n/.exec(job);
ok(!!m, "release-desktop işi bir environment tanımlar");
ok(/'beta'/.test(m[1]) && /'production'/.test(m[1]) && /contains\(/.test(m[1]), "ifade ön sürümü beta, kararlıyı production yapar");
ok(!/\benv\./.test(m[1]), "environment adı `env` bağlamını kullanmaz (job.environment'ta env bağlamı yok)");
// ifadeyi taklit et
const pick = (input, ver) => (((input || ver || "") + "").includes("-") ? "beta" : "production");
ok(pick("", "1.45.0") === "production" && pick("", "1.45.0-beta.2") === "beta" && pick("v1.44.8", "") === "production" && pick("v1.45.0-beta.1", "") === "beta" && pick("", "") === "production", "etiket/sürüm örnekleri doğru ortama düşer");
