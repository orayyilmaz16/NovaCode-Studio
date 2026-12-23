// Dosya adından görüntüleyici türü (saf). csv/tsv, json ve svg metindir: düzenleyicide açılır, araç çubuğundan görüntüleyiciye geçilir.
// png/jpg/gif/webp ikilidir: görüntüleyiciyle doğrudan açılır (metin okunmaz).
import { isRasterImageName, isSvgName } from './imageInfo';
export type ViewerKind = 'csv' | 'json' | 'svg' | 'image';
export function viewerKind(name?: string): ViewerKind | null {
  const n = name ?? '';
  if (/\.(csv|tsv)$/i.test(n)) return 'csv';
  if (/\.json$/i.test(n)) return 'json';
  if (isSvgName(n)) return 'svg';
  if (isRasterImageName(n)) return 'image';
  return null;
}
/** Metin dosyası için "görüntüleyicide aç" geçişi sunulur mu? */
export const hasViewerToggle = (name?: string): boolean => { const k = viewerKind(name); return k === 'csv' || k === 'json' || k === 'svg'; };
