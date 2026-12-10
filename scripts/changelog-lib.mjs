// Sürüm notu parçaları (changelog.d/*.md): her değişiklik kendi dosyasına yazar, böylece PR'lar CHANGELOG.md'nin aynı satırlarında çakışmaz.
// release.mjs `prepare` parçaları CHANGELOG'daki `Unreleased` maddeleriyle birleştirir ve sürüm bölümüne taşıyınca siler.
// Biçim ve kural: docs/brain/actions/versioning.md (Sürüm notu parçaları)
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const FRAGMENT_DIR = "changelog.d";
export const isFragmentPath = (f) => /^changelog\.d\/[^/]+\.md$/.test(String(f).replace(/\\/g, "/")) && !/\/README\.md$/i.test(f);

/** Bir parça dosyasından { tr: ["- [fix] **...", ...], en: [...] } çıkarır. `### tr` / `### en` başlıkları; başka satırlar yok sayılır. */
export function parseFragment(text) {
  const out = { tr: [], en: [] };
  let cur = null;
  for (const raw of String(text).replace(/\r\n/g, "\n").split("\n")) {
    const h = /^###\s+(tr|en)\s*$/i.exec(raw);
    if (h) { cur = h[1].toLowerCase(); continue; }
    if (cur && raw.startsWith("- ")) out[cur].push(raw);
    else if (cur && out[cur].length && /^\s+\S/.test(raw)) out[cur][out[cur].length - 1] += "\n" + raw;
  }
  return out;
}

/** Dizindeki tüm parçaları ada göre sıralı okur (ad zaman damgasıyla başlar: eskiden yeniye). */
export function readFragments(root = ".") {
  const dir = join(root, FRAGMENT_DIR);
  if (!existsSync(dir)) return { tr: [], en: [], files: [] };
  const files = readdirSync(dir).filter((n) => n.endsWith(".md") && !/^readme\.md$/i.test(n)).sort();
  const all = { tr: [], en: [], files: files.map((n) => `${FRAGMENT_DIR}/${n}`) };
  for (const n of files) {
    const p = parseFragment(readFileSync(join(dir, n), "utf8"));
    all.tr.push(...p.tr); all.en.push(...p.en);
  }
  return all;
}

/** Parça dosyasının metni (changelog-add ve testler kullanır). */
export function renderFragment(tag, tr, en) {
  return `### tr\n\n- [${tag}] ${tr.trim()}\n\n### en\n\n- [${tag}] ${en.trim()}\n`;
}
