// SQLite görüntüleyici sorgu geçmişi (saf mantık). KVKK: sorgu metni kişisel veri içerebilir; bu yüzden yalnız bellekte tutulur
// (diske/localStorage'a yazılmaz, günlüğe düşmez), uygulama kapanınca gider. Veritabanı dosyası başına ayrı liste.
export const HISTORY_MAX = 25;
const MAX_SQL = 20000; // sqlite.cjs MAX_SQL ile aynı
const MAX_FILES = 20;

/** Yeni sorguyu başa ekler; aynı metin varsa öne taşır, en çok HISTORY_MAX kayıt tutar. Boş/aşırı uzun sorgu eklenmez. */
export function pushHistory(list: readonly string[], sql: string): string[] {
  const q = sql.trim();
  if (!q || q.length > MAX_SQL) return [...list];
  return [q, ...list.filter((x) => x !== q)].slice(0, HISTORY_MAX);
}

const store = new Map<string, string[]>();

export const getHistory = (file: string): string[] => store.get(file) ?? [];
export function addHistory(file: string, sql: string): string[] {
  const next = pushHistory(store.get(file) ?? [], sql);
  store.delete(file); // en son kullanılan dosya sona taşınır
  store.set(file, next);
  while (store.size > MAX_FILES) { const first = store.keys().next().value; if (first === undefined) break; store.delete(first); }
  return next;
}
export const clearHistory = (file: string): void => { store.delete(file); };
