// scripts/merge-update-yml.mjs: macOS x64 + arm64 güncelleme dosyalarını tek latest-mac.yml'e birleştirir (v1.44.4'ün gerçek dosyasıyla birebir).
const assert = require("assert");
const path = require("path");
const { pathToFileURL } = require("url");
const ok = (c, m) => { assert.ok(c, m); console.log("ok   " + m); };

const REAL = `version: 1.44.4
files:
  - url: NovaCode-Studio-1.44.4-mac-x64.zip
    sha512: AAAA
    size: 131237086
  - url: NovaCode-Studio-1.44.4-mac-arm64.zip
    sha512: BBBB
    size: 127084985
  - url: NovaCode-Studio-1.44.4-mac-x64.dmg
    sha512: CCCC
    size: 135290259
  - url: NovaCode-Studio-1.44.4-mac-arm64.dmg
    sha512: DDDD
    size: 131110999
path: NovaCode-Studio-1.44.4-mac-x64.zip
sha512: AAAA
releaseDate: '2026-12-29T10:31:07.797Z'
`;
const X64 = `version: 1.44.4
files:
  - url: NovaCode-Studio-1.44.4-mac-x64.zip
    sha512: AAAA
    size: 131237086
  - url: NovaCode-Studio-1.44.4-mac-x64.dmg
    sha512: CCCC
    size: 135290259
path: NovaCode-Studio-1.44.4-mac-x64.zip
sha512: AAAA
releaseDate: '2026-12-29T10:31:07.797Z'
`;
const ARM = `version: 1.44.4
files:
  - url: NovaCode-Studio-1.44.4-mac-arm64.zip
    sha512: BBBB
    size: 127084985
  - url: NovaCode-Studio-1.44.4-mac-arm64.dmg
    sha512: DDDD
    size: 131110999
path: NovaCode-Studio-1.44.4-mac-arm64.zip
sha512: BBBB
releaseDate: '2026-12-29T10:31:40.001Z'
`;

(async () => {
  const m = await import(pathToFileURL(path.join(__dirname, "..", "merge-update-yml.mjs")).href);
  const merged = m.mergeUpdate([m.parseUpdateYml(X64), m.parseUpdateYml(ARM)]);
  ok(m.renderUpdateYml(merged) === REAL, "birleşim tek işte iki mimari derleyen çıktıyla birebir aynı (sıra, path, sha512, releaseDate)");
  ok(m.renderUpdateYml(m.mergeUpdate([m.parseUpdateYml(ARM), m.parseUpdateYml(X64)])).includes("path: NovaCode-Studio-1.44.4-mac-arm64.zip"), "girdi sırası path'i belirler");
  ok(m.parseUpdateYml(REAL).files.length === 4 && m.parseUpdateYml(REAL).files[1].size === "127084985", "ayrıştırma: 4 dosya, boyut");
  assert.throws(() => m.mergeUpdate([m.parseUpdateYml(X64), m.parseUpdateYml(ARM.replace("1.44.4", "1.44.5"))]), /sürümler farklı/);
  ok(true, "sürümler farklıysa hata verir");
  assert.throws(() => m.parseUpdateYml("foo"), /tanınmayan|version/);
  ok(true, "bozuk girdi hata verir");
  const dup = m.mergeUpdate([m.parseUpdateYml(X64), m.parseUpdateYml(X64)]);
  ok(dup.files.length === 2, "aynı dosya iki kez listelenmez");
})().catch((e) => { console.error(e); process.exit(1); });
