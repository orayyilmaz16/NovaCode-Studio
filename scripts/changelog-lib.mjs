// Sürüm notu parçaları (changelog.d/*.md): her değişiklik kendi dosyasına yazar, böylece PR'lar CHANGELOG.md'nin aynı satırlarında çakışmaz.
// release.mjs `prepare` parçaları CHANGELOG'daki `Unreleased` maddeleriyle birleştirir ve sürüm bölümüne taşıyınca siler.
// Biçim ve kural: docs/brain/actions/versioning.md (Sürüm notu parçaları)
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { stripHtmlComments } from "./vault-lib.mjs";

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

// ---------- AGENT.md Durum notu parçaları (durum.d/) ----------
// Devir notları da dal başına ayrı dosyadır (AGENT.md Durum'un en üstüne eşzamanlı yazmak çakışma doğuruyordu).
// top-docs.mjs en yeni DURUM_SHOWN notu AGENT.md içindeki <!-- durum:start/end --> bloğuna basar.
export const DURUM_DIR = "durum.d";
export const DURUM_SHOWN = 10;
export const DURUM_KEEP = 30;
/** Açık maddeli notlar silinmez; yine de toplam bu sayıyı aşarsa en eskiler (açık olsa da) gider (sınırsız büyümesin). */
export const DURUM_HARD_MAX = 60;
/** Not metninde çözülmemiş "Açık: …" maddesi var mı ("Açık: yok / — / -" çözülmüş sayılır; vault.mjs ile aynı ayrıştırma). */
export function hasOpenItem(text) {
  const body = stripHtmlComments(text).replace(/\s+/g, " ").trim();
  const m = /A[çÇ]ık(?:\s+i[şŞ](?:ler)?)?\s*:\s*(.+)$/u.exec(body);
  const x = m ? m[1].replace(/[[\]|]/g, "").trim() : "";
  return !!x && !/^(yok|—|-|none)(?![\p{L}\p{N}])/iu.test(x);
}
/** Silinecek not adları (eskiden yeniye sıralı `names`, içerik `read(name)`): KEEP üstündekilerden açık maddeli olmayanlar; HARD_MAX aşılırsa en eskiler. */
export function durumToPrune(names, read) {
  const sorted = [...names].sort();
  const over = sorted.slice(0, Math.max(0, sorted.length - DURUM_KEEP));
  const drop = new Set(over.filter((n) => !hasOpenItem(read(n))));
  const kept = sorted.filter((n) => !drop.has(n));
  for (const n of kept.slice(0, Math.max(0, kept.length - DURUM_HARD_MAX))) drop.add(n);
  return [...drop];
}
export const isDurumPath = (f) => /^durum\.d\/[^/]+\.md$/.test(String(f).replace(/\\/g, "/")) && !/\/README\.md$/i.test(f);

/** En yeni `limit` not satırı (ad zaman damgasıyla başlar; yeniden eskiye). */
export function readDurum(root = ".", limit = DURUM_SHOWN) {
  const dir = join(root, DURUM_DIR);
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((n) => n.endsWith(".md") && !/^readme\.md$/i.test(n)).sort().reverse().slice(0, limit)
    .map((n) => readFileSync(join(dir, n), "utf8").replace(/\r\n/g, "\n").trim())
    .filter(Boolean).map((t) => (t.startsWith("- ") ? t : `- ${t}`));
}
