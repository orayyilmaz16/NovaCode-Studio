import type { Dispatch } from 'react';
import type { SetStateAction } from 'react';
import { Logo } from './Logo';
import { MenuBar, MenuGroup } from './MenuBar';
import { recordHabit } from '../services/habits';
import { t } from '../i18n/uiText';
import { Search, Sparkles, Bot, FolderOpen, Columns, Settings, PanelLeft, PanelBottom, LayoutPanelLeft } from 'lucide-react';
import { WindowControls } from './WindowControls';
import { FileItem } from '../types';

export interface AppHeaderProps {
  menuBarVisible: boolean;
  menus: MenuGroup[];
  compactMenu: boolean;
  setPalette: Dispatch<SetStateAction<"" | ">" | ":" | "*" | "#" | "theme" | null>>;
  showLanding: boolean;
  activeFile: FileItem | undefined;
  projectName: string;
  toggleAI: () => void;
  aiOpen: boolean;
  aiButtonVisible: boolean;
  toggleAgent: () => void;
  agentOpen: boolean;
  agentWinOpen: boolean;
  agentButtonVisible: boolean;
  handleOpenFolderDialog: () => Promise<void>;
  canPreview: boolean;
  setShowRightPanel: Dispatch<SetStateAction<"preview" | "ai" | null>>;
  showRightPanel: "preview" | "ai" | null;
  dis: (off: boolean, hint: string) => { readonly 'aria-disabled': true; readonly 'data-disabled': true; readonly title: string; } | { readonly 'aria-disabled'?: undefined; readonly 'data-disabled'?: undefined; readonly title?: undefined; };
  activityBarVisible: boolean;
  setShowLanding: Dispatch<SetStateAction<boolean>>;
  setShowSettings: Dispatch<SetStateAction<boolean>>;
  showSettings: boolean;
  setSidebarVisible: Dispatch<SetStateAction<boolean>>;
  sidebarShown: boolean;
  currentRootPath: string | null;
  setShowBottomTerminal: Dispatch<SetStateAction<boolean>>;
  showBottomTerminal: boolean;
  setLayoutOpen: Dispatch<SetStateAction<boolean>>;
  layoutOpen: boolean;
  isElectron: boolean;
}

