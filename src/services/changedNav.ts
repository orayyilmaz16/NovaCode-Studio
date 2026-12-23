// Git'te değişen dosyalar üzerinde gezinme (saf): "sonraki/önceki değişen dosya" komutları ve arama önayarı için liste üretir.
// Kaynak: App'in zaten tuttuğu yerel Git durumu (git:status); burada yeni IPC ya da ağ yok. Silinmiş dosyalar listeye girmez (açılamaz),
// izlenmeyen KLASÖR kayıtları ("dir/") dosya olmadığı için girmez. Yol karşılaştırması ayraç ve büyük/küçük harf duyarsızdır.
import type { GitStatus } from '../types';

export const CHANGED_NAV_EVENT = 'nova:changed-nav';
export type ChangedNavDir = 'next' | 'prev';

const slash = (p: string): string => p.split('\\').join('/');
export const normPath = (p: string): string => slash(p).toLowerCase();

const byNorm = (a: string, b: string): number => { const x = normPath(a), y = normPath(b); return x < y ? -1 : x > y ? 1 : 0; };

/** Depoya göreli ('/' ayraçlı) değişen yollar, sıralı. `dirs`: izlenmeyen klasör kayıtları ("dir/") da dahil (arama kapsamı için). */
export function changedRelPaths(status: Pick<GitStatus, 'isRepo' | 'files'> | null | undefined, dirs = false): string[] {
  if (!status?.isRepo) return [];
  const out = new Set<string>();
  for (const f of status.files ?? []) {
    if (!f.path) continue;
    if (f.path.endsWith('/')) { if (dirs) out.add(slash(f.path)); continue; }
    const deleted = f.worktree === 'D' || (f.index === 'D' && !f.worktree);
    if (!deleted) out.add(slash(f.path));
  }
  return [...out].sort(byNorm);
}

/** Mutlak yollar (kök + göreli); kökün ayraç biçimi korunur. */
export function changedAbsPaths(status: Pick<GitStatus, 'isRepo' | 'files'> | null | undefined, root: string | null | undefined): string[] {
  if (!root) return [];
  const sep = root.includes('\\') ? '\\' : '/';
  const base = root.replace(/[\\/]+$/, '');
  return changedRelPaths(status).map((r) => `${base}${sep}${r.split('/').join(sep)}`);
}

/** Etkin dosyadan bir adım ileri/geri (uçlarda başa/sona sarar). Etkin dosya listede yoksa alfabetik komşusuna gider. Liste boşsa null. */
export function stepChanged(list: readonly string[], active: string | null | undefined, dir: ChangedNavDir): { path: string; index: number } | null {
  if (list.length === 0) return null;
  const a = active ? normPath(active) : '';
  const keys = list.map(normPath);
  const at = a ? keys.indexOf(a) : -1;
  let i: number;
  if (at >= 0) i = dir === 'next' ? (at + 1) % list.length : (at - 1 + list.length) % list.length;
  else if (!a) i = dir === 'next' ? 0 : list.length - 1;
  else if (dir === 'next') { const k = keys.findIndex((x) => x > a); i = k < 0 ? 0 : k; }
  else { let k = -1; keys.forEach((x, n) => { if (x < a) k = n; }); i = k < 0 ? list.length - 1 : k; }
  return { path: list[i], index: i };
}
