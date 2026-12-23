// Blame yardımcıları (saf): dosya yolunu depo köküne göre göreli, ileri eğik çizgili yola çevirir.
// Ana süreç yine de yolu depo içinde mi diye doğrular (git:blameLine → safeRelPaths); burası yalnız kolaylık.
export function relativeToRoot(root: string, file: string): string | null {
  const r = root.split('\\').join('/').replace(/\/+$/, '');
  const f = file.split('\\').join('/');
  if (!r || !f.toLowerCase().startsWith(r.toLowerCase() + '/')) return null;
  const rel = f.slice(r.length + 1);
  return rel && !rel.startsWith('..') ? rel : null;
}
