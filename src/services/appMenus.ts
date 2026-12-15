import { type MenuGroup } from '../components/MenuBar';
import { t } from '../i18n/uiText';
import { runEditorAction, copySelection, pasteClipboard } from './editorBridge';
import { recordHabit } from './habits';
import { mcpAvailable } from './mcpStore';

// Üst menü tanımı (App.tsx'ten taşındı). Saf bir kurucu: durum ve eylemleri bağlam olarak alır; yeni davranış yok.
// Eylem imzaları yöntem sözdizimiyle yazıldı: App'teki gerçek işlevler (daha dar parametre) atanabilsin.
export interface MenuActions {
  handleNewUntitled(): void; handleOpenFolderDialog(): unknown; handleOpenFileDialog(): unknown; handleCloseFolder(): unknown;
  saveActive(): void; closeActive(): void; reopenClosedTab(): unknown; openSettings(): void;
  pickSidebarForce(tab: string): void; toggleAI(): void; splitRight(): void; splitDown(): void; focusOtherGroup(): void; closeSplitView(): void;
  zoomBy(d: number): void; openThemePicker(): void; toggleThemeMode(): void; cycleTab(d: number): void;
  handleRunCode(): void; openTaskPicker(): void; runTestsInPanel(): void; startDebugActive(): void; openSettingsAt(tab: string): void;
  newTerminal(): void; clearTerminal(): void; runActiveFile(): void; openDocs(path: string): void; checkUpdatesNow(): void;
}
type Setter<V> = (v: V | ((p: V) => V)) => void;
export interface MenuContext {
  L: MenuActions;
  hasFile: boolean; hasRoot: boolean; canPreview: boolean; canDebug: boolean; dbgIdle: boolean; fewTabs: boolean; isSplit: boolean;
  setShowRightPanel: Setter<'preview' | 'ai' | null>;
  setShowRemote: Setter<boolean>;
  setPalette: Setter<null | '' | '>' | ':' | 'theme'>;
  setSidebarVisible: Setter<boolean>;
  setShowBottomTerminal: Setter<boolean>;
  setLayoutOpen: Setter<boolean>;
  setShowSettings: Setter<boolean>;
  setShowLanding: Setter<boolean>;
  setUpdateDlg: Setter<null | 'update' | 'notes'>;
  setSetting: (key: 'uiZoom', value: number) => void;
  toggleZen(): void; toggleFullScreen(): void; stopDebug(): unknown;
}

