// scripts/setup-signing.mjs: eksik ayar tespiti (saf) ve betiğin global ayara dokunmadığı.
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");
const ok = (c, m) => { assert.ok(c, m); console.log("ok   " + m); };
(async () => {
  const m = await import(pathToFileURL(path.join(__dirname, "..", "setup-signing.mjs")).href);
  const key = "/h/.ssh/" + m.KEY_NAME;
  ok(m.missingConfig({}, key).length === 3, "boş ayar: üç ayar eksik");
  ok(m.missingConfig({ "gpg.format": "ssh", "user.signingkey": key + ".pub", "commit.gpgsign": "true" }, key).length === 0, "tam ayar: eksik yok");
  ok(m.missingConfig({ "gpg.format": "openpgp", "user.signingkey": key + ".pub", "commit.gpgsign": "true" }, key).join() === "gpg.format", "yanlış biçim tespit edilir");
  const src = fs.readFileSync(path.join(__dirname, "..", "setup-signing.mjs"), "utf8");
  ok(!/"--global"/.test(src) && /"--local"/.test(src), "yalnız --local git ayarı yazılır, global'e dokunulmaz");
  ok(/"-N", ""/.test(src) && !/readFileSync\(key,/.test(src), "parolasız imza anahtarı üretilir; özel anahtar hiç okunmaz/yazdırılmaz");
})().catch((e) => { console.error(e); process.exit(1); });
