// Gezgin "yalnız değişen dosyalar" süzgeci: Git durum işaretleri (gitDecor: yol -> harf, üst klasörler -> 'dir') ile ağacı budar.
// Saf işlev; ağaç taraması ya da Git çağrısı yapmaz. Yol anahtarı FileTree.normGitPath ile aynı biçimdedir.
import type { FileItem } from '../types';

const norm = (p?: string): string => (p ? p.split('\\').join('/').toLowerCase() : '');

/** Dosya Git'te değişmiş mi (silinmiş dahil; klasör işareti 'dir' dosya sayılmaz). */
export const isChangedFile = (decor: Record<string, string> | undefined, path?: string): boolean => {
  const d = decor?.[norm(path)];
  return !!d && d !== 'dir';
};

/**
 * Yalnız değişen dosyaları ve onlara giden klasörleri bırakır. İçi henüz okunmamış (lazy) klasör, üst klasör işaretliyse
 * (içinde değişiklik var) korunur: açılınca içi yüklenir ve o zaman budanır. İzlenmeyen klasör ('U' işaretli) içeriğiyle birlikte kalır.
 */
export function pruneToChanged(items: readonly FileItem[], decor: Record<string, string> | undefined): FileItem[] {
  const out: FileItem[] = [];
  for (const it of items) {
    if (it.type !== 'folder') { if (isChangedFile(decor, it.path)) out.push(it); continue; }
    const mark = decor?.[norm(it.path)];
    if (mark === 'U') { out.push(it); continue; } // izlenmeyen klasör: git içini daraltır, içindeki tüm dosyalar yenidir (dosya dosya işaretlenmez)
    const marked = mark === 'dir';
    if (it.lazy && !it.children?.length) { if (marked) out.push(it); continue; }
    const kids = pruneToChanged(it.children ?? [], decor);
    if (kids.length) out.push({ ...it, children: kids });
    else if (marked && it.lazy) out.push(it);
  }
  return out;
}
