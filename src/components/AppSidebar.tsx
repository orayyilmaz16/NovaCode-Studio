import type { Dispatch } from 'react';
import type { GithubAuthStatus } from '../types';
import type { SetStateAction } from 'react';
import type { SettingValue } from '../services/settings';
import type { SidebarTab } from '../services/panelLayout';
import type { Task } from '../services/tasks';
import { ActivityBar } from './ActivityBar';
import { recordHabit } from '../services/habits';
import { FileTree } from './FileTree';
import { LazyPanel } from './ErrorBoundary';
import { t } from '../i18n/uiText';
import { ResizeHandle, clamp } from './ResizeHandle';
import { GitStatus, FileItem } from '../types';
import { SearchSeed } from '../services/todoSearch';
import { PickerMode } from './BranchPicker';
import { lazy } from 'react';

const ExtensionsPanel = lazy(() => import('./ExtensionsPanel').then((m) => ({ default: m.ExtensionsPanel })));
const SearchPanel = lazy(() => import('./SearchPanel').then((m) => ({ default: m.SearchPanel })));
const GithubAccount = lazy(() => import('./GithubAccount').then((m) => ({ default: m.GithubAccount })));
const GitPanel = lazy(() => import('./GitPanel').then((m) => ({ default: m.GitPanel })));
const McpPanel = lazy(() => import('./McpPanel').then((m) => ({ default: m.McpPanel })));
const DebugPanel = lazy(() => import('./DebugPanel').then((m) => ({ default: m.DebugPanel })));

export interface AppSidebarProps {
  activityBarVisible: boolean;
  sidebarRight: boolean;
  sidebarShown: boolean;
  activeSidebarTab: SidebarTab;
  currentRootPath: string | null;
  changeCount: number;
  dbgStatus: "idle" | "starting" | "running" | "paused";
  mcpTip: string;
  showLanding: boolean;
  showSettings: boolean;
  auth: GithubAuthStatus;
  pickSidebar: (tab: SidebarTab) => void;
  setShowSettings: Dispatch<SetStateAction<boolean>>;
  setShowLanding: Dispatch<SetStateAction<boolean>>;
  compactLeft: boolean;
  setSidebarVisible: Dispatch<SetStateAction<boolean>>;
  sbCss: string;
  sbMounted: boolean;
  isLoadingProject: boolean;
  gitDecor: Record<string, string>;
  gitStatus: GitStatus;
  files: FileItem[];
  openFiles: FileItem[];
  activeFileId: string | null;
  projectName: string;
  treeDensity: SettingValue;
  treeIndentGuides: boolean;
  showOpenEditors: boolean;
  eTreeSelect: (file: FileItem) => void;
  eCloseTab: (id: string) => undefined;
  eCreate: (name: string, isFolder: boolean, parentDir?: string | undefined) => undefined;
  eMove: (src: string, dir: string) => undefined;
  eCloseAll: () => undefined;
  eCloseFolder: () => undefined;
  eTerm: (dir: string) => void;
  eRecent: (p: string) => undefined;
  eRename: (item: FileItem, name: string) => undefined;
  eDuplicate: (item: FileItem) => undefined;
  ePaste: (items: FileItem[], mode: "copy" | "cut", dir: string) => undefined;
  undoCount: number;
  eUndo: () => undefined;
  eProperties: (item: FileItem) => undefined;
  eCompare: (a: FileItem, b: FileItem) => undefined;
  eImport: (dir: string) => undefined;
  eZip: (paths: string[]) => undefined;
  eUnzip: (p: string) => undefined;
  eLoadItemTasks: () => Promise<Task[]>;
  eRunItemTask: (task: Task, item: FileItem) => void;
  eFileHistory: (item: FileItem, mode?: "head" | undefined) => void;
  eDelete: (id: string) => undefined;
  eRefresh: () => undefined;
  loadLazyChildren: (item: FileItem) => Promise<void>;
  eOpenFolder: () => undefined;
  eOpenFiles: () => undefined;
  searchSeed: SearchSeed | null;
  openFileAt: (path: string, line?: number | undefined) => Promise<void>;
  refreshGitStatus: (repoPath?: string | undefined) => Promise<void>;
  addLog: (type: "info" | "log" | "warn" | "error", text: string) => void;
  openDiffTab: (item: FileItem) => void;
  setPicker: Dispatch<SetStateAction<PickerMode | null>>;
  gitNotice: { id: number; ok: boolean; text: string; } | null;
  openSettingsAt: (target: string) => void;
  activeFile: FileItem | undefined;
  setSidebarWidth: Dispatch<SetStateAction<number>>;
}

