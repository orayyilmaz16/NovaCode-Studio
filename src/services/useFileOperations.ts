// Dosya işlemleri: ağacı yenile, oluştur, taşı/yeniden adlandır (açık sekmeleri yeni yola çevirir), çoğalt, sil.
// App.tsx'ten çıkarıldı (22.12.2026); davranış birebir aynı, durum App.tsx'te kalır. Kural: docs/brain/actions/explorer.md
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import type { FileItem } from '../types';
import { t } from '../i18n/uiText';
import { languageFromName } from './lang';
import { normPath } from './problems';
import { createOnDisk, deleteOnDisk } from './fileOps';
import { createFileMoves } from './useFileMoves';
import { duplicateName, findItem, getAllFiles } from './fileTreeUtils';
import { remapPath } from './appHelpers';

interface FileOperationsDeps {
  currentRootPath: string | null;
  files: FileItem[];
  setFiles: Dispatch<SetStateAction<FileItem[]>>;
  setOpenFiles: Dispatch<SetStateAction<FileItem[]>>;
  setActiveFileId: Dispatch<SetStateAction<string | null>>;
  openFilesRef: MutableRefObject<FileItem[]>;
  liveContent: MutableRefObject<Map<string, string>>;
  loadTree: (root: string) => Promise<unknown>;
  refreshGitStatus: () => unknown;
  addLog: (type: 'info' | 'log' | 'warn' | 'error', text: string) => void;
  handleSelectFile: (f: FileItem) => unknown;
  closeTabsNow: (ids: string[], remember?: boolean) => void;
}

