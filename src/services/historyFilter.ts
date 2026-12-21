// Ajan geçmişi araması (yerel, yalnız ekrandaki liste süzülür; veri yeniden okunmaz, hiçbir yere gönderilmez).
export interface HistoryLike { label?: string; status?: string }

/** Boşlukla ayrılmış her sözcük başlıkta ya da durumda geçmeli (büyük/küçük harf ve Türkçe i/İ farkı yok sayılır). */
export function filterHistory<T extends HistoryLike>(entries: T[], query: string): T[] {
  const words = query.toLocaleLowerCase('tr').split(/\s+/).filter(Boolean);
  if (!words.length) return entries;
  return entries.filter((e) => {
    const hay = `${e.label ?? ''} ${e.status ?? ''}`.toLocaleLowerCase('tr');
    return words.every((w) => hay.includes(w));
  });
}

/** Arama kutusu yalnız liste uzunsa gösterilir (kısa listede gürültü). */
export const HISTORY_SEARCH_MIN = 6;
