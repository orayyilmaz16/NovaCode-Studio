import type { Dispatch } from 'react';
import type { RefObject } from 'react';
import type { Session } from '../services/session';
import type { SetStateAction } from 'react';
import type { SettingValue } from '../services/settings';
import type { SidebarTab } from '../services/panelLayout';
import type { TrustState } from '../services/trustService';
import { SplashScreen } from './SplashScreen';
import { t } from '../i18n/uiText';
import { LazyPanel } from './ErrorBoundary';
import { UnsavedDialog, AnalyticsConsentDialog, RestoreSessionDialog, UnsavedChoice } from './AppDialogs';
import { TunnelHost } from './TunnelHost';
import { ConnectorsHost } from './ConnectorsHost';
import { HelpLayer } from './HelpLayer';
import { EditorNavHost } from './EditorNavHost';
import { sendTerminalWhenReady } from '../services/terminalBridge';
import { UpdateDialog } from './UpdateDialog';
import { UpdateScreen } from './UpdateScreen';
import { LayoutMenu } from './LayoutMenu';
import { PanelTop, Activity, PanelLeft, PanelRight, PanelBottom, Rows3, Sparkles, ArrowUp, Circle, StretchHorizontal, Maximize, Focus, AlignHorizontalSpaceAround } from 'lucide-react';
import { recordHabit } from '../services/habits';
import { BUILTIN_THEMES } from '../services/extensionsService';
import { getAllFiles } from '../services/fileTreeUtils';
import { goToLine } from '../services/editorBridge';
import { FileItem, GitStatus } from '../types';
import { PaletteCommand } from './CommandPalette';
import { lazy } from 'react';

const SettingsPage = lazy(() => import('./SettingsPage').then((m) => ({ default: m.SettingsPage })));
const NewProjectDialog = lazy(() => import('./NewProjectDialog').then((m) => ({ default: m.NewProjectDialog })));
const TrustDialog = lazy(() => import('./TrustDialog').then((m) => ({ default: m.TrustDialog })));
const McpApprovalDialog = lazy(() => import('./McpApprovalDialog').then((m) => ({ default: m.McpApprovalDialog })));
const McpAskDialog = lazy(() => import('./McpAskDialog').then((m) => ({ default: m.McpAskDialog })));
const McpUndoToast = lazy(() => import('./McpUndoToast').then((m) => ({ default: m.McpUndoToast })));
const ExtSandboxUi = lazy(() => import('./ExtSandboxUi').then((m) => ({ default: m.ExtSandboxUi })));
const KeybindingsEditor = lazy(() => import('./KeybindingsEditor').then((m) => ({ default: m.KeybindingsEditor })));
const RemoteMenu = lazy(() => import('./RemoteMenu').then((m) => ({ default: m.RemoteMenu })));
const RemoteDialog = lazy(() => import('./RemoteDialog').then((m) => ({ default: m.RemoteDialog })));
const CommandPalette = lazy(() => import('./CommandPalette').then((m) => ({ default: m.CommandPalette })));

