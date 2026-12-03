#!/usr/bin/env node
// README.md ve SECURITY.md içindeki türetilebilir bilgileri (sürüm) işaretli bloklarda günceller.
// LICENSE'a ASLA yazmaz; yalnız değişmişse uyarır (auto-commit de onaysız LICENSE'ı commit etmez).
// Kural: docs/brain/actions/doc-sync.md. Kipler: sync (varsayılan) | check (değişiklik gerekiyorsa çıkış 1)
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const MODE = process.argv[2] || "sync";
const ver = JSON.parse(readFileSync("package.json", "utf8")).version;
const REPO = "https://github.com/orayyilmaz16/NovaCode-Studio";

const blocks = {
  "README.md": { name: "latest", text: `Şu anki sürüm: **v${ver}** · [sürüm notları](${REPO}/releases/tag/v${ver})` },
  "SECURITY.md": {
    name: "supported",
    text: `Güncel sürüm / Current version: **v${ver}** (güvenlik düzeltmesi alan tek sürüm / the only version receiving security fixes).`,
  },
};

let changed = [];
for (const [file, { name, text }] of Object.entries(blocks)) {
  if (!existsSync(file)) continue;
  const s = readFileSync(file, "utf8");
  const re = new RegExp(`(<!-- ${name}:start -->)[\\s\\S]*?(<!-- ${name}:end -->)`);
  if (!re.test(s)) continue;
  const next = s.replace(re, (_m, a, z) => `${a}\n${text}\n${z}`);
  if (next !== s) { changed.push(file); if (MODE !== "check") writeFileSync(file, next); }
}
console.log(changed.length ? `üst belge ${MODE === "check" ? "güncel değil" : "güncellendi"}: ${changed.join(", ")}` : "üst belgeler güncel");
process.exit(MODE === "check" && changed.length ? 1 : 0);
