// Uzun commit listesi için pencereleme (sanallaştırma): yalnız görünür satırlar çizilir, kalanı boşluk (spacer) olur. Saf hesap, DOM bilmez (birim testlenir).
// Satır yüksekliği sabittir (rowH); tek istisna açık commit'tir: onun altındaki dosya listesi `openExtra` px ekler.

/** Bu sayının altındaki listeler sanallaştırılmaz (küçük listede hesap ve ölçüm gereksiz). */
export const VIRTUAL_MIN = 300;
/** Görünür alanın üstüne/altına ek çizilen satır sayısı (hızlı kaydırmada boş görünmesin). */
export const OVERSCAN = 8;

export interface WindowInput {
  /** Görünür alanın üst kenarının liste başlangıcına uzaklığı (px); liste görünür alanın altındaysa negatif. */
  offset: number;
  /** Görünür alanın yüksekliği (px). */
  viewH: number;
  count: number;
  rowH: number;
  /** Açık commit'in dizini ya da -1. */
  openIndex: number;
  /** Açık commit'in satır yüksekliğine ek px (dosya listesi). */
  openExtra: number;
  overscan?: number;
}
export interface WindowRange { start: number; end: number; before: number; after: number }

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** y konumundaki satırın dizini (açık satırın ek yüksekliği hesaba katılır). */
export function rowAt(y: number, o: Pick<WindowInput, 'count' | 'rowH' | 'openIndex' | 'openExtra'>): number {
  if (o.count <= 0) return 0;
  let pos = y;
  if (o.openIndex >= 0 && o.openExtra > 0) {
    const openEnd = (o.openIndex + 1) * o.rowH + o.openExtra;
    if (y >= openEnd) pos = y - o.openExtra;
    else if (y >= (o.openIndex + 1) * o.rowH) return clamp(o.openIndex, 0, o.count - 1); // açık satırın dosya listesi içinde
  }
  return clamp(Math.floor(pos / o.rowH), 0, o.count - 1);
}

/** Çizilecek aralık [start, end) ve üst/alt boşluk yükseklikleri. Boş liste: hepsi sıfır. */
export function visibleRange(i: WindowInput): WindowRange {
  const count = Math.max(0, Math.floor(i.count));
  if (count === 0 || i.rowH <= 0) return { start: 0, end: 0, before: 0, after: 0 };
  const extra = i.openIndex >= 0 && i.openIndex < count ? Math.max(0, i.openExtra) : 0;
  const openIndex = extra > 0 ? i.openIndex : -1;
  const ov = i.overscan ?? OVERSCAN;
  const o = { count, rowH: i.rowH, openIndex, openExtra: extra };
  const first = rowAt(Math.max(0, i.offset), o);
  const last = rowAt(Math.max(0, i.offset + Math.max(0, i.viewH)), o);
  const start = clamp(first - ov, 0, count - 1);
  const end = clamp(last + ov + 1, start + 1, count);
  const before = start * i.rowH + (openIndex >= 0 && openIndex < start ? extra : 0);
  const after = (count - end) * i.rowH + (openIndex >= end ? extra : 0);
  return { start, end, before, after };
}

/** Kaydırma konumunu `step` px'e yuvarlar: her piksel kaydırmada yeniden çizim yapılmaz. */
export const quantize = (v: number, step: number) => Math.floor(v / step) * step;
