// Görsel yan yana / üst üste karşılaştırma yardımcıları: saf işlevler (scripts/tests/viewers-extra.test.cjs). Salt okunur; görseller yalnız <img> ile gösterilir.
import { clampZoom, fitZoom } from './imageInfo';

export type CompareMode = 'side' | 'overlay';
export interface Dims { w: number; h: number }

/** Kaydırıcı yüzdesi: 0-100 tam sayı (geçersiz değer ortaya, %50, düşer). */
export const clampSlider = (v: number): number => (Number.isFinite(v) ? Math.min(100, Math.max(0, Math.round(v))) : 50);

/** Kaydırıcı klavye adımı: ok tuşları 1, Shift+ok 10; sınırlar içinde kalır. */
export const stepSlider = (cur: number, dir: 1 | -1, big = false): number => clampSlider(cur + dir * (big ? 10 : 1));

/** Bir bölmenin kaydırma konumunu ötekine oranla taşır. fromMax/toMax: kaydırılabilir en büyük konum (scrollWidth - clientWidth). */
export function mapScroll(pos: number, fromMax: number, toMax: number): number {
  if (!(fromMax > 0) || !(toMax > 0) || !Number.isFinite(pos)) return 0;
  return Math.round(Math.min(1, Math.max(0, pos / fromMax)) * toMax);
}

/** İki görselin ortak sığdırma oranı: büyük kenarlar kutuya sığar (büyütmez). Yan yana kipte kutu genişliği ikiye bölünür. */
export function sharedFit(a: Dims | null, b: Dims | null, boxW: number, boxH: number, mode: CompareMode): number {
  if (!a || !b) return 1;
  const w = Math.max(a.w, b.w);
  const h = Math.max(a.h, b.h);
  return fitZoom(w, h, mode === 'side' ? boxW / 2 : boxW, boxH);
}

/** Üst üste kipte ortak çizim alanı (piksel): iki görselden büyük olanın ölçüsü × yakınlaştırma. */
export function overlaySize(a: Dims, b: Dims, zoom: number): Dims {
  const z = clampZoom(zoom);
  return { w: Math.round(Math.max(a.w, b.w) * z), h: Math.round(Math.max(a.h, b.h) * z) };
}

/** İki görsel aynı boyutta mı (karşılaştırma notu için). */
export const sameDims = (a: Dims | null, b: Dims | null): boolean => !!a && !!b && a.w === b.w && a.h === b.h;
