// Markdown önizleme blokları için saf ayrıştırıcılar: GFM tablo ve görev listesi (checkbox). Çizim Markdown.tsx'te (yalnız React öğeleri,
// HTML basılmaz). Veri yalnız kullanıcının kendi dosyasıdır; ağa gitmez. Test: scripts/tests/md-blocks.test.cjs.

export type MdAlign = 'left' | 'center' | 'right' | null;
export interface MdTable { header: string[]; align: MdAlign[]; rows: string[][]; /** Tablodan sonraki ilk satırın indeksi. */ next: number }

export const MAX_TABLE_COLS = 24;
export const MAX_TABLE_ROWS = 500;

/** Bir tablo satırını hücrelere böler: baştaki/sondaki `|` atılır, `\|` hücre içinde kalır, hücreler kırpılır. */
export function splitRow(line: string): string[] {
  let s = line.trim();
  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  const cells: string[] = [];
  let cur = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '\\' && s[i + 1] === '|') { cur += '|'; i++; }
    else if (ch === '|') { cells.push(cur.trim()); cur = ''; }
    else cur += ch;
  }
  cells.push(cur.trim());
  return cells;
}

const SEP_CELL = /^:?-{1,}:?$/;

const alignOf = (c: string): MdAlign => (c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : c.startsWith(':') ? 'left' : null);

/**
 * `lines[i]` bir GFM tablosunun başlık satırıysa tabloyu ayrıştırır: ikinci satır ayırıcı ve sütun sayısı aynı olmalı.
 * Gövde satırları boş satıra ya da `|` içermeyen satıra kadar sürer; eksik hücreler boş doldurulur, fazlası atılır.
 */
export function parseTable(lines: readonly string[], i: number): MdTable | null {
  const head = lines[i];
  const sep = lines[i + 1];
  if (head === undefined || sep === undefined || !head.includes('|') || !sep.includes('-')) return null;
  const header = splitRow(head);
  const seps = splitRow(sep);
  if (header.length > MAX_TABLE_COLS || header.length !== seps.length || !seps.every((c) => SEP_CELL.test(c))) return null;
  const rows: string[][] = [];
  let j = i + 2;
  while (j < lines.length && lines[j].trim() && lines[j].includes('|') && rows.length < MAX_TABLE_ROWS) {
    const r = splitRow(lines[j]);
    rows.push(Array.from({ length: header.length }, (_, k) => r[k] ?? ''));
    j++;
  }
  return { header, align: seps.map(alignOf), rows, next: j };
}

/** Görev listesi maddesi: `[ ] metin` / `[x] metin` → { checked, rest }; değilse null. */
export function taskItem(text: string): { checked: boolean; rest: string } | null {
  const m = /^\[( |x|X)\](?:\s+|$)(.*)$/.exec(text);
  return m ? { checked: m[1] !== ' ', rest: m[2] } : null;
}

// ---------- Dipnotlar: [^ad] başvurusu ve `[^ad]: metin` tanımı ----------
export const MAX_FOOTNOTES = 100;
export const FN_ID = /[\w-]{1,32}/;
const FN_DEF = /^ {0,3}\[\^([\w-]{1,32})\]:[ \t]*(.*)$/;
/** Satır içi başvuru: `[^ad]` (arkasında `:` ya da `(` yoksa). Markdown.tsx satır içi ayrıştırıcısı da bunu kullanır. */
export const FN_REF_SRC = '\\[\\^([\\w-]{1,32})\\](?![:(])';

export interface Footnotes {
  /** Tanım satırları BOŞALTILMIŞ kaynak satırları (satır numaraları, yani önizleme-editör kaydırma eşlemesi bozulmaz). */
  lines: string[];
  /** Kimlik → dipnot metni (devam satırları, 4 boşluk/sekme girintili, birleştirilir). */
  defs: Map<string, string>;
  /** Metinde ilk geçiş sırasına göre numaralanan, tanımı olan kimlikler. Tanımsız başvuru düz metin kalır. */
  order: string[];
}

