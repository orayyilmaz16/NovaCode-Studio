import { useRef, type Dispatch, type MutableRefObject, type SetStateAction } from 'react';
import { normPath } from './problems';
import type { FileItem } from '../types';

// Dosya ağacı eşitleme: App.tsx'ten taşındı, gövde aynı (yeni davranış yok).
// Ağaç yenilemesi birleştirilir (B-11): bir okuma sürerken gelen olaylar tek bir ek okumaya indirilir, eski sonuç yeniyi ezmez.
interface Deps {
  setFiles: Dispatch<SetStateAction<FileItem[]>>;
  filesRef: MutableRefObject<FileItem[]>;
  rootPathRef: MutableRefObject<string | null>;
}

export function useTreeSync({ setFiles, filesRef, rootPathRef }: Deps) {
  const watchBusy = useRef(false);
  const watchQueued = useRef(false);
  const treeSeq = useRef(0);
  const loadTree = async (root: string) => {
    const api = window.electronAPI;
    if (!api) return;
    const n = ++treeSeq.current;
    const tree = await api.readDirectory(root);
    if (n === treeSeq.current && root === rootPathRef.current) setFiles(tree);
  };
  // P-04: izleyici değişen yolları verir; yalnız o klasörler yeniden okunup ağaca yamanır (az sayıdaysa), aksi halde tam okuma.
  const watchDirs = useRef<Set<string> | null>(null); // null = tam yenileme gerekli
  const dirOf = (p: string) => p.replace(/[\\/][^\\/]*$/, '');
  const patchDirs = async (root: string, dirs: Set<string>): Promise<boolean> => {
    const api = window.electronAPI;
    if (!api) return true;
    const rootN = normPath(root);
    const known = new Set<string>();
    const collect = (items: FileItem[]) => { for (const it of items) if (it.type === 'folder') { known.add(normPath(it.path ?? it.id)); if (it.children) collect(it.children); } };
    collect(filesRef.current);
    // Ağaçta olmayan klasör: bilinen en yakın üst klasöre çıkılır; kök çıkarsa tam okuma
    const targets = new Map<string, string>();
    for (const d of dirs) {
      let cur = d;
      while (normPath(cur) !== rootN && !known.has(normPath(cur))) {
        const up = dirOf(cur);
        if (!up || up === cur) return false;
        cur = up;
      }
      if (normPath(cur) === rootN) return false;
      targets.set(normPath(cur), cur);
    }
    // Başka bir hedefin altındaki hedefler gereksizdir
    const keys = [...targets.keys()];
    const list = keys.filter((k) => !keys.some((o) => o !== k && k.startsWith(o + '/'))).map((k) => targets.get(k) as string);
    if (list.length === 0 || list.length > 6) return false;
    const read = await Promise.all(list.map((d) => api.readDirectory(d)));
    if (root !== rootPathRef.current) return true;
    const byDir = new Map(list.map((d, i) => [normPath(d), read[i]]));
    const mergeOpen = (fresh: FileItem[], old: FileItem[] = []): FileItem[] => {
      const prev = new Map(old.map((o) => [o.id, o]));
      return fresh.map((f) => {
        if (f.type !== 'folder') return f;
        const o = prev.get(f.id);
        // Yenisi içi okunmamış (lazy), eskisinde yüklenmiş alt ağaç varsa onu koru (gizli klasör açıkken izleyici yamasında boşalmasın)
        if (f.lazy && o && !o.lazy) return { ...f, lazy: false, isOpen: o.isOpen ?? false, children: o.children ?? [] };
        return { ...f, isOpen: o?.isOpen ?? false, children: mergeOpen(f.children ?? [], o?.children) };
      });
    };
    const apply = (items: FileItem[]): FileItem[] =>
      items.map((it) => {
        if (it.type !== 'folder') return it;
        const hit = byDir.get(normPath(it.path ?? it.id));
        if (hit) return { ...it, children: mergeOpen(hit, it.children) };
        return it.children ? { ...it, children: apply(it.children) } : it;
      });
    treeSeq.current++; // uçuştaki eski tam okuma bu yamayı ezmesin
    setFiles((prev) => apply(prev));
    return true;
  };
  // Gizli/izlenmeyen/derin klasör (node_modules, .git, .venv, dist…) açılınca içi tek düzey okunup ağaca işlenir (FileTree onLoadChildren)
  const loadLazyChildren = async (item: FileItem) => {
    const api = window.electronAPI;
    const root = rootPathRef.current;
    if (!api || !item.path || !root) return;
    const children = await api.readDirectory(item.path, { shallow: true });
    if (root !== rootPathRef.current) return;
    treeSeq.current++; // uçuştaki eski tam okuma bu yamayı ezmesin
    const upd = (items: FileItem[]): FileItem[] =>
      items.map((it) => (it.id === item.id ? { ...it, children, lazy: false } : it.children ? { ...it, children: upd(it.children) } : it));
    setFiles((prev) => upd(prev));
  };
  const scheduleTreeReload = async (root: string, changed?: string[]) => {
    if (!changed || changed.length === 0 || changed.length >= 200) watchDirs.current = null;
    else {
      watchDirs.current ??= new Set();
      for (const p of changed) watchDirs.current.add(dirOf(p));
      if (watchDirs.current.size > 6) watchDirs.current = null;
    }
    if (watchBusy.current) { watchQueued.current = true; return; }
    watchBusy.current = true;
    try {
      do {
        watchQueued.current = false;
        const dirs = watchDirs.current;
        watchDirs.current = new Set();
        if (!dirs || dirs.size === 0 || !(await patchDirs(root, dirs))) await loadTree(root);
      } while (watchQueued.current && root === rootPathRef.current);
    } finally {
      watchBusy.current = false;
    }
  };
  return { loadTree, loadLazyChildren, scheduleTreeReload, treeSeq };
}
