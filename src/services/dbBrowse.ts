// SQLite görüntüleyici: tablo gezinme sorguları (sayfalama + sıralama). Saf işlevler, scripts/tests/viewers.test.cjs ile sınanır.
// Güvenlik: tablo/sütun adları HİÇBİR ZAMAN ham gömülmez; çift tırnakla alıntılanır ("" kaçışı) ve sütun, tablonun gerçek sütun listesinde olmalıdır.
// Sorgu yine salt okunur hatta (ana süreçte SELECT denetimi + readOnly bağlantı) koşar; bu modül yalnız SELECT üretir.
export const PAGE_SIZES = [50, 100, 200, 500] as const; // ana süreçte tek sorguda en çok 500 satır döner
export type PageSize = (typeof PAGE_SIZES)[number];
export const DEFAULT_PAGE_SIZE: PageSize = 100;

export const quoteIdent = (n: string): string => `"${String(n).replace(/"/g, '""')}"`;

/** Sütun süzgeci: "içerir" araması. Sütun tablonun gerçek sütun listesinde olmalı; metin SQL'e GÖMÜLMEZ, `?` parametresi olarak bağlanır. */
export interface BrowseFilter { col: string; text: string }
export interface BrowseState { table: string; columns: string[]; sort: { col: string; dir: 'asc' | 'desc' } | null; page: number; size: number; filter?: BrowseFilter | null }
/** Süzgeç metni için üst sınır (ana süreç parametre sınırı 1000 karakterdir; LIKE kalıbı kaçışla uzayabilir). */
export const MAX_FILTER_CHARS = 200;
/** SQL sorgusu ve ona bağlanacak parametreler. */
export interface DbQuery { sql: string; params: string[] }

/** LIKE özel karakterlerini (\ % _) kaçışlar: kullanıcı yazdığı % ve _ düz karakter sayılır (ESCAPE '\\'). */
export const escapeLike = (s: string): string => s.replace(/[\\%_]/g, '\\$&');

const validSize = (n: number): n is PageSize => (PAGE_SIZES as readonly number[]).includes(n);

/** WHERE parçası: süzgeç yoksa boş; sütun listede yoksa ya da metin sınırı aşılırsa null (geçersiz). */
function whereOf(s: Pick<BrowseState, 'columns' | 'filter'>): { where: string; params: string[] } | null {
  const f = s.filter;
  if (!f || f.text === '') return { where: '', params: [] };
  if (typeof f.col !== 'string' || typeof f.text !== 'string' || !s.columns.includes(f.col) || f.text.length > MAX_FILTER_CHARS) return null;
  return { where: ` WHERE ${quoteIdent(f.col)} LIKE ? ESCAPE '\\'`, params: [`%${escapeLike(f.text)}%`] };
}

/** Sıralı (isteğe bağlı) ve süzülmüş (isteğe bağlı) tüm tablo sorgusu, LIMIT/OFFSET'siz: dışa aktarma için. Geçersizse null. */
export function orderedQuery(s: Pick<BrowseState, 'table' | 'columns' | 'sort' | 'filter'>): DbQuery | null {
  if (typeof s.table !== 'string' || !s.table) return null;
  const w = whereOf(s);
  if (!w) return null;
  let order = '';
  if (s.sort) {
    if (!s.columns.includes(s.sort.col) || (s.sort.dir !== 'asc' && s.sort.dir !== 'desc')) return null;
    order = ` ORDER BY ${quoteIdent(s.sort.col)} ${s.sort.dir === 'asc' ? 'ASC' : 'DESC'}`;
  }
  return { sql: `SELECT * FROM ${quoteIdent(s.table)}${w.where}${order}`, params: w.params };
}
/** Yalnız SQL metni (süzgeçsiz kullanım için). Süzgeç varsa metin `?` içerir: parametreyle birlikte orderedQuery kullan. */
export const orderedSql = (s: Pick<BrowseState, 'table' | 'columns' | 'sort' | 'filter'>): string | null => orderedQuery(s)?.sql ?? null;

/** Sayfa sorgusu: SELECT * FROM "t" [WHERE "c" LIKE ?] [ORDER BY "c" ASC|DESC] LIMIT n OFFSET page*n. Geçersiz sayfa/boyut/sütun → null. */
export function browseQuery(s: BrowseState): DbQuery | null {
  if (!Number.isInteger(s.page) || s.page < 0 || s.page > 1_000_000 || !validSize(s.size)) return null;
  const base = orderedQuery(s);
  return base ? { sql: `${base.sql} LIMIT ${s.size} OFFSET ${s.page * s.size}`, params: base.params } : null;
}
export const browseSql = (s: BrowseState): string | null => browseQuery(s)?.sql ?? null;

export const countSql = (table: string): string => `SELECT COUNT(*) FROM ${quoteIdent(table)}`;
/** Süzgeçli toplam satır sorgusu (süzgeç yoksa countSql ile aynı). Geçersizse null. */
export function countQuery(s: Pick<BrowseState, 'table' | 'columns' | 'filter'>): DbQuery | null {
  if (typeof s.table !== 'string' || !s.table) return null;
  const w = whereOf(s);
  return w ? { sql: `${countSql(s.table)}${w.where}`, params: w.params } : null;
}
export const pageCount = (total: number, size: number): number => (total > 0 && size > 0 ? Math.ceil(total / size) : 1);
/** Başlığa tıklama: yok → artan → azalan → yok. */
export function nextSort(cur: BrowseState['sort'], col: string): BrowseState['sort'] {
  if (!cur || cur.col !== col) return { col, dir: 'asc' };
  return cur.dir === 'asc' ? { col, dir: 'desc' } : null;
}

/** CSV dışa aktarma ayırıcıları (ana süreç yalnız bu dört değeri kabul eder). */
export type DbDelimiter = ',' | ';' | '\t' | '|';
export const DB_DELIMITERS: DbDelimiter[] = [',', ';', '\t', '|'];
