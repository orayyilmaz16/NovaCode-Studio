// Gezgin filtre kutusu söz dizimi (saf): "ext:ts,tsx", ".md" (dosya türü), dışlama ("-ext:map", "-.map"), "is:folder" (yalnız klasörler)
// ve ad parçası bir arada yazılabilir.
// Örnek: "ext:ts auth" → adında auth geçen .ts dosyaları; ".md" → Markdown dosyaları; ".gitignore" → o dosya;
// "-ext:map" → .map dosyaları hariç her şey; "is:folder src" → adında src geçen klasörler (dosya yok).
// Eşleşme dosya adının sonuna bakar (".test.ts" de çalışır); büyük/küçük harf duyarsızdır. Yalnız bellekte çalışır, hiçbir şey saklanmaz.
export interface TreeFilter {
  /** Ad parçası (küçük harf, boşlukla birleşik); boşsa ada göre süzme yok. */
  text: string;
  /** İstenen dosya türleri (noktasız, küçük harf); boşsa tür süzmesi yok. */
  exts: string[];
  /** Dışlanan dosya türleri ("-ext:map"); istenen türle çakışırsa dışlama kazanır. */
  notExts: string[];
  /** "is:folder" / "is:dir": yalnız klasörler gösterilir (dosya yok). */
  foldersOnly: boolean;
  /** Metin, tür, dışlama ya da klasör süzgeci var mı (süzgeç etkin). */
  active: boolean;
}

const MAX_EXTS = 8;
const MAX_EXT_LEN = 24;
const cleanExt = (s: string): string => s.trim().replace(/^[*.]+/, '').toLowerCase();
const validExt = (s: string): boolean => s.length > 0 && s.length <= MAX_EXT_LEN && /^[^\s\\/:*?"<>|,]+$/u.test(s);

export function parseTreeFilter(raw: string): TreeFilter {
  const exts: string[] = [];
  const notExts: string[] = [];
  const words: string[] = [];
  let foldersOnly = false;
  const addTo = (list: string[], e: string) => { const c = cleanExt(e); if (validExt(c) && !list.includes(c) && list.length < MAX_EXTS) list.push(c); };
  for (const tok of raw.trim().split(/\s+/)) {
    if (!tok) continue;
    if (/^is:(folders?|dirs?)$/i.test(tok)) { foldersOnly = true; continue; }
    const neg = /^-ext:(.*)$/i.exec(tok);
    if (neg) { for (const e of neg[1].split(',')) addTo(notExts, e); continue; }
    if (/^-\.[^.\s\\/]/.test(tok) && !/[\\/*?]/.test(tok)) { addTo(notExts, tok.slice(1)); continue; }
    const m = /^ext:(.*)$/i.exec(tok);
    if (m) { for (const e of m[1].split(',')) addTo(exts, e); continue; }
    if (/^\.[^.\s\\/]/.test(tok) && !/[\\/*?]/.test(tok)) { addTo(exts, tok); continue; }
    words.push(tok);
  }
  const text = words.join(' ').toLowerCase();
  return { text, exts, notExts, foldersOnly, active: text.length > 0 || exts.length > 0 || notExts.length > 0 || foldersOnly };
}

/** Dosya adı istenen türlerden birine uyuyor ve dışlananlardan hiçbirine uymuyor mu (tür verilmediyse her ad uyar). */
export function matchesExt(name: string, exts: readonly string[], notExts: readonly string[] = []): boolean {
  const n = name.toLowerCase();
  if (notExts.some((e) => n.endsWith('.' + e))) return false;
  return exts.length === 0 || exts.some((e) => n.endsWith('.' + e));
}
