// Çalışma alanı açma: klasör iletişim kutusu, WSL, son açılanlar; önizleme/geri alma ve uygulama (sekme temizliği, güven, günlük).
// App.tsx'ten çıkarıldı (22.12.2026); davranış birebir aynı, durum App.tsx'te kalır. Kural: docs/brain/actions/explorer.md
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import type { FileItem } from '../types';
import { t } from '../i18n/uiText';
import { trustOnOpen } from './trustService';
import { invalidateRecentFolders } from './recentFolders';
import { recordHabit } from './habits';
import type { SidebarTab } from './panelLayout';

interface WorkspaceOpenDeps {
  rootPathRef: MutableRefObject<string | null>;
  remoteRef: MutableRefObject<{ hostId: string; name: string } | null>;
  switchFrom: MutableRefObject<string | null>;
  treeSeq: MutableRefObject<number>;
  openFilesRef: MutableRefObject<FileItem[]>;
  liveContent: MutableRefObject<Map<string, string>>;
  files: FileItem[];
  currentRootName: string;
  setCurrentRootPath: (v: string | null) => void;
  setCurrentRootName: (v: string) => void;
  setRemoteHost: (v: { hostId: string; name: string } | null) => void;
  setFiles: Dispatch<SetStateAction<FileItem[]>>;
  setOpenFiles: Dispatch<SetStateAction<FileItem[]>>;
  setActiveFileId: Dispatch<SetStateAction<string | null>>;
  setShowLanding: (v: boolean) => void;
  setShowSettings: (v: boolean) => void;
  setActiveSidebarTab: (t: SidebarTab) => void;
  setSidebarVisible: (v: boolean) => void;
  setIsLoadingProject: (v: boolean) => void;
  addLog: (type: 'info' | 'log' | 'warn' | 'error', text: string) => void;
  loadRecent: (force?: boolean) => void;
  /** Sonradan tanımlanan işlevler değer olarak değil işlev olarak geçer (tanım sırası). */
  refreshGit: (root?: string) => void;
  openFilesViaInput: () => void;
}

export function useWorkspaceOpen(d: WorkspaceOpenDeps) {
  const { rootPathRef, remoteRef, switchFrom, treeSeq, openFilesRef, liveContent, files, currentRootName, setCurrentRootPath, setCurrentRootName, setRemoteHost, setFiles, setOpenFiles, setActiveFileId, setShowLanding, setShowSettings, setActiveSidebarTab, setSidebarVisible, setIsLoadingProject, addLog, loadRecent, refreshGit, openFilesViaInput } = d;
  const previewWorkspace = (folderPath: string) => {
    if (rootPathRef.current === folderPath) return null;
    const prev = { path: rootPathRef.current, name: currentRootName, remote: remoteRef.current, files };
    switchFrom.current = rootPathRef.current;
    rootPathRef.current = folderPath;
    treeSeq.current++;
    setCurrentRootPath(folderPath);
    setCurrentRootName(folderPath.split(/[\\/]/).filter(Boolean).pop() ?? folderPath);
    setRemoteHost(null);
    setFiles([]);
    setShowLanding(false);
    setShowSettings(false);
    setActiveSidebarTab('files');
    setSidebarVisible(true);
    return prev;
  };
  const revertPreview = (prev: ReturnType<typeof previewWorkspace>) => {
    if (!prev) return;
    switchFrom.current = null;
    rootPathRef.current = prev.path;
    treeSeq.current++;
    setCurrentRootPath(prev.path);
    setCurrentRootName(prev.name);
    setRemoteHost(prev.remote);
    setFiles(prev.files);
  };
  const applyWorkspace = (result: { rootPath: string; rootName: string; trusted?: boolean; remote?: { hostId: string; name: string }; tree: FileItem[] }) => {
    trustOnOpen(result.rootPath, result.trusted); // güvenilmeyen klasör: güven penceresi + kısıtlı mod rozeti
    // Başka bir klasöre geçilirken eski projenin kaydedilmiş sekmeleri kapanır (kaydedilmemişler korunur).
    const from = switchFrom.current ?? rootPathRef.current;
    switchFrom.current = null;
    if (from && from !== result.rootPath) {
      const kept = openFilesRef.current.filter((f) => f.isModified || !f.path);
      const keptIds = new Set(kept.map((f) => f.id));
      for (const k of [...liveContent.current.keys()]) if (!keptIds.has(k)) liveContent.current.delete(k);
      setOpenFiles(kept);
      setActiveFileId((cur) => (kept.some((f) => f.id === cur) ? cur : kept[0]?.id ?? null));
    }
    rootPathRef.current = result.rootPath;
    treeSeq.current++;
    setCurrentRootPath(result.rootPath);
    setCurrentRootName(result.rootName);
    setRemoteHost(result.remote ?? null);
    setFiles(result.tree);
    setShowLanding(false);
    setShowSettings(false);
    setActiveSidebarTab('files');
    setSidebarVisible(true);
    addLog('info', t('appWorkspaceOpened').replace('{p}', result.rootPath));
    refreshGit(result.rootPath);
    invalidateRecentFolders();
    loadRecent(true);
  };

  const handleOpenFolderDialog = async () => {
    recordHabit('openFolder');
    if (window.electronAPI?.openFolderDialog) {
      setIsLoadingProject(true);
      try {
        const result = await window.electronAPI.openFolderDialog();
        if (result && 'error' in result) {
          addLog('error', t('appFolderOpenFail').replace('{e}', result.error));
          return;
        }
        if (result && 'rootPath' in result) applyWorkspace(result);
      } catch (err) {
        addLog('error', t('appFolderOpenFail').replace('{e}', String(err)));
      } finally {
        setIsLoadingProject(false);
      }
    } else {
      // Web fallback dosya yükleme
      openFilesViaInput();
    }
  };

  // WSL dağıtımından klasör seç (yalnız Windows): sonuç diğer klasör açma yollarıyla aynı akıştan geçer
  const handleOpenWsl = async (distro: string) => {
    const pick = window.electronAPI?.wsl?.pickFolder;
    if (!pick) return;
    setIsLoadingProject(true);
    try {
      const result = await pick(distro);
      if (result && 'error' in result) { addLog('error', t('appFolderOpenFail').replace('{e}', result.error)); return; }
      if (result && 'rootPath' in result && result.tree) applyWorkspace(result as Parameters<typeof applyWorkspace>[0]);
    } catch (err) {
      addLog('error', t('appFolderOpenFail').replace('{e}', String(err)));
    } finally {
      setIsLoadingProject(false);
    }
  };

  const handleOpenRecent = async (folderPath: string) => {
    if (!window.electronAPI?.openRecentFolder) return;
    setIsLoadingProject(true);
    const prev = previewWorkspace(folderPath);
    try {
      const result = await window.electronAPI.openRecentFolder(folderPath);
      if ('error' in result) {
        revertPreview(prev);
        addLog('error', t('appFolderOpenFail').replace('{e}', result.error));
        invalidateRecentFolders();
        loadRecent(true);
        return;
      }
      applyWorkspace(result);
    } catch (err) {
      revertPreview(prev);
      addLog('error', t('appFolderOpenFail').replace('{e}', String(err)));
    } finally {
      setIsLoadingProject(false);
    }
  };
  return { previewWorkspace, revertPreview, applyWorkspace, handleOpenFolderDialog, handleOpenWsl, handleOpenRecent };
}
