// Terminal çıktısında arama: satır dizisi üzerinde saf eşleştirme (xterm tamponu PtyView'dan okunur). Yeni bağımlılık yok.
export interface FindOptions { caseSensitive?: boolean; regex?: boolean }
export interface FindMatch { line: number; col: number; len: number }
export interface FindResult { matches: FindMatch[]; capped: boolean; invalid: boolean }

export const FIND_MAX = 2000;
const MAX_QUERY = 200;

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Satırlarda sorguyu arar. Boş sorgu sonuçsuzdur; geçersiz düzenli ifade `invalid` döner (hata fırlatmaz). Boş eşleşmeler atlanır. */
export function findInLines(lines: readonly string[], query: string, opts: FindOptions = {}): FindResult {
  const none: FindResult = { matches: [], capped: false, invalid: false };
  if (!query || query.length > MAX_QUERY) return none;
  let re: RegExp;
  try { re = new RegExp(opts.regex ? query : escapeRe(query), opts.caseSensitive ? 'g' : 'gi'); } catch { return { ...none, invalid: true }; }
  const matches: FindMatch[] = [];
  for (let i = 0; i < lines.length; i++) {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(lines[i])) !== null) {
      if (m[0].length === 0) { re.lastIndex++; continue; }
      if (matches.length >= FIND_MAX) return { matches, capped: true, invalid: false };
      matches.push({ line: i, col: m.index, len: m[0].length });
    }
  }
  return { matches, capped: false, invalid: false };
}

/** Sonraki/önceki sonucun sırası (başa/sona sarar). `n` 0 ise -1. */
export function stepIndex(current: number, n: number, dir: 1 | -1): number {
  if (n <= 0) return -1;
  if (current < 0 || current >= n) return dir === 1 ? 0 : n - 1;
  return (current + dir + n) % n;
}

/** Görünür satırdan başlayarak ilk sonucun sırası (yoksa 0): arama başlarken ekrandaki sonuca atlar. */
export function firstAtOrAfter(matches: readonly FindMatch[], line: number): number {
  const i = matches.findIndex((m) => m.line >= line);
  return matches.length === 0 ? -1 : i < 0 ? 0 : i;
}

// ---- Sarılmış satırlar ve geniş karakterler ----
// Uzun bir satır terminal genişliğinde birden çok tampon satırına sarılır (xterm: sonraki satırın isWrapped'ı true). Satır satır aramak sınırı kesen eşleşmeleri kaçırırdı;
// bu yüzden sarılmış satırlar mantıksal satıra birleştirilir, bulunan konum tampon satır/sütununa geri çevrilir.
// Geniş (2 hücreli: CJK, emoji) karakterde dizge indeksi ile hücre sütunu ayrışır; bunun için satır HÜCRELERİNDEN kurulur (`cells`):
// her UTF-16 birimi için başladığı sütun (`cols`) ve hücre genişliği (`cw`) tutulur, konumlar hücre bazlı hesaplanır.
export interface CellLike { chars: string; width: number } // width 0: geniş karakterin ikinci hücresi (metne girmez); chars '' + width 1: boş hücre
export interface BufRow { text: string; wrapped: boolean; cells?: readonly CellLike[] } // wrapped: bu satır bir öncekinin devamı
export interface LogicalLine { text: string; rows: number[]; starts: number[]; cols?: number[]; cw?: number[] } // rows[i]: i. parçanın tampon satırı; starts[i]: metinde başlangıç ofseti

/** Hücre listesinden satır metni: birim başına sütun ve hücre genişliği (birleşik/vekil çiftin sonraki birimleri 0 genişlikte). */
export function cellsToRow(cells: readonly CellLike[]): { text: string; cols: number[]; cw: number[] } {
  let text = '';
  const cols: number[] = [], cw: number[] = [];
  for (let x = 0; x < cells.length; x++) {
    const c = cells[x];
    if (c.width === 0) continue;
    const s = c.chars || ' ';
    for (let k = 0; k < s.length; k++) { cols.push(x); cw.push(k === 0 ? c.width : 0); }
    text += s;
  }
  return { text, cols, cw };
}

