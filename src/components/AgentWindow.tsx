import { lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import {
  Check, CheckCheck, ChevronDown, ChevronRight, Circle, Loader2, FileDiff, Files, Folder, FolderOpen, Globe, ListChecks, Lock, MessageSquare, PanelLeft, PanelRight, Play, Plus, PlugZap, Puzzle,
  RotateCw, Settings, ShieldCheck, SlidersHorizontal, SquareTerminal, Timer, X, Zap,
} from 'lucide-react';
import { WindowControls } from './WindowControls';
import { FileTypeIcon } from './FileTypeIcon';
import { AgentPlugins } from './AgentPlugins';
import { AutomationsPane, BrowserPane, ChangesPane, DonePane, PlanPane, TerminalPane, useAgentTerminal, useAutomationScheduler, type GitSummary } from './AgentSidePanes';
import { AgentRemote } from './AgentRemote';
const RemoteDialog = lazy(() => import('./RemoteDialog').then((m) => ({ default: m.RemoteDialog })));
import { getAutomations, subscribeAutomations } from '../services/agentAutomations';
import { allPlugins, cfgOf, getPluginState, subscribePlugins } from '../services/agentPlugins';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAgentWin';
import { useSettingValue } from '../services/SettingsContext';
import { getMcpServers, refreshMcp, subscribeMcp, mcpAvailable } from '../services/mcpStore';
import { loadSessions, relativeTime, type AiSession } from '../services/aiClient';
import { getUiLang } from '../i18n/uiText';
import type { FileItem, GitFile } from '../types';

interface Props {
  /** Ajan sohbeti (AIAssistant); pencere çerçeveyi, yan gezintiyi ve sağ paneli sağlar. */
  children: ReactNode;
  onClose: () => void;
  /** Yan panele al: pencere kapanır, sağ panelde açılır. */
  onDock: () => void;
  onOpenMcp: () => void;
  onOpenSettings: () => void;
  /** Sağ panel verisi: çalışma klasörü adı, git değişiklikleri ve dosya ağacı. */
  rootName: string;
  /** Çalışma klasörünün tam yolu (canlı eklenti bağlantıları için). */
  rootPath: string;
  changes: GitFile[];
  files: FileItem[];
  onOpenFile: (path: string) => void;
  /** Ayrı pencere (görev çubuğunda kendi öğesi): kendi başlık çubuğu ve pencere düğmeleri; yüzen kâğıt yerine tam sayfa. */
  standalone?: boolean;
  /** Klasör açık mı: kapalıysa Ajan kipi kilitli. */
  hasWorkspace: boolean;
  /** Git özeti (dal, push/pull farkı): Değişiklikler sekmesi commit durumunu gösterir. */
  git?: GitSummary;
  /** Uzak (SSH) bağlantı penceresi Ajan penceresinin içinde açılır; klasör açılınca çağrılır. Verilmezse uzak düğmesi çıkmaz. */
  onRemoteOpened?: (r: { rootPath: string; rootName: string; trusted?: boolean; remote?: { hostId: string; name: string }; tree: FileItem[] }) => void;
}

const DOT = { ready: 'bg-emerald-500', starting: 'bg-amber-400', auth: 'bg-amber-400', error: 'bg-rose-500', stopped: 'bg-zinc-600' } as const;
const LEFT_KEY = 'nova.agentWin.left';
const RIGHT_KEY = 'nova.agentWin.right';
const TIPS_KEY = 'nova.agentWin.tips';
const flag = (k: string, d: boolean) => { try { const v = localStorage.getItem(k); return v === null ? d : v === '1'; } catch { return d; } };
const save = (k: string, v: boolean) => { try { localStorage.setItem(k, v ? '1' : '0'); } catch { /* depolama kapalı */ } };
type PaneTab = 'plan' | 'changes' | 'files' | 'browser' | 'terminal' | 'done';
const PANES: { k: PaneTab; Icon: typeof ListChecks; label: () => string }[] = [
  { k: 'plan', Icon: ListChecks, label: () => t('agentWinPlan') },
  { k: 'changes', Icon: FileDiff, label: () => t('agentWinChanges') },
  { k: 'files', Icon: Files, label: () => t('agentWinFiles') },
  { k: 'browser', Icon: Globe, label: () => t('agentWinBrowser') },
  { k: 'terminal', Icon: SquareTerminal, label: () => t('agentWinTerminal') },
  { k: 'done', Icon: CheckCheck, label: () => t('agentWinDone') },
];
const stagger = (i: number) => ({ '--i': i } as CSSProperties);

/** Sohbet motoru AIAssistant'tadır; pencere ile aralarındaki köprü pencere olaylarıdır (aynı depo, ek veri yolu yok). */
function useAgentChats(): AiSession[] {
  const [list, setList] = useState<AiSession[]>(() => loadSessions().filter((s) => s.mode === 'agent'));
  useEffect(() => {
    const h = () => setList(loadSessions().filter((s) => s.mode === 'agent'));
    window.addEventListener('nova:ai-sessions', h);
    return () => window.removeEventListener('nova:ai-sessions', h);
  }, []);
  return list.sort((a, b) => b.updatedAt - a.updatedAt);
}

/** Ad uzun ise taban kısmı kısalır, uzantı hep görünür (ör. `very-long-na….config.ts`). */
function SplitName({ name, className = '' }: { name: string; className?: string }) {
  const i = name.lastIndexOf('.');
  const hasExt = i > 0 && i < name.length - 1 && name.length - i <= 8;
  return (
    <span className={`flex min-w-0 ${className}`} title={name}>
      <span className="truncate min-w-0">{hasExt ? name.slice(0, i) : name}</span>
      {hasExt && <span className="shrink-0">{name.slice(i)}</span>}
    </span>
  );
}

function FileRow({ item, depth, onOpen }: { item: FileItem; depth: number; onOpen: (p: string) => void }) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState<FileItem[] | null>(null);
  const [loading, setLoading] = useState(false);
  const folder = item.type === 'folder';
  // Gizli (.git, .claude), izlenmeyen (node_modules, @scope) ve derin klasörlerin içi ağaçta yüklenmez (`lazy`): açılınca tek düzey okunur
  const kids = loaded ?? item.children ?? [];
  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next && item.lazy && !loaded && item.path && !loading) {
      setLoading(true);
      void window.electronAPI?.readDirectory(item.path, { shallow: true })
        .then((c) => setLoaded(c))
        .catch(() => setLoaded([]))
        .finally(() => setLoading(false));
    }
  };
  return (
    <>
      <button
        type="button"
        onClick={() => (folder ? toggle() : item.path && onOpen(item.path))}
        style={{ paddingInlineStart: 6 + Math.min(depth, 8) * 12 }}
        aria-expanded={folder ? open : undefined}
        className={`w-full min-w-0 h-[26px] flex items-center gap-1.5 pe-2 text-start text-[13px] hover:bg-white/[0.06] motion-press ${item.ignored ? 'text-zinc-500' : 'text-zinc-300'}`}
      >
        {folder ? <ChevronRight size={13} className={`shrink-0 text-zinc-500 rtl:-scale-x-100 transition-transform duration-(--dur-base) ease-(--ease-out-soft) ${open ? 'rotate-90 rtl:rotate-90' : ''}`} /> : <span className="w-[13px] shrink-0" />}
        {folder ? (open ? <FolderOpen size={15} className="shrink-0 text-amber-400" /> : <Folder size={15} className="shrink-0 text-amber-400" />) : <FileTypeIcon name={item.name} size={15} />}
        <SplitName name={item.name} className="flex-1" />
        {loading && <Loader2 size={12} className="shrink-0 animate-spin text-zinc-500" />}
      </button>
      {folder && open && kids.map((c) => <FileRow key={c.id} item={c} depth={depth + 1} onOpen={onOpen} />)}
      {folder && open && !loading && kids.length === 0 && <div style={{ paddingInlineStart: 34 + Math.min(depth, 8) * 12 }} className="h-[22px] flex items-center text-[12px] text-zinc-600">{t('agentWinEmptyDir')}</div>}
    </>
  );
}

