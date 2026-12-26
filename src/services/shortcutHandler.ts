// Genel kısayol işleyicisi (App.tsx'ten taşındı): tuş → komut eşlemesi services/keybindings.ts'te, burada komutun ne yaptığı var.
// App her tuşta güncel eylemleri `get()` ile verir (kapanışlar eski kalmaz); bu dosya React'a bağlı değildir.
import { getDebugState, resumeDebug, stepInto, stepOut, stepOver, stopDebug } from './debugStore';
import { commandForEvent, getBindings } from './keybindings';
import { toggleShortcutSheet } from './shortcutSheet';
import { CHANGED_NAV_EVENT } from './changedNav';
import type { FileItem } from '../types';
import type { MutableRefObject } from 'react';

type Flag = (fn: (v: boolean) => boolean) => void;

export interface ShortcutActions {
  setPalette: (m: '' | '>' | ':' | '#') => void;
  recordHabit: (a: 'palette' | 'quickOpen' | 'settings' | 'terminal') => void;
  pickSidebarForce: (id: 'search' | 'extensions') => void;
  currentRootPath: string | null;
  toggleAI: () => void;
  openProblems: () => void;
  handleQuit: () => void;
  setSidebarVisible: Flag;
  setShowLanding: (v: boolean) => void;
  setShowSettings: Flag;
  setShowBottomTerminal: Flag;
  openFiles: FileItem[];
  activeFileId: string | null;
  handleSaveFile: (f: FileItem) => void;
  handleRunCode: () => void;
  setShowKeybindings: (v: boolean) => void;
  handleOpenFolderDialog: () => void;
  handleOpenFileDialog: () => void;
  handleNewUntitled: () => void;
  reopenClosedTab: () => Promise<void>;
  closeInGroup: (id: string, group: 'a' | 'b') => void;
  splitRef: MutableRefObject<{ focus?: 'a' | 'b' } | null | undefined>;
  cycleTab: (delta: number) => void;
  doSplit: (dir: 'row' | 'col') => void;
  focusOtherGroup: () => void;
  closeSplitView: () => void;
  toggleFullScreen: () => void;
}

export function createShortcutHandler(get: () => ShortcutActions): (e: KeyboardEvent) => void {
  return (e: KeyboardEvent) => {
    const { setPalette, recordHabit, pickSidebarForce, currentRootPath, toggleAI, openProblems, handleQuit, setSidebarVisible, setShowLanding, setShowSettings, setShowBottomTerminal, openFiles, activeFileId, handleSaveFile, handleRunCode, setShowKeybindings, handleOpenFolderDialog, handleOpenFileDialog, handleNewUntitled, reopenClosedTab, closeInGroup, splitRef, cycleTab, doSplit, focusOtherGroup, closeSplitView, toggleFullScreen } = get();
    if (e.key === 'F1' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) { e.preventDefault(); setPalette('>'); return; }
    // Hata ayıklama kısayolları (VS Code ile aynı): duraklamadayken F5 devam, F10 adım at, F11 içine gir, Shift+F11 dışına çık, Shift+F5 durdur
    const dbgStatus = getDebugState().status;
    if (e.key === 'F5' && e.shiftKey && dbgStatus !== 'idle') { e.preventDefault(); void stopDebug(); return; }
    if (e.key === 'F5' && dbgStatus === 'paused') { e.preventDefault(); void resumeDebug(); return; }
    if (e.key === 'F10' && dbgStatus === 'paused') { e.preventDefault(); void stepOver(); return; }
    if (e.key === 'F11' && dbgStatus === 'paused') { e.preventDefault(); void (e.shiftKey ? stepOut() : stepInto()); return; }
    if (e.key === 'F11' && !e.shiftKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); toggleFullScreen(); return; }
    if (e.key === 'F5') { e.preventDefault(); handleRunCode(); return; }
    if (document.body.dataset.kbCapture) return; // kısayol düzenleyicisi tuş yakalıyor

    // Komut -> kısayol eşlemesi services/keybindings.ts'te (varsayılanlar + kullanıcı geçersiz kılmaları, F-04)
    const cmd = commandForEvent(e, getBindings(), 'app');
    if (!cmd) return;
    const go = (fn: () => void) => { e.preventDefault(); fn(); };
    // Komut paleti ve arama (VS Code ile aynı): Ctrl+P dosya, Ctrl+Shift+P komut, Ctrl+G satır, Ctrl+Shift+F proje araması
    switch (cmd) {
      case 'commandPalette': return go(() => { recordHabit('palette'); setPalette('>'); });
      case 'quickOpen': return go(() => { recordHabit('quickOpen'); setPalette(''); });
      case 'symbolSearch': return go(() => setPalette('#'));
      case 'goLine': return go(() => setPalette(':'));
      case 'findInFiles': return go(() => { if (currentRootPath) pickSidebarForce('search'); }); // 'search' pickSidebarForce içinde sayılır
      case 'extensions': return go(() => pickSidebarForce('extensions'));
      case 'ai': return go(toggleAI);
      case 'problems': return go(openProblems);
      case 'quit': return go(handleQuit);
      case 'sidebar': return go(() => setSidebarVisible((v) => !v));
      case 'settings': return go(() => { setShowLanding(false); recordHabit('settings'); setShowSettings((v) => !v); });
      case 'terminal': return go(() => { if (currentRootPath) { recordHabit('terminal'); setShowBottomTerminal((v) => !v); } });
      case 'save': return go(() => {
        const activeFile = openFiles.find((f) => f.id === activeFileId);
        if (activeFile) handleSaveFile(activeFile);
      });
      case 'run': return go(handleRunCode);
      case 'keybindings': return go(() => setShowKeybindings(true));
      case 'shortcutSheet': return go(toggleShortcutSheet);
    }

    // Terminalde yazarken Ctrl+N/O/W/Tab gibi tuşlar kabuğa aittir.
    if ((e.target as HTMLElement | null)?.closest?.('[data-terminal]')) return;

    switch (cmd) {
      case 'openFolder': return go(handleOpenFolderDialog);
      case 'openFiles': return go(handleOpenFileDialog);
      case 'newFile': return go(handleNewUntitled);
      case 'reopenTab': return go(() => void reopenClosedTab());
      case 'closeTab': if (activeFileId) go(() => closeInGroup(activeFileId, splitRef.current?.focus ?? 'a')); return;
      case 'nextTab': if (openFiles.length > 1) go(() => cycleTab(1)); return;
      case 'prevTab': if (openFiles.length > 1) go(() => cycleTab(-1)); return;
      case 'splitRight': return go(() => doSplit('row'));
      case 'splitDown': return go(() => doSplit('col'));
      case 'focusOtherGroup': return go(focusOtherGroup);
      case 'closeSplit': return go(closeSplitView);
      case 'changedNext': case 'changedPrev': return go(() => window.dispatchEvent(new CustomEvent(CHANGED_NAV_EVENT, { detail: cmd === 'changedNext' ? 'next' : 'prev' }))); // EditorNavHost dinler
    }
  };
}
