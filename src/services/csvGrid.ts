// CSV/TSV ızgara görüntüleyicisi modeli: saf işlevler (DOM yok), scripts/tests/viewers.test.cjs ile sınanır.
// Salt okunur: metin ayrıştırılır, sıralama/süzme yalnız sıra dizisini (indeks) değiştirir; hücre ve dosya değişmez.
export const MAX_CSV_BYTES = 5 * 1024 * 1024; // bundan büyük metin ızgaraya alınmaz (metin düzenleyicide kalır)
export const MAX_CSV_ROWS = 200_000;
export const MAX_CSV_COLS = 500;
export type Delimiter = ',' | ';' | '\t' | '|';
export const DELIMITERS: Delimiter[] = [',', ';', '\t', '|'];

/** Dosya adı .tsv ise sekme; değilse ilk satırlarda tırnak dışındaki en sık ayırıcı (eşitlikte virgül). */
export function detectDelimiter(text: string, name = ''): Delimiter {
  if (/\.tsv$/i.test(name)) return '\t';
  const lines = text.replace(/^\uFEFF/, '').split(/\r\n|\n|\r/).slice(0, 8).filter((l) => l.length > 0);
  let best: Delimiter = ',';
  let bestScore = 0;
  for (const d of DELIMITERS) {
    const counts = lines.map((l) => { let n = 0; let q = false; for (const ch of l) { if (ch === '"') q = !q; else if (!q && ch === d) n++; } return n; });
    if (!counts.length || counts[0] === 0) continue;
    const stable = counts.every((c) => c === counts[0]);
    const score = counts[0] * (stable ? 1000 : 1);
    if (score > bestScore) { best = d; bestScore = score; }
  }
  return best;
}

export interface Parsed { rows: string[][]; truncated: boolean; cols: number }

/** RFC 4180: tırnaklı alan, "" kaçışı, tırnak içinde satır sonu; CRLF/LF/CR; baştaki BOM atılır. En çok MAX_CSV_ROWS satır / MAX_CSV_COLS sütun. */
export function parseDelimited(text: string, delim: Delimiter = ','): Parsed {
  const s = text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text;
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let q = false;
  let truncated = false;
  let cols = 0;
  const endRow = () => {
    if (row.length > MAX_CSV_COLS) { row.length = MAX_CSV_COLS; truncated = true; }
    if (row.length > cols) cols = row.length;
    rows.push(row);
    row = [];
  };
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) {
      if (ch === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch;
      continue;
    }
    if (ch === '"' && cell === '') q = true;
    else if (ch === delim) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      if (row.length === 0 && cell === '') continue; // boş satır atlanır
      row.push(cell); cell = ''; endRow();
      if (rows.length >= MAX_CSV_ROWS) { truncated = true; return { rows, truncated, cols }; }
    } else cell += ch;
  }
  if (cell !== '' || row.length > 0) { row.push(cell); endRow(); }
  return { rows, truncated, cols };
}

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
const num = (v: string): number | null => { const x = v.trim(); if (x === '' || !/^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(x)) return null; const n = Number(x); return Number.isFinite(n) ? n : null; };

/** Gövde satırlarının (indeks) sıralı dizisi. Boş hücreler hep sonda; iki taraf da sayıysa sayısal, değilse doğal metin sırası; kararlı. */
export function sortOrder(body: string[][], order: number[], col: number, dir: 'asc' | 'desc'): number[] {
  const sign = dir === 'asc' ? 1 : -1;
  const idx = order.map((r, p) => [r, p] as const);
  idx.sort(([a, pa], [b, pb]) => {
    const x = body[a][col] ?? ''; const y = body[b][col] ?? '';
    if (x === '' && y === '') return pa - pb;
    if (x === '') return 1;
    if (y === '') return -1;
    const nx = num(x); const ny = num(y);
    const c = nx !== null && ny !== null ? nx - ny : collator.compare(x, y);
    return c !== 0 ? sign * c : pa - pb;
  });
  return idx.map(([r]) => r);
}

/** Arama katlama: büyük/küçük harf ve aksan duyarsız, Türkçe İ/ı/I güvenli (sistem diline bağlı değil): "İstanbul" = "istanbul" = "ISTANBUL". */
export const foldText = (s: string): string => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').toLowerCase();

/** Süzme: büyük/küçük harf duyarsız "içerir". col = null → tüm sütunlar. Boş sorgu tüm sırayı döner. */
export function filterOrder(body: string[][], query: string, col: number | null): number[] {
  const q = foldText(query.trim());
  const all = body.map((_, i) => i);
  if (!q) return all;
  return all.filter((i) => (col === null ? body[i].some((c) => foldText(c).includes(q)) : foldText(body[i][col] ?? '').includes(q)));
}

/** Sanal kaydırma penceresi: görünür satır aralığı [start, end). */
export function windowRange(scrollTop: number, viewport: number, rowH: number, total: number, overscan = 8): { start: number; end: number } {
  const start = Math.max(0, Math.floor(scrollTop / rowH) - overscan);
  const end = Math.min(total, Math.ceil((scrollTop + viewport) / rowH) + overscan);
  return { start, end: Math.max(start, end) };
}