/** App.tsx'ten ayrıldı (davranış aynı): sunumsal blok; durum App'te kalır. */
export function AppHeader({ menuBarVisible, menus, compactMenu, setPalette, showLanding, activeFile, projectName, toggleAI, aiOpen, aiButtonVisible, toggleAgent, agentOpen, agentWinOpen, agentButtonVisible, handleOpenFolderDialog, canPreview, setShowRightPanel, showRightPanel, dis, activityBarVisible, setShowLanding, setShowSettings, showSettings, setSidebarVisible, sidebarShown, currentRootPath, setShowBottomTerminal, showBottomTerminal, setLayoutOpen, layoutOpen, isElectron }: AppHeaderProps) {
  return (
    <>
      <div className="app-drag absolute inset-x-0 top-0 h-[var(--frame)] z-10" aria-hidden />
      <header
        className="@container app-drag relative grid grid-cols-[minmax(0,1fr)_auto_minmax(max-content,1fr)] items-center gap-[var(--frame)] h-9 mx-[var(--frame)] mt-[var(--frame)] select-none shrink-0"
        // Duyarlı üç bölge (kap sorguları, başlık genişliğine göre): sol (logo + menü) · orta (arama, ortalı) · sağ (düğmeler + pencere denetimleri).
        // Dar kapta önce klasör/önizleme/ayarlar grubu, sonra arama yazısı ve yapay zekâ bölmesi gizlenir; bu eylemler menü ve kısayollarda durur.
      >
        <div className="flex items-center h-full min-w-0 max-w-full justify-self-start overflow-hidden rounded-[var(--frame-r)] float-card border border-nv-border bg-nv-side">
          <div className="flex items-center pl-3 pr-1 h-full shrink-0"><Logo size={18} /></div>
          <span className="hdr-sep app-no-drag" aria-hidden />
          {menuBarVisible && <MenuBar menus={menus} compact={compactMenu} />}
        </div>

        {/* Orta: arama hapı; yanında hapa bağlı olmayan ayrı yapay zekâ ve ajan düğmeleri (üzerine gelince etiketi açılır, VS Code "Open in Agents" gibi) */}
        <div className="app-no-drag flex items-center self-center min-w-0 max-w-full">
        <div className="cmd-pill app-no-drag flex items-stretch min-w-9 w-9 @xl:w-[clamp(180px,24cqw,340px)] h-7 self-center rounded-[var(--frame-r)] float-card bg-nv-side border border-nv-border overflow-hidden">
          <button
            onClick={() => { recordHabit('quickOpen'); setPalette(''); }}
            title={`${t('cpTitle')} (Ctrl+P)`}
            aria-label={t('cpTitle')}
            className="cmd-search flex-1 min-w-0 flex items-center justify-center gap-2 px-2.5 text-[12px] text-zinc-400"
          >
            <Search size={13} className="cmd-search-icon shrink-0" />
            <span className="hidden @xl:inline truncate min-w-0">
              {showLanding
                ? t('actHome')
                : activeFile
                  ? `${activeFile.name}${activeFile.isModified ? ' •' : ''}${projectName ? ` — ${projectName}` : ''}`
                  : projectName || 'NovaCode Studio'}
            </span>
            <kbd className="cmd-kbd hidden @3xl:inline-flex ms-auto shrink-0">Ctrl P</kbd>
          </button>
        </div>
          <button
            onClick={toggleAI}
            title={`${t('actAI')} (Ctrl+Shift+L)`}
            aria-label={t('actAI')}
            aria-pressed={aiOpen}
            aria-hidden={!aiButtonVisible || undefined}
            tabIndex={aiButtonVisible ? 0 : -1}
            data-active={aiOpen}
            data-hidden={!aiButtonVisible}
            className="ai-pill-btn hdr-ai-btn hidden @xl:inline-grid float-card bg-nv-side border border-nv-border rounded-[var(--frame-r)] h-7"
          >
            <span className="hdr-ai-icon"><Sparkles size={13} /></span>
            <span className="hdr-ai-label">{t('actAI')}</span>
          </button>
          <button
            onClick={toggleAgent}
            title={t('agentWinName')}
            aria-label={t('agentWinName')}
            aria-pressed={agentOpen || agentWinOpen}
            aria-hidden={!agentButtonVisible || undefined}
            tabIndex={agentButtonVisible ? 0 : -1}
            data-active={agentOpen || agentWinOpen}
            data-hidden={!agentButtonVisible}
            className="ai-pill-btn hdr-ai-btn hidden @xl:inline-grid float-card bg-nv-side border border-nv-border rounded-[var(--frame-r)] h-7"
          >
            <span className="hdr-ai-icon"><Bot size={14} /></span>
            <span className="hdr-ai-label">{t('agentWinName')}</span>
          </button>
        </div>

        <div className="hdr-right flex items-center justify-end h-full shrink-0 max-w-full justify-self-end overflow-hidden rounded-[var(--frame-r)] float-card border border-nv-border bg-nv-side">
        <div className="app-no-drag flex items-center justify-end gap-1.5 shrink-0 ps-1.5 pe-1 py-1 h-full">
          <div className="hdr-group hidden @3xl:inline-flex">
          <button onClick={handleOpenFolderDialog} title={`${t('openFolder')} (Ctrl+O)`} aria-label={t('openFolder')} className="hdr-btn">
            <FolderOpen size={15} />
          </button>
          <button
            onClick={() => { if (canPreview) setShowRightPanel(showRightPanel === 'preview' ? null : 'preview'); }}
            {...dis(!canPreview, `${t('tbPreview')} — ${t('mnHintHtml')}`)}
            title={canPreview ? t('tbPreview') : `${t('tbPreview')} — ${t('mnHintHtml')}`}
            aria-label={t('tbPreview')}
            data-active={showRightPanel === 'preview'}
            className="hdr-btn"
          >
            <Columns size={15} />
          </button>
          {!activityBarVisible && (
            <button
              onClick={() => {
                setShowLanding(false);
                recordHabit('settings'); setShowSettings((v) => !v);
              }}
              title={`${t('actSettings')} (Ctrl+,)`}
              aria-label={t('actSettings')}
              data-active={showSettings}
              className="hdr-btn"
            >
              <Settings size={15} />
            </button>
          )}
          </div>
          <div className="hdr-group inline-flex">
          <button onClick={() => setSidebarVisible((v) => !v)} title={t('tbSidebar')} aria-label={t('tbSidebar')} data-active={sidebarShown} className="hdr-btn">
            <PanelLeft size={15} />
          </button>
          <button
            onClick={() => { if (currentRootPath) { recordHabit('terminal'); setShowBottomTerminal((v) => !v); } }}
            {...dis(!currentRootPath, `${t('tbTerminal')} — ${t('mnHintNoFolder')}`)}
            title={currentRootPath ? t('tbTerminal') : `${t('tbTerminal')} — ${t('mnHintNoFolder')}`}
            aria-label={t('tbTerminal')}
            data-active={showBottomTerminal}
            className="hdr-btn"
          >
            <PanelBottom size={15} />
          </button>
          <button
            onClick={() => setLayoutOpen((v) => !v)}
            title={t('layoutCustomize')}
            aria-label={t('layoutCustomize')}
            aria-haspopup="dialog"
            aria-expanded={layoutOpen}
            data-active={layoutOpen}
            className="hdr-btn"
          >
            <LayoutPanelLeft size={15} />
          </button>
          </div>
        </div>
        {isElectron && <span className="hdr-sep app-no-drag" aria-hidden />}
        {isElectron && <WindowControls />}
        </div>
      </header>
    </>
  );
}
