import type { TrustState } from '../services/trustService';
import type { Dispatch } from 'react';
import type { GithubAuthStatus } from '../types';
import type { SetStateAction } from 'react';
import type { SidebarTab } from '../services/panelLayout';
import { useSettingValue } from '../services/SettingsContext';
import { t } from '../i18n/uiText';
import { Server, GitBranch, RefreshCcw, UserRound, GitCommitHorizontal } from 'lucide-react';
import { LazyPanel } from './ErrorBoundary';
import { StatusProblems, StatusCursor, StatusBlame, StatusEol, StatusCompletion, StatusFormatter, StatusLsp } from './StatusCursor';
import { ProductHost } from './ProductHost';
import { UpdateIndicator } from './UpdateDialog';
import { timeAgo } from '../services/timeAgo';
import { StatusIndent } from './StatusIndent';
import { languageLabel } from '../services/lang';
import { GitStatus, FileItem } from '../types';
import { PickerMode } from './BranchPicker';
import { lazy } from 'react';

const TrustBadge = lazy(() => import('./TrustDialog').then((m) => ({ default: m.TrustBadge })));

export interface AppStatusBarProps {
  statusBarVisible: boolean;
  remoteHost: { hostId: string; name: string; } | null;
  setRemoteMenu: Dispatch<SetStateAction<boolean>>;
  gitStatus: GitStatus;
  setPicker: Dispatch<SetStateAction<PickerMode | null>>;
  statusBarSync: () => Promise<void>;
  syncing: boolean;
  changeCount: number;
  pickSidebar: (tab: SidebarTab) => void;
  trustState: TrustState;
  openProblems: () => void;
  auth: GithubAuthStatus;
  noticeShown: boolean;
  gitNotice: { id: number; ok: boolean; text: string; } | null;
  setUpdateDlg: Dispatch<SetStateAction<"update" | "notes" | null>>;
  activeFile: FileItem | undefined;
  currentRootPath: string | null;
  histMenu: { x: number; y: number; } | null;
  setHistMenu: Dispatch<SetStateAction<{ x: number; y: number; } | null>>;
  lastCommit: { author: string; ts?: number | undefined; when: string; } | null;
  agoTick: number;
  setPalette: Dispatch<SetStateAction<"" | ">" | ":" | "*" | "#" | "theme" | null>>;
  tabSize: number;
  setCompMenu: Dispatch<SetStateAction<{ x: number; y: number; } | null>>;
  openSettingsAt: (target: string) => void;
}

