// Kasa yazım ve tutarlılık denetimleri (KASA-YOL-HARITASI P3, P8, P11): salt okunur, bilgi/çıta amaçlı; dosya yazmaz, ağa çıkmaz.
//   node scripts/kasa-stil.mjs       bulguları yazar (çıkış kodu hep 0; çıta testi scripts/tests/kasa-stil.test.cjs)
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const rd = (root, f) => { try { return readFileSync(join(root, f), "utf8").replace(/\r\n/g, "\n"); } catch { return ""; } };
const mdIn = (root, dir) => { try { return readdirSync(join(root, dir)).filter((f) => f.endsWith(".md")).map((f) => `${dir}/${f}`); } catch { return []; } };
/** El yazısı beyin notları (üretilenler ve katalog hariç): aksiyonlar, ayrıntılar ve elle yazılan kök notlar. */
export function handWritten(root = ROOT) {
  const roots = ["BRAIN", "ONBOARDING", "PROJECT", "MIMARI", "SOZLUK", "RAPORLAR", "NEREDE"].map((n) => `docs/brain/${n}.md`);
  return [...mdIn(root, "docs/brain/actions"), ...mdIn(root, "docs/brain/details"), ...roots].filter((f) => rd(root, f));
}
/** Kod bloğu, satır içi kod, ön yazı, HTML yorumu ve bağlantı hedeflerini atar: kalan düz yazı. */
export function proseOf(text) {
  // Her kalıp, değişim bitene dek tekrarlanır: tek geçiş iç içe/kesişen işaretlerden parça bırakabilir (CodeQL: incomplete-multi-character-sanitization)
  const strip = (s, re, to = "") => { let prev; do { prev = s; s = s.replace(re, to); } while (s !== prev); return s; };
  let t = String(text).replace(/^---\n[\s\S]*?\n---\n/, "");
  t = strip(t, /```[\s\S]*?```/g);
  t = strip(t, /<!--[\s\S]*?-->/g);
  t = strip(t, /`[^`\n]*`/g);
  t = strip(t, /\]\([^)]*\)/g, "]");
  t = strip(t, /\[\[[^\]]*\]\]/g);
  return strip(t, /https?:\/\/\S+/g);
}
/** P11: düz yazıda ISO tarih (GG.AA.YYYY olmalı), e-posta ve anahtar kalıpları. Dönen: { iso:[{f,v}], mail:[...], secret:[...] }. */
export function styleFindings(root = ROOT) {
  const out = { iso: [], mail: [], secret: [] };
  for (const f of handWritten(root)) {
    const p = proseOf(rd(root, f));
    for (const m of p.matchAll(/\b(20\d{2})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])\b(?![-\w])/g)) out.iso.push({ f, v: m[0] });
    for (const m of p.matchAll(/[\w.+-]+@[\w-]+\.[\w.-]+/g)) if (!/^(noreply|support|example)@|@(example\.|users\.noreply)/.test(m[0])) out.mail.push({ f, v: m[0].replace(/^[^@]{2}[^@]*/, "**") });
    for (const m of p.matchAll(/(ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{12,}|sk-[A-Za-z0-9]{24,}|-----BEGIN [A-Z ]*PRIVATE)/g)) out.secret.push({ f, v: m[1].slice(0, 6) + "…" });
  }
  return out;
}
/** P8: canlı belgelerde "N aksiyon/tuval/iş akışı" sayıları gerçek sayıyla aynı mı. Tarihli ayrıntı/karar notları geçmiş sayı içerebilir, taranmaz. */
export function numberDrift(root = ROOT) {
  const ls = (d, re) => { try { return readdirSync(join(root, d)).filter((f) => re.test(f)).length; } catch { return 0; } };
  const actual = { aksiyon: ls("docs/brain/actions", /\.md$/), tuval: ls("docs/brain", /\.canvas$/), "iş akışı": ls(".github/workflows", /\.ya?ml$/) };
  const live = ["docs/brain/BRAIN.md", "docs/brain/ONBOARDING.md", "docs/brain/PROJECT.md", "docs/brain/MIMARI.md", "docs/brain/SOZLUK.md", "docs/brain/NEREDE.md", "README.md", "docs/wiki/Home.md", "docs/wiki/Home-EN.md"];
  const out = [];
  for (const f of live) {
    const p = proseOf(rd(root, f));
    for (const m of p.matchAll(/\b(\d{1,3}) (aksiyon|tuval|iş akışı)\b/g)) if (Number(m[1]) !== actual[m[2]]) out.push({ f, says: m[0], actual: actual[m[2]] });
  }
  return out;
}
/** D11: sözlük adayları: el yazısı notlarda en az 6 notta geçen, `SOZLUK`'ta olmayan `kod biçimli` tek sözcükler (yol, komut, nokta içerenler hariç). Bilgi amaçlı, sezgisel. */
export function glossaryCandidates(root = ROOT, minNotes = 6, max = 8) {
  const sozluk = rd(root, "docs/brain/SOZLUK.md").toLowerCase();
  const seen = new Map();
  for (const f of handWritten(root)) {
    const text = rd(root, f).replace(/^---\n[\s\S]*?\n---\n/, "").replace(/```[\s\S]*?```/g, "");
    for (const t of new Set([...text.matchAll(/`([A-Za-zÇĞİÖŞÜçğıöşü][\wÇĞİÖŞÜçğıöşü-]{4,24})`/g)].map((m) => m[1].toLowerCase()))) seen.set(t, (seen.get(t) || 0) + 1);
  }
  return [...seen].filter(([t, n]) => n >= minNotes && !sozluk.includes(t) && !/^(true|false|null|undefined|string|number|boolean|type|status|parent|purpose|reads|writes|watches|enforcedby|tags)$/.test(t)).sort((a, b) => b[1] - a[1]).slice(0, max).map(([t, n]) => ({ term: t, notes: n }));
}
/** P3: bir işe başlarken okunacak notların boyutu: BRAIN + MAP özeti yok, yalnız ilgili aksiyon + ayrıntıları. KB ve yaklaşık jeton (1 KB ≈ 256 jeton, Türkçe). */
export function contextBudget(root = ROOT) {
  const kb = (f) => Buffer.byteLength(rd(root, f)) / 1024;
  const detailsOf = new Map();
  for (const f of mdIn(root, "docs/brain/details")) { const m = /^parent:\s*(\S+)/m.exec(rd(root, f).slice(0, 600)); if (m) detailsOf.set(m[1], (detailsOf.get(m[1]) || 0) + kb(f)); }
  const rows = mdIn(root, "docs/brain/actions").map((f) => { const n = f.split("/").pop().replace(/\.md$/, ""); const a = kb(f); return { n, actionKb: a, detailKb: detailsOf.get(n) || 0 }; });
  const base = kb("docs/brain/BRAIN.md") + kb("docs/brain/ONBOARDING.md");
  const sorted = [...rows].sort((x, y) => y.actionKb - x.actionKb);
  const actionOnly = rows.map((r) => r.actionKb).sort((a, b) => a - b);
  const median = actionOnly.length ? actionOnly[Math.floor(actionOnly.length / 2)] : 0;
  return { baseKb: Math.round(base), medianKb: Math.round(median * 10) / 10, medianTokens: Math.round((base + median) * 256), biggest: sorted.slice(0, 3).map((r) => `${r.n} ${r.actionKb.toFixed(1)} KB (+ayrıntı ${r.detailKb.toFixed(0)} KB)`) };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const s = styleFindings(), n = numberDrift(), c = contextBudget();
  console.log(`P11: ISO tarih ${s.iso.length}, e-posta ${s.mail.length}, anahtar ${s.secret.length}`);
  for (const x of s.iso) console.log(`  ${x.f}: ${x.v}`);
  console.log(`P8: tutarsız sayı ${n.length}`); for (const x of n) console.log(`  ${x.f}: "${x.says}" (gerçek ${x.actual})`);
  const gc = glossaryCandidates();
  console.log(`D11: sözlük adayı ${gc.length}${gc.length ? " (" + gc.map((x) => `${x.term} ${x.notes}`).join(", ") + ")" : ""}`);
  console.log(`P3: sabit okuma ${c.baseKb} KB, ortanca aksiyon ${c.medianKb} KB (≈ ${c.medianTokens} jeton); en büyük: ${c.biggest.join(", ")}`);
}
