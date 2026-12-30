// scripts/rollback-hint.sh (B3): geri alma önerisi yalnız metin üretir, etiketi doğrular, komut enjeksiyonuna izin vermez.
const assert = require("assert");
const { spawnSync } = require("child_process");
const path = require("path");
const fs = require("fs");
const ok = (c, m) => { assert.ok(c, m); console.log("ok   " + m); };
const sh = path.join(__dirname, "..", "rollback-hint.sh");
const bash = process.platform === "win32" ? ["C:/Program Files/Git/bin/bash.exe", "bash"].find((p) => p === "bash" || fs.existsSync(p)) : "bash";
const run = (tag) => spawnSync(bash, [sh, tag], { encoding: "utf8" });
let r = run("v1.2.3");
ok(r.status === 0 && r.stdout.includes("gh release edit v1.2.3 --prerelease") && r.stdout.includes("--prerelease=false"), "geçerli etiketle prerelease komutu ve geri alma komutu üretir");
ok(r.stdout.includes("kurucu onayı") && r.stdout.includes("surum-geri-alma.md"), "silme/yeniden üretme için onay uyarısı ve kılavuz bağlantısı var");
r = run("v1.2.3;rm -rf /");
ok(r.status !== 0 && !r.stdout.includes("rm -rf"), "geçersiz/enjeksiyonlu etiket reddedilir");
ok(run("").status !== 0, "boş etiket reddedilir");
const yml = fs.readFileSync(path.join(__dirname, "..", "..", ".github", "workflows", "ci-cd.yml"), "utf8");
ok((yml.match(/rollback-hint\.sh/g) || []).length === 2, "ci-cd.yml: imza doğrulama ve kurulum duman issue'ları geri alma önerisini ekler");
