// Git durumu <-> açık çalışma klasörü eşlemesi (saf). `git status` yolları DEPO KÖKÜNE göredir; çalışma klasörü depo kökünün alt klasörüyse
// (ana süreç `prefix` döndürür, ör. "paket/ui/") yollar önce bu önekten arındırılır, klasör dışındaki değişiklikler gezgin/gezinti/aramada yok sayılır.
// Sonu "/" olan kayıt izlenmeyen KLASÖRDÜR (git içini tek satıra daraltır): gezgin işaretinde 'U' alır, içindeki dosyalar ayrıca listelenmez.
import type { GitStatus } from '../types';

const slash = (p: string): string => p.split('\\').join('/');
const norm = (p?: string): string => (p ? slash(p).toLowerCase() : '');

/** Depo köküne göreli yolu çalışma klasörüne göreli yapar; klasörün dışındaysa null. `prefix` boş/yoksa yol aynen döner. */
export function workspaceRel(gitPath: string, prefix?: string | null): string | null {
  const p = slash(gitPath);
  const pre = prefix ? slash(prefix).replace(/\/*$/, '/') : '';
  if (!pre || pre === '/') return p;
  return p.toLowerCase().startsWith(pre.toLowerCase()) ? p.slice(pre.length) : null;
}

/** Gezgin için Git durumu: dosya -> harf, izlenmeyen klasör -> 'U', üst klasörler -> 'dir'. Anahtarlar küçük harf, '/' ayraçlı mutlak yoldur. */
export function buildGitDecor(status: Pick<GitStatus, 'isRepo' | 'files' | 'prefix'> | null | undefined, rootPath: string | null | undefined, enabled = true): Record<string, string> {
  const map: Record<string, string> = {};
  if (!rootPath || !status?.isRepo || !enabled) return map;
  const root = slash(rootPath).replace(/\/+$/, '');
  for (const f of status.files ?? []) {
    const rel = workspaceRel(f.path, status.prefix);
    if (!rel) continue;
    const isDir = rel.endsWith('/');
    const abs = `${root}/${isDir ? rel.slice(0, -1) : rel}`;
    if (!abs.slice(root.length + 1)) continue;
    map[norm(abs)] = isDir ? 'U' : f.untracked ? 'U' : f.worktree || f.index || 'M';
    let dir = abs.slice(0, abs.lastIndexOf('/'));
    while (dir.length > root.length) {
      const k = norm(dir);
      if (!map[k]) map[k] = 'dir';
      dir = dir.slice(0, dir.lastIndexOf('/'));
    }
  }
  return map;
}
