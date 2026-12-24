// Dosya adından görüntüleyici türü (saf). csv/tsv, json ve svg metindir: düzenleyicide açılır, araç çubuğundan görüntüleyiciye geçilir.
// png/jpg/gif/webp ikilidir: görüntüleyiciyle doğrudan açılır (metin okunmaz).
import { isRasterImageName, isSvgName } from './imageInfo';
export type ViewerKind = 'csv' | 'json' | 'svg' | 'image' | 'openapi';
/** Adı openapi/swagger içeren yaml/yml/json dosyaları OpenAPI önizlemesiyle açılır (belge OpenAPI değilse görüntüleyici nedenini söyler; JSON ise ağaca geri dönülebilir). */
export const isOpenApiName = (n: string): boolean => /(^|[\\/._-])(openapi|swagger)[^\\/]*\.(ya?ml|json)$/i.test(n);
export function viewerKind(name?: string): ViewerKind | null {
  const n = name ?? '';
  if (isOpenApiName(n)) return 'openapi';
  if (/\.(csv|tsv)$/i.test(n)) return 'csv';
  if (/\.json$/i.test(n)) return 'json';
  if (isSvgName(n)) return 'svg';
  if (isRasterImageName(n)) return 'image';
  return null;
}
/** Metin dosyası için "görüntüleyicide aç" geçişi sunulur mu? */
export const hasViewerToggle = (name?: string): boolean => { const k = viewerKind(name); return k === 'csv' || k === 'json' || k === 'svg' || k === 'openapi'; };
/** Açık sekmelerden görsel karşılaştırma adayları (yerel yolu olan raster/SVG, o anki dosya hariç). En çok 30. */
export function comparableImages(files: { id: string; name: string; path?: string }[], currentId: string): { name: string; path: string }[] {
  const out: { name: string; path: string }[] = [];
  for (const f of files) {
    if (f.id === currentId || !f.path || out.length >= 30) continue;
    if (isRasterImageName(f.name) || isSvgName(f.name)) out.push({ name: f.name, path: f.path });
  }
  return out;
}
