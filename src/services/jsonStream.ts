// Büyük JSON akışlı görüntüleyici modeli (saf işlevler, DOM yok): scripts/tests/viewers-extra.test.cjs ile sınanır.
// Dosyayı ana süreç dizinler (electron/workspace/json-index.cjs); burada yalnız yüklenmiş düğümlerden görünür satırlar üretilir. Salt okunur.
import type { JsonIndexChild, JsonKind } from '../types';
import { childPath } from './jsonTree';
import { parsePath } from './viewerTools';

export const STREAM_MAX_ROWS = 50_000; // tek seferde düzleştirilen en çok görünür satır
export const STREAM_PAGE = 500;        // her tembel yüklemede istenen çocuk sayısı

export interface StreamNode { path: string; start: number; end: number; kind: JsonKind; count: number }
/** Bir kapsayıcının yüklenmiş çocukları: ana süreç sayfa sayfa döner. */
export interface Loaded { items: JsonIndexChild[]; hasMore: boolean; total: number | null }

export type StreamRow =
  | { type: 'node'; path: string; key: string; depth: number; kind: JsonKind; preview: string; count: number; open: boolean; start: number; end: number; more?: boolean }
  | { type: 'more'; path: string; parent: string; depth: number; loaded: number; total: number | null };

const SCALAR: ReadonlySet<JsonKind> = new Set(['string', 'number', 'boolean', 'null']);
/** "Yola git" ifadesi → adımlar (anahtar | sıra). Joker/süzgeç/derin arama/negatif sıra desteklenmez → 'unsupported'. En çok 64 adım. */
export type JumpStep = string | number;
export function parseJumpPath(expr: string): JumpStep[] | 'empty' | 'unsupported' {
  const segs = parsePath(expr.trim());
  if (segs === 'empty') return 'empty';
  if (typeof segs === 'string' || segs.length > 64) return 'unsupported';
  const out: JumpStep[] = [];
  for (const s of segs) {
    if (s.t === 'key') out.push(s.k);
    else if (s.t === 'idx' && s.i >= 0) out.push(s.i);
    else return 'unsupported';
  }
  return out;
}
/** Yüklü çocuk listesinde adımı bulur: nesnede anahtar, dizide sıra. */
export function findChild(items: readonly JsonIndexChild[], step: JumpStep): JsonIndexChild | null {
  for (const c of items) if (typeof step === 'number' ? c.key === undefined && c.i === step : c.key === step) return c;
  return null;
}

/** Çocuk, sorguyla eşleşiyor mu: anahtar ya da skaler değer metni (büyük/küçük harf duyarsız). Kırpılmış dizelerde yalnız görünen kısım aranır. */
export function matchesQuery(c: Pick<JsonIndexChild, 'key' | 'kind' | 'preview'>, q: string): boolean {
  if (!q) return false;
  if (c.key !== undefined && c.key.toLowerCase().includes(q)) return true;
  return SCALAR.has(c.kind) && c.preview !== undefined && c.preview.toLowerCase().includes(q);
}

export interface SearchHit { steps: JumpStep[]; where: 'key' | 'value' }
export interface SearchLimits { maxHits: number; maxScanned: number; maxPages: number }
export const SEARCH_LIMITS: SearchLimits = { maxHits: 50, maxScanned: 100_000, maxPages: 400 };
/**
 * Belge sırasıyla (derinlik öncelikli) anahtar ve değer araması. fetch(düğüm, atlanan) bir sayfa çocuk döndürür (null = hata/iptal).
 * Sınırlar aşılırsa truncated=true. Bellek: yalnız eşleşme yolları tutulur, sayfalar işlenip bırakılır.
 */
export async function searchStream(
  root: StreamNode, query: string,
  fetchPage: (n: { start: number; end: number }, skip: number) => Promise<{ children: JsonIndexChild[]; hasMore: boolean } | null>,
  isCancelled: () => boolean, limits: SearchLimits = SEARCH_LIMITS
): Promise<{ hits: SearchHit[]; scanned: number; truncated: boolean; failed: boolean }> {
  const q = query.trim().toLowerCase();
  const hits: SearchHit[] = [];
  let scanned = 0, pages = 0, truncated = false, failed = false;
  if (!q) return { hits, scanned, truncated, failed };
  const walk = async (node: { start: number; end: number }, steps: JumpStep[]): Promise<boolean> => {
    let skip = 0;
    for (;;) {
      if (isCancelled()) return false;
      if (pages++ >= limits.maxPages) { truncated = true; return false; }
      const r = await fetchPage(node, skip);
      if (!r) { failed = true; return false; }
      for (const c of r.children) {
        if (++scanned > limits.maxScanned) { truncated = true; return false; }
        const step: JumpStep = c.key !== undefined ? c.key : c.i;
        const here = [...steps, step];
        if (matchesQuery(c, q)) {
          hits.push({ steps: here, where: c.key !== undefined && c.key.toLowerCase().includes(q) ? 'key' : 'value' });
          if (hits.length >= limits.maxHits) { truncated = true; return false; }
        }
        if (isContainer(c.kind) && c.count && here.length < 64 && !(await walk(c, here))) return false;
      }
      if (!r.hasMore) return true;
      skip += r.children.length;
    }
  };
  await walk(root, []);
  return { hits, scanned, truncated, failed };
}