/** Kod çitlerinin içi atlanır. En çok MAX_FOOTNOTES dipnot; aynı kimliği ilk tanım kazanır. */
export function extractFootnotes(src: readonly string[]): Footnotes {
  const lines = [...src];
  const defs = new Map<string, string>();
  let fence = false;
  for (let i = 0; i < lines.length; i++) {
    if (/^```/.test(lines[i])) { fence = !fence; continue; }
    if (fence) continue;
    const m = FN_DEF.exec(lines[i]);
    if (!m) continue;
    let text = m[2];
    lines[i] = '';
    while (i + 1 < lines.length && /^( {4}|\t)\S/.test(lines[i + 1])) { text += ` ${lines[i + 1].trim()}`; lines[++i] = ''; }
    if (!defs.has(m[1]) && defs.size < MAX_FOOTNOTES) defs.set(m[1], text.trim());
  }
  const order: string[] = [];
  const re = new RegExp(FN_REF_SRC, 'g');
  fence = false;
  for (const line of lines) {
    if (/^```/.test(line)) { fence = !fence; continue; }
    if (fence) continue;
    for (const m of line.matchAll(re)) if (defs.has(m[1]) && !order.includes(m[1])) order.push(m[1]);
  }
  return { lines, defs, order };
}

// ---------- Tablo sütun sıralama (yalnız ekranda; kaynak dosya değişmez) ----------
export type SortDir = 'asc' | 'desc';
/** Sıralama döngüsü: sıralı değil → artan → azalan → sıralı değil. */
export function nextSort(cur: { col: number; dir: SortDir } | null, col: number): { col: number; dir: SortDir } | null {
  if (!cur || cur.col !== col) return { col, dir: 'asc' };
  return cur.dir === 'asc' ? { col, dir: 'desc' } : null;
}

/** Hücredeki biçim işaretlerini (`kod`, **kalın**, [metin](url)) atar: sıralama anahtarı görünen metindir. */
export const plainCell = (s: string): string => String(s ?? '').replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[`*_]/g, '').trim();

/** Sayısal hücre: 12, -3,5, 1.250,75, 1,250.75, %40, 12 ₺ gibi; değilse null. */
export function cellNumber(s: string): number | null {
  let v = plainCell(s).replace(/[\s%$€£₺]/g, '');
  if (!/^[+-]?[\d.,]+$/.test(v) || !/\d/.test(v)) return null;
  const lastDot = v.lastIndexOf('.');
  const lastComma = v.lastIndexOf(',');
  if (lastDot >= 0 && lastComma >= 0) v = lastDot > lastComma ? v.replace(/,/g, '') : v.replace(/\./g, '').replace(',', '.');
  else if (lastComma >= 0) v = (v.match(/,/g) ?? []).length > 1 ? v.replace(/,/g, '') : v.replace(',', '.');
  else if ((v.match(/\./g) ?? []).length > 1) v = v.replace(/\./g, '');
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

/**
 * Satırları `col` sütununa göre sıralar (kararlı; girdi değişmez). Sütun tümüyle sayısalsa (boşlar hariç) sayısal, değilse
 * doğal metin sırası. Boş hücreler yönden bağımsız hep sonda kalır.
 */
export function sortRows(rows: readonly string[][], col: number, dir: SortDir, locale?: string): string[][] {
  const cells = rows.map((r) => r[col] ?? '');
  const filled = cells.filter((c) => plainCell(c));
  const numeric = filled.length > 0 && filled.every((c) => cellNumber(c) !== null);
  const coll = new Intl.Collator(locale, { numeric: true, sensitivity: 'base' });
  const sgn = dir === 'asc' ? 1 : -1;
  return rows
    .map((r, i) => ({ r, i, c: r[col] ?? '' }))
    .sort((a, b) => {
      const ea = !plainCell(a.c), eb = !plainCell(b.c);
      if (ea || eb) return ea === eb ? a.i - b.i : ea ? 1 : -1;
      const d = numeric ? (cellNumber(a.c)! - cellNumber(b.c)!) : coll.compare(plainCell(a.c), plainCell(b.c));
      return d !== 0 ? sgn * d : a.i - b.i;
    })
    .map((x) => x.r);
}
