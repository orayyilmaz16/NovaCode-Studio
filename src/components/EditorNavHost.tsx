import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextEdExplorer';
import { announce } from '../services/announcer';
import { CHANGED_NAV_EVENT, changedAbsPaths, expandUntracked, mergePaths, stepChanged, untrackedDirAbs, type ChangedNavDir } from '../services/changedNav';
import { TAB_SETS_EVENT } from '../services/tabSets';
import type { FileItem, GitStatus } from '../types';

const TabSetsDialog = lazy(() => import('./TabSetsDialog'));

/**
 * Editör gezinti katmanı (App'e tek satır): sekme grupları penceresini (palet komutu `nova:tab-sets`) ve "sonraki/önceki değişen dosya"
 * komutlarını (`nova:changed-nav`) karşılar. Dosyaları mevcut `nova:open-file` olayıyla açar; yeni IPC yok. Git durumu App'ten gelir (yerel).
 * Geri bildirim: kısa süreli düz kutu (gölge/animasyon yok, ekran okuyucuya duyuru ayrıca gider). Kural: docs/brain/actions/editor-tools.md
 */
export const EditorNavHost: React.FC<{ openFiles: FileItem[]; activeFileId: string | null; rootPath: string | null; gitStatus: GitStatus; closeTabs?: (keep: (f: FileItem) => boolean) => Promise<boolean> }> = ({ openFiles, activeFileId, rootPath, gitStatus, closeTabs }) => {
  const [dialog, setDialog] = useState(false);
  const [msg, setMsg] = useState('');
  const timer = useRef<number | undefined>(undefined);
  const latest = useRef({ openFiles, activeFileId, rootPath, gitStatus });
  latest.current = { openFiles, activeFileId, rootPath, gitStatus };

  const say = (m: string) => {
    announce(m);
    setMsg(m);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMsg(''), 3500);
  };
  const sayRef = useRef(say);
  sayRef.current = say;

  useEffect(() => {
    const openDialog = () => setDialog(true);
    const nav = async (e: Event) => {
      const dir: ChangedNavDir = (e as CustomEvent<ChangedNavDir>).detail === 'prev' ? 'prev' : 'next';
      const { openFiles: tabs, activeFileId: aid, rootPath: root, gitStatus: gs } = latest.current;
      const say2 = sayRef.current;
      if (gs.locked) { say2(t('eeChangedLocked')); return; }
      if (!gs.isRepo) { say2(t('eeChangedNoRepo')); return; }
      // Git yeni klasörleri tek satıra daraltır ("dir/"): içlerindeki yeni dosyalar yerel klasör taramasıyla eklenir (yeni IPC yok, yol doğrulaması fs:readDir'de)
      const dirs = untrackedDirAbs(gs, root);
      const read = window.electronAPI?.readDirectory;
      const extra = dirs.length && read ? (await expandUntracked(dirs, (d) => read(d))).files : [];
      const list = mergePaths(changedAbsPaths(gs, root), extra);
      const active = tabs.find((f) => f.id === aid)?.path;
      const step = stepChanged(list, active, dir);
      if (!step) { say2(t('eeChangedNone')); return; }
      window.dispatchEvent(new CustomEvent('nova:open-file', { detail: { path: step.path } }));
      const name = step.path.split(/[\\/]/).pop() ?? step.path;
      say2(t('eeChangedPos').replace('{i}', String(step.index + 1)).replace('{n}', String(list.length)).replace('{name}', name));
    };
    window.addEventListener(TAB_SETS_EVENT, openDialog);
    window.addEventListener(CHANGED_NAV_EVENT, nav as EventListener);
    return () => { window.removeEventListener(TAB_SETS_EVENT, openDialog); window.removeEventListener(CHANGED_NAV_EVENT, nav as EventListener); window.clearTimeout(timer.current); };
  }, []);

  return (
    <>
      {msg && <div aria-hidden="true" className="fixed bottom-9 left-1/2 z-[190] max-w-[min(520px,90vw)] -translate-x-1/2 truncate rounded-md border border-nv-border bg-nv-editor px-3 py-1.5 text-[12px] text-zinc-200">{msg}</div>}
      {dialog && (
        <Suspense fallback={null}>
          <TabSetsDialog openFiles={openFiles} activePath={openFiles.find((f) => f.id === activeFileId)?.path} rootPath={rootPath} onClose={() => setDialog(false)} onMessage={say} closeTabs={closeTabs} />
        </Suspense>
      )}
    </>
  );
};

export default EditorNavHost;