export function useFileOperations(d: FileOperationsDeps) {
  const { currentRootPath, files, setFiles, setOpenFiles, setActiveFileId, openFilesRef, liveContent, loadTree, refreshGitStatus, addLog, handleSelectFile, closeTabsNow } = d;
  const refreshTree = async () => {
    if (currentRootPath && window.electronAPI) {
      await loadTree(currentRootPath);
      refreshGitStatus();
    }
  };

  const handleCreateFile = async (name: string, isFolder: boolean, parentDir?: string) => {
    if (currentRootPath && window.electronAPI) {
      const api = window.electronAPI;
      await createOnDisk({
        api, rootPath: currentRootPath, parentDir, name, isFolder, addLog, t, refreshTree,
        openCreated: async (targetPath) => {
          const created = getAllFiles(await api.readDirectory(currentRootPath)).find((f) => f.path === targetPath);
          if (created) void handleSelectFile(created);
        },
      });
      return;
    }

    // Mock fallback
    const newItem: FileItem = {
      id: Date.now().toString(),
      name,
      type: isFolder ? 'folder' : 'file',
      language: languageFromName(name),
      content: isFolder ? undefined : `// ${name}\n`,
      children: isFolder ? [] : undefined,
      isOpen: true
    };

    setFiles((prev) => [...prev, newItem]);
    if (!isFolder) {
      setOpenFiles((prev) => [...prev, newItem]);
      setActiveFileId(newItem.id);
    }
  };

  /** Açık sekmeleri (ve bellekteki düzenlemeleri) taşınan/yeniden adlandırılan yola çevirir (B-10: ayırıcıdan bağımsız eşleşme). */
  const remapTabs = (from: string, to: string, newName?: string) => {
    for (const f of openFilesRef.current) {
      if (!f.path) continue;
      const np = remapPath(f.path, from, to);
      if (np === f.path) continue;
      const live = liveContent.current.get(f.id);
      if (live !== undefined) { liveContent.current.set(np, live); liveContent.current.delete(f.id); }
    }
    setOpenFiles((prev) =>
      prev.map((f) => {
        if (!f.path) return f;
        const np = remapPath(f.path, from, to);
        return np === f.path ? f : { ...f, id: np, path: np, name: normPath(np) === normPath(to) && newName ? newName : f.name };
      })
    );
    setActiveFileId((cur) => {
      const f = cur ? openFilesRef.current.find((x) => x.id === cur) : undefined;
      return f?.path ? remapPath(f.path, from, to) : cur;
    });
  };

  const { handleRename, handleMove } = createFileMoves({ addLog, remapTabs, refreshTree });

  const handleDeleteFile = async (id: string) => {
    const file = openFilesRef.current.find(f => f.id === id) || findItem(files, id);
    if (file?.path && window.electronAPI?.deleteItem) {
      const api = window.electronAPI;
      await deleteOnDisk({
        api: { deleteItem: api.deleteItem }, file: { name: file.name, path: file.path }, openFiles: openFilesRef.current,
        confirm: (m) => window.confirm(m), addLog, t,
        // kaydedilmemiş düzenleme silinen dosyaya ait olduğundan sorulmaz
        closeTabs: (ids) => closeTabsNow(ids, false),
        reloadTree: async () => { if (currentRootPath) await loadTree(currentRootPath); },
        refreshGit: refreshGitStatus,
      });
      return;
    }

    const deleteRecursive = (items: FileItem[]): FileItem[] => {
      return items
        .filter((item) => item.id !== id)
        .map((item) => {
          if (item.children) {
            return { ...item, children: deleteRecursive(item.children) };
          }
          return item;
        });
    };
    setFiles((prev) => deleteRecursive(prev));
    closeTabsNow([id], false);
  };
  /** Öğeyi verilen klasöre kopyalar (ad çakışırsa "ad copy.uzantı"), ağacı yeniler ve dosyaysa yeni kopyayı açar. */
  const copyInto = async (item: FileItem, parent: string) => {
    const api = window.electronAPI;
    if (!item.path || !api?.copyItem) return;
    const sep = (parent.includes('\\') || item.path.includes('\\')) ? '\\' : '/';
    try {
      const siblings = (await api.readDirectory(parent)).map((x) => x.name);
      const isFolder = item.type === 'folder';
      const name = siblings.some((n) => n.toLowerCase() === item.name.toLowerCase()) ? duplicateName(item.name, siblings, isFolder) : item.name;
      const dest = `${parent.replace(/[\\/]+$/, '')}${sep}${name}`;
      const res = await api.copyItem(item.path, dest);
      if (!res.success) { addLog('error', t('expDuplicateFail').replace('{e}', res.error ?? item.name)); return; }
      addLog('info', t('expDuplicateDone').replace('{n}', name));
      await refreshTree();
      if (!isFolder) {
        const created = getAllFiles(await api.readDirectory(currentRootPath ?? parent)).find((f) => f.path === dest);
        if (created) void handleSelectFile(created);
      }
    } catch (e) {
      addLog('error', t('expDuplicateFail').replace('{e}', e instanceof Error ? e.message : item.name));
    }
  };

  /** Çoğalt: öğeyi aynı klasörde kopyalar. */
  const handleDuplicate = async (item: FileItem) => {
    if (!item.path) return;
    const cut = Math.max(item.path.lastIndexOf('/'), item.path.lastIndexOf('\\'));
    await copyInto(item, item.path.slice(0, cut));
  };

  /** Yapıştır: kopyalanan öğeyi hedef klasöre kopyalar, kesilen öğeyi taşır (aynı klasöre kesip yapıştırmak bir şey yapmaz). */
  const handlePaste = async (src: FileItem, mode: 'copy' | 'cut', targetDir: string) => {
    if (!src.path || !targetDir) return;
    if (mode === 'cut') {
      const cut = Math.max(src.path.lastIndexOf('/'), src.path.lastIndexOf('\\'));
      if (normPath(src.path.slice(0, cut)) === normPath(targetDir)) return;
      await handleMove(src.path, targetDir);
      return;
    }
    await copyInto(src, targetDir);
  };

  return { refreshTree, handleCreateFile, remapTabs, handleRename, handleMove, handleDeleteFile, handleDuplicate, handlePaste };
}
