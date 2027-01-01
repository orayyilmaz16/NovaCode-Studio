import type { RefObject } from 'react';
import type { Draft } from '../services/useSnippetDraft';
import type { Dispatch } from 'react';
import type { SetStateAction } from 'react';
import type { SidebarTab } from '../services/panelLayout';
import { LazyPanel } from './ErrorBoundary';
import { runTask } from '../services/tasks';
import { reloadSnippets } from '../services/userSnippets';
import { GitStatus, FileItem } from '../types';
import { PickerMode } from './BranchPicker';
import { lazy } from 'react';

const AgentWindow = lazy(() => import('./AgentWindow').then((m) => ({ default: m.AgentWindow })));
const AIAssistant = lazy(() => import('./AIAssistant').then((m) => ({ default: m.AIAssistant })));
const CommitHistoryMenu = lazy(() => import('./CommitHistoryMenu').then((m) => ({ default: m.CommitHistoryMenu })));
const CompletionMenu = lazy(() => import('./CompletionMenu').then((m) => ({ default: m.CompletionMenu })));
const TaskPicker = lazy(() => import('./TaskPicker').then((m) => ({ default: m.TaskPicker })));
const HexView = lazy(() => import('./HexView').then((m) => ({ default: m.HexView })));
const BrainExplorer = lazy(() => import('./BrainExplorer').then((m) => ({ default: m.BrainExplorer })));
const TimelinePanel = lazy(() => import('./TimelinePanel').then((m) => ({ default: m.TimelinePanel })));
const SnippetsEditor = lazy(() => import('./SnippetsEditor').then((m) => ({ default: m.SnippetsEditor })));
const BranchPicker = lazy(() => import('./BranchPicker').then((m) => ({ default: m.BranchPicker })));

export interface AppFloatingPanelsProps {
  agentOpen: boolean;
  showLanding: boolean;
  setAgentOpen: Dispatch<SetStateAction<boolean>>;
  setShowRightPanel: Dispatch<SetStateAction<"preview" | "ai" | null>>;
  openSettingsAt: (target: string) => void;
  currentRootPath: string | null;
  gitStatus: GitStatus;
  applyWorkspace: (result: { rootPath: string; rootName: string; trusted?: boolean | undefined; remote?: { hostId: string; name: string; } | undefined; tree: FileItem[]; }) => void;
  refreshGitStatusRef: RefObject<() => Promise<void>>;
  activeView: { name: string; path: string | undefined; language: string | undefined; content: string; } | null;
  files: FileItem[];
  openFileAt: (path: string, line?: number | undefined) => Promise<void>;
  handleOpenFolderDialog: () => Promise<void>;
  handleOpenRecent: (folderPath: string) => Promise<void>;
  handleOpenWsl: (distro: string) => Promise<void>;
  histMenu: { x: number; y: number; } | null;
  sidebarShown: boolean;
  activeSidebarTab: SidebarTab;
  setHistMenu: Dispatch<SetStateAction<{ x: number; y: number; } | null>>;
  pickSidebar: (tab: SidebarTab) => void;
  compMenu: { x: number; y: number; } | null;
  setCompMenu: Dispatch<SetStateAction<{ x: number; y: number; } | null>>;
  taskPicker: boolean;
  setTaskPicker: Dispatch<SetStateAction<boolean>>;
  setShowBottomTerminal: Dispatch<SetStateAction<boolean>>;
  devDlg: "timeline" | "snippets" | "brain" | "hex" | null;
  activeFile: FileItem | undefined;
  localHistoryOn: boolean;
  getContent: (f: { id: string; content?: string | undefined; }) => string;
  openDiffTab: (item: FileItem) => void;
  restoreFromHistory: (p: string, content: string) => Promise<boolean>;
  setDevDlg: Dispatch<SetStateAction<"timeline" | "snippets" | "brain" | "hex" | null>>;
  snDraft: { draft: Draft; clear: () => void; };
  picker: PickerMode | null;
  setPicker: Dispatch<SetStateAction<PickerMode | null>>;
  pushGitNotice: (ok: boolean, text: string) => void;
}

