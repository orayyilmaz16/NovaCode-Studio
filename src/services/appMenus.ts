import { type MenuGroup } from '../components/MenuBar';
import type { PaletteCommand } from '../components/CommandPalette';
import { getUiLang, t } from '../i18n/uiText';
import { wikiPath } from './helpLinks';
import '../i18n/uiTextHelp'; // yardım metinleri (menü ve palet etiketi)
import '../i18n/uiTextAi'; // yapay zekâ editör eylemleri (palet)
import '../i18n/uiTextBrain'; // proje beyni gezgini (palet etiketi)
import '../i18n/uiTextDev'; // hex görünümü (palet etiketi)
import { announce } from './announcer';
import { toggleReveal } from './envMask';
import { applyLayout, deleteLayout, loadLayouts, saveCurrentLayout } from './namedLayouts';
import { formatCombo, getBindings } from './keybindings';
import { openShortcutSheet } from './shortcutSheet';
import { runEditorAction, copySelection, pasteClipboard } from './editorBridge';
import { recordHabit } from './habits';
import { mcpAvailable } from './mcpStore';
import { openNewProject } from './newProject';
import { runDevContainer } from './useDevContainer';
import { editorToolCommands } from './editorToolCommands';
import { requestReportIssue } from './reportIssue';
import { requestWhatsNew } from './whatsNew';

// Üst menü tanımı (App.tsx'ten taşındı). Saf bir kurucu: durum ve eylemleri bağlam olarak alır; yeni davranış yok.
// Eylem imzaları yöntem sözdizimiyle yazıldı: App'teki gerçek işlevler (daha dar parametre) atanabilsin.
export interface MenuActions {
  handleNewUntitled(): void; handleOpenFolderDialog(): unknown; handleOpenFileDialog(): unknown; handleCloseFolder(): unknown;
  saveActive(): void; closeActive(): void; reopenClosedTab(): unknown; openSettings(): void;
  findTodos(): void; pickSidebarForce(tab: string): void; toggleAI(): void; splitRight(): void; splitDown(): void; focusOtherGroup(): void; closeSplitView(): void;
  zoomBy(d: number): void; openThemePicker(): void; toggleThemeMode(): void; cycleTab(d: number): void;
  handleRunCode(): void; openTaskPicker(): void; runTestsInPanel(): void; startDebugActive(): void; openSettingsAt(tab: string): void;
  openTimeline(): void; openSnippets(): void; openBrain(): void; openHex(): void; openGitBranch(): void; openProblems(): void; openAi(): void; toggleAgent(): void; openKeybindings(): void;
  newTerminal(): void; clearTerminal(): void; runActiveFile(): void; openDocs(path: string): void; checkUpdatesNow(): void;
}
type Setter<V> = (v: V | ((p: V) => V)) => void;
export interface MenuContext {
  L: MenuActions;
  hasFile: boolean; hasRoot: boolean; canPreview: boolean; canDebug: boolean; dbgIdle: boolean; fewTabs: boolean; isSplit: boolean;
  setShowRightPanel: Setter<'preview' | 'ai' | null>;
  setShowRemote: Setter<boolean>;
  setPalette: Setter<null | '' | '>' | ':' | '*' | '#' | 'theme'>;
  setSidebarVisible: Setter<boolean>;
  setShowBottomTerminal: Setter<boolean>;
  setLayoutOpen: Setter<boolean>;
  setShowSettings: Setter<boolean>;
  setShowLanding: Setter<boolean>;
  setUpdateDlg: Setter<null | 'update' | 'notes'>;
  setRemoteMenu: Setter<boolean>;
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
    { label: t('tplMenu'), onClick: openNewProject },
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
    { label: t('cmdFindTodos'), ...D, onClick: L.findTodos },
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
    { label: t('cmdBookmarks'), onClick: () => setPalette('*') },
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
    { label: t('shOpen'), ...(getBindings().shortcutSheet ? { shortcut: formatCombo(getBindings().shortcutSheet) } : {}), onClick: openShortcutSheet },
    { label: t('mnShortcuts'), onClick: () => L.openSettingsAt('shortcuts') },
    { separator: true },
    { label: t('mnDocs'), onClick: () => L.openDocs('#readme') },
    { label: t('mnWiki'), onClick: () => L.openDocs(wikiPath('home', getUiLang())) },
    { label: t('mnFaq'), onClick: () => L.openDocs(wikiPath('faq', getUiLang())) },
    { separator: true },
    { label: t('mnCheckUpdates'), onClick: L.checkUpdatesNow },
    { label: t('wnTab'), onClick: requestWhatsNew },
    { label: t('mnReleaseNotes'), onClick: () => setUpdateDlg('notes') },
    { label: t('mnReportIssue'), onClick: requestReportIssue },
    { separator: true },
    { label: t('mnAbout'), onClick: () => L.openSettingsAt('about') }
  ] }
  ];
}