/** App.tsx'ten ayrıldı (davranış aynı): sunumsal blok; durum App'te kalır. */
export function AppSidebar({ activityBarVisible, sidebarRight, sidebarShown, activeSidebarTab, currentRootPath, changeCount, dbgStatus, mcpTip, showLanding, showSettings, auth, pickSidebar, setShowSettings, setShowLanding, compactLeft, setSidebarVisible, sbCss, sbMounted, isLoadingProject, gitDecor, gitStatus, files, openFiles, activeFileId, projectName, treeDensity, treeIndentGuides, showOpenEditors, eTreeSelect, eCloseTab, eCreate, eMove, eCloseAll, eCloseFolder, eTerm, eRecent, eRename, eDuplicate, ePaste, undoCount, eUndo, eProperties, eCompare, eImport, eZip, eUnzip, eLoadItemTasks, eRunItemTask, eFileHistory, eDelete, eRefresh, loadLazyChildren, eOpenFolder, eOpenFiles, searchSeed, openFileAt, refreshGitStatus, addLog, openDiffTab, setPicker, gitNotice, openSettingsAt, activeFile, setSidebarWidth }: AppSidebarProps) {
  return (
    <>
        {activityBarVisible && (
          <ActivityBar
            sidebarRight={sidebarRight} sidebarShown={sidebarShown} activeSidebarTab={activeSidebarTab} hasFolder={!!currentRootPath}
            changeCount={changeCount} debugPaused={dbgStatus === 'paused'} mcpTip={mcpTip} showLanding={showLanding} showSettings={showSettings} auth={auth}
            onPick={pickSidebar}
            onHome={() => { setShowSettings(false); setShowLanding(!showLanding); }}
            onSettings={() => { setShowLanding(false); recordHabit('settings'); setShowSettings((v) => !v); }}
          />
        )}

        {/* Kenar çubuğu (kapanırken genişlik animasyonla daralır) */}
        {compactLeft && sidebarShown && <div className="absolute inset-0 z-20 bg-black/30 animate-fade-in" onClick={() => setSidebarVisible(false)} aria-hidden />}
        <div
          className={`sidebar-shell h-full shrink-0 overflow-hidden ${compactLeft ? 'absolute z-30 top-[var(--frame)] bottom-0' : ''}`}
          data-open={sidebarShown}
          data-side={sidebarRight ? 'right' : 'left'}
          style={{ width: sidebarShown ? sbCss : 0, ...(compactLeft ? { [sidebarRight ? 'right' : 'left']: `calc(var(--frame) + ${activityBarVisible ? 50 : 0}px)` } : {}) }}
        >
          {(sbMounted || sidebarShown) && (
            <div style={{ width: sbCss }} className="@container/sp h-full rounded-[var(--frame-r)] float-card border border-nv-border bg-nv-side overflow-hidden">
              {activeSidebarTab === 'files' && (
                <div key="files" className="animate-sidebar-in h-full">
                  <FileTree
                    isLoading={isLoadingProject}
                    gitDecor={gitDecor} gitRepo={gitStatus.isRepo}
                    files={files}
                    openFiles={openFiles}
                    activeFileId={activeFileId}
                    rootName={projectName}
                    rootPath={currentRootPath}
                    density={treeDensity === 'comfortable' ? 'comfortable' : treeDensity === 'spacious' ? 'spacious' : 'compact'}
                    indentGuides={treeIndentGuides}
                    showOpenEditors={showOpenEditors}
                    onSelectFile={eTreeSelect}
                    onCloseOpenFile={eCloseTab}
                    onCreate={eCreate}
                    onMove={eMove}
                    onCloseAll={eCloseAll}
                    onCloseFolder={eCloseFolder}
                    onOpenInTerminal={eTerm}
                    onOpenRecent={eRecent}
                    onRename={eRename}
                    onDuplicate={eDuplicate}
                    onPaste={ePaste}
                    canUndo={undoCount > 0}
                    onUndo={eUndo}
                    onProperties={eProperties}
                    onCompare={eCompare}
                    onImport={eImport}
                    onZip={eZip}
                    onUnzip={eUnzip} loadItemTasks={eLoadItemTasks} onRunItemTask={eRunItemTask}
                    onFileHistory={eFileHistory}
                    onDelete={eDelete}
                    onRefresh={eRefresh}
                    onLoadChildren={loadLazyChildren}
                    onOpenFolder={eOpenFolder}
                    onOpenFiles={eOpenFiles}
                  />
                </div>
              )}
              {activeSidebarTab === 'extensions' && (
                <div key="extensions" className="animate-sidebar-in h-full">
                  <LazyPanel><ExtensionsPanel /></LazyPanel>
                </div>
              )}
              {activeSidebarTab === 'search' && (
                <div key="search" className="animate-sidebar-in h-full">
                  <LazyPanel><SearchPanel hasFolder={!!currentRootPath} rootPath={currentRootPath} seed={searchSeed} openPaths={openFiles.filter((f) => f.path && !f.diff).map((f) => f.path as string)} gitStatus={gitStatus} onOpenResult={(p, line) => void openFileAt(p, line)} dirtyPaths={openFiles.filter((f) => f.isModified && f.path).map((f) => f.path as string)} /></LazyPanel>
                </div>
              )}
              {activeSidebarTab === 'git' && (
                <div key="git" className="animate-sidebar-in h-full flex flex-col">
                  <div className="h-9 flex items-center ps-3 @min-[240px]/sp:ps-4 pe-2 text-[11px] uppercase tracking-wide text-zinc-400 shrink-0 min-w-0"><span className="truncate">{t('actGit')}</span></div>
                  <LazyPanel><GithubAccount /></LazyPanel>
                  <div className="flex-1 min-h-0">
                    <LazyPanel><GitPanel status={gitStatus} currentRepoPath={currentRootPath} onRefresh={() => refreshGitStatus()} onLog={(type, text) => addLog(type, text)} onOpenDiff={openDiffTab} onOpenFile={(p) => void openFileAt(p)} onPicker={setPicker} notice={gitNotice} /></LazyPanel>
                  </div>
                </div>
              )}
              {activeSidebarTab === 'mcp' && (
                <div key="mcp" className="animate-sidebar-in h-full">
                  <LazyPanel><McpPanel onOpenSettings={() => openSettingsAt('mcp')} /></LazyPanel>
                </div>
              )}
              {activeSidebarTab === 'debug' && (
                <div key="debug" className="animate-sidebar-in h-full">
                  <LazyPanel><DebugPanel rootPath={currentRootPath} activeFile={activeFile ? { path: activeFile.path, name: activeFile.name } : null} onOpenFile={(p, line) => void openFileAt(p, line)} /></LazyPanel>
                </div>
              )}
            </div>
          )}
        </div>
        {/* Kenar çubuğu (açıkken) veya etkinlik çubuğu (kapalıyken) ile editör arası boşluk: sabit 8 px, açıkken sürükleme tutamacı ortada */}
        <div className="sidebar-gap h-full shrink-0 overflow-hidden flex justify-center" style={{ width: compactLeft ? 4 : 8 }}>
          {sidebarShown && !compactLeft && <ResizeHandle direction="horizontal" title={t('appSidebarWidth')} onResize={(d) => setSidebarWidth((w) => clamp(sidebarRight ? w - d : w + d, 180, 560))} onReset={() => setSidebarWidth(256)} />}
        </div>
    </>
  );
}