/**
 * VS Code "Agents" penceresi: başlıktaki düğmeden yaylanarak açılan tam alan.
 * Sol: yeni oturum, sohbetler, başlangıç adımları, özelleştirme. Orta: karşılama + sohbet (AIAssistant). Sağ: Değişiklikler / Dosyalar.
 * Dar ekranda sol ve sağ şerit çekmece olur.
 */
/** Üst çubuğun ortasındaki Sohbet / Ajan anahtarı: kip AIAssistant'tadır, olaylarla seçilir ve geri bildirilir. */
function ModeSwitch({ hasWorkspace }: { hasWorkspace: boolean }) {
  const [st, setSt] = useState<{ mode: 'ask' | 'agent'; busy: boolean }>({ mode: hasWorkspace ? 'agent' : 'ask', busy: false });
  useEffect(() => {
    const h = (e: Event) => setSt((e as CustomEvent<{ mode: 'ask' | 'agent'; busy: boolean }>).detail);
    window.addEventListener('nova:ai-mode-state', h);
    return () => window.removeEventListener('nova:ai-mode-state', h);
  }, []);
  return (
    <div className="ai-seg app-no-drag grid grid-cols-2 gap-0.5 p-0.5 rounded-lg bg-nv-input/60 w-[min(212px,40vw)] @md:w-[212px]" role="tablist" data-mode={st.mode} aria-label={t('agentWinMode')}>
      {(['ask', 'agent'] as const).map((m) => {
        const locked = m === 'agent' && !hasWorkspace;
        return (
          <button
            key={m} type="button" role="tab" aria-selected={st.mode === m} aria-disabled={locked} aria-label={m === 'ask' ? t('aiModeAsk') : t('aiModeAgent')}
            disabled={(st.busy && st.mode !== m) || locked}
            title={locked ? t('aiAgentNeedsFolder') : undefined}
            onClick={() => window.dispatchEvent(new CustomEvent('nova:ai-mode', { detail: m }))}
            className={`ai-seg-btn h-7 rounded-md text-[12.5px] flex items-center justify-center gap-1.5 motion-press disabled:opacity-50 disabled:cursor-not-allowed ${st.mode === m ? (m === 'agent' ? 'text-indigo-50' : 'text-zinc-50') : 'text-zinc-400 hover:text-zinc-200'}`}
          >
            {m === 'ask' ? <MessageSquare size={13} /> : locked ? <Lock size={12} /> : <Zap size={13} />}<span className="hidden @md:inline truncate">{m === 'ask' ? t('aiModeAsk') : t('aiModeAgent')}</span>
          </button>
        );
      })}
    </div>
  );
}

