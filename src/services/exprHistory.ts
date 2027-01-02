// Hata ayıklama konsolu ifade geçmişi (HD2): ↑/↓ ile gezinme. YALNIZ BELLEKTE: ifadeler gizli değer içerebilir, diske yazılmaz, oturum kapanınca gider.
export const MAX_HISTORY = 50;
export const MAX_EXPR = 500;
let mem: string[] = [];

/** Listeyi yeni ifadeyle günceller: kırpar, boşu atar, aynı ifadeyi başa taşır, üst sınırı korur. En yeni sonda. */
export function pushHistory(list: string[], expr: string): string[] {
  const e = expr.trim().slice(0, MAX_EXPR);
  if (!e) return list;
  return [...list.filter((x) => x !== e), e].slice(-MAX_HISTORY);
}

/** ↑ (dir=-1) / ↓ (dir=+1): idx = list.length "yeni satır" demektir. Döner: yeni indeks ve gösterilecek metin (yeni satırda draft). */
export function stepHistory(list: string[], idx: number, dir: -1 | 1, draft: string): { idx: number; text: string } {
  if (!list.length) return { idx: 0, text: draft };
  const next = Math.max(0, Math.min(list.length, idx + dir));
  return { idx: next, text: next === list.length ? draft : list[next] };
}

export const getHistory = (): string[] => mem;
export const addToHistory = (expr: string): string[] => (mem = pushHistory(mem, expr));
export const clearHistory = (): void => { mem = []; };
