// Etkinlik çubuğu (sol/sağ ince şerit): kenar çubuğu sekmeleri, ana sayfa, hesap, ayarlar.
// Saf sunum bileşenidir: durum App.tsx'te kalır, bu bileşen yalnız props alır (App.tsx bölmesi, 22.12.2026).
import React from 'react';
import { Files, Bug, Settings, Puzzle, House, GitBranch, Search, UserRound } from 'lucide-react';
import { t } from '../i18n/uiText';
import { McpActivityIcon } from './McpActivity';
import { mcpAvailable } from '../services/mcpStore';
import type { SidebarTab } from '../services/panelLayout';
import type { GithubAuthStatus } from '../types';

interface ActivityBarProps {
  sidebarRight: boolean;
  sidebarShown: boolean;
  activeSidebarTab: SidebarTab;
  hasFolder: boolean;
  changeCount: number;
  debugPaused: boolean;
  mcpTip: string;
  showLanding: boolean;
  showSettings: boolean;
  auth: GithubAuthStatus;
  onPick: (tab: SidebarTab) => void;
  onHome: () => void;
  onSettings: () => void;
}

const barBtn = (active: boolean) => ({ 'data-active': active, className: 'ab-item' }) as const;

export const ActivityBar: React.FC<ActivityBarProps> = ({ sidebarRight, sidebarShown, activeSidebarTab, hasFolder, changeCount, debugPaused, mcpTip, showLanding, showSettings, auth, onPick, onHome, onSettings }) => (
  <nav aria-label={t('appActivityBar')} className={`w-[48px] float-card bg-nv-side rounded-[var(--frame-r)] border border-nv-border ${sidebarRight ? 'ml-0.5' : 'mr-0.5'} py-1 flex flex-col items-center justify-between select-none shrink-0`}>
    <div className="flex flex-col">
      <button {...barBtn(sidebarShown && activeSidebarTab === 'files')} data-tip={t('actExplorer')} aria-label={t('actExplorer')} onClick={() => onPick('files')}>
        <Files size={24} strokeWidth={1.5} />
      </button>
      <button {...barBtn(sidebarShown && activeSidebarTab === 'search')} {...(!hasFolder ? { 'aria-disabled': true, 'data-disabled': true } : {})} data-tip={hasFolder ? `${t('actSearch')} (Ctrl+Shift+F)` : `${t('actSearch')} — ${t('mnHintNoFolder')}`} aria-label={t('actSearch')} onClick={() => { if (hasFolder) onPick('search'); }}>
        <Search size={24} strokeWidth={1.5} />
      </button>
      <button {...barBtn(sidebarShown && activeSidebarTab === 'extensions')} data-tip={t('extTitle')} aria-label={t('extTitle')} onClick={() => onPick('extensions')}>
        <Puzzle size={24} strokeWidth={1.5} />
      </button>
      {mcpAvailable() && (
        <button {...barBtn(sidebarShown && activeSidebarTab === 'mcp')} data-tip={mcpTip} aria-label={t('actMcp')} aria-pressed={sidebarShown && activeSidebarTab === 'mcp'} onClick={() => onPick('mcp')}>
          <McpActivityIcon label={t('actMcp')} />
        </button>
      )}
      <button {...barBtn(sidebarShown && activeSidebarTab === 'git')} data-tip={t('actGit')} aria-label={t('actGit')} onClick={() => onPick('git')}>
        <GitBranch size={24} strokeWidth={1.5} />
        {changeCount > 0 && (
          <span className="absolute bottom-1 right-0.5 min-w-4 h-4 px-1 rounded-full bg-indigo-500 text-white text-[10px] leading-4 text-center font-semibold">
            {changeCount > 99 ? '99+' : changeCount}
          </span>
        )}
      </button>
      <button {...barBtn(sidebarShown && activeSidebarTab === 'debug')} data-tip={t('dbgTitle')} aria-label={t('dbgTitle')} onClick={() => onPick('debug')}>
        <Bug size={24} strokeWidth={1.5} />
        {debugPaused && <span className="absolute bottom-2 right-2 size-2 rounded-full bg-amber-400" />}
      </button>
    </div>

    <div className="flex flex-col">
      <button {...barBtn(showLanding)} data-tip={t('actHome')} aria-label={t('actHome')} onClick={onHome}>
        <House size={24} strokeWidth={1.5} />
      </button>
      <button
        {...barBtn(false)}
        data-tip={auth.connected && auth.profile ? `@${auth.profile.login}` : t('actAccountOff')}
        aria-label={auth.connected && auth.profile ? `@${auth.profile.login}` : t('actAccountOff')}
        onClick={() => onPick('git')}
      >
        {auth.connected && auth.profile?.avatarUrl ? (
          <img src={auth.profile.avatarUrl} alt="" referrerPolicy="no-referrer" className="size-6 rounded-full ring-1 ring-zinc-700" />
        ) : (
          <UserRound size={24} strokeWidth={1.5} />
        )}
      </button>
      <button
        {...barBtn(showSettings)}
        data-tip={`${t('actSettings')} (Ctrl+,)`}
        aria-label={t('actSettings')}
        onClick={onSettings}
      >
        <Settings size={24} strokeWidth={1.5} />
      </button>
    </div>
  </nav>
);
