#!/usr/bin/env node
// "Bu not hâlâ doğru" işareti: aksiyon/ayrıntı/wiki notunun sonuna `<!-- doğrulandı: GG.AA.YYYY -->` yazar (varsa günceller).
// Kasa bekçisinin bayatlık sayacı git tarihi ile bu tarihin yenisinden başlar. Kod yoksa gerçekten okuyup doğruladıktan SONRA kullan:
// işaret içeriği değiştirmez, yalnız "gözden geçirildi" der. Kullanım: node scripts/not-dogrula.mjs <not.md> [...]  (npm run not:dogrula -- <yol>)
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const ALLOWED = /^docs\/(brain\/(actions|details)|wiki)\/[^/]+\.md$/;
const today = () => { const d = new Date(); const p = (n) => String(n).padStart(2, "0"); return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}`; };
const MARK = /\n?<!--\s*doğrulandı:[^>]*-->[ \t]*(\r?\n)?/u;

export function stamp(text, date = today()) {
  const nl = text.includes("\r\n") ? "\r\n" : "\n";
  const line = `<!-- doğrulandı: ${date} -->`;
  // vault bağlantı bloğunun öncesine yazılır (üretilen blok elle bozulmasın); blok yoksa sona
  const body = text.replace(MARK, "").replace(/\s+$/, "");
  const k = body.indexOf("<!-- vault:links:start");
  return k >= 0 ? `${body.slice(0, k).replace(/\s+$/, "")}${nl}${nl}${line}${nl}${nl}${body.slice(k)}${nl}` : `${body}${nl}${nl}${line}${nl}`;
}

if (/not-dogrula\.mjs$/.test(process.argv[1] || "")) {
  const files = process.argv.slice(2).map((f) => f.replace(/\\/g, "/"));
  if (!files.length) { console.error("Kullanım: node scripts/not-dogrula.mjs <aksiyon-ayrıntı-ya-da-wiki-notu.md> [...]"); process.exit(1); }
  let bad = 0;
  for (const f of files) {
    if (!ALLOWED.test(f) || !existsSync(f)) { console.error(`atlandı (aksiyon/ayrıntı/wiki notu değil ya da yok): ${f}`); bad++; continue; }
    writeFileSync(f, stamp(readFileSync(f, "utf8")));
    console.log(`doğrulandı ${today()}: ${f}`);
  }
  process.exit(bad ? 1 : 0);
}
