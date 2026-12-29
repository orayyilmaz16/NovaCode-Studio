#!/usr/bin/env node
// Yerelde iş akışı denetimi: actionlint (sözdizimi/ifade) ve zizmor (güvenlik) PATH'te varsa .github/workflows'a çalıştırır; yoksa nereden
// ineceğini söyler. CI'daki denetimle aynı ayarlar (actionlint: -shellcheck= -pyflakes=; zizmor: --min-severity high, .github/zizmor.yml).
//   npm run ci:lint      çıkış: 0 temiz / araç yok, 1 bulgu var
import { spawnSync } from "node:child_process";

export const TOOLS = [
  { name: "actionlint", args: ["-no-color", "-shellcheck=", "-pyflakes="], hint: "https://github.com/rhysd/actionlint/releases (v1.7.12; CI sha256'ya sabit)" },
  { name: "zizmor", args: ["--offline", "--no-progress", "--config", ".github/zizmor.yml", "--min-severity", "high", ".github/workflows"], hint: "https://github.com/zizmorcore/zizmor/releases (v1.33.1; CI sha256'ya sabit)" },
];
/** Araç PATH'te mi? (Windows'ta `where`, diğerlerinde `which`). */
export function has(name, platform = process.platform) {
  const r = spawnSync(platform === "win32" ? "where" : "which", [name], { encoding: "utf8" });
  return r.status === 0;
}
function main() {
  let bad = 0;
  for (const t of TOOLS) {
    if (!has(t.name)) { console.log(`- ${t.name}: PATH'te yok, atlandı. İndir: ${t.hint}`); continue; }
    const r = spawnSync(t.name, t.args, { stdio: "inherit" });
    console.log(`- ${t.name}: ${r.status === 0 ? "temiz" : "BULGU VAR (çıkış " + r.status + ")"}`);
    if (r.status !== 0) bad = 1;
  }
  process.exit(bad);
}
if (process.argv[1] && /ci-lint\.mjs$/.test(process.argv[1].replace(/\\/g, "/"))) main();
