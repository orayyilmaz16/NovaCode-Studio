import type { ConsoleLog } from '../types';
import type { Dispatch } from 'react';
import type { GithubAuthStatus } from '../types';
import type { RefObject } from 'react';
import type { SetStateAction } from 'react';
import { LazyPanel } from './ErrorBoundary';
import { forgetRecentFolder } from '../services/recentFolders';
import { EditorArea } from './EditorArea';
import { ResizeHandle, clamp } from './ResizeHandle';
import { t } from '../i18n/uiText';
import { SplitState, GroupId } from '../services/splitLayout';
import { FileItem, GitStatus } from '../types';
import { lazy } from 'react';

const LandingPage = lazy(() => import('./LandingPage').then((m) => ({ default: m.LandingPage })));
const Terminal = lazy(() => import('./Terminal').then((m) => ({ default: m.Terminal })));

export interface AppEditorColumnProps {
  showLanding: boolean;
  eLpNewFile: () => void;
  eLpOpenFiles: () => void;
  eOpenFolderDialog: () => void;
  eLpRemote: () => void;
  eLpGit: () => void;
  eLpAI: () => void;
  eLpTerminal: () => void;
  eLpRecent: (p: string) => void;
  recentFolders: { path: string; name: string; }[];
  loadRecent: (force?: boolean) => void;
  currentRootPath: string | null;
  eLpHabit: (a: "search" | "git" | "extensions" | "debug" | "mcp" | "openFolder" | "newFile" | "quickOpen" | "palette" | "ai" | "terminal" | "settings" | "remote" | "run" | "save") => void;
  auth: GithubAuthStatus;
  welcomeOnStartup: boolean;
  eLpStartup: (v: boolean) => void;
  groupsRef: RefObject<HTMLDivElement | null>;
  stackCol: boolean;
  centeredLayout: boolean;
  split: SplitState | null;
  splitRatio: number;
  openFiles: FileItem[];
  eFocusGroup: (g: GroupId) => void;
  eDropTab: (id: string, from: GroupId, to: GroupId | "new-right" | "new-down") => void;
  eSplitRight: () => void;
  eOpenPath: (p: string) => undefined;
  groupFiles: { a: FileItem[]; b: FileItem[]; } | null;
  activeFileId: string | null;
  eSelectA: (id: string) => void;
  eCloseA: (id: string) => void;
  eNewFile: () => void;
  eOpenFolder: () => undefined;
  eOpenFiles: () => undefined;
  projectName: string;
  eChangeContent: (id: string, c: string) => void;
  eDirty: (id: string) => void;
  eInitial: (file: FileItem) => string;
  eReload: (id: string) => undefined;
  eKeep: (id: string) => undefined;
  eSave: (file: FileItem) => undefined;
  eRun: () => void;
  previewable: boolean;
  showRightPanel: "ai" | "preview" | null;
  eTogglePreview: () => void;
  collabCfg: { enabled: boolean; url: string; token: string; room: string; root: string; };
  resizeGroups: (d: number) => void;
  eCloseSplit: () => void;
  eSelectB: (id: string) => void;
  eCloseB: (id: string) => void;
  showBottomTerminal: boolean;
  setTerminalMaximized: Dispatch<SetStateAction<boolean>>;
  setTerminalHeight: Dispatch<SetStateAction<number>>;
  terminalMaximized: boolean;
  terminalHeight: number;
  logs: ConsoleLog[];
  eClearLogs: () => void;
  gitStatus: GitStatus;
  terminalShowBranch: boolean;
  eToggleTermMax: () => void;
  eCloseTerm: () => void;
}