// Komut paleti listesi (App.tsx'ten taşındı; menüyle aynı bağlamı kullanır).
export function buildPaletteCommands(c: MenuContext): PaletteCommand[] {
  const { L, setPalette, setShowRemote, setRemoteMenu, setSidebarVisible, setShowBottomTerminal, setLayoutOpen, toggleZen, toggleFullScreen } = c;
  const plain = (s: string) => s.replace(/\s*\([^)]*\)\s*$/, '');
  return [
  { id: 'themePicker', label: t('mnThemePicker'), run: L.openThemePicker },
  // Adlandırılmış düzenler (G67): hazır üç düzen + kaydedilenler; kaydet/sil komutları
  { id: 'layoutFocus', label: `${t('lyGroup')}: ${t('lyFocus')}`, run: () => applyLayout('preset:focus') },
  { id: 'layoutReview', label: `${t('lyGroup')}: ${t('lyReview')}`, run: () => applyLayout('preset:review') },
  { id: 'layoutDebug', label: `${t('lyGroup')}: ${t('lyDebug')}`, run: () => applyLayout('preset:debug') },
  ...Object.keys(loadLayouts()).flatMap((n) => [
    { id: `layout:${n}`, label: `${t('lyGroup')}: ${n}`, run: () => applyLayout(n) },
    { id: `layoutDel:${n}`, label: `${t('lyGroup')}: ${t('lyDelete').replace('{name}', n)}`, run: () => deleteLayout(n) },
  ]),
  { id: 'envReveal', label: t('envToggle'), run: () => announce(t(toggleReveal() ? 'envShown' : 'envHidden')) },
  { id: 'layoutSave', label: `${t('lyGroup')}: ${t('lySave')}`, run: () => saveCurrentLayout() },
  { id: 'quickOpen', label: t('cmdQuickOpen'), shortcut: 'Ctrl+P', run: () => setPalette('') },
  { id: 'goLine', label: t('cmdGoToLine'), shortcut: 'Ctrl+G', run: () => setPalette(':') },
  { id: 'renamePreview', label: t('cmdRenamePreview'), run: () => window.dispatchEvent(new Event('nova:rename-preview')) },
  { id: 'goSymbol', label: t('cmdGoToSymbol'), run: () => runEditorAction('editor.action.quickOutline') },
  { id: 'findInFiles', label: t('cmdFindInFiles'), shortcut: 'Ctrl+Shift+F', run: () => L.pickSidebarForce('search') },
  { id: 'findTodos', label: t('cmdFindTodos'), run: L.findTodos },
  { id: 'timeline', label: t('cmdTimeline'), run: L.openTimeline },
  { id: 'snippets', label: t('cmdSnippets'), run: L.openSnippets },
  { id: 'brain', label: t('cmdBrain'), run: L.openBrain },
  { id: 'hexView', label: t('hexTitle'), run: L.openHex },
  { id: 'find', label: t('cmdFind'), shortcut: 'Ctrl+F', run: () => runEditorAction('actions.find') },
  { id: 'replace', label: t('cmdReplace'), shortcut: 'Ctrl+H', run: () => runEditorAction('editor.action.startFindReplace') },
  { id: 'format', label: t('cmdFormat'), run: () => runEditorAction('editor.action.formatDocument') },
  // Katlama (ED2): Monaco'nun yerleşik eylemleri; durum editörde kalır (katlama düzeni dosyaya yazılmaz)
  { id: 'foldAll', label: t('cmdFoldAll'), run: () => runEditorAction('editor.foldAll') },
  { id: 'unfoldAll', label: t('cmdUnfoldAll'), run: () => runEditorAction('editor.unfoldAll') },
  { id: 'foldComments', label: t('cmdFoldComments'), run: () => runEditorAction('editor.foldAllBlockComments') },
  ...[1, 2, 3].map((n) => ({ id: `foldLevel${n}`, label: t('cmdFoldLevel').replace('{n}', String(n)), run: () => runEditorAction(`editor.foldLevel${n}`) })),
  { id: 'newFile', label: t('newFile'), shortcut: 'Ctrl+N', run: L.handleNewUntitled },
  { id: 'openFolder', label: t('openFolder'), shortcut: 'Ctrl+O', run: () => void L.handleOpenFolderDialog() },
  { id: 'newProject', label: t('tplMenu'), run: openNewProject },
  { id: 'devContainerInit', label: t('dcInit'), run: () => runDevContainer('init') },
  { id: 'devContainerInitDockerfile', label: t('dcInitDockerfile'), run: () => runDevContainer('init-docker') },
  { id: 'devContainerOpen', label: t('dcOpen'), run: () => runDevContainer('open') },
  { id: 'devContainerBuild', label: t('dcBuild'), run: () => runDevContainer('build') },
  { id: 'closeFolder', label: t('expCloseFolder'), run: () => void L.handleCloseFolder() },
  { id: 'remoteConnect', label: t('rmConnect'), run: () => setShowRemote(true) },
  { id: 'remoteWindow', label: t('rwTitle'), run: () => setRemoteMenu(true) },
  { id: 'save', label: t('cmdSave'), shortcut: 'Ctrl+S', run: L.saveActive },
  { id: 'closeTab', label: t('cmdCloseTab'), shortcut: 'Ctrl+W', run: L.closeActive },
  { id: 'reopenTab', label: t('appReopenTab'), shortcut: 'Ctrl+Shift+T', run: () => void L.reopenClosedTab() },
  { id: 'sidebar', label: plain(t('tbSidebar')), shortcut: 'Ctrl+B', run: () => setSidebarVisible((v) => !v) },
  { id: 'layoutCustomize', label: t('layoutCustomize'), run: () => setLayoutOpen(true) },
  { id: 'zenMode', label: t('layoutZen'), run: toggleZen },
  { id: 'fullScreen', label: t('layoutFullScreen'), shortcut: 'F11', run: toggleFullScreen },
  { id: 'terminal', label: plain(t('tbTerminal')), shortcut: 'Ctrl+`', run: () => { recordHabit('terminal'); setShowBottomTerminal((v) => !v); } },
  { id: 'git', label: t('actGit'), run: () => L.pickSidebarForce('git') },
  { id: 'gitBranch', label: t('scmBranchTip'), run: L.openGitBranch },
  { id: 'problems', label: t('prbTab'), shortcut: 'Ctrl+Shift+M', run: L.openProblems },
  { id: 'extensions', label: t('extTitle'), run: () => L.pickSidebarForce('extensions') },
  ...(mcpAvailable() ? [{ id: 'mcp', label: t('actMcp'), run: () => L.pickSidebarForce('mcp') }] : []),
  // Editörün yapay zekâ eylemleri (G80): bağlam menüsündekilerle aynı Monaco eylemleri; seçim gerektirenler (açıkla, basitleştir…) seçim yokken Monaco'da sessizce çalışmaz
  { id: 'aiInlineEdit', label: `${t('cmdAiGroup')}: ${t('iedMenu')}`, shortcut: 'Ctrl+K', run: () => runEditorAction('nova.inlineEdit') },
  { id: 'aiExplain', label: `${t('cmdAiGroup')}: ${t('cakExplain')}`, run: () => runEditorAction('nova.codeAsk.code-explain') },
  { id: 'aiSimplify', label: `${t('cmdAiGroup')}: ${t('cakSimplify')}`, run: () => runEditorAction('nova.codeAsk.code-simplify') },
  { id: 'aiPerf', label: `${t('cmdAiGroup')}: ${t('cakPerf')}`, run: () => runEditorAction('nova.codeAsk.code-perf') },
  { id: 'aiSecurity', label: `${t('cmdAiGroup')}: ${t('cakSecurity')}`, run: () => runEditorAction('nova.codeAsk.code-security') },
  { id: 'aiLineWhy', label: `${t('cmdAiGroup')}: ${t('lwMenu')}`, run: () => runEditorAction('nova.lineWhy') },
  { id: 'aiDocGen', label: `${t('cmdAiGroup')}: ${t('docGenMenu')}`, run: () => runEditorAction('nova.docGen') },
  { id: 'aiFromComment', label: `${t('cmdAiGroup')}: ${t('fromCommentMenu')}`, run: () => runEditorAction('nova.fromComment') },
  { id: 'ai', label: t('cmdOpenAI'), shortcut: 'Ctrl+Shift+L', run: L.openAi },
  { id: 'agentWin', label: t('agentWinName'), run: L.toggleAgent },
  { id: 'settings', label: t('actSettings'), shortcut: 'Ctrl+,', run: L.openSettings },
  { id: 'themeToggle', label: t('cmdToggleTheme'), run: L.toggleThemeMode },
  { id: 'runTask', label: t('taskRun'), run: L.openTaskPicker },
  { id: 'runTests', label: t('cmdRunTests'), run: L.runTestsInPanel },
  { id: 'addNextMatch', label: t('mnNextMatch'), shortcut: 'Ctrl+D', run: () => runEditorAction('editor.action.addSelectionToNextFindMatch') },
  { id: 'selectMatches', label: t('mnSelectMatches'), run: () => runEditorAction('editor.action.selectHighlights') },
  { id: 'cursorAbove', label: t('mnCursorAbove'), shortcut: 'Ctrl+Alt+↑', run: () => runEditorAction('editor.action.insertCursorAbove') },
  { id: 'cursorBelow', label: t('mnCursorBelow'), shortcut: 'Ctrl+Alt+↓', run: () => runEditorAction('editor.action.insertCursorBelow') },
  { id: 'splitRight', label: t('cmdSplitRight'), shortcut: 'Ctrl+\\', run: L.splitRight },
  { id: 'splitDown', label: t('cmdSplitDown'), shortcut: 'Ctrl+Alt+\\', run: L.splitDown },
  { id: 'focusOtherGroup', label: t('cmdFocusOtherGroup'), run: L.focusOtherGroup },
  { id: 'closeSplit', label: t('cmdCloseSplit'), run: L.closeSplitView },
  { id: 'shortcutSheet', label: t('shOpen'), shortcut: formatCombo(getBindings().shortcutSheet ?? null) || undefined, run: openShortcutSheet },
  { id: 'keybindings', label: t('kbOpen'), run: L.openKeybindings },
  { id: 'whatsNew', label: t('wnTab'), run: requestWhatsNew },
  { id: 'reportIssue', label: t('mnReportIssue'), run: requestReportIssue },
  ...editorToolCommands()
  ];
}
