// Gezgin filtre kutusu söz dizimi (saf): "ext:ts,tsx", ".md" (dosya türü) ve ad parçası bir arada yazılabilir.
// Örnek: "ext:ts auth" → adında auth geçen .ts dosyaları; ".md" → Markdown dosyaları; ".gitignore" → o dosya.
// Eşleşme dosya adının sonuna bakar (".test.ts" de çalışır); büyük/küçük harf duyarsızdır. Yalnız bellekte çalışır, hiçbir şey saklanmaz.
export interface TreeFilter {
  /** Ad parçası (küçük harf, boşlukla birleşik); boşsa ada göre süzme yok. */
  text: string;
  /** İstenen dosya türleri (noktasız, küçük harf); boşsa tür süzmesi yok. */
  exts: string[];
  /** Metin ya da tür var mı (süzgeç etkin). */
  active: boolean;
}

const MAX_EXTS = 8;
const MAX_EXT_LEN = 24;
const cleanExt = (s: string): string => s.trim().replace(/^[*.]+/, '').toLowerCase();
const validExt = (s: string): boolean => s.length > 0 && s.length <= MAX_EXT_LEN && /^[^\s\\/:*?"<>|,]+$/u.test(s);

export function parseTreeFilter(raw: string): TreeFilter {
  const exts: string[] = [];
  const words: string[] = [];
  const add = (e: string) => { const c = cleanExt(e); if (validExt(c) && !exts.includes(c) && exts.length < MAX_EXTS) exts.push(c); };
  for (const tok of raw.trim().split(/\s+/)) {
    if (!tok) continue;
    const m = /^ext:(.*)$/i.exec(tok);
    if (m) { for (const e of m[1].split(',')) add(e); continue; }
    if (/^\.[^.\s\\/]/.test(tok) && !/[\\/*?]/.test(tok)) { add(tok); continue; }
    words.push(tok);
  }
  const text = words.join(' ').toLowerCase();
  return { text, exts, active: text.length > 0 || exts.length > 0 };
}

/** Dosya adı istenen türlerden birine uyuyor mu (tür verilmediyse her ad uyar). */
export function matchesExt(name: string, exts: readonly string[]): boolean {
  if (exts.length === 0) return true;
  const n = name.toLowerCase();
  return exts.some((e) => n.endsWith('.' + e));
}