/** App.tsx'ten ayrıldı (davranış aynı): sunumsal blok; durum App'te kalır. */
export function AppEditorColumn({ showLanding, eLpNewFile, eLpOpenFiles, eOpenFolderDialog, eLpRemote, eLpGit, eLpAI, eLpTerminal, eLpRecent, recentFolders, loadRecent, currentRootPath, eLpHabit, auth, welcomeOnStartup, eLpStartup, groupsRef, stackCol, centeredLayout, split, splitRatio, openFiles, eFocusGroup, eDropTab, eSplitRight, eOpenPath, groupFiles, activeFileId, eSelectA, eCloseA, eNewFile, eOpenFolder, eOpenFiles, projectName, eChangeContent, eDirty, eInitial, eReload, eKeep, eSave, eRun, previewable, showRightPanel, eTogglePreview, collabCfg, resizeGroups, eCloseSplit, eSelectB, eCloseB, showBottomTerminal, setTerminalMaximized, setTerminalHeight, terminalMaximized, terminalHeight, logs, eClearLogs, gitStatus, terminalShowBranch, eToggleTermMax, eCloseTerm }: AppEditorColumnProps) {
  return (
    <>
        <div className="flex flex-col flex-1 h-full min-w-0 rounded-[var(--frame-r)] float-card border border-nv-border bg-nv-editor overflow-hidden">
          <div className="flex-1 min-h-0 flex flex-col min-w-0">
            {showLanding ? (
          <LazyPanel><LandingPage
            onNewFile={eLpNewFile}
            onOpenFiles={eLpOpenFiles}
            onOpenFolder={eOpenFolderDialog}
            onOpenRemote={eLpRemote}
            onOpenGit={eLpGit}
            onOpenAI={eLpAI}
            onOpenTerminal={eLpTerminal} onOpenRecent={eLpRecent} recentFolders={recentFolders} onForgetRecent={(p) => void forgetRecentFolder(p).then(() => loadRecent(true))}
            hasFolder={!!currentRootPath}
            onSmartAction={eLpHabit}
            githubLogin={auth.connected ? auth.profile?.login : null}
            showOnStartup={welcomeOnStartup}
            onToggleStartup={eLpStartup}
          /></LazyPanel>
            ) : (
              <div ref={groupsRef} className={`flex flex-1 min-h-0 min-w-0 ${stackCol ? 'flex-col' : 'flex-row'} ${centeredLayout && !split ? 'w-full max-w-[1000px] mx-auto' : ''}`}>
                <div className="flex min-w-0 min-h-0" style={split ? { flex: `0 0 ${(splitRatio * 100).toFixed(2)}%` } : { flex: '1 1 0%' }}>
                  <EditorArea
                    groupId="a"
                    split={!!split}
                    focused={!split || split.focus === 'a'}
                    poolFiles={openFiles}
                    onFocusGroup={eFocusGroup}
                    onDropTab={eDropTab}
                    onSplitRight={split ? undefined : eSplitRight}
                    onOpenPath={eOpenPath}
                    openFiles={groupFiles ? groupFiles.a : openFiles}
                    activeFileId={split ? split.aActive : activeFileId}
                    onSelectTab={eSelectA}
                    onCloseTab={eCloseA}
                    onNewFile={eNewFile}
                    onOpenFolder={eOpenFolder}
                    onOpenFiles={eOpenFiles}
                    rootPath={currentRootPath}
                    rootName={projectName}
                    onChangeContent={eChangeContent}
                    onDirty={eDirty}
                    getInitialContent={eInitial}
                    onReloadDisk={eReload}
                    onKeepMine={eKeep}
                    onSaveFile={eSave}
                    onRunCode={eRun}
                    canPreview={previewable}
                    previewOpen={showRightPanel === 'preview'}
                    onTogglePreview={eTogglePreview}
                    collab={collabCfg}
                  />
                </div>
                {split && groupFiles && (
                  <>
                    <ResizeHandle direction={stackCol ? 'vertical' : 'horizontal'} title={t('cmdSplitRight')} onResize={resizeGroups} />
                    <div className="flex flex-1 min-w-0 min-h-0">
                      <EditorArea
                        groupId="b"
                        split
                        focused={split.focus === 'b'}
                        poolFiles={openFiles}
                        onFocusGroup={eFocusGroup}
                        onDropTab={eDropTab}
                        onCloseSplit={eCloseSplit}
                        onOpenPath={eOpenPath}
                        openFiles={groupFiles.b}
                        activeFileId={split.bActive}
                        onSelectTab={eSelectB}
                        onCloseTab={eCloseB}
                        onNewFile={eNewFile}
                        rootPath={currentRootPath}
                        rootName={projectName}
                        onChangeContent={eChangeContent}
                        onDirty={eDirty}
                        getInitialContent={eInitial}
                        onReloadDisk={eReload}
                        onKeepMine={eKeep}
                        onSaveFile={eSave}
                        onRunCode={eRun}
                        canPreview={previewable}
                        previewOpen={showRightPanel === 'preview'}
                        onTogglePreview={eTogglePreview}
                      />
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {showBottomTerminal && (
            <ResizeHandle
              direction="vertical"
              title={t('appTerminalHeight')}
              onResize={(d) => {
                setTerminalMaximized(false);
                setTerminalHeight((h) => clamp(h - d, 120, 640));
              }}
            />
          )}
          <div
            data-terminal=""
            className="terminal-shell shrink-0 overflow-hidden border-nv-border"
            style={{ height: showBottomTerminal ? (terminalMaximized ? '70%' : terminalHeight) : 0 }}
          >
            <LazyPanel><Terminal
              logs={logs}
              onClear={eClearLogs}
              cwd={currentRootPath}
              branch={gitStatus.isRepo && terminalShowBranch ? gitStatus.branch : null}
              visible={showBottomTerminal}
              maximized={terminalMaximized}
              onToggleMaximize={eToggleTermMax}
              onClose={eCloseTerm}
              onOpenFolder={eOpenFolderDialog}
            /></LazyPanel>
          </div>
        </div>
    </>
  );
}
