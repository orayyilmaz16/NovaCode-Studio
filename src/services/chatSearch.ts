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

export interface FindPart { text: string; /** Aynı blokta (paragraf, liste öğesi, kod bloğu…) olan parçalar birleştirilir; eşleşme bloklar arasına taşmaz. */ block: unknown }
export interface PartMatch { startPart: number; startOffset: number; endPart: number; endOffset: number }

/**
 * Metin düğümlerini (satır içi biçim: **kalın**, `kod`, bağlantı…) bloğa göre birleştirip arar; eşleşme düğüm sınırını aşabilir.
 * Sonuç (parça, ofset) çiftleridir; arayüz bunu Range'e çevirir. Bitiş her zaman eşleşmenin SON karakterini içeren parçadadır.
 */
export function findAcrossParts(parts: readonly FindPart[], query: string, max = FIND_MAX_MATCHES): PartMatch[] {
  const q = fold(cleanQuery(query));
  if (!q) return [];
  const out: PartMatch[] = [];
  let i = 0;
  while (i < parts.length && out.length < max) {
    let j = i;
    while (j + 1 < parts.length && parts[j + 1].block === parts[i].block) j++;
    // grup [i..j]: her parçanın birleşik metindeki başlangıcı
    const starts: number[] = [];
    let joined = '';
    for (let k = i; k <= j; k++) { starts.push(joined.length); joined += parts[k].text; }
    const locate = (pos: number, isEnd: boolean): [number, number] => {
      // isEnd: pos bitiş dışlayıcı; son karakterin parçasını bul
      const p = isEnd ? pos - 1 : pos;
      let lo = 0;
      for (let k = 0; k < starts.length; k++) if (starts[k] <= p) lo = k;
      return [i + lo, pos - starts[lo]];
    };
    for (const [a, b] of findRanges(joined, q, max - out.length)) {
      const [sp, so] = locate(a, false);
      const [ep, eo] = locate(b, true);
      out.push({ startPart: sp, startOffset: so, endPart: ep, endOffset: eo });
    }
    i = j + 1;
  }
  return out;
}

// ---------- Oturumlar arası arama (yalnız bu cihazda saklı sohbet geçmişi; ağa/ana sürece hiçbir şey gitmez) ----------
export const SESSION_SNIPPET_RADIUS = 36;
export interface SessionSnippet { before: string; match: string; after: string }
export interface SessionHit { sessionId: string; /** İlk eşleşen iletinin kimliği; eşleşme yalnız başlıktaysa boş. */ messageId: string; /** Başlıkta da eşleşti mi. */ inTitle: boolean; /** Toplam eşleşen ileti sayısı. */ count: number; snippet: SessionSnippet | null }
interface SearchMsg { id: string; text: string }
interface SearchSession { id: string; title: string; messages: readonly SearchMsg[] }

/** Eşleşmenin çevresinden kısa alıntı (satır sonları boşluğa çevrilir, uzunluk sınırlı; konumlar fold ile birebir olduğundan güvenlidir). */
export function makeSnippet(text: string, at: number, len: number, radius = SESSION_SNIPPET_RADIUS): SessionSnippet {
  const flat = (s: string) => s.replace(/\s+/g, ' ');
  const from = Math.max(0, at - radius);
  const to = Math.min(text.length, at + len + radius);
  return { before: (from > 0 ? '…' : '') + flat(text.slice(from, at)), match: flat(text.slice(at, at + len)), after: flat(text.slice(at + len, to)) + (to < text.length ? '…' : '') };
}

/**
 * Tüm oturumlarda arar (büyük/küçük harf ve Türkçe i/ı/İ farkı yok sayılır). Her oturum için en çok bir sonuç: ilk eşleşen ileti + alıntı.
 * Eşleşmeyen oturum sonuçta yoktur; boş sorgu boş döner. `max` sonuç sayısını sınırlar (kaynak sırası korunur).
 */
export function searchSessions(sessions: readonly SearchSession[], query: string, max = 100): SessionHit[] {
  const q = fold(cleanQuery(query));
  if (!q) return [];
  const out: SessionHit[] = [];
  for (const s of sessions) {
    if (out.length >= max) break;
    const inTitle = fold(s.title ?? '').includes(q);
    let count = 0;
    let first: { id: string; snippet: SessionSnippet } | null = null;
    for (const m of s.messages) {
      const at = fold(m.text ?? '').indexOf(q);
      if (at < 0) continue;
      count++;
      if (!first) first = { id: m.id, snippet: makeSnippet(m.text, at, q.length) };
    }
    if (!inTitle && !count) continue;
    out.push({ sessionId: s.id, messageId: first?.id ?? '', inTitle, count, snippet: first?.snippet ?? null });
  }
  return out;
}