/** App.tsx'ten ayrıldı (davranış aynı): sunumsal blok; durum App'te kalır. */
export function AppFloatingPanels({ agentOpen, showLanding, setAgentOpen, setShowRightPanel, openSettingsAt, currentRootPath, gitStatus, applyWorkspace, refreshGitStatusRef, activeView, files, openFileAt, handleOpenFolderDialog, handleOpenRecent, handleOpenWsl, histMenu, sidebarShown, activeSidebarTab, setHistMenu, pickSidebar, compMenu, setCompMenu, taskPicker, setTaskPicker, setShowBottomTerminal, devDlg, activeFile, localHistoryOn, getContent, openDiffTab, restoreFromHistory, setDevDlg, snDraft, picker, setPicker, pushGitNotice }: AppFloatingPanelsProps) {
  return (
    <>
      {agentOpen && !showLanding && (
        <LazyPanel>
          <AgentWindow
            onClose={() => setAgentOpen(false)}
            onDock={() => { setShowRightPanel('ai'); }}
            onOpenSettings={() => openSettingsAt('ai')}
            hasWorkspace={!!currentRootPath}
            rootPath={currentRootPath ?? ''}
            rootName={currentRootPath ? (currentRootPath.split(/[\\/]/).filter(Boolean).pop() ?? '') : ''}
            changes={gitStatus.files ?? []}
            git={gitStatus}
            onRemoteOpened={applyWorkspace}
            onGitChanged={() => void refreshGitStatusRef.current()}
            runTarget={activeView?.path ? { path: activeView.path, language: activeView.language } : null}
            files={files}
            onOpenFile={(p) => { setAgentOpen(false); void openFileAt(/^([a-zA-Z]:|[\/])/.test(p) ? p : `${currentRootPath}/${p}`); }}
          >
            <AIAssistant
              preferAgent
              activeFile={activeView}
              hasWorkspace={!!currentRootPath}
              rootPath={currentRootPath}
              onOpenFile={(p) => window.dispatchEvent(new CustomEvent('nova:aw-view', { detail: p }))}
              onOpenSettings={() => { setAgentOpen(false); openSettingsAt('ai'); }}
              onPickFolder={handleOpenFolderDialog}
              onOpenRecent={(p) => void handleOpenRecent(p)}
              onOpenRemote={() => window.dispatchEvent(new Event('nova:open-remote'))}
              onOpenWsl={(d) => void handleOpenWsl(d)}
              onOpenRepo={window.electronAPI?.github?.repoBrowse ? async (full) => { window.dispatchEvent(new CustomEvent('nova:aw-repo', { detail: full })); return null; } : undefined}
              onConnectGithub={() => window.dispatchEvent(new Event('nova:open-github-profile'))}
            />
          </AgentWindow>
        </LazyPanel>
      )}

      {histMenu && currentRootPath && gitStatus.isRepo && (
        <LazyPanel>
          <CommitHistoryMenu anchor={histMenu} repo={currentRootPath} branch={gitStatus.branch} hasRemote={gitStatus.hasRemote} ahead={gitStatus.ahead} behind={gitStatus.behind} gitPanelOpen={sidebarShown && activeSidebarTab === 'git'} onClose={() => setHistMenu(null)} onOpenGit={() => pickSidebar('git')} />
        </LazyPanel>
      )}

      {compMenu && (
        <LazyPanel>
          <CompletionMenu anchor={compMenu} onClose={() => setCompMenu(null)} onOpenSettings={() => openSettingsAt('ai')} />
        </LazyPanel>
      )}

      {taskPicker && currentRootPath && (
        <LazyPanel>
          <TaskPicker
            root={currentRootPath}
            onClose={() => setTaskPicker(false)}
            onPick={(task) => {
              setTaskPicker(false);
              setShowBottomTerminal(true);
              void runTask(task, currentRootPath);
            }}
          />
        </LazyPanel>
      )}

      {devDlg === 'timeline' && (
        <LazyPanel>
          <TimelinePanel
            filePath={activeFile && !activeFile.diff ? activeFile.path ?? null : null}
            enabled={localHistoryOn}
            getCurrent={() => (activeFile ? getContent(activeFile) : '')}
            onOpenDiff={openDiffTab}
            onRestore={restoreFromHistory}
            onClose={() => setDevDlg(null)}
          />
        </LazyPanel>
      )}
      {devDlg === 'hex' && (
        <LazyPanel>
          <HexView filePath={activeFile && !activeFile.diff ? activeFile.path ?? null : null} onClose={() => setDevDlg(null)} />
        </LazyPanel>
      )}
      {devDlg === 'brain' && (
        <LazyPanel>
          <BrainExplorer rootPath={currentRootPath ?? null} activePath={activeFile && !activeFile.diff ? activeFile.path ?? null : null} onOpenFile={(p) => void openFileAt(p)} onClose={() => setDevDlg(null)} />
        </LazyPanel>
      )}
      {devDlg === 'snippets' && (
        <LazyPanel>
          <SnippetsEditor hasFolder={!!currentRootPath} draft={snDraft.draft} onSaved={() => void reloadSnippets()} onClose={() => { setDevDlg(null); snDraft.clear(); }} />
        </LazyPanel>
      )}

      {picker && currentRootPath && gitStatus.isRepo && (
        <LazyPanel>
          <BranchPicker repo={currentRootPath} mode={picker} current={gitStatus.branch} onClose={() => setPicker(null)} onResult={(r) => pushGitNotice(r.ok, r.text)} />
        </LazyPanel>
      )}

    </>
  );
}
