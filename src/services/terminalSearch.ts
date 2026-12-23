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

// ---- Sarılmış satırlar ----
// Uzun bir satır terminal genişliğinde birden çok tampon satırına sarılır (xterm: sonraki satırın isWrapped'ı true). Satır satır aramak sınırı kesen eşleşmeleri kaçırırdı;
// bu yüzden sarılmış satırlar mantıksal satıra birleştirilir, bulunan konum tampon satır/sütununa geri çevrilir.
export interface BufRow { text: string; wrapped: boolean } // wrapped: bu satır bir öncekinin devamı
export interface LogicalLine { text: string; rows: number[]; starts: number[] } // rows[i]: i. parçanın tampon satırı; starts[i]: metinde başlangıç ofseti

/** Tampon satırlarını mantıksal satırlara birleştirir. Sonda boşluk kırpılır (yalnız son parçada); sarılmış parçalar tam genişlikte verilmelidir. */
export function joinWrapped(rows: readonly BufRow[]): LogicalLine[] {
  const out: LogicalLine[] = [];
  let parts: string[] = [], idx: number[] = [], starts: number[] = [], len = 0;
  const flush = () => { if (idx.length) out.push({ text: parts.join('').replace(/\s+$/, ''), rows: idx, starts }); parts = []; idx = []; starts = []; len = 0; };
  for (let i = 0; i < rows.length; i++) {
    if (!rows[i].wrapped) flush();
    idx.push(i); starts.push(len); parts.push(rows[i].text); len += rows[i].text.length;
  }
  flush();
  return out;
}

/** Mantıksal satırdaki metin ofsetini tampon satırı + sütununa çevirir (ofset hangi parçaya düşüyorsa onun satırı). */
export function toBufferPos(l: LogicalLine, offset: number): { row: number; col: number } {
  let i = l.starts.length - 1;
  while (i > 0 && l.starts[i] > offset) i--;
  return { row: l.rows[i], col: offset - l.starts[i] };
}

/** Görünür tampon satırını içeren mantıksal satırın sırası (yoksa son satır). */
export function logicalIndexOfRow(lines: readonly LogicalLine[], row: number): number {
  for (let i = 0; i < lines.length; i++) if (lines[i].rows[lines[i].rows.length - 1] >= row) return i;
  return Math.max(0, lines.length - 1);
}
