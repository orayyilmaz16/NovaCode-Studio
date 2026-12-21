// Dosya ağacı yardımcıları (saf işlevler; App.tsx'ten taşındı, 21.12.2026). Durum ya da yan etkisi yoktur.
// Göreli içe aktarma yok: servis tek başına testle yüklenebilir.
export interface TreeNode { id: string; type: string; children?: TreeNode[] }

/** Kimliğe göre derinlemesine arar; yoksa undefined. Çok derin ağaçta taşmasın diye derinlik sınırı vardır. */
export function findItem<T extends TreeNode>(items: T[], id: string, depth = 0): T | undefined {
  if (depth > 200) return undefined;
  for (const it of items) {
    if (it.id === id) return it;
    const hit = it.children ? findItem(it.children as T[], id, depth + 1) : undefined;
    if (hit) return hit;
  }
  return undefined;
}

/** Ağaçtaki tüm dosyaları (type === 'file') ağaç sırasıyla düz listeler. */
export function getAllFiles<T extends TreeNode>(items: T[], depth = 0): T[] {
  const result: T[] = [];
  if (depth > 200) return result;
  for (const item of items) {
    if (item.type === 'file') result.push(item);
    if (item.children) result.push(...getAllFiles(item.children as T[], depth + 1));
  }
  return result;
}
