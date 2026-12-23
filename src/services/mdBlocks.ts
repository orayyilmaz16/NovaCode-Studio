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
