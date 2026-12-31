// Çalışma alanı geneli sembol arama (G63): Ctrl+T ya da palette "#" — sınıf/işlev/tür adıyla tanım satırlarını bulur. Dil sunucusu dizini yerine
// mevcut proje aramasının (search:text) düzenli ifade yolu kullanılır: sorgu YALNIZ harf/rakam/_/$ kabul eder (ifade enjeksiyonu yok), sabit bir
// tanım kalıbına gömülür; yerel, ağ yok, sonuç düz metin. Sınır: tanım anahtar sözcüğü olan satırlar (aşağıdaki liste). Test: symbol-search.test.cjs
export const SYM_MIN = 2;
export const SYM_MAX = 60;
export const SYM_INCLUDE = '*.{ts,tsx,js,jsx,mjs,cjs,vue,svelte,py,go,rs,java,kt,cs,rb,php,swift,c,cc,cpp,h,hpp}';
const KW = 'function\\*?|class|interface|type|enum|namespace|abstract\\s+class|const|let|var|def|fn|func|struct|trait|impl|object|record|protocol|module';
const NAME = '[\\w$\\u00C0-\\uFFFF]'; // ana süreç ifadesi 'u' bayrağı kullanmaz: \\p{L} yerine aralık

/** Geçerli sembol sorgusu mu (yalnız ad karakterleri, 2–60). */
const ONLY_NAME_RE = new RegExp(`^${NAME}+$`); // bayraksız (g yok): paylaşılan lastIndex yok
export const validSymbolQuery = (q: string): boolean => q.length >= SYM_MIN && q.length <= SYM_MAX && ONLY_NAME_RE.test(q);

/** Aranacak ifade: tanım anahtar sözcüğü + (isteğe bağlı değiştiriciler) + adın içinde sorgu. ReDoS'a karşı iç içe nicelik yok. */
export function symbolRegex(q: string): string | null {
  if (!validSymbolQuery(q)) return null;
  const esc = q.replace(/[\\^$.*+?()[\]{}|]/g, '\\$&'); // doğrulanmış sorguda yalnız $ olabilir; yine de tüm özel karakterler (ters bölü dahil) kaçırılır
  return `\\b(?:${KW})\\s+${NAME}*${esc}${NAME}*`;
}

export interface Sym { name: string; kind: string; path: string; rel: string; line: number }
const LINE_RE = new RegExp(`\\b(${KW})\\s+(${NAME}+)`);

/** Bir arama isabetinden tanım (ad + tür) çıkarır; const/let/var yalnız fonksiyon ya da sınıf atanıyorsa tanım sayılır. */
export function parseSymbolLine(text: string): { name: string; kind: string } | null {
  const m = LINE_RE.exec(text);
  if (!m) return null;
  const kind = m[1].replace(/\s+/g, ' ').replace(/\*/g, '');
  if (/^(const|let|var)$/.test(kind) && !/=\s*(async\s*)?(\([^)]*\)|[\p{L}\p{N}_$]+)\s*=>|=\s*(async\s+)?function\b|=\s*class\b/u.test(text.slice(m.index))) return null;
  return { name: m[2], kind };
}

/** İsabetleri ada göre sıralar: tam eşleşme > ön ek > içerir; sonra kısa ad, sonra yol. Aynı ad+dosya tekrarı atılır. */
export function rankSymbols(hits: { path: string; rel: string; line: number; text: string }[], q: string, limit = 50): Sym[] {
  const lq = q.toLowerCase(); const seen = new Set<string>(); const out: (Sym & { s: number })[] = [];
  for (const h of hits) {
    const p = parseSymbolLine(h.text);
    if (!p) continue;
    const ln = p.name.toLowerCase();
    if (!ln.includes(lq)) continue;
    const k = `${p.name}|${h.rel}`; if (seen.has(k)) continue; seen.add(k);
    out.push({ name: p.name, kind: p.kind, path: h.path, rel: h.rel, line: h.line, s: ln === lq ? 0 : ln.startsWith(lq) ? 1 : 2 });
  }
  return out.sort((a, b) => a.s - b.s || a.name.length - b.name.length || a.rel.localeCompare(b.rel) || a.line - b.line).slice(0, Math.max(1, limit)).map(({ s: _s, ...r }) => r);
}

export async function searchSymbols(q: string): Promise<Sym[]> {
  const re = symbolRegex(q);
  const api = window.electronAPI?.search;
  if (!re || !api?.text) return [];
  try {
    const r = await api.text({ query: re, regex: true, caseSensitive: false, include: SYM_INCLUDE, id: 'symbols' });
    return r.error ? [] : rankSymbols(r.results ?? [], q);
  } catch { return []; }
}
