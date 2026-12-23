// SQLite görüntüleyici: tablo gezinme sorguları (sayfalama + sıralama). Saf işlevler, scripts/tests/viewers.test.cjs ile sınanır.
// Güvenlik: tablo/sütun adları HİÇBİR ZAMAN ham gömülmez; çift tırnakla alıntılanır ("" kaçışı) ve sütun, tablonun gerçek sütun listesinde olmalıdır.
// Sorgu yine salt okunur hatta (ana süreçte SELECT denetimi + readOnly bağlantı) koşar; bu modül yalnız SELECT üretir.
export const PAGE_SIZES = [50, 100, 200, 500] as const; // ana süreçte tek sorguda en çok 500 satır döner
export type PageSize = (typeof PAGE_SIZES)[number];
export const DEFAULT_PAGE_SIZE: PageSize = 100;

export const quoteIdent = (n: string): string => `"${String(n).replace(/"/g, '""')}"`;

export interface BrowseState { table: string; columns: string[]; sort: { col: string; dir: 'asc' | 'desc' } | null; page: number; size: number }

const validSize = (n: number): n is PageSize => (PAGE_SIZES as readonly number[]).includes(n);

/** Sıralı (isteğe bağlı) tüm tablo sorgusu, LIMIT/OFFSET'siz: dışa aktarma için. Geçersizse null. */
export function orderedSql(s: Pick<BrowseState, 'table' | 'columns' | 'sort'>): string | null {
  if (typeof s.table !== 'string' || !s.table) return null;
  let order = '';
  if (s.sort) {
    if (!s.columns.includes(s.sort.col) || (s.sort.dir !== 'asc' && s.sort.dir !== 'desc')) return null;
    order = ` ORDER BY ${quoteIdent(s.sort.col)} ${s.sort.dir === 'asc' ? 'ASC' : 'DESC'}`;
  }
  return `SELECT * FROM ${quoteIdent(s.table)}${order}`;
}

/** Sayfa sorgusu: SELECT * FROM "t" [ORDER BY "c" ASC|DESC] LIMIT n OFFSET page*n. Geçersiz sayfa/boyut/sütun → null. */
export function browseSql(s: BrowseState): string | null {
  if (!Number.isInteger(s.page) || s.page < 0 || s.page > 1_000_000 || !validSize(s.size)) return null;
  const base = orderedSql(s);
  return base ? `${base} LIMIT ${s.size} OFFSET ${s.page * s.size}` : null;
}

export const countSql = (table: string): string => `SELECT COUNT(*) FROM ${quoteIdent(table)}`;
export const pageCount = (total: number, size: number): number => (total > 0 && size > 0 ? Math.ceil(total / size) : 1);
/** Başlığa tıklama: yok → artan → azalan → yok. */
export function nextSort(cur: BrowseState['sort'], col: string): BrowseState['sort'] {
  if (!cur || cur.col !== col) return { col, dir: 'asc' };
  return cur.dir === 'asc' ? { col, dir: 'desc' } : null;
}

/** CSV dışa aktarma ayırıcıları (ana süreç yalnız bu dört değeri kabul eder). */
export type DbDelimiter = ',' | ';' | '\t' | '|';
export const DB_DELIMITERS: DbDelimiter[] = [',', ';', '\t', '|'];
