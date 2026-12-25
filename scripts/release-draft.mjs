// Sürüm notu taslağı (G57): iki etiket/ref arası EKLENEN changelog.d parçalarından TR+EN taslak üretir (release-notes biçimi). Yalnız stdout'a yazar,
// hiçbir dosyayı değiştirmez, ağ yok; yayın/sürüm kararı insanındır. Kullanım: node scripts/release-draft.mjs [from] [to]  (varsayılan: son etiket..HEAD)
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { isFragmentPath, parseFragment } from "./changelog-lib.mjs";

export const CATS = [
  [["breaking"], "Kırıcı değişiklikler", "Breaking changes"],
  [["feat"], "Yeni özellikler", "New features"],
  [["fix"], "Düzeltmeler", "Fixes"],
  [["security"], "Güvenlik", "Security"],
  [["perf", "improve"], "İyileştirmeler", "Improvements"],
  [["docs"], "Belgeler", "Documentation"],
];
const tagOf = (line) => /^- \[(\w+)\]/.exec(line)?.[1] || "improve";
const textOf = (line) => line.replace(/^- (\[\w+\]\s*)?/, "");

/** parçalar: parseFragment çıktıları. Aynı metin tekrar etmez; etiketsiz = improve. { tr, en } düz metin döner. */
export function draft(parsed, version = "vX.Y.Z", date = "") {
  const items = { tr: [], en: [] };
  const seen = { tr: new Set(), en: new Set() };
  for (const p of parsed) for (const lang of ["tr", "en"]) for (const l of p[lang]) {
    const x = { tag: tagOf(l), text: textOf(l) };
    if (!seen[lang].has(x.text)) { seen[lang].add(x.text); items[lang].push(x); }
  }
  const render = (lang) => {
    const idx = lang === "tr" ? 1 : 2, out = [];
    for (const [tags, ...titles] of CATS) {
      const hit = items[lang].filter((x) => tags.includes(x.tag));
      if (hit.length) out.push(`#### ${titles[idx - 1]}`, ...hit.map((x) => `- ${x.text}`), "");
    }
    return out.join("\n").trimEnd();
  };
  const tr = render("tr"), en = render("en");
  return { count: items.en.length, text: `# NovaCode Studio ${version}${date ? ` · ${date}` : ""} (TASLAK — insan onayı gerekir)\n\n## Türkçe\n${tr || "_(madde yok)_"}\n\n## English\n${en || "_(no items)_"}\n` };
}

const git = (a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const safeRef = (r) => /^[\w./~^-]{1,100}$/.test(r) && !r.startsWith("-");

/** from..to arasında eklenen parçaları (eklendikleri işlemden; sonradan silinmiş olsalar da) okur. */
export function fragmentsBetween(from, to) {
  if (!safeRef(from) || !safeRef(to)) throw new Error("geçersiz ref");
  const log = git(["log", `${from}..${to}`, "--diff-filter=A", "--name-only", "--pretty=format:#%H", "--", "changelog.d"]).split("\n");
  const out = []; let sha = "";
  for (const l of log) {
    if (l.startsWith("#")) { sha = l.slice(1); continue; }
    if (l && isFragmentPath(l)) { try { out.push(parseFragment(git(["show", `${sha}:${l}`]))); } catch { /* parça yok sayılır */ } }
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const last = (() => { try { return git(["describe", "--tags", "--abbrev=0"]).trim(); } catch { return ""; } })();
  const from = process.argv[2] || last, to = process.argv[3] || "HEAD";
  if (!from) { console.error("Etiket yok: from verin."); process.exit(1); }
  try {
    const d = draft(fragmentsBetween(from, to), `${from}..${to}`);
    if (!d.count) console.error(`Uyarı: ${from}..${to} arasında changelog.d parçası bulunamadı.`);
    process.stdout.write(d.text);
  } catch (e) { console.error(String(e.message || e)); process.exit(1); }
}
