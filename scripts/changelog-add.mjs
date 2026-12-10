#!/usr/bin/env node
// Sürüm notu parçası ekler: changelog.d/<zaman>-<ad>.md (CHANGELOG.md'ye dokunmaz, çakışma çıkarmaz).
//   npm run changelog:add -- --tag fix --slug repo-acilis --tr "**Başlık:** metin" --en "**Title:** text"
// Etiketler: feat | fix | perf | improve | security | breaking | docs. tr ve en maddesi birlikte zorunludur.
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { FRAGMENT_DIR, renderFragment } from "./changelog-lib.mjs";

const TAGS = ["feat", "fix", "perf", "improve", "security", "breaking", "docs"];
const a = process.argv.slice(2);
const val = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined; };
const tag = val("--tag"); const tr = val("--tr"); const en = val("--en");
const slug = (val("--slug") || "degisiklik").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "degisiklik";
if (!TAGS.includes(tag) || !tr || !en) {
  console.error(`Kullanım: npm run changelog:add -- --tag <${TAGS.join("|")}> --slug <ad> --tr "**Başlık:** metin" --en "**Title:** text"`);
  process.exit(1);
}
const stamp = new Date().toISOString().replace(/\.\d+Z$/, "").replace(/[-:]/g, "").replace("T", "-");
mkdirSync(FRAGMENT_DIR, { recursive: true });
// Rastgele 4 hane: iki dal aynı saniyede aynı adı seçse bile dosya adı çakışmaz (add/add çakışması çıkmaz)
let file;
do file = `${FRAGMENT_DIR}/${stamp}-${slug}-${randomBytes(2).toString("hex")}.md`; while (existsSync(file));
writeFileSync(file, renderFragment(tag, tr, en));
console.log(`Yazıldı: ${file}`);