/** App.tsx'ten ayrıldı (davranış aynı): sunumsal blok; durum App'te kalır. */
export function AppStatusBar({ statusBarVisible, remoteHost, setRemoteMenu, gitStatus, setPicker, statusBarSync, syncing, changeCount, pickSidebar, trustState, openProblems, auth, noticeShown, gitNotice, setUpdateDlg, activeFile, currentRootPath, histMenu, setHistMenu, lastCommit, agoTick, setPalette, tabSize, setCompMenu, openSettingsAt }: AppStatusBarProps) {
  // Durum çubuğu öğeleri (KS7): her biri Ayarlar > Görünüm'den kapatılabilir; varsayılan hepsi açık
  const showLastCommit = useSettingValue('stShowLastCommit') !== false;
  const showIndent = useSettingValue('stShowIndent') !== false;
  const showEncoding = useSettingValue('stShowEncoding') !== false;
  const showBlame = useSettingValue('stShowBlame') !== false;
  const showEol = useSettingValue('stShowEol') !== false;
  return (
    <>
      {/* Durum çubuğu: yalnız anlamlı bilgiler */}
      {statusBarVisible && (
        <footer className="@container h-6 m-[var(--frame)] rounded-[var(--frame-r)] float-card border border-nv-border bg-nv-side overflow-hidden flex items-center justify-between text-[12px] text-zinc-400 select-none shrink-0">
          <div className="flex items-center h-full min-w-0 overflow-hidden">
            <button
              className={`status-item ${remoteHost ? 'bg-indigo-600 text-white' : ''}`}
              onClick={() => setRemoteMenu(true)}
              title={remoteHost ? t('rmStatusOn').replace('{h}', remoteHost.name) : t('rmStatusIdle')}
              aria-label={remoteHost ? t('rmStatusOn').replace('{h}', remoteHost.name) : t('rmStatusIdle')}
            >
              <Server size={12} />
              {remoteHost && <span className="font-mono">SSH: {remoteHost.name}</span>}
            </button>
            {gitStatus.isRepo && (
              <>
                <button className="status-item" onClick={() => setPicker('checkout')} title={t('scmBranchTip')} aria-label={t('scmBranchTip')}>
                  <GitBranch size={12} />
                  <span className="font-mono">{gitStatus.branch}</span>
                </button>
                {gitStatus.hasRemote && (
                  <button className="status-item" onClick={() => void statusBarSync()} title={t('scmSyncTip')} aria-label={t('scmSyncTip')}>
                    <RefreshCcw size={12} className={syncing ? 'animate-spin' : ''} />
                    {gitStatus.behind || gitStatus.ahead ? (
                      <span className="font-mono">
                        ↓{gitStatus.behind ?? 0} ↑{gitStatus.ahead ?? 0}
                      </span>
                    ) : null}
                  </button>
                )}
                {changeCount > 0 && (
                  <button className="status-item" onClick={() => pickSidebar('git')} title={t('actGit')}>
                    <span className="text-amber-400">±{changeCount}</span>
                  </button>
                )}
              </>
            )}
            {trustState.root && !trustState.trusted && <LazyPanel><TrustBadge /></LazyPanel>}
            <StatusProblems onOpen={openProblems} />
            <button className="status-item" onClick={() => pickSidebar('git')} title={auth.connected && auth.profile ? `@${auth.profile.login}` : t('actAccountOff')}>
              <UserRound size={12} />
              <span>{auth.connected && auth.profile ? `@${auth.profile.login}` : t('actAccountOff')}</span>
            </button>
          </div>
          <div className="flex items-center h-full min-w-0 overflow-hidden">
            {noticeShown && gitNotice && <span className={`status-item ${gitNotice.ok ? 'text-emerald-300' : 'text-rose-300'} max-w-[40vw] truncate`} title={gitNotice.text}>{gitNotice.text}</span>}
            <ProductHost onAllNotes={() => setUpdateDlg('notes')} /><UpdateIndicator onOpen={() => setUpdateDlg('update')} />
            {activeFile?.isModified && <span className="status-item text-amber-300">{t('stUnsaved')}</span>}
            {showLastCommit && gitStatus.isRepo && currentRootPath && (
              <button
                className="status-item"
                data-active={!!histMenu}
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  setHistMenu(histMenu ? null : { x: r.left + r.width / 2, y: r.top });
                }}
                title={lastCommit ? `${t('histLastCommit')}: ${lastCommit.author}${lastCommit.ts ? ` · ${new Date(lastCommit.ts).toLocaleString()}` : ''}` : t('histTip')}
                aria-label={t('histTip')}
                aria-haspopup="dialog"
                aria-expanded={!!histMenu}
              >
                <GitCommitHorizontal size={13} />
                {lastCommit && (
                  <span className="hidden @2xl:inline max-w-[220px] truncate" data-tick={agoTick}>
                    {lastCommit.author}{lastCommit.ts ? ` · ${timeAgo(lastCommit.ts)}` : lastCommit.when ? ` · ${lastCommit.when}` : ''}
                  </span>
                )}
              </button>
            )}
            {activeFile && (
              <>
                {!activeFile.diff && <StatusCursor onOpen={() => setPalette(':')} />}
                {showIndent && <StatusIndent fallbackSize={tabSize} />}
                {showEncoding && <span className="status-item hidden @lg:inline-flex">UTF-8</span>}
                {showBlame && !activeFile.diff && currentRootPath && activeFile.path && gitStatus.isRepo && <StatusBlame repo={currentRootPath} filePath={activeFile.path} />}
                {showEol && !activeFile.diff && <StatusEol />}
                {!activeFile.diff && <StatusCompletion onOpenMenu={setCompMenu} />}
                {!activeFile.diff && <StatusFormatter fileName={activeFile.name} onOpenSettings={() => openSettingsAt('formatOnSave')} />}
                <StatusLsp fileName={activeFile.name} />
                <span className="status-item">{activeFile.language ? languageLabel(activeFile.language) : t('stPlain')}</span>
              </>
            )}
          </div>
        </footer>
      )}
    </>
  );
}
