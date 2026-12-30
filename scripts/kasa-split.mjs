#!/usr/bin/env node
// Kasa bekçisinin bölme taslağını UYGULAR (dosya yazar): aksiyon notundaki büyük `##` bölümlerini docs/brain/details/ altına taşır, ana nota kısa işaretçi bırakır.
//   node scripts/kasa-split.mjs <aksiyon> [--min-kb 18] [--apply]      --apply yoksa yalnız ne yapılacağını yazar. Sonra `npm run brain` ve `npm run brain:check`.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { splitPlan } from "./kasa-bekci.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Saf: ana not metni + plan → { parent, files:[{path, content}] }. Bölümün gövdesi aynen taşınır, ana notta tek satırlık işaretçi kalır. */
export function applySplit(text, plan, today = "30.12.2026") {
  const nl = text.includes("\r\n") ? "\r\n" : "\n";
  let t = text.replace(/\r\n/g, "\n");
  const files = [];
  for (const m of plan.move) {
    const start = t.indexOf(`\n## ${m.title}\n`);
    if (start < 0) continue;
    const from = start + 1;
    const rest = t.slice(from + 3);
    const nxt = rest.search(/\n## /);
    const end = nxt < 0 ? t.length : from + 3 + nxt + 1;
    const block = t.slice(from, end);
    const body = block.replace(/^## .*\n/, "").trimEnd();
    const base = m.target.replace(/^docs\/brain\/details\//, "").replace(/\.md$/, "");
    files.push({ path: m.target, content: `---\ntype: ayrinti\nparent: ${plan.name}\npurpose: ${m.title} (ana nottan taşındı, ${today})\n---\n# ${m.title}\n\n> Üst aksiyon: [[actions/${plan.name}|${plan.name}]].\n\n${body}\n`.replace(/\n/g, nl) });
    t = t.slice(0, from) + `## ${m.title}\nAyrıntı: [[details/${base}|${m.title}]] (taşındı ${today}).\n\n` + t.slice(end);
  }
  return { parent: t.replace(/\n/g, nl), files };
}

function main(argv) {
  const name = argv.find((a) => !a.startsWith("--"));
  const apply = argv.includes("--apply");
  const mi = argv.indexOf("--min-kb"), minKb = mi >= 0 ? Number(argv[mi + 1]) : 18;
  if (!name) { console.error("kullanım: kasa-split.mjs <aksiyon> [--min-kb N] [--apply]"); process.exit(1); }
  const p = join(ROOT, "docs", "brain", "actions", `${name}.md`);
  if (!existsSync(p)) { console.error("not yok: " + p); process.exit(1); }
  const text = readFileSync(p, "utf8");
  const kb = Buffer.byteLength(text) / 1024;
  if (kb < minKb) { console.log(`${name}: ${kb.toFixed(1)} KB < ${minKb} KB, atlandı.`); return; }
  const plan = splitPlan(text, name);
  const r = applySplit(text, plan);
  console.log(`${name}: ${plan.totalKb} → ${plan.afterKb} KB, ${r.files.length} bölüm taşınıyor${apply ? "" : " (deneme; --apply ile yaz)"}`);
  if (!apply) return;
  for (const f of r.files) { const fp = resolve(ROOT, f.path); if (existsSync(fp)) { console.error("hedef var, atlandı: " + f.path); continue; } writeFileSync(fp, f.content); }
  writeFileSync(p, r.parent);
}
if (process.argv[1] && /kasa-split\.mjs$/.test(process.argv[1].replace(/\\/g, "/"))) main(process.argv.slice(2));
