// Git'te değişen dosyalar üzerinde gezinme (saf): "sonraki/önceki değişen dosya" komutları ve arama önayarı için liste üretir.
// Kaynak: App'in zaten tuttuğu yerel Git durumu (git:status); burada yeni IPC ya da ağ yok. Silinmiş dosyalar listeye girmez (açılamaz),
// izlenmeyen KLASÖR kayıtları ("dir/") dosya olmadığı için girmez. Yol karşılaştırması ayraç ve büyük/küçük harf duyarsızdır.
import type { FileItem, GitStatus } from '../types';
import { workspaceRel } from './gitScope';

export const CHANGED_NAV_EVENT = 'nova:changed-nav';
export type ChangedNavDir = 'next' | 'prev';

const slash = (p: string): string => p.split('\\').join('/');
export const normPath = (p: string): string => slash(p).toLowerCase();

const byNorm = (a: string, b: string): number => { const x = normPath(a), y = normPath(b); return x < y ? -1 : x > y ? 1 : 0; };

/** Depoya göreli ('/' ayraçlı) değişen yollar, sıralı. `dirs`: izlenmeyen klasör kayıtları ("dir/") da dahil (arama kapsamı için). */
export function changedRelPaths(status: Pick<GitStatus, 'isRepo' | 'files' | 'prefix'> | null | undefined, dirs = false): string[] {
  if (!status?.isRepo) return [];
  const out = new Set<string>();
  for (const f of status.files ?? []) {
    if (!f.path) continue;
    const rel = workspaceRel(f.path, status.prefix); // çalışma klasörü depo kökünün alt klasörüyse yol ona göre; klasör dışındakiler atlanır
    if (!rel) continue;
    if (rel.endsWith('/')) { if (dirs) out.add(rel); continue; }
    const deleted = f.worktree === 'D' || (f.index === 'D' && !f.worktree);
    if (!deleted) out.add(rel);
  }
  return [...out].sort(byNorm);
}

const joinRoot = (root: string, rel: string): string => {
  const sep = root.includes('\\') ? '\\' : '/';
  return `${root.replace(/[\\/]+$/, '')}${sep}${rel.split('/').join(sep)}`;
};

/** İzlenmeyen klasörler (git içlerini "dir/" diye daraltır): mutlak yollar (sondaki ayraç yok). */
export function untrackedDirAbs(status: Pick<GitStatus, 'isRepo' | 'files' | 'prefix'> | null | undefined, root: string | null | undefined): string[] {
  if (!root) return [];
  return changedRelPaths(status, true).filter((r) => r.endsWith('/')).map((r) => joinRoot(root, r.replace(/\/+$/, '')));
}

export const EXPAND_FILE_CAP = 500;
/** Taranmış klasör ağacından dosya yolları (üst sınırlı). Gizli/takip dışı (ignored) ve içi okunmamış (lazy) klasörler atlanır. */
export function flattenFiles(items: readonly FileItem[], cap = EXPAND_FILE_CAP, out: string[] = []): string[] {
  for (const it of items) {
    if (out.length >= cap) break;
    if (it.type === 'folder') { if (!it.ignored) flattenFiles(it.children ?? [], cap, out); continue; }
    if (it.path && !it.ignored) out.push(it.path);
  }
  return out;
}

/** Daraltılmış izlenmeyen klasörlerin içindeki yeni dosyalar (mutlak). `readDir` ana süreçteki yol doğrulamalı `fs:readDir` olmalıdır; hatalı klasör atlanır. */
export async function expandUntracked(dirs: readonly string[], readDir: (dir: string) => Promise<FileItem[]>, cap = EXPAND_FILE_CAP): Promise<{ files: string[]; capped: boolean }> {
  const files: string[] = [];
  for (const d of dirs) {
    if (files.length >= cap) return { files, capped: true };
    try { flattenFiles(await readDir(d), cap, files); } catch { /* okunamayan klasör atlanır */ }
  }
  return { files: files.slice(0, cap), capped: files.length >= cap };
}

/** İki yol listesini birleştirir (ayraç/büyük-küçük harf duyarsız tekilleştirir) ve sıralar. */
export function mergePaths(a: readonly string[], b: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const p of [...a, ...b]) { const k = normPath(p); if (!seen.has(k)) { seen.add(k); out.push(p); } }
  return out.sort(byNorm);
}

/** Mutlak yollar (kök + göreli); kökün ayraç biçimi korunur. */
export function changedAbsPaths(status: Pick<GitStatus, 'isRepo' | 'files' | 'prefix'> | null | undefined, root: string | null | undefined): string[] {
  if (!root) return [];
  return changedRelPaths(status).map((r) => joinRoot(root, r));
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
