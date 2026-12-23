// Sekme bağlam menüsünün saf mantığı: toplu kapatma hedefleri ve kopyalanacak yol metni.
// Toplu kapatma veri kaybettirmez: sabitlenmiş ve kaydedilmemiş sekmeler her zaman atlanır (onay penceresi sorusu çıkmaz).
// Yalnız dosya yolu panoya kopyalanır (kullanıcının isteğiyle); hiçbir şey saklanmaz ya da gönderilmez.
import { relativeToRoot } from './blame';

export type CloseMode = 'others' | 'right' | 'saved';

export interface TabLike { id: string; path?: string; name?: string; isModified?: boolean; diff?: unknown }

/**
 * Menünün bağlandığı sekmeye göre kapatılacak sekme kimlikleri (görünen sıra: `ordered`).
 * - others: bu sekme dışındakiler, right: bu sekmenin sağındakiler, saved: kaydedilmiş (kirli olmayan) hepsi (bu sekme dahil).
 * Sabitlenmiş ve kaydedilmemiş sekmeler dışarıda kalır; fark sekmeleri kirli sayılmaz.
 */
export function closeTargets<T extends TabLike>(ordered: readonly T[], id: string, mode: CloseMode, pinned: (f: T) => boolean): string[] {
  const i = ordered.findIndex((f) => f.id === id);
  if (i < 0) return [];
  const pool = mode === 'right' ? ordered.slice(i + 1) : mode === 'others' ? ordered.filter((f) => f.id !== id) : [...ordered];
  return pool.filter((f) => !pinned(f) && (!f.isModified || !!f.diff)).map((f) => f.id);
}

/** Kopyalanacak yol: 'abs' tam yol, 'rel' çalışma alanı köküne göre (kök yoksa/dışındaysa boş). Yolsuz (adsız/fark) sekme için boş. */
export function tabPathText(f: TabLike, root: string | null | undefined, kind: 'abs' | 'rel'): string {
  if (!f.path || f.diff) return '';
  if (kind === 'abs') return f.path;
  return root ? relativeToRoot(root, f.path) ?? '' : '';
}
