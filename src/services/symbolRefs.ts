// Sembol bağlamı (G19): sohbette `@refs` — imlecin/seçimin altındaki adın tanımı, içe aktaran dosyalar ve kullanım satırları, çalışma alanı aramasından
// (search:text, tam sözcük) toplanır; sınıflandırılır, kırpılır, sır maskelenir (formatCtxBlock). Dil sunucusu yok: metin tabanlıdır (yorum/dize içindeki
// eşleşmeler ayıklanmaz). "Çağırdıkları" listesi yok. Yerel; ağ yok. Test: symbol-refs.test.cjs
import { SYM_INCLUDE, parseSymbolLine } from './symbolSearch';

export const REFS_MAX_USES = 25;
export const REFS_MAX_IMPORTS = 12;
const IDENT = /^[\p{L}_$][\p{L}\p{N}_$]{1,59}$/u;
const IMPORT_RE = /^\s*(?:import\b|export\b[^=(]*\bfrom\b|(?:const|let|var)\s+[^=]+=\s*require\(|from\s+\S+\s+import\b|use\s+[\w:{}, ]+;|#include\b)/;
type Hit = { rel: string; line: number; text: string };

export const validIdent = (s: string): boolean => IDENT.test(s);

/** Seçim tek bir adsa o, değilse imlecin altındaki sözcük. Geçerli ad değilse boş. */
export function pickSymbol(selection: string, word: string): string {
  const s = selection.trim();
  if (validIdent(s)) return s;
  const w = word.trim();
  return !s && validIdent(w) ? w : '';
}

export function classifyRefs(hits: readonly Hit[], name: string): { defs: Hit[]; imports: Hit[]; uses: Hit[] } {
  const defs: Hit[] = []; const imports: Hit[] = []; const uses: Hit[] = [];
  for (const h of hits) {
    const p = parseSymbolLine(h.text);
    if (p && p.name === name) defs.push(h);
    else if (IMPORT_RE.test(h.text)) imports.push(h);
    else uses.push(h);
  }
  return { defs, imports, uses };
}

const line = (h: Hit) => `${h.rel}:${h.line}  ${h.text.trim().replace(/\s+/g, ' ').slice(0, 140)}`;
export function formatRefs(name: string, c: { defs: Hit[]; imports: Hit[]; uses: Hit[] }): string {
  const out: string[] = [`Symbol: ${name}`];
  if (c.defs.length) out.push('Definitions:', ...c.defs.slice(0, 5).map(line));
  if (c.imports.length) {
    const files = [...new Set(c.imports.map((h) => h.rel))];
    out.push(`Imported by (${files.length} files):`, ...files.slice(0, REFS_MAX_IMPORTS));
    if (files.length > REFS_MAX_IMPORTS) out.push(`… +${files.length - REFS_MAX_IMPORTS}`);
  }
  if (c.uses.length) out.push(`Used at (${c.uses.length}):`, ...c.uses.slice(0, REFS_MAX_USES).map(line), ...(c.uses.length > REFS_MAX_USES ? [`… +${c.uses.length - REFS_MAX_USES}`] : []));
  return c.defs.length || c.imports.length || c.uses.length ? out.join('\n') : '';
}

export async function gatherRefs(selection: string, word: string): Promise<string> {
  const name = pickSymbol(selection, word);
  const api = window.electronAPI?.search;
  if (!name || !api?.text) return '';
  try {
    const r = await api.text({ query: name, regex: false, caseSensitive: true, wholeWord: true, include: SYM_INCLUDE, id: 'refs' });
    if (r.error) return '';
    return formatRefs(name, classifyRefs(r.results ?? [], name));
  } catch { return ''; }
}
