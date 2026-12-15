import { useEffect, useRef, useState, type Dispatch, type MutableRefObject, type SetStateAction } from 'react';
import { loadSession, saveSession, clearSession, isRestorable, type Session } from './session';
import { savedToSplit, activeOf, type SplitState } from './splitLayout';
import { flushEditorChanges } from './editorBridge';
import { languageFromName } from './lang';
import { t } from '../i18n/uiText';
import type { FileItem } from '../types';

// Oturum kalıcılığı (B-14) ve geri yükleme: App.tsx'ten taşındı, gövde aynı (yeni davranış yok).
// Veri yalnız bu bilgisayarda (localStorage) tutulur; sonraki açılışta kullanıcıya geri yükleme sorulur, onaysız hiçbir şey açılmaz.
// Her render'da bağlam güncel değerlerle gelir; işlevler eskiden olduğu gibi her render'da yeniden kurulur (ref'ler en güncel değeri taşır).
interface ReadResult { ok: boolean; text: string; error: string }
export interface SessionCtx {
  activeFileId: string | null;
  currentRootName: string;
  currentRootPath: string | null;
  openFiles: FileItem[];
  liveTick: number;
  split: SplitState | null;
  remoteRef: MutableRefObject<unknown>;
  rootPathRef: MutableRefObject<string | null>;
  openFilesRef: MutableRefObject<FileItem[]>;
  splitRef: MutableRefObject<SplitState | null>;
  liveContent: MutableRefObject<Map<string, string>>;
  untitledCounter: MutableRefObject<number>;
  addLog(type: 'info' | 'log' | 'warn' | 'error', text: string): void;
  applyWorkspace(result: { rootPath: string; rootName: string; trusted?: boolean; remote?: { hostId: string; name: string }; tree: FileItem[] }): void;
  readText(path: string): Promise<ReadResult>;
  setIsLoadingProject: Dispatch<SetStateAction<boolean>>;
  setOpenFiles: Dispatch<SetStateAction<FileItem[]>>;
  setSplitRaw: Dispatch<SetStateAction<SplitState | null>>;
  setActiveFileId: Dispatch<SetStateAction<string | null>>;
  setShowLanding: Dispatch<SetStateAction<boolean>>;
  setShowSettings: Dispatch<SetStateAction<boolean>>;
}

export function useSessionPersistence(c: SessionCtx) {
  const { activeFileId, currentRootName, currentRootPath, openFiles, liveTick, split, remoteRef, rootPathRef, openFilesRef, splitRef, liveContent,
    untitledCounter, addLog, applyWorkspace, readText, setIsLoadingProject, setOpenFiles, setSplitRaw, setActiveFileId, setShowLanding, setShowSettings } = c;
  const [restoreOffer, setRestoreOffer] = useState<Session | null>(null);
  const sessionLive = useRef(false);
  const activeIdRef = useRef<string | null>(null);
  activeIdRef.current = activeFileId;
  const rootNameRef = useRef('');
  rootNameRef.current = currentRootName;
  useEffect(() => {
    const s = loadSession();
    if (isRestorable(s)) setRestoreOffer(s);
    else sessionLive.current = true;
  }, []);
  const persistSession = (withDrafts = true, flush = false) => {
    if (flush) flushEditorChanges();
    if (remoteRef.current) return; // uzak oturum kaydedilmez: bağlantısız açılışta ssh:// yolları geri yüklenemez, yerel oturum da ezilmesin
    saveSession({
      root: rootPathRef.current,
      rootName: rootNameRef.current,
      activeId: activeIdRef.current,
      files: openFilesRef.current,
      getContent: (id) => liveContent.current.get(id) ?? openFilesRef.current.find((f) => f.id === id)?.content,
      withDrafts,
      split: splitRef.current
    });
  };
  useEffect(() => {
    if (!sessionLive.current) return;
    const id = window.setTimeout(() => persistSession(), 800);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openFiles, activeFileId, currentRootPath, liveTick, restoreOffer, split]);
  useEffect(() => {
    const onHide = () => { if (sessionLive.current) persistSession(true, true); };
    // Tarayıcıda (Electron dışı) kaydedilmemiş değişiklik varken sekme kapatılırsa tarayıcı uyarısı
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (window.electronAPI?.onCloseRequest) return;
      flushEditorChanges();
      if (openFilesRef.current.some((f) => f.isModified && !f.diff)) { e.preventDefault(); e.returnValue = ''; }
    };
    window.addEventListener('pagehide', onHide);
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => { window.removeEventListener('pagehide', onHide); window.removeEventListener('beforeunload', onBeforeUnload); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const restoreSession = async (s: Session) => {
    setRestoreOffer(null);
    sessionLive.current = true;
    const api = window.electronAPI;
    if (s.root && api?.openRecentFolder) {
      setIsLoadingProject(true);
      try {
        const r = await api.openRecentFolder(s.root);
        if ('error' in r) addLog('error', t('appFolderOpenFail').replace('{e}', r.error));
        else applyWorkspace(r);
      } catch (err) {
        addLog('error', t('appFolderOpenFail').replace('{e}', String(err)));
      } finally {
        setIsLoadingProject(false);
      }
    }
    const items: FileItem[] = [];
    const idByTab: Record<number, string> = {};
    let activeId: string | null = null;
    for (let i = 0; i < s.tabs.length; i++) {
      const tab = s.tabs[i];
      let item: FileItem | null = null;
      if (tab.path) {
        item = { id: tab.path, name: tab.name, path: tab.path, type: 'file', language: tab.language ?? languageFromName(tab.name) };
        const r: ReadResult = api?.readFile ? await readText(tab.path) : { ok: false, text: '', error: 'no-api' };
        if (r.ok) item.content = r.text;
        else if (tab.draft !== undefined) { item.content = ''; item.missing = /ENOENT|no such file/i.test(r.error); }
        else continue;
        if (tab.draft !== undefined && tab.draft !== item.content) {
          liveContent.current.set(item.id, tab.draft);
          item.isModified = true;
        }
      } else if (tab.draft) {
        untitledCounter.current += 1;
        item = { id: `untitled-${Date.now()}-${i}`, name: tab.name, type: 'file', language: tab.language ?? 'plaintext', content: tab.draft, isModified: true };
      }
      if (!item) continue;
      if (i === s.active) activeId = item.id;
      idByTab[i] = item.id;
      items.push(item);
    }
    if (items.length > 0) {
      setOpenFiles((prev) => {
        const ids = new Set(prev.map((f) => f.id));
        return [...prev, ...items.filter((f) => !ids.has(f.id))];
      });
      const restoredSplit = savedToSplit(s.split, (i) => idByTab[i]);
      setSplitRaw(restoredSplit);
      setActiveFileId(restoredSplit ? activeOf(restoredSplit, restoredSplit.focus) ?? activeId ?? items[0].id : activeId ?? items[0].id);
      setShowLanding(false);
      setShowSettings(false);
    }
  };
  const dismissRestore = () => {
    setRestoreOffer(null);
    sessionLive.current = true;
    clearSession();
  };
  return { restoreOffer, persistSession, restoreSession, dismissRestore };
}
