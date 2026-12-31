#!/usr/bin/env node
// Bir iş alanı için okunacak her şeyi sırayla basar (KASA-YOL-HARITASI P4): aksiyon amacı, önce oku/bitince yaz, izlenen kod, koruyan testler, ayrıntı notları, ilgili kararlar.
//   npm run beyin -- <aksiyon-adı>      örn: npm run beyin -- ci-cd        (ad yoksa ya da bulunamazsa en yakın adları önerir)
// Salt okunur, ağa çıkmaz. Not içeriğini değil yolları ve başlıkları basar; tam metin için ilgili notu aç.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { frontmatter } from "./vault-lib.mjs";
import { byPath, loadEntries, search } from "./karar.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const names = (root) => readdirSync(join(root, "docs/brain/actions")).filter((f) => f.endsWith(".md")).map((f) => f.replace(/\.md$/, "")).sort();

/** Saf: { found, lines } — alan adı → okuma planı satırları. */
export function plan(root, name) {
  const all = names(root);
  const hit = all.includes(name) ? name : all.filter((n) => n.includes(name));
  if (!name || (Array.isArray(hit) && hit.length !== 1)) return { found: false, lines: [name ? `Eşleşme yok ya da belirsiz: "${name}".` : "Alan adı ver.", `Aksiyonlar: ${(Array.isArray(hit) && hit.length ? hit : all).join(", ")}`] };
  const n = Array.isArray(hit) ? hit[0] : hit;
  const fm = frontmatter(readFileSync(join(root, `docs/brain/actions/${n}.md`), "utf8"));
  const L = [];
  L.push(`# ${n}: ${fm.purpose || ""}`, "", `1. Oku: docs/brain/actions/${n}.md`);
  if ((fm.reads || []).length) L.push(`   Önce oku: ${fm.reads.join(", ")}`);
  if ((fm.writes || []).length) L.push(`   Bitince güncelle: ${fm.writes.join(", ")}`);
  const dets = readdirSync(join(root, "docs/brain/details")).filter((f) => f.endsWith(".md") && new RegExp(`^parent:\\s*${n}\\s*$`, "m").test(readFileSync(join(root, "docs/brain/details", f), "utf8").slice(0, 800)));
  L.push("", `2. Ayrıntı notları (${dets.length}):`, ...(dets.slice(0, 12).map((f) => `   docs/brain/details/${f}`)), ...(dets.length > 12 ? [`   … +${dets.length - 12}`] : []));
  L.push("", `3. İzlenen kod (${(fm.watches || []).length}):`, ...(fm.watches || []).map((w) => `   ${w}${existsSync(join(root, w)) ? "" : "  (YOK)"}`));
  L.push("", `4. Koruyan testler (${(fm.enforcedBy || []).length}):`, ...(fm.enforcedBy || []).map((t) => `   ${t}`));
  const entries = loadEntries(root);
  const rel = [...new Map([...search(entries, n), ...(fm.watches || []).flatMap((w) => byPath(entries, w))].map((e) => [e.title, e])).values()].slice(0, 6);
  L.push("", `5. İlgili kararlar (en çok 6; tamamı: npm run karar -- "${n}"):`, ...(rel.length ? rel.map((e) => `   ${e.title.slice(0, 110)}  [${e.source}]`) : ["   (yok)"]));
  return { found: true, lines: L };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const r = plan(ROOT, (process.argv[2] || "").trim());
  console.log(r.lines.join("\n"));
  process.exitCode = r.found ? 0 : 1;
}