export interface AppOverlaysProps {
  showSplash: boolean;
  recentLoaded: boolean;
  setShowSplash: Dispatch<SetStateAction<boolean>>;
  showSettings: boolean;
  setShowSettings: Dispatch<SetStateAction<boolean>>;
  settingsRef: RefObject<HTMLDivElement | null>;
  pickSidebarForce: (tab: SidebarTab) => void;
  unsavedAsk: { files: FileItem[]; resolve: (c: UnsavedChoice) => void; } | null;
  setUnsavedAsk: Dispatch<SetStateAction<{ files: FileItem[]; resolve: (c: UnsavedChoice) => void; } | null>>;
  analytics: { ask: boolean; answered: () => void; };
  restoreOffer: Session | null;
  setSetting: (id: string, value: SettingValue) => void;
  restoreSession: (s: Session) => Promise<void>;
  dismissRestore: () => void;
  npOpen: boolean;
  setNpOpen: Dispatch<SetStateAction<boolean>>;
  applyWorkspace: (result: { rootPath: string; rootName: string; trusted?: boolean | undefined; remote?: { hostId: string; name: string; } | undefined; tree: FileItem[]; }) => void;
  trustState: TrustState;
  setShowRemote: Dispatch<SetStateAction<boolean>>;
  extSandboxOn: boolean;
  showKeybindings: boolean;
  setShowKeybindings: Dispatch<SetStateAction<boolean>>;
  openFiles: FileItem[];
  activeFileId: string | null;
  currentRootPath: string | null;
  gitStatus: GitStatus;
  closeExcept: (keep: (f: FileItem) => boolean) => Promise<boolean>;
  remoteMenu: boolean;
  setRemoteMenu: Dispatch<SetStateAction<boolean>>;
  setShowBottomTerminal: Dispatch<SetStateAction<boolean>>;
  showRemote: boolean;
  updateDlg: "update" | "notes" | null;
  updateAutoDownload: boolean;
  setUpdateDlg: Dispatch<SetStateAction<"update" | "notes" | null>>;
  layoutOpen: boolean;
  setLayoutOpen: Dispatch<SetStateAction<boolean>>;
  setSidebarVisible: Dispatch<SetStateAction<boolean>>;
  zen: boolean;
  toggleZen: () => void;
  menuBarVisible: boolean;
  menuBarSetting: boolean;
  activityBarVisible: boolean;
  activityBarSetting: boolean;
  sidebarShown: boolean;
  aiOpen: boolean;
  toggleAI: () => void;
  showBottomTerminal: boolean;
  statusBarVisible: boolean;
  statusBarSetting: boolean;
  aiButtonVisible: boolean;
  sidebarRight: boolean;
  quickInputCenter: boolean;
  layoutDensity: "compact" | "default";
  isFullScreen: boolean;
  toggleFullScreen: () => void;
  centeredLayout: boolean;
  palette: "" | ">" | ":" | "*" | "#" | "theme" | null;
  extThemeList: { id: string; label: string; ext: string; uiTheme: "vs" | "vs-dark" | "hc-black" | "hc-light"; }[];
  activeThemeId: string;
  previewTheme: (id: string) => void;
  revertTheme: () => void;
  paletteCommands: PaletteCommand[];
  files: FileItem[];
  openFileAt: (path: string, line?: number | undefined) => Promise<void>;
  setPalette: Dispatch<SetStateAction<"" | ">" | ":" | "*" | "#" | "theme" | null>>;
}

