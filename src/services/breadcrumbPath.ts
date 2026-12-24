// Gezinti izi (breadcrumb) menüsü yardımcıları: bölümün klasör yolu ve kardeş öğe listesi. Saf işlevler; dosya erişimi çağıranda (fs:readDir, yol doğrulamalı).
// Kural: docs/brain/actions/editor-tools.md (Gezinti izi menüsü)
import type { FileItem } from '../types';

const HIDDEN_DIRS = new Set(['.git', 'node_modules', '.nova']);
const norm = (p: string) => p.split('\\').join('/');

/**
 * İz bölümünün (0 = çalışma klasörü adı) klasör yolu; çalışma klasörü altında değilse, uzak (ssh://) ise ya da son bölüm (dosya) ise null.
 * `crumbs` çalışma klasörü adı + göreli parçalardır; yol, çalışma klasörünün ayırıcı stiliyle birleştirilir.
 */
export function crumbDirPath(rootPath: string | null | undefined, crumbs: string[], i: number, underRoot: boolean): string | null {
  if (!rootPath || !underRoot || /^[a-z][a-z0-9+.-]*:\/\//i.test(rootPath)) return null;
  if (!Number.isInteger(i) || i < 0 || i >= crumbs.length - 1) return null;
  const root = rootPath.replace(/[\\/]+$/, '');
  if (i === 0) return root;
  const parts = crumbs.slice(1, i + 1);
  if (parts.some((p) => !p || p === '.' || p === '..' || /[\\/\0]/.test(p))) return null;
  const sep = root.includes('\\') && !root.includes('/') ? '\\' : '/';
  return [root, ...parts].join(sep);
}

export interface CrumbEntry { name: string; path: string; type: 'file' | 'folder' }

/** Klasör içeriği → menü satırları: klasörler önce, ad sırasında (doğal sıra); .git/node_modules/.nova gizli; en çok `limit`. */
export function crumbEntries(items: readonly FileItem[], dir: string, limit = 80): { entries: CrumbEntry[]; more: number } {
  const sep = dir.includes('\\') && !dir.includes('/') ? '\\' : '/';
  const base = dir.replace(/[\\/]+$/, '');
  const list = items
    .filter((f) => f && typeof f.name === 'string' && f.name && !/[\\/\0]/.test(f.name) && !(f.type === 'folder' && HIDDEN_DIRS.has(f.name)))
    .map((f) => ({ name: f.name, path: f.path ? f.path : `${base}${sep}${f.name}`, type: f.type }))
    .sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }) : a.type === 'folder' ? -1 : 1));
  return { entries: list.slice(0, limit), more: Math.max(0, list.length - limit) };
}

/** Bölümün iz içindeki göreli yolu (yalnız gösterim/ipucu). */
export const crumbTitle = (crumbs: string[], i: number): string => norm(crumbs.slice(0, i + 1).join('/'));
