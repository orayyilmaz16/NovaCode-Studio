import { t } from '../i18n/uiText';
import type { FileItem } from '../types';
import type { UndoEntry } from './fileUndo';

// Gezgin'de yeniden adlandırma ve sürükle-bırak taşıma: App.tsx'ten taşındı, gövde aynı (yeni davranış yok).
// Güvenlik ana süreçte de denetlenir (fs:renameItem: kapsam + üzerine yazmama).
const sepOf = (p: string) => (p.includes('\\') ? '\\' : '/');

interface Deps {
  addLog: (type: 'info' | 'log' | 'warn' | 'error', text: string) => void;
  remapTabs: (from: string, to: string, newName?: string) => void;
  refreshTree: () => Promise<void>;
  /** Başarılı işlemi geri alma yığınına yazar (isteğe bağlı). */
  record?: (e: UndoEntry) => void;
}

export function createFileMoves({ addLog, remapTabs, refreshTree, record }: Deps) {
  const handleRename = async (item: FileItem, newName: string) => {
    if (!item.path || !window.electronAPI?.renameItem) return;
    const oldPath = item.path;
    const sep = sepOf(oldPath);
    const next = oldPath.slice(0, Math.max(oldPath.lastIndexOf('\\'), oldPath.lastIndexOf('/'))) + sep + newName;
    const res = await window.electronAPI.renameItem(oldPath, next);
    if (!res.success) {
      addLog('error', t('appRenameFail').replace('{e}', res.error ?? newName));
      return;
    }
    // Açık sekmeleri yeni yola taşı (klasör adı değiştiyse içindeki dosyalar da)
    remapTabs(oldPath, next, newName);
    record?.({ kind: 'rename', from: oldPath, to: next });
    await refreshTree();
    addLog('info', t('appRenamed').replace('{a}', item.name).replace('{b}', newName));
  };

  // Sürükle-bırak taşıma: kaynak, çalışma klasörü içindeki hedef klasöre taşınır; açık sekmeler yeni yola geçer.
  const handleMove = async (srcPath: string, targetDir: string) => {
    if (!window.electronAPI?.renameItem) return;
    const sep = sepOf(srcPath);
    const name = srcPath.slice(Math.max(srcPath.lastIndexOf('\\'), srcPath.lastIndexOf('/')) + 1);
    const next = targetDir.replace(/[\\/]+$/, '') + sep + name;
    const res = await window.electronAPI.renameItem(srcPath, next);
    if (!res.success) {
      addLog('error', t('appMoveFail').replace('{e}', res.error ?? name));
      return;
    }
    remapTabs(srcPath, next);
    record?.({ kind: 'move', from: srcPath, to: next });
    await refreshTree();
    addLog('info', t('appMoved').replace('{a}', name).replace('{b}', targetDir));
  };

  return { handleRename, handleMove };
}