export function buildAppMenus(c: MenuContext): MenuGroup[] {
  const { L, hasFile, hasRoot, canPreview, canDebug, dbgIdle, fewTabs, isSplit, setShowRightPanel, setShowRemote, setPalette, setSidebarVisible,
    setShowBottomTerminal, setLayoutOpen, setShowSettings, setShowLanding, setUpdateDlg, setSetting, toggleZen, toggleFullScreen, stopDebug } = c;
  // Kapalı menü öğeleri: soluk görünür, üzerine gelince nedenini söyler
  const F = { disabled: !hasFile, hint: !hasFile ? t('mnHintNoFile') : undefined };
  const D = { disabled: !hasRoot, hint: !hasRoot ? t('mnHintNoFolder') : undefined };
  const act = runEditorAction;
  // Bazı etiketler kısayolu parantez içinde taşır; menüde kısayol ayrı sütunda gösterilir
  const plain = (s: string) => s.replace(/\s*\([^)]*\)\s*$/, '');
  const togglePreview = () => setShowRightPanel((v) => (v === 'preview' ? null : 'preview'));
  return [
  { id: 'file', label: t('mnFile'), items: [
    { label: t('newFile'), shortcut: 'Ctrl+N', onClick: L.handleNewUntitled },
    { label: t('openFolder'), shortcut: 'Ctrl+O', onClick: () => void L.handleOpenFolderDialog() },
    { label: t('openFiles'), shortcut: 'Ctrl+Shift+O', onClick: () => void L.handleOpenFileDialog() },
    { label: t('rmConnect'), onClick: () => setShowRemote(true) },
    { label: t('expCloseFolder'), ...D, onClick: () => void L.handleCloseFolder() },
    { separator: true },
    { label: t('cmdSave'), shortcut: 'Ctrl+S', ...F, onClick: L.saveActive },
    { label: t('cmdCloseTab'), shortcut: 'Ctrl+W', ...F, onClick: L.closeActive },
    { label: t('appReopenTab'), shortcut: 'Ctrl+Shift+T', onClick: () => void L.reopenClosedTab() },
    { separator: true },
    { label: t('actSettings'), shortcut: 'Ctrl+,', onClick: L.openSettings },
  ] },
  { id: 'edit', label: t('mnEdit'), items: [
    { label: t('mnUndo'), shortcut: 'Ctrl+Z', ...F, onClick: () => act('undo') },
    { label: t('mnRedo'), shortcut: 'Ctrl+Y', ...F, onClick: () => act('redo') },
    { separator: true },
    { label: t('mnCut'), shortcut: 'Ctrl+X', ...F, onClick: () => copySelection(true) },
    { label: t('mnCopy'), shortcut: 'Ctrl+C', ...F, onClick: () => copySelection(false) },
    { label: t('mnPaste'), shortcut: 'Ctrl+V', ...F, onClick: () => void pasteClipboard() },
    { separator: true },
    { label: t('cmdFind'), shortcut: 'Ctrl+F', ...F, onClick: () => act('actions.find') },
    { label: t('cmdReplace'), shortcut: 'Ctrl+H', ...F, onClick: () => act('editor.action.startFindReplace') },
    { label: t('cmdFindInFiles'), shortcut: 'Ctrl+Shift+F', ...D, onClick: () => L.pickSidebarForce('search') },
    { separator: true },
    { label: t('mnComment'), shortcut: 'Ctrl+/', ...F, onClick: () => act('editor.action.commentLine') },
    { label: t('cmdFormat'), shortcut: 'Shift+Alt+F', ...F, onClick: () => act('editor.action.formatDocument') }
  ] },
  { id: 'selection', label: t('mnSelection'), items: [
    { label: t('mnSelectAll'), shortcut: 'Ctrl+A', ...F, onClick: () => act('editor.action.selectAll') },
    { label: t('mnExpandLine'), ...F, onClick: () => act('expandLineSelection') },
    { label: t('mnNextMatch'), shortcut: 'Ctrl+D', ...F, onClick: () => act('editor.action.addSelectionToNextFindMatch') },
    { label: t('mnSelectMatches'), ...F, onClick: () => act('editor.action.selectHighlights') },
    { separator: true },
    { label: t('mnCopyLineDown'), shortcut: 'Shift+Alt+↓', ...F, onClick: () => act('editor.action.copyLinesDownAction') },
    { label: t('mnMoveLineUp'), shortcut: 'Alt+↑', ...F, onClick: () => act('editor.action.moveLinesUpAction') },
    { label: t('mnMoveLineDown'), shortcut: 'Alt+↓', ...F, onClick: () => act('editor.action.moveLinesDownAction') },
    { separator: true },
    { label: t('mnCursorAbove'), shortcut: 'Ctrl+Alt+↑', ...F, onClick: () => act('editor.action.insertCursorAbove') },
    { label: t('mnCursorBelow'), shortcut: 'Ctrl+Alt+↓', ...F, onClick: () => act('editor.action.insertCursorBelow') }
  ] },
  { id: 'view', label: t('mnView'), items: [
    { label: t('cpTitle'), shortcut: 'Ctrl+Shift+P', onClick: () => setPalette('>') },
    { label: t('cmdQuickOpen'), shortcut: 'Ctrl+P', onClick: () => setPalette('') },
    { separator: true },
    { label: t('actExplorer'), onClick: () => L.pickSidebarForce('files') },
    { label: t('actSearch'), shortcut: 'Ctrl+Shift+F', ...D, onClick: () => L.pickSidebarForce('search') },
    { label: t('actGit'), onClick: () => L.pickSidebarForce('git') },
    { label: t('extTitle'), onClick: () => L.pickSidebarForce('extensions') },
    ...(mcpAvailable() ? [{ label: t('actMcp'), onClick: () => L.pickSidebarForce('mcp') }] : []),
    { separator: true },
    { label: plain(t('tbSidebar')), shortcut: 'Ctrl+B', onClick: () => setSidebarVisible((v) => !v) },
    { label: plain(t('tbTerminal')), shortcut: 'Ctrl+`', ...D, onClick: () => { recordHabit('terminal'); setShowBottomTerminal((v) => !v); } },
    { label: t('cmdOpenAI'), shortcut: 'Ctrl+Shift+L', onClick: () => { L.toggleAI(); } },
    { label: t('layoutCustomize'), onClick: () => setLayoutOpen(true) },
    { label: t('layoutZen'), shortcut: 'Ctrl+K Z', onClick: toggleZen },
    { label: t('layoutFullScreen'), shortcut: 'F11', onClick: toggleFullScreen },
    { label: t('tbPreview'), disabled: !canPreview, hint: !canPreview ? t('mnHintHtml') : undefined, onClick: togglePreview },
    { separator: true },
    { label: t('cmdSplitRight'), shortcut: 'Ctrl+\\', ...F, onClick: L.splitRight },
    { label: t('cmdSplitDown'), shortcut: 'Ctrl+Alt+\\', ...F, onClick: L.splitDown },
    { label: t('cmdFocusOtherGroup'), disabled: !isSplit, onClick: L.focusOtherGroup },
    { label: t('cmdCloseSplit'), disabled: !isSplit, onClick: L.closeSplitView },
    { separator: true },
    { label: t('mnZoomIn'), onClick: () => L.zoomBy(10) },
    { label: t('mnZoomOut'), onClick: () => L.zoomBy(-10) },
    { label: t('mnZoomReset'), onClick: () => setSetting('uiZoom', 100) },
    { label: t('mnThemePicker'), onClick: L.openThemePicker },
    { label: t('cmdToggleTheme'), onClick: L.toggleThemeMode }
  ] },
  { id: 'go', label: t('mnGo'), items: [
    { label: t('cmdQuickOpen'), shortcut: 'Ctrl+P', onClick: () => setPalette('') },
    { label: t('cmdGoToLine'), shortcut: 'Ctrl+G', ...F, onClick: () => setPalette(':') },
    { label: t('cmdGoToSymbol'), ...F, onClick: () => act('editor.action.quickOutline') },
    { separator: true },
    { label: t('mnNextTab'), shortcut: 'Ctrl+Tab', disabled: fewTabs, hint: fewTabs ? t('mnHintTwoTabs') : undefined, onClick: () => L.cycleTab(1) },
    { label: t('mnPrevTab'), shortcut: 'Ctrl+Shift+Tab', disabled: fewTabs, hint: fewTabs ? t('mnHintTwoTabs') : undefined, onClick: () => L.cycleTab(-1) }
  ] },
  { id: 'run', label: t('mnRun'), items: [
    { label: t('mnRunFile'), shortcut: 'F5', ...F, onClick: L.handleRunCode },
    { label: t('taskRun'), disabled: !hasRoot, hint: !hasRoot ? t('mnHintNoFolder') : undefined, onClick: L.openTaskPicker },
    { label: t('cmdRunTests'), disabled: !hasRoot, hint: !hasRoot ? t('mnHintNoFolder') : undefined, onClick: L.runTestsInPanel },
    { label: t('tbPreview'), disabled: !canPreview, hint: !canPreview ? t('mnHintHtml') : undefined, onClick: togglePreview },
    { separator: true },
    dbgIdle
      ? { label: t('dbgStart'), disabled: !canDebug, hint: !canDebug ? t('dbgOnlyJs') : undefined, onClick: L.startDebugActive }
      : { label: t('dbgStop'), shortcut: 'Shift+F5', onClick: () => void stopDebug() },
    { label: t('dbgToggleBp'), shortcut: 'F9', ...F, onClick: () => runEditorAction('nova.toggleBreakpoint') },
    { separator: true },
    { label: t('mnRunSettings'), onClick: () => L.openSettingsAt('run') }
  ] },
  { id: 'terminal', label: t('mnTerminal'), items: [
    { label: t('mnNewTerminal'), ...D, onClick: L.newTerminal },
    { label: plain(t('tbTerminal')), shortcut: 'Ctrl+`', ...D, onClick: () => { recordHabit('terminal'); setShowBottomTerminal((v) => !v); } },
    { label: t('termClear'), ...D, onClick: L.clearTerminal },
    { separator: true },
    { label: t('mnRunFile'), ...F, onClick: L.runActiveFile }
  ] },
  { id: 'help', label: t('mnHelp'), items: [
    { label: t('mnWelcome'), onClick: () => { setShowSettings(false); setShowLanding(true); } },
    { label: t('mnShortcuts'), onClick: () => L.openSettingsAt('shortcuts') },
    { separator: true },
    { label: t('mnDocs'), onClick: () => L.openDocs('#readme') },
    { separator: true },
    { label: t('mnCheckUpdates'), onClick: L.checkUpdatesNow },
    { label: t('mnReleaseNotes'), onClick: () => setUpdateDlg('notes') },
    { label: t('mnReportIssue'), onClick: () => L.openDocs('/issues/new') },
    { separator: true },
    { label: t('mnAbout'), onClick: () => L.openSettingsAt('about') }
  ] }
  ];
}
