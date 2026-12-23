// "Kaydedilmedi" işareti: yazılanlar geri alınıp kayıtlı içeriğe dönülünce işaret kalkar (saf karar + küçük durum yazıcı).
// Temel sürüm = FileItem.content (son kaydedilen/diskten okunan metin). Yalnız diskte yolu olan, diskle çakışmayan sekmelerde çalışır:
// externalChange/missing/diff sekmelerinde işaret kullanıcı kararına bağlıdır, bu yüzden dokunulmaz. Satır sonu farkı (CRLF/LF) eşit sayılmaz:
// emin değilsek işaret kalır (yanlışlıkla temiz göstermek, fazladan kirli göstermekten kötüdür).
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import type { FileItem } from '../types';

/** İçerik kayıtlı sürümle birebir aynı mı (ve bu sekmede "temiz" kararı verilebilir mi). */
export function isCleanAgain(f: FileItem | undefined, content: string): boolean {
  if (!f || f.diff || !f.path || f.missing || f.externalChange || f.content === undefined) return false;
  return f.content === content;
}

/**
 * Debounce'lu içerik bildiriminde çağrılır: içerik kayıtlı sürüme döndüyse `isModified` bayrağını kaldırır ve true döner
 * (çağıran yeniden kirli işaretlemez). Aksi hâlde false döner ve hiçbir şeye dokunmaz.
 */
export function settleDirty(
  openFilesRef: MutableRefObject<FileItem[]>,
  setOpenFiles: Dispatch<SetStateAction<FileItem[]>>,
  id: string,
  content: string
): boolean {
  const f = openFilesRef.current.find((x) => x.id === id);
  if (!isCleanAgain(f, content)) return false;
  if (f!.isModified) {
    openFilesRef.current = openFilesRef.current.map((x) => (x.id === id ? { ...x, isModified: false } : x));
    setOpenFiles((prev) => prev.map((x) => (x.id === id && x.isModified ? { ...x, isModified: false } : x)));
  }
  return true;
}