export function AgentWindow({ children, onClose: onCloseNow, onDock, onOpenMcp, onOpenSettings, rootName, rootPath, changes, files, onOpenFile, standalone, hasWorkspace, git, onRemoteOpened }: Props) {
  const [remoteOpen, setRemoteOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const timer = useRef<number>(0);
  const close = (after?: () => void) => {
    if (closing) return;
    if (standalone) { if (after) after(); else onCloseNow(); return; }
    setClosing(true);
    timer.current = window.setTimeout(() => { onCloseNow(); after?.(); }, 150);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);
  // Başlığın sürükleme bölgesi işletim sistemi düzeyindedir; pencere açıkken kapatılır (bkz. palet)
  useEffect(() => {
    if (standalone) return;
    document.documentElement.setAttribute('data-overlay-open', '');
    return () => document.documentElement.removeAttribute('data-overlay-open');
  }, [standalone]);

  const wide = typeof window === 'undefined' || window.innerWidth >= 1100;
  const [left, setLeft] = useState(() => wide && flag(LEFT_KEY, true));
  const [right, setRight] = useState(() => wide && flag(RIGHT_KEY, true));
  const [tab, setTab] = useState<PaneTab>('changes');
  const [tips, setTips] = useState(() => flag(TIPS_KEY, true));
  const [tipsOpen, setTipsOpen] = useState(true);
  const [seen, setSeen] = useState({ changes: false, files: false });
  // Dar pencerede (<896 px, @4xl altı) şeritler çekmecedir: aynı anda yalnız biri açık olur, seçim yapılınca kapanır
  const narrow = () => typeof window !== 'undefined' && window.innerWidth < 896;
  const afterNav = () => { if (narrow()) { setLeft(false); setRight(false); } };
  const toggleLeft = () => { if (narrow()) setRight(false); setLeft((v) => { save(LEFT_KEY, !v); return !v; }); };
  const toggleRight = () => { if (narrow()) setLeft(false); setRight((v) => { save(RIGHT_KEY, !v); return !v; }); };
  const pickTab = (k: PaneTab) => { if (narrow()) setLeft(false); if (right && tab === k) { setRight(false); save(RIGHT_KEY, false); return; } setTab(k); setRight(true); save(RIGHT_KEY, true); if (k === 'changes' || k === 'files') setSeen((s) => ({ ...s, [k]: true })); };

  const chats = useAgentChats();
  const hasChat = chats.length > 0;
  const shell = String(useSettingValue('defaultShell') || 'powershell');
  const term = useAgentTerminal(rootPath, shell);
  const autos = useSyncExternalStore(subscribeAutomations, getAutomations, getAutomations);
  useAutomationScheduler(hasWorkspace);
  const openChatFromPane = (id: string) => { afterNav(); setView('chat'); window.dispatchEvent(new CustomEvent('nova:ai-open', { detail: id })); };
  const wideTab = tab === 'browser' || tab === 'terminal';
  const servers = useSyncExternalStore(subscribeMcp, getMcpServers, getMcpServers);
  const model = String(useSettingValue('aiAgentModel') || '');
  const autonomy = String(useSettingValue('aiAgentAutonomy') || 'ask');
  const autoLabel = autonomy === 'auto' ? t('agentWinAutoAuto') : autonomy === 'edits' ? t('agentWinAutoEdits') : t('agentWinAutoAsk');
  const [overview, setOverview] = useState(false);
  const [emptyActive, setEmptyActive] = useState(true);
  useEffect(() => {
    const h = (e: Event) => setEmptyActive(!!(e as CustomEvent<{ empty: boolean }>).detail?.empty);
    window.addEventListener('nova:ai-session-state', h);
    return () => window.removeEventListener('nova:ai-session-state', h);
  }, []);
  const showHero = !hasChat || emptyActive;
  const recent = [...chats].filter((c) => c.messages.some((m) => m.text)).sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || b.updatedAt - a.updatedAt).slice(0, 6);
  const [view, setView] = useState<'chat' | 'plugins' | 'auto'>('chat');
  const plugins = useSyncExternalStore(subscribePlugins, getPluginState, getPluginState);
  const pluginOn = allPlugins(plugins).filter((p) => cfgOf(plugins, p.id).enabled).length;

  const runServer = (id: string, state: string) => {
    const api = window.electronAPI?.mcp;
    if (!api) return;
    void (state === 'error' || state === 'ready' ? api.restart(id) : api.start(id)).then(() => refreshMcp()).catch(() => undefined);
  };
  const newChat = () => { afterNav(); setView('chat'); window.dispatchEvent(new CustomEvent('nova:ai-new')); };
  const openChat = (id: string) => { afterNav(); setView('chat'); window.dispatchEvent(new CustomEvent('nova:ai-open', { detail: id })); };

  const steps = [
    { k: 's1', label: t('agentWinStep1'), hint: t('agentWinStep1Hint'), done: hasChat },
    { k: 's2', label: t('agentWinStep2'), hint: t('agentWinStep2Hint'), done: servers.length > 0 },
    { k: 's3', label: t('agentWinStep3'), hint: t('agentWinStep3Hint'), done: seen.changes },
    { k: 's4', label: t('agentWinStep4'), hint: t('agentWinStep4Hint'), done: seen.files },
    { k: 's5', label: t('agentWinStep5'), hint: t('agentWinStep5Hint'), done: !!model },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  const [stepOpen, setStepOpen] = useState(0);

  const iconBtn = 'size-7 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 aria-pressed:bg-white/[0.08] aria-pressed:text-zinc-100 motion-press';
  const navBtn = 'w-full h-7 flex items-center gap-2 px-2 rounded-md text-[13px] text-zinc-300 hover:bg-white/[0.06] motion-press';
  const secTitle = 'px-2 text-[11px] uppercase tracking-wide text-zinc-500 mb-1';

  return (
    <div className={standalone ? 'aw-standalone fixed inset-0' : 'aw-backdrop fixed inset-0 z-[205] app-no-drag pointer-events-none'} data-closing={closing}>
      <div
        role={standalone ? 'main' : 'dialog'}
        aria-modal="false"
        aria-label="Agent Window"
        onMouseDown={(e) => e.stopPropagation()}
        onKeyDown={(e) => { if (e.key === 'Escape' && !e.defaultPrevented && (e.target as HTMLElement).tagName !== 'TEXTAREA') { e.stopPropagation(); close(); } }}
        className={standalone
          ? 'aw-page @container absolute inset-0 flex flex-col bg-nv-side overflow-hidden text-[13px] text-zinc-200'
          : 'aw-panel @container float-card pointer-events-auto absolute flex flex-col rounded-[var(--r-lg)] border border-nv-border bg-nv-side overflow-hidden text-[13px] text-zinc-200'}
      >
        {/* Üst çubuk: solda gezinme, ortada Sohbet/Ajan anahtarı, sağda paneller ve pencere düğmeleri. Yalnız boş dolgular sürüklenir. */}
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center h-10 px-1.5 shrink-0 border-b border-white/[0.08]">
          <div className="flex items-center gap-1 min-w-0 h-full">
            <button type="button" onClick={toggleLeft} title={t('agentWinRail')} aria-label={t('agentWinRail')} aria-pressed={left} className={`${iconBtn} app-no-drag shrink-0`}><PanelLeft size={15} /></button>
            <div className={`flex items-center gap-1.5 flex-1 min-w-0 h-full ps-1 ${standalone ? 'app-drag' : ''}`}>
              <img src="./agent-logo.svg" alt="" width={20} height={20} className="shrink-0 rounded-[5px]" draggable={false} />
              <span className="font-medium text-zinc-100 truncate min-w-0 hidden @xl:inline">Agent Window</span>
            </div>
          </div>
          <div className="px-1.5"><ModeSwitch hasWorkspace={hasWorkspace} /></div>
          <div className="flex items-center justify-end gap-1 min-w-0 h-full">
            <div className={`flex-1 min-w-0 h-full ${standalone ? 'app-drag' : ''}`} />
            {onRemoteOpened && <AgentRemote rootPath={rootPath} onManage={() => setRemoteOpen(true)} />}
            <button type="button" onClick={() => close(onDock)} title={t('agentWinDock')} aria-label={t('agentWinDock')} className={`${iconBtn} app-no-drag shrink-0`}><PanelRight size={15} /></button>
            <button type="button" onClick={toggleRight} title={t('agentWinSide')} aria-label={t('agentWinSide')} aria-pressed={right} className={`${iconBtn} app-no-drag shrink-0`}><FileDiff size={15} /></button>
            {standalone ? <WindowControls /> : <button type="button" onClick={() => close()} title={t('wcClose')} aria-label={t('wcClose')} className={`${iconBtn} shrink-0`}><X size={16} /></button>}
          </div>
        </div>

        <div className="relative flex flex-1 min-h-0">
          <div className="aw-scrim @4xl:hidden absolute inset-0 z-10 bg-black/40" data-show={left || right} onClick={() => { setLeft(false); setRight(false); }} aria-hidden />

          {/* Sol gezinme */}
          <aside
            aria-label={t('agentWinAgent')}
            data-open={left}
            className="aw-rail aw-rail-l absolute inset-y-0 start-0 z-20 @4xl:static @4xl:z-auto w-[min(260px,85%)] @4xl:w-60 shrink-0 border-e border-white/[0.08] bg-nv-side"
          >
           <div className="aw-rail-in h-full w-[260px] max-w-full @4xl:w-60 flex flex-col gap-3 overflow-y-auto overflow-x-hidden p-2">
            {rootName && <div className="aw-in flex items-center gap-1.5 px-2 min-w-0 text-[12px] text-zinc-500" style={stagger(0)} title={rootPath}><FolderOpen size={13} className="shrink-0" /><span className="truncate">{rootName}</span></div>}
            <button type="button" onClick={newChat} className="aw-in w-full h-8 flex items-center gap-2 px-2 rounded-md text-[13px] text-zinc-100 hover:bg-white/[0.08] motion-press" style={stagger(0)}>
              <Plus size={15} />{t('agentWinNew')}
            </button>

            <div className="aw-in" style={stagger(1)}>
                <button type="button" onClick={() => { afterNav(); setView((v) => (v === 'auto' ? 'chat' : 'auto')); }} aria-pressed={view === 'auto'} className={`${navBtn} ${view === 'auto' ? 'bg-white/[0.08] text-zinc-100' : ''}`}>
                  <Timer size={14} className={view === 'auto' ? 'text-indigo-300' : 'text-zinc-500'} /><span className="flex-1 truncate text-start">{t('agentWinAutomations')}</span>{autos.list.some((a) => a.enabled) && <span className="text-[11px] px-1.5 rounded-full bg-indigo-500/25 text-indigo-100">{autos.list.filter((a) => a.enabled).length}</span>}
                </button>
            </div>

            <section className="aw-in min-h-0" style={stagger(1)}>
              <div className={secTitle}>{t('agentWinChats')}</div>
              {!hasChat && <div className="px-2 text-[12px] text-zinc-500">{t('agentWinChatsNone')}</div>}
              <ul className="space-y-0.5 max-h-56 overflow-y-auto">
                {chats.slice(0, 30).map((s, i) => (
                  <li key={s.id} className="aw-in" style={stagger(i + 2)}>
                    <button type="button" onClick={() => openChat(s.id)} title={s.title} className={navBtn}>
                      <MessageSquare size={13} className="shrink-0 text-zinc-500" /><span className="truncate">{s.title || t('agentWinUntitled')}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>

            <span className="flex-1" />

            {tips && (
              <section className="aw-in rounded-md border border-white/[0.08] bg-white/[0.02]" style={stagger(3)}>
                <div className="flex items-center gap-1 h-8 ps-2 pe-1">
                  <button type="button" onClick={() => setTipsOpen((o) => !o)} aria-expanded={tipsOpen} className="flex items-center gap-1.5 flex-1 min-w-0 text-start text-[12px] text-zinc-200 motion-press">
                    {tipsOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} className="rtl:rotate-180" />}
                    <span className="truncate">{t('agentWinTips')}</span>
                    <span className="text-zinc-500 shrink-0">{doneCount} / {steps.length}</span>
                  </button>
                  <button type="button" onClick={() => { setTips(false); save(TIPS_KEY, false); }} title={t('agentWinTipsHide')} aria-label={t('agentWinTipsHide')} className="size-6 flex items-center justify-center rounded text-zinc-500 hover:bg-white/10 hover:text-zinc-200 motion-press"><X size={13} /></button>
                </div>
                {tipsOpen && (
                  <ul className="px-2 pb-2 space-y-0.5">
                    {steps.map((s, i) => (
                      <li key={s.k}>
                        <button type="button" onClick={() => setStepOpen(i)} className="w-full flex items-center gap-2 h-7 text-start text-[12.5px] text-zinc-200 hover:text-white motion-press">
                          {s.done ? <Check size={14} className="shrink-0 text-emerald-400" /> : <Circle size={14} className="shrink-0 text-zinc-500" />}
                          <span className={`truncate ${s.done ? 'text-zinc-500 line-through' : ''}`}>{s.label}</span>
                        </button>
                        {stepOpen === i && <p className="aw-in ps-6 pb-1.5 text-[12px] leading-snug text-zinc-500">{s.hint}</p>}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}

            <section className="aw-in" style={stagger(4)}>
              <div className={secTitle}>{t('agentWinCustom')}</div>
              <button type="button" onClick={() => setOverview((o) => !o)} aria-expanded={overview} className={navBtn}><SlidersHorizontal size={14} className="text-zinc-500" />{t('agentWinOverview')}</button>
              {overview && (
                <div className="aw-in mx-2 mb-1 mt-0.5 space-y-1.5 text-[12px]">
                  <div><div className="text-zinc-500">{t('agentWinModel')}</div><div className="truncate text-zinc-200" title={model}>{model || '—'}</div></div>
                  <div><div className="text-zinc-500">{t('agentWinAutonomy')}</div><div className="text-zinc-200">{autoLabel}</div></div>
                  <p className="flex items-start gap-1.5 text-zinc-500"><ShieldCheck size={12} className="mt-0.5 shrink-0 text-emerald-400" />{t('agentWinLocal')}</p>
                </div>
              )}
              <button type="button" onClick={() => { afterNav(); setView((v) => (v === 'plugins' ? 'chat' : 'plugins')); }} aria-pressed={view === 'plugins'} className={`${navBtn} ${view === 'plugins' ? 'bg-white/[0.08] text-zinc-100' : ''}`}>
                <Puzzle size={14} className={view === 'plugins' ? 'text-indigo-300' : 'text-zinc-500'} /><span className="flex-1 truncate text-start">{t('agentWinPlugins')}</span>{pluginOn > 0 && <span className="text-[11px] px-1.5 rounded-full bg-indigo-500/25 text-indigo-100">{pluginOn}</span>}
              </button>
              <div className={`${navBtn} cursor-default hover:bg-transparent`}><PlugZap size={14} className="text-zinc-500" /><span className="flex-1 truncate">{t('agentWinMcp')}</span><span className="text-[11px] text-zinc-500">{servers.length}</span></div>
              {(!mcpAvailable() || servers.length === 0) && <div className="ps-8 pe-2 pb-1 text-[12px] text-zinc-500">{t('agentWinMcpNone')}</div>}
              <ul className="space-y-0.5">
                {servers.map((s) => (
                  <li key={s.id} className="flex items-center gap-2 h-7 ps-8 pe-1 rounded-md hover:bg-white/[0.06]">
                    <span className={`size-2 rounded-full shrink-0 ${DOT[s.state] ?? DOT.stopped}`} aria-hidden />
                    <span className="truncate min-w-0 flex-1 text-[12.5px]" title={s.error || s.name}>{s.name}</span>
                    {s.state === 'ready' && <span className="text-[11px] text-zinc-500 shrink-0">{t('agentWinTools').replace('{n}', String(s.tools.length))}</span>}
                    {!s.disabled && s.trusted && s.state !== 'starting' && (
                      <button type="button" onClick={() => runServer(s.id, s.state)} title={s.state === 'stopped' ? t('agentWinStart') : t('agentWinRestart')} aria-label={s.state === 'stopped' ? t('agentWinStart') : t('agentWinRestart')} className="size-6 shrink-0 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press">
                        {s.state === 'stopped' ? <Play size={12} /> : <RotateCw size={12} />}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
              <button type="button" onClick={() => close(onOpenMcp)} className={navBtn}><Settings size={14} className="text-zinc-500" />{t('agentWinMcpManage')}</button>
              <button type="button" onClick={() => close(onOpenSettings)} className={navBtn}><Settings size={14} className="text-zinc-500" />{t('agentWinSettings')}</button>
            </section>
           </div>
          </aside>

          {/* Orta: karşılama + sohbet */}
          <main className="aw-main flex-1 min-w-0 min-h-0 flex flex-col">
            {view === 'plugins' && <div className="aw-view flex-1 min-h-0 flex flex-col"><AgentPlugins root={rootPath} onClose={() => setView('chat')} /></div>}
            {view === 'auto' && (
              <div className="aw-view flex-1 min-h-0 flex flex-col">
                <div className="flex items-center h-10 ps-4 pe-2 shrink-0 border-b border-white/[0.08]"><Timer size={15} className="text-zinc-400" /><h2 className="ms-2 flex-1 truncate text-[13px] font-medium text-zinc-100">{t('agentWinAutomations')}</h2><button type="button" onClick={() => setView('chat')} title={t('wcClose')} aria-label={t('wcClose')} className={iconBtn}><X size={15} /></button></div>
                <div className="flex-1 min-h-0 overflow-y-auto"><div className="mx-auto w-full max-w-[640px]"><AutomationsPane hasWorkspace={hasWorkspace} /></div></div>
              </div>
            )}
            <div className={`flex-1 min-h-0 flex-col ${view !== 'chat' ? 'hidden' : 'flex'}`}>
            {showHero && (
              <div className="aw-hero flex-1 min-h-0 flex flex-col items-center justify-center gap-5 px-4 overflow-y-auto">
                <img src="./agent-logo.svg" alt="" width={52} height={52} className="aw-in aw-logo rounded-2xl" style={stagger(0)} draggable={false} />
                <h2 className="aw-in text-[24px] font-semibold text-zinc-100 text-center" style={stagger(1)}>{t('agentWinCook')}</h2>
                {recent.length > 0 && (
                  <section className="w-full max-w-[760px]" aria-label={t('agentWinChats')}>
                    <div className="aw-in px-1 mb-2 text-[11px] uppercase tracking-wide text-zinc-500" style={stagger(2)}>{t('agentWinChats')}</div>
                    <ul className="grid grid-cols-1 @xl:grid-cols-2 @4xl:grid-cols-3 gap-2">
                      {recent.map((c, i) => (
                        <li key={c.id} className="aw-in" style={stagger(i + 3)}>
                          <button type="button" onClick={() => openChat(c.id)} title={c.title} className="aw-chat-card w-full h-[68px] flex flex-col justify-center gap-1 px-3 rounded-lg border border-white/[0.1] bg-white/[0.02] text-start">
                            <span className="flex items-center gap-1.5 min-w-0 text-[13px] text-zinc-100"><MessageSquare size={13} className="shrink-0 text-indigo-300" /><span className="truncate">{c.title || t('agentWinUntitled')}</span></span>
                            <span className="text-[11.5px] text-zinc-500 truncate">{relativeTime(c.updatedAt, getUiLang())}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </div>
            )}
            <div className={showHero ? 'shrink-0 h-[min(46%,380px)] min-h-[230px] flex flex-col w-full max-w-[860px] mx-auto' : 'flex-1 min-h-0 flex flex-col'}>{children}</div>
            </div>
          </main>

          {/* Sağ panel: Değişiklikler / Dosyalar */}
          <aside
            aria-label={t('agentWinSide')}
            data-open={right}
            className={`aw-rail aw-rail-r absolute inset-y-0 end-11 z-20 @4xl:static @4xl:z-auto w-[min(320px,88%)] ${wideTab ? '@4xl:w-[26rem] @6xl:w-[32rem]' : '@4xl:w-72 @6xl:w-80'} min-w-0 shrink-0 border-s border-white/[0.08] bg-nv-side`}
          >
            <div className={`aw-rail-in h-full w-[320px] max-w-full ${wideTab ? '@4xl:w-[26rem] @6xl:w-[32rem]' : '@4xl:w-72 @6xl:w-80'} flex flex-col`}>
              <div className="flex items-center h-9 px-3 shrink-0 border-b border-white/[0.08] text-[12.5px] font-medium text-zinc-100"><span className="truncate">{PANES.find((x) => x.k === tab)?.label()}</span></div>
              <div className={`flex-1 min-h-0 min-w-0 ${wideTab ? 'overflow-hidden' : 'overflow-y-auto overflow-x-hidden py-1'}`} role="tabpanel">
                {tab === 'plan' && <PlanPane chats={chats} onOpenFile={(p) => { afterNav(); onOpenFile(p); }} onOpenChat={openChatFromPane} />}
                {tab === 'done' && <DonePane chats={chats} onOpenFile={(p) => { afterNav(); onOpenFile(p); }} onOpenChat={openChatFromPane} />}
                {tab === 'browser' && <BrowserPane suggested={term.url} />}
                {tab === 'terminal' && <TerminalPane root={rootPath} term={term} />}
                {tab === 'changes' && <ChangesPane changes={changes} git={git} root={rootPath} onOpenFile={(p) => { afterNav(); onOpenFile(p); }} />}
                {tab === 'files' && (
                  files.length === 0
                    ? <div className="px-3 py-2 text-[12px] text-zinc-500">{t('agentWinNeedFolder')}</div>
                    : <>
                      <div className="flex items-center gap-1.5 h-[22px] px-2 text-[13px] text-zinc-100 font-medium"><FolderOpen size={13} className="text-zinc-500" /><span className="truncate">{rootName}</span></div>
                      {files.map((f) => <FileRow key={f.id} item={f} depth={1} onOpen={(p) => { afterNav(); onOpenFile(p); }} />)}
                    </>
                )}
              </div>
            </div>
          </aside>

          {/* Sağ panelin yanında ayrı küçük simge listesi */}
          <nav role="tablist" aria-orientation="vertical" aria-label={t('agentWinSide')} className="relative z-30 w-11 shrink-0 flex flex-col items-center gap-1 py-1.5 border-s border-white/[0.08] bg-nv-side">
            {PANES.map(({ k, Icon, label }) => {
              const n = k === 'changes' ? changes.length : 0;
              return (
                <button key={k} type="button" role="tab" aria-selected={right && tab === k} aria-label={label()} title={label()} onClick={() => pickTab(k)} className={`relative size-8 flex items-center justify-center rounded motion-press ${right && tab === k ? 'bg-white/[0.08] text-zinc-100' : 'text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-200'}`}>
                  <Icon size={16} />{n > 0 && <span className="absolute -top-0.5 -end-0.5 min-w-4 h-4 px-1 rounded-full bg-indigo-500 text-[10px] leading-4 text-center text-white">{n}</span>}
                </button>
              );
            })}
          </nav>
        </div>
      </div>
      {remoteOpen && onRemoteOpened && (
        <Suspense fallback={null}>
          <RemoteDialog onClose={() => setRemoteOpen(false)} onOpened={(r) => { setRemoteOpen(false); onRemoteOpened(r); }} />
        </Suspense>
      )}
    </div>
  );
}
