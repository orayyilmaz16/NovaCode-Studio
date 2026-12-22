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

/**
 * Çoğaltılan öğe için çakışmayan ad üretir: "a.txt" → "a copy.txt" → "a copy 2.txt"; klasör ve noktayla başlayan dosyada ("dir", ".env") uzantı aranmaz.
 * Karşılaştırma büyük/küçük harfe duyarsızdır (Windows ve macOS'ta "A.txt" ile "a.txt" aynı öğedir).
 */
export function duplicateName(name: string, taken: readonly string[], isFolder = false): string {
  const used = new Set(taken.map((n) => n.toLowerCase()));
  const dot = isFolder ? -1 : name.lastIndexOf('.');
  const stem = dot > 0 ? name.slice(0, dot) : name;
  const ext = dot > 0 ? name.slice(dot) : '';
  for (let i = 1; i < 10000; i++) {
    const cand = `${stem} copy${i > 1 ? ` ${i}` : ''}${ext}`;
    if (!used.has(cand.toLowerCase())) return cand;
  }
  return `${stem} copy ${Date.now()}${ext}`;
}

/**
 * Çoklu seçimde iç içe kayıtları eler: seçilen bir klasörün içindeki öğe ayrıca işlenmez (klasör zaten onu kapsar).
 * Yol karşılaştırması ayırıcıdan ve büyük/küçük harften bağımsızdır; yolu olmayan öğeler atılır, sıra korunur.
 */
export function dropNested<T extends { path?: string }>(items: readonly T[]): T[] {
  const norm = (p: string) => p.split('\\').join('/').replace(/\/+$/, '').toLowerCase();
  const paths = items.filter((i) => i.path).map((i) => norm(i.path as string));
  return items.filter((i) => {
    if (!i.path) return false;
    const me = norm(i.path);
    return !paths.some((p) => p !== me && me.startsWith(p + '/'));
  });
}