/** Önceki satır sonundaki "doldurma" hücresi: geniş karakter satıra sığmayınca xterm kalan hücreyi boş bırakıp karakteri sonraki satıra yazar. */
const isFiller = (prev: readonly CellLike[] | undefined, next: readonly CellLike[] | undefined) => {
  const last = prev?.[prev.length - 1];
  return !!last && last.chars === '' && last.width === 1 && next?.find((c) => c.width !== 0)?.width === 2;
};

/** Tampon satırlarını mantıksal satırlara birleştirir. Sonda boşluk kırpılır (yalnız son parçada); sarılmış parçalar tam genişlikte verilmelidir. `base`: ilk satırın tampon sırası. */
export function joinWrapped(rows: readonly BufRow[], base = 0): LogicalLine[] {
  const out: LogicalLine[] = [];
  let parts: string[] = [], idx: number[] = [], starts: number[] = [], len = 0;
  let cols: number[] = [], cw: number[] = [], anyCells = false, prevCells: readonly CellLike[] | undefined;
  const flush = () => {
    if (idx.length) {
      const text = parts.join('').replace(/\s+$/, '');
      out.push(anyCells ? { text, rows: idx, starts, cols, cw } : { text, rows: idx, starts });
    }
    parts = []; idx = []; starts = []; len = 0; cols = []; cw = []; anyCells = false; prevCells = undefined;
  };
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (!r.wrapped) flush();
    else if (isFiller(prevCells, r.cells) && parts.length) { // doldurma hücresi metne girmez
      parts[parts.length - 1] = parts[parts.length - 1].slice(0, -1); len -= 1; cols.pop(); cw.pop();
    }
    let text = r.text, c: number[], w: number[];
    if (r.cells) { const x = cellsToRow(r.cells); text = x.text; c = x.cols; w = x.cw; anyCells = true; }
    else { c = Array.from({ length: text.length }, (_, k) => k); w = c.map(() => 1); }
    idx.push(base + i); starts.push(len); parts.push(text); len += text.length; cols.push(...c); cw.push(...w);
    prevCells = r.cells;
  }
  flush();
  return out;
}

/** Mantıksal satırdaki metin ofsetini tampon satırı + sütununa çevirir (ofset hangi parçaya düşüyorsa onun satırı; sütun hücre bazlıdır). */
export function toBufferPos(l: LogicalLine, offset: number): { row: number; col: number } {
  let i = l.starts.length - 1;
  while (i > 0 && l.starts[i] > offset) i--;
  return { row: l.rows[i], col: l.cols && offset < l.cols.length ? l.cols[offset] : offset - l.starts[i] };
}

/**
 * Eşleşmeyi xterm seçimine çevirir: başlangıç (satır, sütun) ve HÜCRE uzunluğu. Geniş karakter 2 hücre sayılır; sarılmış satırlarda uzunluk
 * `(son satır - ilk satır) × cols + sütun farkı` ile bulunur (doldurma hücresi de sayıya girer, xterm seçimi hücre sayar).
 */
export function toBufferSpan(l: LogicalLine, offset: number, len: number, cols: number): { row: number; col: number; length: number } {
  const start = toBufferPos(l, offset);
  if (!l.cw || !l.cols || len <= 0) return { ...start, length: len };
  let e = Math.min(offset + len - 1, l.cols.length - 1);
  while (e > offset && l.cw[e] === 0) e--; // vekil çiftin / birleşik işaretin devamı
  const end = toBufferPos(l, e);
  const endCol = end.col + Math.max(l.cw[e] ?? 1, 1);
  return { ...start, length: Math.max(1, (end.row - start.row) * cols + endCol - start.col) };
}

/** Görünür tampon satırını içeren mantıksal satırın sırası (yoksa son satır). */
export function logicalIndexOfRow(lines: readonly LogicalLine[], row: number): number {
  for (let i = 0; i < lines.length; i++) if (lines[i].rows[lines[i].rows.length - 1] >= row) return i;
  return Math.max(0, lines.length - 1);
}