export const isContainer = (k: JsonKind): boolean => k === 'object' || k === 'array';

/** Satırda gösterilen kısa değer: kapsayıcıda {n} / [n], dizede tırnaklı (kırpıldıysa …), diğerlerinde ham metin. */
export function previewOf(c: Pick<JsonIndexChild, 'kind' | 'count' | 'preview' | 'more'>): string {
  if (c.kind === 'object') return `{${c.count}}`;
  if (c.kind === 'array') return `[${c.count}]`;
  if (c.kind === 'string') { const s = String(c.preview ?? '').replace(/\s+/g, ' '); return JSON.stringify(s).slice(0, c.more ? -1 : undefined) + (c.more ? '…"' : ''); }
  return String(c.preview ?? c.kind);
}

/** Çocuğun görünen anahtarı: nesnede anahtar, dizide indeks. */
export const keyOf = (c: JsonIndexChild): string => (c.key !== undefined ? c.key : String(c.i));
/** Çocuğun yolu ($.a.b[0] biçimi, jsonTree.childPath ile aynı kural). */
export const pathOf = (parent: string, c: JsonIndexChild): string => (c.key !== undefined ? childPath(parent, c.key) : childPath(parent, c.i));

/**
 * Açık düğümlerden görünür satırları üretir. Yüklenmemiş açık düğüm kendi satırından sonra boş kalır (yükleme sürerken);
 * `hasMore` olan sayfanın sonuna "daha fazla" satırı eklenir. truncated: satır üst sınırı aşıldı mı.
 */
export function streamRows(root: StreamNode, kids: ReadonlyMap<string, Loaded>, expanded: ReadonlySet<string>): { rows: StreamRow[]; truncated: boolean } {
  const rows: StreamRow[] = [];
  let truncated = false;
  const walk = (n: { path: string; key: string; depth: number; kind: JsonKind; preview: string; count: number; start: number; end: number; more?: boolean }): void => {
    if (rows.length >= STREAM_MAX_ROWS) { truncated = true; return; }
    const open = isContainer(n.kind) && n.count > 0 && expanded.has(n.path);
    rows.push({ type: 'node', ...n, open });
    if (!open) return;
    const ld = kids.get(n.path);
    if (!ld) return;
    for (const c of ld.items) {
      if (truncated) return;
      walk({ path: pathOf(n.path, c), key: keyOf(c), depth: n.depth + 1, kind: c.kind, preview: previewOf(c), count: c.count, start: c.start, end: c.end, more: c.more });
    }
    if (ld.hasMore && rows.length < STREAM_MAX_ROWS) rows.push({ type: 'more', path: `${n.path}\u0000more`, parent: n.path, depth: n.depth + 1, loaded: ld.items.length, total: ld.total ?? n.count });
  };
  walk({ path: root.path, key: '$', depth: 0, kind: root.kind, preview: isContainer(root.kind) ? (root.kind === 'object' ? `{${root.count}}` : `[${root.count}]`) : root.kind, count: root.count, start: root.start, end: root.end });
  return { rows, truncated };
}

/** Ana süreç hata kodu → arayüz metin anahtarı (bilinmeyen kod genel hataya düşer). */
export function streamErrorKey(code: string | undefined): 'vxJsErrInvalid' | 'vxJsErrTooLarge' | 'vxJsErrChanged' | 'vxJsErrOutside' | 'vxJsErrRead' {
  switch (code) {
    case 'invalid': case 'bad-range': return 'vxJsErrInvalid';
    case 'too-large': return 'vxJsErrTooLarge';
    case 'changed': return 'vxJsErrChanged';
    case 'outside': case 'forbidden': return 'vxJsErrOutside';
    default: return 'vxJsErrRead';
  }
}

/** Dosya boyutunu okunur yazar (MB/KB). */
export const sizeLabel = (n: number): string => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : n >= 1024 ? `${(n / 1024).toFixed(1)} KB` : `${n} B`);

export { SCALAR };
