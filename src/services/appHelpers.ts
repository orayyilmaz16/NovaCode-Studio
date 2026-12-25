// App kabuğundan ayrılan saf yardımcılar (21.12.2026): metin okuma sonucu, yol taşıma, ağaç içerik güncelleme.
// Yan etkisi yoktur (readText yalnız preload köprüsünü çağırır); bileşen durumuna bağlı değildir.
import { normPath } from './problems';
import type { FileItem } from '../types';
import { isRasterImageName } from './imageInfo';

export interface ReadResult { ok: boolean; text: string; error: string; reason?: 'large' | 'binary' }
/** fs:readFile sonucunu (metin veya {success:false,error}) tek biçime çevirir. */
export async function readText(path: string): Promise<ReadResult> {
  try {
    const r = await window.electronAPI!.readFile(path);
    if (typeof r === 'string') return { ok: true, text: r, error: '' };
    if (r && r.success === false) return { ok: false, text: '', error: r.error, reason: r.error === 'file-too-large' ? 'large' : r.error === 'binary-file' ? 'binary' : undefined };
    return { ok: false, text: '', error: 'unknown' };
  } catch (e) {
    return { ok: false, text: '', error: e instanceof Error ? e.message : String(e) };
  }
}
export const isSqliteName = (n: string) => /\.(db|sqlite3?|db3)$/i.test(n);
/** Metin olarak okunmayan, kendi görüntüleyicisi olan dosyalar: SQLite ve ikili görseller (salt okunur, yeniden yazılmaz). */
export const isParquetName = (n: string) => /\.parquet$/i.test(n);
export const isBinaryViewName = (n: string) => isSqliteName(n) || isRasterImageName(n) || isParquetName(n);
export const sepOf = (p: string) => (p.includes('\\') ? '\\' : '/');
/** Yolu (ayırıcı ve büyük/küçük harf farkı gözetmeden) from → to taşır; etkilenmezse aynısını döner (B-10). */
export function remapPath(p: string, from: string, to: string): string {
  const a = normPath(p);
  const b = normPath(from);
  if (a === b) return to;
  if (a.startsWith(b + '/')) return to + p.slice(from.length).replace(/[\\/]/g, sepOf(to));
  return p;
}
export const setNodeContent = (items: FileItem[], id: string, content: string): FileItem[] =>
  items.map((it) => (it.id === id ? { ...it, content, isModified: false } : it.children ? { ...it, children: setNodeContent(it.children, id, content) } : it));

/** Ayarlardaki dile özel "çalıştır" komutlarını (boşsa '') toplar; runCommandFor'a özel komut olarak verilir. */
export const customRunCommands = (rs: object) => {
  const r = rs as Record<string, unknown>;
  return { node: String(r.runCommandNode || ''), ts: String(r.runCommandTs || ''), python: String(r.runCommandPython || ''), go: String(r.runCommandGo || ''), php: String(r.runCommandPhp || '') };
};
