// Görsel görüntüleyici yardımcıları: saf işlevler (scripts/tests/viewers.test.cjs). SVG yalnız <img> ile gösterilir (betik çalışmaz), satır içi DEĞİL.
export const IMAGE_EXT = /\.(png|jpe?g|gif|webp)$/i; // ikili görseller görüntüleyiciyle otomatik açılır; SVG metindir, geçişle açılır
export const isRasterImageName = (n: string) => IMAGE_EXT.test(n);
export const isSvgName = (n: string) => /\.svg$/i.test(n);
const FMT: Record<string, string> = { png: 'PNG', jpg: 'JPEG', jpeg: 'JPEG', gif: 'GIF', webp: 'WebP', svg: 'SVG' };
export const formatOf = (name: string): string => FMT[(name.split('.').pop() || '').toLowerCase()] || '';

export const ZOOMS = [0.1, 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 6, 8] as const;
export const clampZoom = (z: number): number => (Number.isFinite(z) ? Math.min(8, Math.max(0.1, z)) : 1);
/** Bir sonraki/önceki ön tanımlı yakınlaştırma basamağı. */
export function stepZoom(z: number, dir: 1 | -1): number {
  const cur = clampZoom(z);
  if (dir === 1) return ZOOMS.find((s) => s > cur + 1e-6) ?? ZOOMS[ZOOMS.length - 1];
  return [...ZOOMS].reverse().find((s) => s < cur - 1e-6) ?? ZOOMS[0];
}
/** Görseli kutuya sığdıran oran (büyütmez: en çok 1). */
export const fitZoom = (w: number, h: number, boxW: number, boxH: number): number => (w > 0 && h > 0 && boxW > 0 && boxH > 0 ? clampZoom(Math.min(1, boxW / w, boxH / h)) : 1);
/** data URL'nin yaklaşık bayt boyutu (base64 çözülmüş). Base64 değilse (SVG metni) yüzde-kodlanmış uzunluk. */
export function dataUrlBytes(url: string): number {
  const i = url.indexOf(',');
  if (i < 0) return 0;
  const body = url.slice(i + 1);
  if (/;base64$/i.test(url.slice(0, i))) { const pad = body.endsWith('==') ? 2 : body.endsWith('=') ? 1 : 0; return Math.max(0, Math.floor((body.length * 3) / 4) - pad); }
  try { return new TextEncoder().encode(decodeURIComponent(body)).length; } catch { return body.length; }
}
/** SVG metninden güvenli <img> kaynağı (utf-8 yüzde-kodlu data URL). */
export const svgDataUrl = (text: string): string => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(text)}`;
