#!/usr/bin/env node
// Toplu ön yazı ekleme (F3). VARSAYILAN DENEME: hangi notlara dokunulacağını listeler, dosya yazmaz.
//   node scripts/kasa-sema-ekle.mjs            deneme raporu
//   node scripts/kasa-sema-ekle.mjs --apply    yazar (yalnız aksiyon ve ayrıntı notlarında `status` yoksa `status: güncel` ekler; kurucu onayı gerekir)
// Geri alma: git (tek PR, tek commit). Yalnız docs/brain/actions ve docs/brain/details; başka alan eklenmez.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { addStatus } from "./kasa-sema.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export function plan(root = ROOT) {
  const todo = [];
  for (const dir of ["docs/brain/actions", "docs/brain/details"]) {
    let names = []; try { names = readdirSync(join(root, dir)).filter((f) => f.endsWith(".md")); } catch { /* yok */ }
    for (const n of names) { const f = `${dir}/${n}`; const text = readFileSync(join(root, f), "utf8"); const next = addStatus(text); if (next) todo.push({ f, next }); }
  }
  return todo;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const apply = process.argv.includes("--apply");
  const todo = plan();
  console.log(`${apply ? "Yazılıyor" : "Deneme (yazılmaz)"}: ${todo.length} nota \`status: güncel\` eklenecek.`);
  for (const t of todo.slice(0, 8)) console.log(`  ${t.f}`);
  if (todo.length > 8) console.log(`  … +${todo.length - 8}`);
  if (apply) for (const t of todo) writeFileSync(join(ROOT, t.f), t.next);
}
