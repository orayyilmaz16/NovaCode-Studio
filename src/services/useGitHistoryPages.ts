import { useCallback, useEffect, useRef, useState } from 'react';
import type { GitCommitInfo } from '../types';

/** Geçmiş grafiğinde bir "Daha fazla yükle" adımında gelen commit sayısı. */
export const HISTORY_PAGE = 100;

/**
 * Birleşmiş commit listesinin bellek üst sınırı. Liste sanallaştırıldığı için (gitVirtual.ts) çizim maliyeti sınırdan bağımsızdır;
 * 20.000 commit yaklaşık 6-8 MB nesne tutar. Aşılırsa "daha fazla yükle" kapanır ve arama önerilir.
 */
export const HISTORY_MAX = 20000;

/** Aynı karmaya sahip yinelenenleri atarak sayfaları birleştirir (yeni commit gelince sayfa kayarsa çift satır olmasın). */
export function mergeCommitPages(first: GitCommitInfo[], older: GitCommitInfo[]): GitCommitInfo[] {
  if (older.length === 0) return first;
  const seen = new Set(first.map((c) => c.hash));
  const out = first.slice();
  for (const c of older) {
    if (seen.has(c.hash)) continue;
    seen.add(c.hash);
    out.push(c);
  }
  return out;
}

/**
 * Salt okunur sayfalama: ilk sayfa üst bileşenin yoklamasından gelir (yenilenir); eski sayfalar burada tutulur.
 * Üstteki commit değişince (yeni commit, dal değişimi, depo değişimi) eski sayfalar atılır ve kullanıcı yeniden yükler.
 */
export function useGitHistoryPages(opts: {
  repo: string | null;
  all: boolean;
  first: GitCommitInfo[];
  /** İlk sayfanın istenen boyutu: dönen sayı buna eşitse sonrası olabilir. */
  firstSize: number;
  /** Süzgeç/arama anahtarı: değişince sayfalar sıfırlanır. */
  filterKey?: string;
  fetchPage: (skip: number, limit: number) => Promise<GitCommitInfo[] | null>;
}) {
  const { repo, all, first, firstSize, fetchPage, filterKey = '' } = opts;
  const [older, setOlder] = useState<GitCommitInfo[]>([]);
  const [exhausted, setExhausted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lastAdded, setLastAdded] = useState<number | null>(null);
  const topHash = first[0]?.hash ?? '';
  const key = `${repo ?? ''}|${all ? 1 : 0}|${filterKey}|${topHash}`;
  const keyRef = useRef(key);
  keyRef.current = key;

  useEffect(() => {
    setOlder([]);
    setExhausted(false);
    setLastAdded(null);
  }, [key]);

  const total = first.length + older.length;
  const hasMore = !exhausted && first.length >= firstSize && total < HISTORY_MAX;

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    const mine = keyRef.current;
    setLoading(true);
    try {
      const page = await fetchPage(total, Math.min(HISTORY_PAGE, HISTORY_MAX - total));
      if (mine !== keyRef.current) return; // arada depo/üst commit değişti: eski yanıt yok sayılır
      if (!page) return;
      const merged = mergeCommitPages(first, [...older, ...page]);
      const added = merged.length - total;
      setOlder(merged.slice(first.length));
      setLastAdded(added);
      if (page.length < HISTORY_PAGE || added === 0) setExhausted(true);
    } finally {
      setLoading(false);
    }
  }, [loading, hasMore, total, fetchPage, first, older]);

  const capped = !exhausted && first.length >= firstSize && total >= HISTORY_MAX;
  return { commits: mergeCommitPages(first, older), hasMore, capped, loading, loadMore, lastAdded, exhausted };
}
