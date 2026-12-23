// Açık sohbet içinde arama (Ctrl+F): saf mantık. Eşleşme büyük/küçük harf ve Türkçe i/ı/İ farkını yok sayar; arama
// metni yalnız bu cihazdaki sohbet çıktısında yapılır, hiçbir yere gönderilmez. Arayüz: ChatFind.tsx, test: chat-find.test.cjs.

export const FIND_MAX_MATCHES = 500;
export const FIND_MAX_QUERY = 200;

/** Uzunluğu değiştirmeyen küçük harfe çevirme (İ gibi iki karaktere açılanlar olduğu gibi kalır): konumlar bozulmaz. */
export function foldChar(ch: string): string {
  if (ch === 'İ' || ch === 'I' || ch === 'ı') return 'i';
  const l = ch.toLowerCase();
  return l.length === ch.length ? l : ch;
}
export function fold(s: string): string {
  let out = '';
  for (let i = 0; i < s.length; i++) out += foldChar(s[i]);
  return out;
}

/** Aranacak metni temizler: baştaki/sondaki boşluk atılır, uzunluk sınırlanır. */
export const cleanQuery = (q: string): string => String(q ?? '').trim().slice(0, FIND_MAX_QUERY);

/** `text` içindeki tüm (çakışmayan) eşleşmelerin [başlangıç, bitiş) aralıkları; en çok FIND_MAX_MATCHES. */
export function findRanges(text: string, query: string, max = FIND_MAX_MATCHES): [number, number][] {
  const q = fold(cleanQuery(query));
  if (!q) return [];
  const hay = fold(text);
  const out: [number, number][] = [];
  let from = 0;
  while (out.length < max) {
    const i = hay.indexOf(q, from);
    if (i < 0) break;
    out.push([i, i + q.length]);
    from = i + q.length;
  }
  return out;
}

/** Sonraki/önceki eşleşme sırası (başa/sona sarar). Eşleşme yoksa -1. */
export function stepIndex(cur: number, count: number, dir: 1 | -1): number {
  if (count <= 0) return -1;
  if (cur < 0 || cur >= count) return dir === 1 ? 0 : count - 1;
  return (cur + dir + count) % count;
}

/** Sayaç metni: "3 / 12", eşleşme yoksa boş ("0 / 0" yerine bileşen kendi metnini gösterir). */
export const counterText = (cur: number, count: number): string => (count > 0 ? `${cur + 1} / ${count}` : '');
