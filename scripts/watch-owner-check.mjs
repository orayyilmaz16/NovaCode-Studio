#!/usr/bin/env node
// Sahip kontrolü (bilgi raporu, hiçbir şeyi değiştirmez): src/ dosyalarının aksiyon sahipliği dosya adına göre sezgiyle dağıtıldı.
// Bu betik import grafiğine bakar: bir dosya, kendi sahibi dışındaki bir aksiyonun dosyalarıyla belirgin biçimde daha çok bağlıysa
// ("kullandığı + kendisini kullanan" komşuların çoğu başka aksiyonda) taşıma önerir. Çıkış her zaman 0 (öneridir, karar sende).
// Kullanım: node scripts/watch-owner-check.mjs [--json] [--min 3]   (npm run watch:owner)   Kural: docs/brain/actions/obsidian.md
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

const args = process.argv.slice(2);
const MIN = Number(args[args.indexOf("--min") + 1]) || 3;

export const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));
// Önerilmeyen hedefler: genel arayüz ve çeviri aksiyonları (neredeyse her dosyaya komşu olduklarından oy toplarlar, bilgi taşımaz)
const GENERIC = new Set(["ui-design", "i18n"]);
const SPEC = /(?:from\s+|import\s*\(\s*|import\s+)["'](\.{1,2}\/[^"']+)["']/g;

/** Göreli import'ları dosya yoluna çözer (.ts, .tsx, /index.ts(x), olduğu gibi). Var olmayanı atar. */
export function importsOf(file, text, exists = existsSync) {
  const out = [];
  for (const m of text.matchAll(SPEC)) {
    const base = normalize(join(dirname(file), m[1])).replace(/\\/g, "/");
    const hit = [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`].find((p) => /\.(tsx?)$/.test(p) && exists(p));
    if (hit) out.push(hit);
  }
  return out;
}

/** owners: dosya → [aksiyon adları]. edges: [[a, b], …] (a, b'yi içe aktarır). Döner: taşıma önerileri. */
export function suggest(owners, edges, min = MIN) {
  const nb = new Map();
  for (const [a, b] of edges) { (nb.get(a) || nb.set(a, []).get(a)).push(b); (nb.get(b) || nb.set(b, []).get(b)).push(a); }
  const out = [];
  for (const [file, cur] of owners) {
    if (file.startsWith("src/i18n/")) continue; // çeviri dosyaları sözlük sahibidir (i18n), içerik başka aksiyonun olsa da
    const votes = new Map();
    for (const n of nb.get(file) || []) for (const o of owners.get(n) || []) votes.set(o, (votes.get(o) || 0) + 1);
    const total = [...votes.values()].reduce((a, b) => a + b, 0);
    const own = cur.reduce((a, o) => a + (votes.get(o) || 0), 0);
    const best = [...votes.entries()].filter(([o]) => !cur.includes(o) && !GENERIC.has(o)).sort((a, b) => b[1] - a[1])[0];
    if (best && best[1] >= min && best[1] >= own * 2 && best[1] / total >= 0.5) out.push({ file, current: cur, suggested: best[0], votes: best[1], own, total });
  }
  return out.sort((a, b) => b.votes - a.votes || a.file.localeCompare(b.file));
}

function main() {
  const owners = new Map();
  const dir = "docs/brain/actions";
  const acts = readdirSync(dir).filter((f) => f.endsWith(".md")).map((f) => {
    const m = /^watches: \[(.*)\]/m.exec(readFileSync(`${dir}/${f}`, "utf8").slice(0, 6000));
    return { name: f.slice(0, -3), w: m ? m[1].split(",").map((x) => x.trim()).filter(Boolean) : [] };
  });
  const src = walk("src").filter((f) => /\.(ts|tsx)$/.test(f) && !/\.d\.ts$/.test(f));
  for (const f of src) owners.set(f, acts.filter((a) => a.w.some((w) => w === f || (w.endsWith("/") && f.startsWith(w)))).map((a) => a.name));
  const edges = [];
  for (const f of src) for (const t of importsOf(f, readFileSync(f, "utf8"))) if (owners.has(t) && t !== f) edges.push([f, t]);
  const res = suggest(owners, edges);
  if (args.includes("--json")) { console.log(JSON.stringify(res, null, 1)); return; }
  console.log(`Sahip kontrolü: ${src.length} dosya, ${edges.length} bağ, ${res.length} taşıma önerisi (eşik ${MIN} oy).`);
  for (const r of res.slice(0, 25)) console.log(`  ${r.file}: ${r.current.join("+") || "—"} → ${r.suggested}  (${r.votes}/${r.total} komşu burada, kendi sahibinde ${r.own})`);
  if (res.length > 25) console.log(`  … (+${res.length - 25}); tamamı için --json`);
}
if (/watch-owner-check\.mjs$/.test(process.argv[1] || "")) main();
