// JSON ağaç görüntüleyicisi modeli: saf işlevler (DOM yok), scripts/tests/viewers.test.cjs ile sınanır. Salt okunur.
import { foldText } from './csvGrid';
export const MAX_JSON_BYTES = 2 * 1024 * 1024; // daha büyük metin ağaca alınmaz (metin düzenleyicide kalır)
export const MAX_JSON_ROWS = 50_000;           // tek seferde düzleştirilen en çok görünür satır
export const MAX_SEARCH_MATCHES = 500;
const MAX_SEARCH_NODES = 300_000;

export type JKind = 'object' | 'array' | 'string' | 'number' | 'boolean' | 'null';
export interface JRow { path: string; key: string; depth: number; kind: JKind; preview: string; count: number; open: boolean }

export const kindOf = (v: unknown): JKind => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v === 'object' ? 'object' : typeof v === 'string' ? 'string' : typeof v === 'number' ? 'number' : 'boolean');
const IDENT = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
/** Üst yola anahtar ekler: $.a.b, $.liste[0], $["a b"] (tanımlayıcı olmayan anahtar köşeli parantez + JSON tırnağı). */
export const childPath = (parent: string, key: string | number): string => (typeof key === 'number' ? `${parent}[${key}]` : IDENT.test(key) ? `${parent}.${key}` : `${parent}[${JSON.stringify(key)}]`);

export function parseJson(text: string): { ok: true; value: unknown } | { ok: false; error: 'too-large' | 'invalid' | 'empty' } {
  if (text.length > MAX_JSON_BYTES) return { ok: false, error: 'too-large' };
  const s = text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text;
  if (!s.trim()) return { ok: false, error: 'empty' };
  try { return { ok: true, value: JSON.parse(s) }; } catch { return { ok: false, error: 'invalid' }; }
}

const children = (v: unknown): [string | number, unknown][] => (Array.isArray(v) ? v.map((x, i) => [i, x] as [number, unknown]) : v && typeof v === 'object' ? Object.entries(v as Record<string, unknown>) : []);
const previewOf = (v: unknown, kind: JKind): string => {
  if (kind === 'object') return `{${Object.keys(v as object).length}}`;
  if (kind === 'array') return `[${(v as unknown[]).length}]`;
  if (kind === 'string') { const s = v as string; return JSON.stringify(s.length > 200 ? s.slice(0, 200) + '…' : s); }
  return String(v);
};

/** Açık düğümlerden görünür satırları üretir. Dönüş: satırlar + üst sınır aşıldı mı. */
export function flatten(root: unknown, expanded: ReadonlySet<string>): { rows: JRow[]; truncated: boolean } {
  const rows: JRow[] = [];
  let truncated = false;
  const walk = (v: unknown, key: string, path: string, depth: number): void => {
    if (rows.length >= MAX_JSON_ROWS) { truncated = true; return; }
    const kind = kindOf(v);
    const ch = kind === 'object' || kind === 'array' ? children(v) : [];
    const open = ch.length > 0 && expanded.has(path);
    rows.push({ path, key, depth, kind, preview: previewOf(v, kind), count: ch.length, open });
    if (open) for (const [k, c] of ch) { if (truncated) return; walk(c, String(k), childPath(path, k), depth + 1); }
  };
  walk(root, '$', '$', 0);
  return { rows, truncated };
}

/** Anahtar/değer içinde arama (büyük/küçük harf duyarsız). Eşleşen yollar + hepsini görünür kılmak için açılacak üst yollar. */
export function searchTree(root: unknown, query: string): { matches: string[]; expand: Set<string>; truncated: boolean } {
  const q = foldText(query.trim());
  const matches: string[] = [];
  const expand = new Set<string>();
  if (!q) return { matches, expand, truncated: false };
  let nodes = 0;
  let truncated = false;
  const walk = (v: unknown, key: string, path: string, parents: string[]): void => {
    if (truncated) return;
    if (++nodes > MAX_SEARCH_NODES || matches.length >= MAX_SEARCH_MATCHES) { truncated = true; return; }
    const kind = kindOf(v);
    const leafText = kind === 'object' || kind === 'array' ? '' : String(v);
    if (foldText(key).includes(q) || (leafText && foldText(leafText).includes(q))) { matches.push(path); for (const p of parents) expand.add(p); }
    for (const [k, c] of children(v)) walk(c, String(k), childPath(path, k), [...parents, path]);
  };
  walk(root, '$', '$', []);
  return { matches, expand, truncated };
}

/** Belirli derinliğe kadar tüm kapsayıcıları açar (varsayılan: kök + ilk düzey). */
export function expandToDepth(root: unknown, depth: number): Set<string> {
  const out = new Set<string>();
  const walk = (v: unknown, path: string, d: number): void => {
    if (d > depth || out.size > 20_000) return;
    const ch = children(v);
    if (!ch.length) return;
    out.add(path);
    for (const [k, c] of ch) walk(c, childPath(path, k), d + 1);
  };
  walk(root, '$', 0);
  return out;
}