/** App.tsx'ten ayrıldı (davranış aynı): sunumsal blok; durum App'te kalır. */
export function AppOverlays({ showSplash, recentLoaded, setShowSplash, showSettings, setShowSettings, settingsRef, pickSidebarForce, unsavedAsk, setUnsavedAsk, analytics, restoreOffer, setSetting, restoreSession, dismissRestore, npOpen, setNpOpen, applyWorkspace, trustState, setShowRemote, extSandboxOn, showKeybindings, setShowKeybindings, openFiles, activeFileId, currentRootPath, gitStatus, closeExcept, remoteMenu, setRemoteMenu, setShowBottomTerminal, showRemote, updateDlg, updateAutoDownload, setUpdateDlg, layoutOpen, setLayoutOpen, setSidebarVisible, zen, toggleZen, menuBarVisible, menuBarSetting, activityBarVisible, activityBarSetting, sidebarShown, aiOpen, toggleAI, showBottomTerminal, statusBarVisible, statusBarSetting, aiButtonVisible, sidebarRight, quickInputCenter, layoutDensity, isFullScreen, toggleFullScreen, centeredLayout, palette, extThemeList, activeThemeId, previewTheme, revertTheme, paletteCommands, files, openFileAt, setPalette }: AppOverlaysProps) {
  return (
    <>
      {showSplash && <SplashScreen ready={recentLoaded} onFinish={() => setShowSplash(false)} />}

      {/* Ayarlar: uygulamanın üstünde, ayrı pencere (z-katmanı: bkz. ui-design.md → Katman sırası) */}
      {showSettings && (
        <div className="app-no-drag fixed inset-0 z-[150] flex items-center justify-center bg-black/65 p-3 sm:p-6" onMouseDown={() => setShowSettings(false)}>
          <div
            ref={settingsRef}
            role="dialog"
            aria-modal="true"
            aria-label={t('setTitle')}
            onMouseDown={(e) => e.stopPropagation()}
            className="flex w-[min(1120px,100%)] h-[min(780px,100%)] rounded-xl border border-nv-border bg-nv-editor overflow-hidden"
          >
            <LazyPanel><SettingsPage onClose={() => setShowSettings(false)} onOpenExtensions={() => { setShowSettings(false); pickSidebarForce('extensions'); }} /></LazyPanel>
          </div>
        </div>
      )}

      {unsavedAsk && (
        <UnsavedDialog
          names={unsavedAsk.files.map((x) => x.name)}
          hasUntitled={unsavedAsk.files.some((x) => !x.path)}
          onChoose={(c) => { unsavedAsk.resolve(c); setUnsavedAsk(null); }}
        />
      )}
      {analytics.ask && !restoreOffer && (
        <AnalyticsConsentDialog
          onAllow={() => { setSetting('analyticsEnabled', true); analytics.answered(); }}
          onDecline={analytics.answered}
        />
      )}
      {restoreOffer && (
        <RestoreSessionDialog
          tabs={restoreOffer.tabs.length}
          unsaved={restoreOffer.tabs.filter((x) => x.draft !== undefined).length}
          onRestore={() => void restoreSession(restoreOffer)}
          onDismiss={dismissRestore}
        />
      )}

      {npOpen && <LazyPanel><NewProjectDialog onClose={() => setNpOpen(false)} onCreated={applyWorkspace} /></LazyPanel>}
      {trustState.root && !trustState.trusted && trustState.prompt && <LazyPanel><TrustDialog /></LazyPanel>}
      <TunnelHost onOpened={applyWorkspace} onOpenRemote={() => setShowRemote(true)} />
      <ConnectorsHost />
      <LazyPanel><McpApprovalDialog /></LazyPanel>
      <LazyPanel><McpAskDialog /></LazyPanel>
      <LazyPanel><McpUndoToast /></LazyPanel>
      {extSandboxOn && <LazyPanel><ExtSandboxUi /></LazyPanel>}
      {showKeybindings && <LazyPanel><KeybindingsEditor onClose={() => setShowKeybindings(false)} /></LazyPanel>}
      <HelpLayer openFiles={openFiles} activeFileId={activeFileId} /><EditorNavHost openFiles={openFiles} activeFileId={activeFileId} rootPath={currentRootPath} gitStatus={gitStatus} closeTabs={closeExcept} />
      {remoteMenu && (
        <LazyPanel>
          <RemoteMenu
            repo={currentRootPath}
            branch={gitStatus.branch}
            hasRemote={gitStatus.hasRemote}
            onClose={() => setRemoteMenu(false)}
            onOpenSsh={() => setShowRemote(true)}
            onRunInTerminal={(command) => { setShowBottomTerminal(true); void sendTerminalWhenReady({ action: 'run', command }); }}
          />
        </LazyPanel>
      )}
      {showRemote && <LazyPanel><RemoteDialog onClose={() => setShowRemote(false)} onOpened={applyWorkspace} /></LazyPanel>}

      <UpdateScreen />
      {updateDlg && <UpdateDialog initialTab={updateDlg} autoDownload={updateAutoDownload} onClose={() => setUpdateDlg(null)} />}

      {layoutOpen && (
        <LayoutMenu
          onClose={() => setLayoutOpen(false)}
          onReset={() => {
            setSetting('sidebarPosition', 'left');
            setSetting('activityBarVisible', true);
            setSetting('statusBarVisible', true);
            setSetting('menuBarVisible', true);
            setSetting('aiButtonVisible', true);
            setSetting('centeredLayout', false);
            setSetting('quickInputPosition', 'top');
            setSetting('layoutDensity', 'default');
            setSidebarVisible(true);
            if (zen) toggleZen();
          }}
          sections={[
            { id: 'vis', caption: t('layoutVisibility'), rows: [
              { id: 'menubar', kind: 'toggle', label: t('layoutMenuBar'), icon: <PanelTop size={15} />, checked: menuBarVisible, disabled: zen, run: () => setSetting('menuBarVisible', !menuBarSetting) },
              { id: 'activity', kind: 'toggle', label: t('layoutActivityBar'), icon: <Activity size={15} />, checked: activityBarVisible, disabled: zen, run: () => setSetting('activityBarVisible', !activityBarSetting) },
              { id: 'sidebar', kind: 'toggle', label: t('layoutSidebar'), icon: <PanelLeft size={15} />, checked: sidebarShown, shortcut: 'Ctrl+B', run: () => setSidebarVisible((v) => !v) },
              { id: 'secondary', kind: 'toggle', label: t('layoutSecondary'), icon: <PanelRight size={15} />, checked: aiOpen, shortcut: 'Ctrl+Shift+L', run: toggleAI },
              { id: 'panel', kind: 'toggle', label: t('layoutPanel'), icon: <PanelBottom size={15} />, checked: showBottomTerminal, shortcut: 'Ctrl+`', disabled: !currentRootPath, hint: !currentRootPath ? t('mnHintNoFolder') : undefined, run: () => { recordHabit('terminal'); setShowBottomTerminal((v) => !v); } },
              { id: 'status', kind: 'toggle', label: t('layoutStatusBar'), icon: <Rows3 size={15} />, checked: statusBarVisible, disabled: zen, run: () => setSetting('statusBarVisible', !statusBarSetting) },
              { id: 'aibtn', kind: 'toggle', label: t('layoutAiButton'), icon: <Sparkles size={15} />, checked: aiButtonVisible, hint: t('layoutAiButtonHint'), run: () => setSetting('aiButtonVisible', !aiButtonVisible) },
            ] },
            { id: 'pos', caption: t('layoutSidebarPosCap'), rows: [
              { id: 'pos-left', kind: 'radio', label: t('optLeft'), icon: <PanelLeft size={15} />, checked: !sidebarRight, run: () => setSetting('sidebarPosition', 'left') },
              { id: 'pos-right', kind: 'radio', label: t('optRight'), icon: <PanelRight size={15} />, checked: sidebarRight, run: () => setSetting('sidebarPosition', 'right') },
            ] },
            { id: 'qi', caption: t('layoutQuickInput'), rows: [
              { id: 'qi-top', kind: 'radio', label: t('optTop'), icon: <ArrowUp size={15} />, checked: !quickInputCenter, run: () => setSetting('quickInputPosition', 'top') },
              { id: 'qi-center', kind: 'radio', label: t('optCenter'), icon: <Circle size={15} />, checked: quickInputCenter, run: () => setSetting('quickInputPosition', 'center') },
            ] },
            { id: 'dens', caption: t('layoutDensity'), rows: [
              { id: 'dens-default', kind: 'radio', label: t('optDefault'), icon: <Rows3 size={15} />, checked: layoutDensity === 'default', run: () => setSetting('layoutDensity', 'default') },
              { id: 'dens-compact', kind: 'radio', label: t('optCompact'), icon: <StretchHorizontal size={15} />, checked: layoutDensity === 'compact', run: () => setSetting('layoutDensity', 'compact') },
            ] },
            { id: 'modes', caption: t('layoutModes'), rows: [
              { id: 'fullscreen', kind: 'toggle', label: t('layoutFullScreen'), icon: <Maximize size={15} />, checked: isFullScreen, shortcut: 'F11', run: toggleFullScreen },
              { id: 'zen', kind: 'toggle', label: t('layoutZen'), icon: <Focus size={15} />, checked: zen, shortcut: 'Ctrl+K+Z', hint: t('layoutZenHint'), run: toggleZen },
              { id: 'centered', kind: 'toggle', label: t('layoutCentered'), icon: <AlignHorizontalSpaceAround size={15} />, checked: centeredLayout, run: () => setSetting('centeredLayout', !centeredLayout) },
            ] },
          ]}
        />
      )}

      {palette !== null && (
        <LazyPanel>
        <CommandPalette
          key={palette} // mod değişince (ör. komuttan tema seçiciye) palet yeniden kurulur: eski yazı kalmaz
          initial={palette === 'theme' ? '' : palette}
          themes={palette === 'theme' ? [...BUILTIN_THEMES.map((b) => ({ id: b.id, label: b.label })), ...extThemeList.map((th) => ({ id: th.id, label: th.label, ext: th.ext }))] : undefined}
          currentTheme={activeThemeId}
          onThemePreview={previewTheme}
          onThemeRevert={revertTheme}
          centered={quickInputCenter}
          rootPath={currentRootPath}
          commands={paletteCommands}
          fallbackFiles={getAllFiles(files).filter((f) => !f.ignored).map((f) => f.path ?? f.name)}
          onOpenFile={(p) => void openFileAt(p)}
          onGoToLine={goToLine} onOpenAt={(p, l) => void openFileAt(p, l)}
          onClose={() => setPalette(null)}
        />
        </LazyPanel>
      )}
    </>
  );
}
