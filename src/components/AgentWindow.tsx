import { setActiveRepo } from '../services/agentActiveRepo';
import { signInErrorKey } from '../services/mcpSignInError';
import type { ConnectorsTextKey } from '../i18n/uiTextConnectors';
import { Fragment, lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import {
  Check, CheckCircle2, LayoutDashboard, ChevronDown, ChevronRight, Circle, Loader2, FileDiff, Files, Folder, FolderGit2, FolderOpen, Globe, ListChecks, MessageSquare, PanelLeft, PanelRight, PanelRightOpen, Play, Plus, PlugZap,
  RotateCw, Settings, ShieldCheck, SlidersHorizontal, SquareTerminal, Timer, Trash2, X,
} from 'lucide-react';
import { WindowControls } from './WindowControls';
import { FileTypeIcon } from './FileTypeIcon';
import { GithubProfileButton } from './GithubProfile';
import { AgentRepoPane, clearRepoPaneMemo } from './AgentRepoPane';
import { AgentBoardPane } from './AgentBoardPane';
import { activeRunCount, useAgentRuns } from '../services/agentRuns';
import '../i18n/uiTextAgentBoard';
import { useResizableWidth } from '../services/useResizableWidth';
import { absOf, AgentFileView, type ViewTab } from './AgentFileView';
import { TerminalDock } from './AgentTerminal';
import { useAgentTerminals } from '../services/agentTerminals';
import { AutomationsPane, BrowserPane, ChangesPane, DonePane, PlanPane, type GitSummary } from './AgentSidePanes';
import { countFinishedTools, useAutomationScheduler } from '../services/agentPaneUtils';
import { AgentRemote } from './AgentRemote';
import { RailSection } from './RailSection';
import { PaneSwitcher } from './PaneSwitcher';
import { CATS, type Cat } from './customizationCats';
import { useCustomCounts, useScan } from '../services/useCustomizations';
const RemoteDialog = lazy(() => import('./RemoteDialog').then((m) => ({ default: m.RemoteDialog })));
const GithubProfileWindow = lazy(() => import('./GithubProfileWindow').then((m) => ({ default: m.GithubProfileWindow })));
const McpWindow = lazy(() => import('./McpWindow').then((m) => ({ default: m.McpWindow })));
const CustomizationsWindow = lazy(() => import('./CustomizationsWindow').then((m) => ({ default: m.CustomizationsWindow })));
import { getAutomations, subscribeAutomations } from '../services/agentAutomations';
import { ConnectorsIcon } from './ConnectorsIcon';
import { t, type TextKey } from '../i18n/uiText';
import '../i18n/uiTextMcp';
import '../i18n/uiTextAgentWin';
import '../i18n/uiTextCustom';
import '../i18n/uiTextAi';
import '../i18n/uiTextConnectors';
import { useSettingValue } from '../services/SettingsContext';
import { getMcpServers, refreshMcp, subscribeMcp, mcpAvailable } from '../services/mcpStore';
import { isMcpLinked, mcpDotState } from '../services/mcpSummary';
import { isNotConnected, isRemovable, removeMcpServers } from '../services/mcpRemove';
import { McpBrandMark } from './McpBrandMark';
import { mcpDisplayName } from '../services/connectorCatalog';
import { loadSessions, type AiSession } from '../services/aiClient';
import type { FileItem, GitFile } from '../types';

interface Props {
  /** Ajan sohbeti (AIAssistant); pencere çerçeveyi, yan gezintiyi ve sağ paneli sağlar. */
  children: ReactNode;
  onClose: () => void;
  /** Yan panele al: pencere kapanır, sağ panelde açılır. */
  onDock: () => void;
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
  /** Commit/push/sahneleme sonrası git durumunu yenile (ayrı pencerede ve editörde). */
  onGitChanged?: () => void;
  onRemoteOpened?: (r: { rootPath: string; rootName: string; trusted?: boolean; remote?: { hostId: string; name: string }; tree: FileItem[] }) => void;
  /** Editörde açık etkin dosya: terminal menüsündeki "Etkin dosyayı çalıştır" için. Ayrı Agent Window'da verilmez (satır pasif görünür). */
  runTarget?: { path: string; language?: string } | null;
}

const DOT = { ready: 'bg-emerald-500', starting: 'bg-amber-400', auth: 'bg-amber-400', error: 'bg-rose-500', stopped: 'bg-zinc-600' } as const;
const LEFT_KEY = 'nova.agentWin.left';
const RIGHT_KEY = 'nova.agentWin.right';
const TIPS_KEY = 'nova.agentWin.tips';
const VW_KEY = 'nova.agentWin.viewerW';
const VW_MIN = 320;
const VW_MAX = 1400;
const RW_KEY = 'nova.agentWin.sideW';
const RW_MAX = 640;
const MORE_KEY = 'nova.agentWin.moreOpen';
const MCP_KEY = 'nova.agentWin.mcpOpen';
const flag = (k: string, d: boolean) => { try { const v = localStorage.getItem(k); return v === null ? d : v === '1'; } catch { return d; } };
/** Seçili GitHub deposu klasör gibi kalıcıdır (yalnız `sahip/depo` adı yerelde; içerik/token yok). */
const REPO_KEY = 'nova.agentWin.repo';
const loadRepo = () => { try { const v = localStorage.getItem(REPO_KEY) ?? ''; return /^[\w.-]+\/[\w.-]+$/.test(v) ? v : ''; } catch { return ''; } };
const saveRepo = (v: string) => { try { if (v) localStorage.setItem(REPO_KEY, v); else localStorage.removeItem(REPO_KEY); } catch { /* depolama kapalı */ } };
const save = (k: string, v: boolean) => { try { localStorage.setItem(k, v ? '1' : '0'); } catch { /* depolama kapalı */ } };
type PaneTab = 'plan' | 'board' | 'changes' | 'files' | 'browser';
const PANES: { k: PaneTab; Icon: typeof ListChecks; label: () => string }[] = [
  { k: 'plan', Icon: ListChecks, label: () => t('agentWinPlan') },
  { k: 'board', Icon: LayoutDashboard, label: () => t('abTitle' as TextKey) },
  { k: 'changes', Icon: FileDiff, label: () => t('agentWinChanges') },
  { k: 'files', Icon: Files, label: () => t('agentWinFiles') },
  { k: 'browser', Icon: Globe, label: () => t('agentWinBrowser') },
];
/** Sohbetleri son güncelleme gününe göre gruplar (Bugün / Dün / Bu hafta / Daha eski); sıra korunur, boş grup yok. */
function groupChats(list: AiSession[]): { k: string; label: string; items: AiSession[] }[] {
  const d0 = new Date(); d0.setHours(0, 0, 0, 0);
  const day = d0.getTime();
  const defs = [
    { k: 'today', label: t('aiGroupToday'), min: day },
    { k: 'yesterday', label: t('aiGroupYesterday'), min: day - 86_400_000 },
    { k: 'week', label: t('aiGroupWeek'), min: day - 6 * 86_400_000 },
    { k: 'older', label: t('aiGroupOlder'), min: -Infinity },
  ];
  const out = defs.map((g) => ({ k: g.k, label: g.label, items: [] as AiSession[] }));
  for (const s of list.slice(0, 30)) {
    const i = defs.findIndex((g) => s.updatedAt >= g.min);
    out[i < 0 ? out.length - 1 : i].items.push(s);
  }
  return out.filter((g) => g.items.length > 0);
}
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
export function AgentWindow({ children, onClose: onCloseNow, onDock, onOpenSettings, rootName, rootPath, changes, files, onOpenFile, standalone, hasWorkspace, git, onRemoteOpened, onGitChanged, runTarget }: Props) {
  const [remoteOpen, setRemoteOpen] = useState(false);
  const [custOpen, setCustOpen] = useState(false);
  const [mcpOpen, setMcpOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mcpListOpen, setMcpListOpen] = useState(() => flag(MCP_KEY, true));
  const [custCat, setCustCat] = useState<Cat>('overview');
  const [moreOpen, setMoreOpen] = useState(() => flag(MORE_KEY, false));
  const [warm, setWarm] = useState(false); // 'Daha fazla' üzerine gelince taramayı önceden başlat (açılış gecikmesi olmasın)
  useEffect(() => { const h = () => setRemoteOpen(true); window.addEventListener('nova:open-remote', h); return () => window.removeEventListener('nova:open-remote', h); }, []);
  useEffect(() => { const h = () => setProfileOpen(true); window.addEventListener('nova:open-github-profile', h); return () => window.removeEventListener('nova:open-github-profile', h); }, []);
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
  const agentRuns = useAgentRuns();
  // GitHub deposuna klonlamadan gözat: sağ panel depo görünümüne geçer (klasör yapısı + son commit'ler); sekme seçilince kapanır
  const [repoView, setRepoView] = useState(loadRepo);
  const mountedAt = useRef(Date.now());
  // Alt terminal: üst çubuktaki düğmeyle aşağı doğru açılır; bir kez açılınca oturum bağlı kalır
  const [termOpen, setTermOpen] = useState(() => flag('nova.aw.term', false));
  const [termSeen, setTermSeen] = useState(termOpen);
  const toggleTerm = () => setTermOpen((v) => { save('nova.aw.term', !v); if (!v) setTermSeen(true); return !v; });
  // Terminal konumu: altta (varsayılan) ya da sağ yan sütunda (yana genişler); seçim hatırlanır
  const [termSide, setTermSide] = useState(() => flag('nova.aw.term.side', false));
  const toggleTermSide = () => setTermSide((v) => { save('nova.aw.term.side', !v); return !v; });
  useEffect(() => clearRepoPaneMemo, []); // pencere kapanınca açık klasör kaydı silinir
  const prevRoot = useRef(rootPath);
  useEffect(() => {
    if (prevRoot.current === rootPath) return;
    prevRoot.current = rootPath;
    // Açılışta geri yüklenen klasör, kullanıcının son seçtiği depoyu ezmez; sonradan klasör açılırsa depo yerine klasör gelir
    if (rootPath && Date.now() - mountedAt.current > 2500) setRepoView('');
    if (rootPath) { setTab('files'); setRight(true); save(RIGHT_KEY, true); setSeen((v) => ({ ...v, files: true })); }
  }, [rootPath]);
  const [tips, setTips] = useState(() => flag(TIPS_KEY, true));
  const [tipsOpen, setTipsOpen] = useState(true);
  const [seen, setSeen] = useState({ changes: false, files: false });
  // Dar pencerede (<896 px, @4xl altı) şeritler çekmecedir: aynı anda yalnız biri açık olur, seçim yapılınca kapanır
  const narrow = () => typeof window !== 'undefined' && window.innerWidth < 896;
  const afterNav = () => { if (narrow()) { setLeft(false); setRight(false); } };
  // Dosya/fark görüntüleyici: editöre gitmeden sağ panelin alt bölmesinde salt okunur sekmeler (kalıcı değil)
  const [vtabs, setVtabs] = useState<ViewTab[]>([]);
  const [vact, setVact] = useState('');
  const [vnonce, setVnonce] = useState(0);
  const openView = (p: string) => {
    if (!p) return;
    const abs = absOf(rootPath, p);
    const norm = abs.replace(/\\/g, '/').toLowerCase();
    const c = changes.find((x) => norm.endsWith('/' + x.path.toLowerCase()));
    const changed = !!c && !c.untracked && !c.conflict;
    const staged = !!c && !!c.index && !c.worktree;
    if (narrow()) setLeft(false);
    setVtabs((v) => (v.some((x) => x.path === abs) ? v.map((x) => (x.path === abs ? { ...x, changed, staged } : x)) : [...v, { path: abs, mode: changed ? 'diff' : 'file', staged, changed }]));
    if (narrow()) setRight(false);
    setVact(abs); setVnonce((n) => n + 1);
  };
  // GitHub deposundaki dosya: klonlamadan, aynı görüntüleyicide (sekme, bölme, boyutlandırma) salt okunur açılır
  const openRemote = (fullName: string, p: string) => {
    const key = `github://${fullName}/${p}`;
    if (narrow()) setRight(false);
    setVtabs((v) => (v.some((x) => x.path === key) ? v : [...v, { path: key, mode: 'file', staged: false, changed: false, remote: { fullName, path: p } }]));
    setVact(key); setVnonce((n) => n + 1);
  };
  // Yan sütun genişlikleri: sol kenar tutamağıyla ayarlanır, kalıcıdır, üst sınırı vardır (bkz. useResizableWidth)
  const bodyRef = useRef<HTMLDivElement>(null);
  const vres = useResizableWidth({ storageKey: VW_KEY, min: VW_MIN, cap: VW_MAX, bodyRef });
  // Sağ panel kapanınca önizleme boşalan yeri devralır (genişler); panel açılınca eski genişliğine döner.
  // Son oturmuş genişlikler açıkken ölçülür (kapanma animasyonu sırasındaki ara değerler yok sayılır).
  const sideEl = useRef<HTMLElement | null>(null);
  const viewEl = useRef<HTMLElement | null>(null);
  const leftEl = useRef<HTMLElement | null>(null);
  const settled = useRef({ side: 0, view: 0, left: 0 });
  useEffect(() => {
    // Ölçüm animasyon bitince yapılır: geçiş sırasındaki ara genişlikler taban sayılırsa sonraki açılış/kapanışta görünüm yanlış boyuta atlar.
    let timer = 0;
    const read = () => {
      const sd = sideEl.current; const vw2 = viewEl.current; const lf = leftEl.current;
      if (sd && sd.dataset.open === 'true') settled.current.side = sd.getBoundingClientRect().width;
      if (lf && lf.dataset.open === 'true') settled.current.left = lf.getBoundingClientRect().width;
      // Taban genişlik: sağ panel açıkken ve görünüm büyütülmemişken ölçülür (sol şerit açık olmak zorunda değil)
      if (vw2 && vw2.dataset.open === 'true' && vw2.dataset.grown !== 'true' && sd?.dataset.open === 'true' && vw2.dataset.drag !== 'true') settled.current.view = vw2.getBoundingClientRect().width;
    };
    const ro = new ResizeObserver(() => { window.clearTimeout(timer); timer = window.setTimeout(read, 360); });
    if (sideEl.current) ro.observe(sideEl.current);
    if (viewEl.current) ro.observe(viewEl.current);
    if (leftEl.current) ro.observe(leftEl.current);
    return () => { window.clearTimeout(timer); ro.disconnect(); };
  }, []);
  const rres = useResizableWidth({ storageKey: RW_KEY, min: tab === 'browser' ? 320 : 224, cap: RW_MAX, bodyRef });
  // Sol gezinme kapanınca da görüntüleyici boşalan yeri devralır (sağ panel kapanışıyla birikir)
  const grow = vtabs.length > 0 ? (!right && settled.current.side > 0 ? settled.current.side + 8 : 0) + (!left && settled.current.left > 0 ? settled.current.left : 0) : 0;
  const vBase = vres.width ?? (grow > 0 && settled.current.view > 0 ? Math.round(settled.current.view) : null);
  const vShown = vBase === null ? null : Math.round(Math.min(vBase + grow, Math.max(vres.max, vBase)));
  const closeAllViews = () => { setVtabs([]); setVact(''); };
  const closeView = (p: string) => setVtabs((v) => { const n = v.filter((x) => x.path !== p); if (vact === p) setVact(n[n.length - 1]?.path ?? ''); return n; });
  useEffect(() => {
    const h = (e: Event) => { const p = (e as CustomEvent<string>).detail; if (typeof p === 'string') openView(p); };
    window.addEventListener('nova:aw-view', h);
    return () => window.removeEventListener('nova:aw-view', h);
  });
  useEffect(() => { setActiveRepo(repoView); saveRepo(repoView); return () => setActiveRepo(''); }, [repoView]);
  const toggleLeft = () => { if (narrow()) setRight(false); setLeft((v) => { save(LEFT_KEY, !v); return !v; }); };
  const toggleRight = () => { if (narrow()) setLeft(false); setRight((v) => { save(RIGHT_KEY, !v); return !v; }); };
  useEffect(() => {
    const h = (e: Event) => { const f = (e as CustomEvent<string>).detail; if (typeof f === 'string' && f) { if (narrow()) setLeft(false); setRepoView(f); setTab('files'); setRight(true); save(RIGHT_KEY, true); } };
    window.addEventListener('nova:aw-repo', h);
    return () => window.removeEventListener('nova:aw-repo', h);
  }, []);
  const pickTab = (k: PaneTab) => { if (narrow()) setLeft(false); if (right && tab === k) { setRight(false); save(RIGHT_KEY, false); return; } setTab(k); setRight(true); save(RIGHT_KEY, true); if (k === 'changes' || k === 'files') setSeen((s) => ({ ...s, [k]: true })); };

  const { scan, busy: scanBusy, refresh: refreshScan } = useScan(rootPath, files, moreOpen || custOpen || warm);
  const custCounts = useCustomCounts(scan);
  // Çok olan üstte; eşitlikte sabit sıra korunur (Array.sort kararlıdır)
  const moreCats = CATS.filter((c) => c.k !== 'overview').sort((a, b) => custCounts[b.k] - custCounts[a.k]);
  const custGo = (k: Cat) => { afterNav(); setCustCat(k); setCustOpen(true); };
  const chats = useAgentChats();
  const hasChat = chats.length > 0;
  const shell = String(useSettingValue('defaultShell') || 'powershell');
  const term = useAgentTerminals(rootPath, shell, useSettingValue('terminalShellIntegration') === true);
  const [termMax, setTermMax] = useState(false);
  const autos = useSyncExternalStore(subscribeAutomations, getAutomations, getAutomations);
  useAutomationScheduler(hasWorkspace);
  const openChatFromPane = (id: string) => { afterNav(); setView('chat'); window.dispatchEvent(new CustomEvent('nova:ai-open', { detail: id })); };
  const wideTab = tab === 'browser';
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
  const [view, setView] = useState<'chat' | 'auto'>('chat');
  const connOn = servers.filter((s) => s.source === 'user' && isMcpLinked(s)).length;

  const runServer = (id: string, state: string) => {
    const api = window.electronAPI?.mcp;
    if (!api) return;
    void (state === 'error' || state === 'ready' ? api.restart(id) : api.start(id)).then(() => refreshMcp()).catch(() => undefined);
  };
  const [signing, setSigning] = useState<Record<string, boolean>>({});
  const [signErr, setSignErr] = useState<Record<string, string>>({});
  const signIn = (id: string) => {
    const api = window.electronAPI?.mcp;
    if (!api || signing[id]) return;
    setSigning((m) => ({ ...m, [id]: true }));
    setSignErr((m) => { const c = { ...m }; delete c[id]; return c; });
    void api.login(id).then((r) => { if (!r.ok) setSignErr((m) => ({ ...m, [id]: signInErrorKey(r.error) })); }).catch(() => setSignErr((m) => ({ ...m, [id]: 'cnSignInFail' }))).then(() => refreshMcp()).catch(() => undefined).finally(() => setSigning((m) => { const c = { ...m }; delete c[id]; return c; }));
  };
  // Listeden kaldırma: tek tık "emin misin" durumuna alır, ikinci tık siler (yalnız kullanıcı yapılandırmasındaki sunucular)
  const tm = (k: string) => t(k as TextKey);
  const [rmArm, setRmArm] = useState<string | null>(null);
  const [rmBusy, setRmBusy] = useState(false);
  const [rmAll, setRmAll] = useState(false);
  const removeOne = (s: (typeof servers)[number]) => {
    if (rmBusy) return;
    setRmArm(null); setRmBusy(true);
    void removeMcpServers([s]).catch(() => 0).finally(() => setRmBusy(false));
  };
  const removeOff = () => {
    const list = servers.filter((s) => isRemovable(s) && isNotConnected(s));
    setRmAll(false);
    if (rmBusy || list.length === 0) return;
    setRmBusy(true);
    void removeMcpServers(list).catch(() => 0).finally(() => setRmBusy(false));
  };
  const offCount = servers.filter((s) => isRemovable(s) && isNotConnected(s)).length;
  const newChat = () => { afterNav(); setView('chat'); window.dispatchEvent(new CustomEvent('nova:ai-new')); };
  const openChat = (id: string) => { afterNav(); setView('chat'); window.dispatchEvent(new CustomEvent('nova:ai-open', { detail: id })); };

  const steps = [
    { k: 's1', label: t('agentWinStep1'), hint: t('agentWinStep1Hint'), done: hasChat },
    { k: 's2', label: t('agentWinStep2'), hint: t('agentWinStep2Hint'), done: servers.some((s) => isMcpLinked(s)) },
    { k: 's3', label: t('agentWinStep3'), hint: t('agentWinStep3Hint'), done: seen.changes },
    { k: 's4', label: t('agentWinStep4'), hint: t('agentWinStep4Hint'), done: seen.files },
    { k: 's5', label: t('agentWinStep5'), hint: t('agentWinStep5Hint'), done: !!model },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  const [stepOpen, setStepOpen] = useState(0);

  const iconBtn = 'size-7 flex items-center justify-center rounded-lg text-zinc-400 hover:bg-white/10 hover:text-zinc-100 aria-pressed:bg-white/[0.08] aria-pressed:text-zinc-100 motion-press';
  const navBtn = 'w-full h-7 flex items-center gap-2 px-2 rounded-lg text-[13px] text-zinc-300 hover:bg-white/[0.06] motion-press';
  const secTitle = 'px-2 text-[11px] uppercase tracking-wide text-zinc-500 mb-1';

  return (
    <div className={standalone ? 'aw-standalone fixed inset-0' : 'aw-backdrop fixed inset-0 z-[205] app-no-drag pointer-events-none'} data-closing={closing}>
      <div
        role={standalone ? 'main' : 'dialog'}
        aria-modal="false"
        aria-label={t('agentWinName')}
        onMouseDown={(e) => e.stopPropagation()}
        onKeyDown={(e) => { if (e.key === 'Escape' && !e.defaultPrevented && (e.target as HTMLElement).tagName !== 'TEXTAREA') { e.stopPropagation(); close(); } }}
        className={standalone
          ? 'aw-page aw-shell @container absolute inset-0 flex flex-col overflow-hidden text-[13px] text-zinc-200'
          : 'aw-panel aw-shell @container float-card pointer-events-auto absolute flex flex-col rounded-[var(--aw-r-outer)] border border-nv-border overflow-hidden text-[13px] text-zinc-200'}
      >
        {/* Üst çubuk: solda gezinme, sağda paneller ve pencere düğmeleri. Yalnız boş dolgular sürüklenir. */}
        <div className="flex items-center h-11 px-2 shrink-0">
          <div className="flex items-center gap-1 flex-1 min-w-0 h-full">
            <button type="button" onClick={toggleLeft} title={t('agentWinRail')} aria-label={t('agentWinRail')} aria-pressed={left} className={`${iconBtn} app-no-drag shrink-0`}><PanelLeft size={15} /></button>
            <div className={`flex items-center gap-1.5 flex-1 min-w-0 h-full ps-1 ${standalone ? 'app-drag' : ''}`}>
              <img src="./agent-logo.svg" alt="" width={20} height={20} className="shrink-0 rounded-[5px]" draggable={false} />
              <span className="font-medium text-zinc-100 truncate min-w-0 hidden @xl:inline">{t('agentWinName')}</span>
            </div>
          </div>
          <div className="flex items-center justify-end gap-1 flex-1 min-w-0 h-full">
            <div className={`flex-1 min-w-0 h-full ${standalone ? 'app-drag' : ''}`} />
            <GithubProfileButton onOpen={() => setProfileOpen(true)} />
            {onRemoteOpened && <AgentRemote rootPath={rootPath} onManage={() => setRemoteOpen(true)} />}
            {/* Ayrı pencerede "yan panele al" pencereyi kapatır; orada yalnız sağ yan çubuğu aç/kapat düğmesi kalır */}
            {!standalone && <button type="button" onClick={() => close(onDock)} title={t('agentWinDock')} aria-label={t('agentWinDock')} className={`${iconBtn} app-no-drag shrink-0`}><PanelRight size={15} /></button>}
            <button type="button" onClick={toggleTerm} title={t('agentWinTerminal')} aria-label={t('agentWinTerminal')} aria-pressed={termOpen} className={`${iconBtn} app-no-drag shrink-0`}><SquareTerminal size={15} /></button>
            <button type="button" onClick={toggleRight} title={t('agentWinSide')} aria-label={t('agentWinSide')} aria-pressed={right} className={`${iconBtn} app-no-drag shrink-0`}><PanelRightOpen size={15} /></button>
            {standalone ? <WindowControls /> : <button type="button" onClick={() => close()} title={t('wcClose')} aria-label={t('wcClose')} className={`${iconBtn} shrink-0`}><X size={16} /></button>}
          </div>
        </div>

        <div ref={bodyRef} className="aw-body relative flex flex-1 min-h-0 p-2 pt-0">
          <div className="aw-scrim @4xl:hidden absolute inset-0 z-10 rounded-[var(--aw-r)] bg-black/40" data-show={left || right || vtabs.length > 0} onClick={() => { setLeft(false); setRight(false); closeAllViews(); }} aria-hidden />

          {/* Sol gezinme */}
          <aside
            ref={leftEl}
            aria-label={t('agentWinAgent')}
            data-open={left}
            className="aw-rail aw-rail-l absolute inset-y-2 start-2 z-20 @4xl:static @4xl:z-auto w-[min(260px,85%)] @4xl:w-52 @6xl:w-60 shrink-0"
          >
           <div className="aw-rail-in h-full w-[260px] max-w-full @4xl:w-52 @6xl:w-60 flex flex-col gap-3 overflow-y-auto overflow-x-hidden p-2 @4xl:p-0 @4xl:pb-1 @4xl:pe-2">
            {(repoView || rootName) && <div className={`aw-in flex items-center gap-1.5 px-2 min-w-0 text-[12px] ${repoView ? 'text-zinc-200' : 'text-zinc-500'}`} style={stagger(0)} title={repoView || rootPath}>{repoView ? <FolderGit2 size={13} className="shrink-0 text-indigo-300" /> : <FolderOpen size={13} className="shrink-0" />}<span className="truncate" dir={repoView ? 'ltr' : undefined}>{repoView ? repoView.split('/').pop() : rootName}</span></div>}
            <button type="button" onClick={newChat} className="aw-in aw-new group w-full h-9 flex items-center gap-2 ps-1.5 pe-2 rounded-lg text-[13px] font-medium" style={stagger(0)}>
              <span className="aw-new-ico size-6 shrink-0 rounded-md flex items-center justify-center"><Plus size={15} strokeWidth={2.25} /></span>
              <span className="truncate flex-1 text-start">{t('agentWinNew')}</span>
            </button>

            <div className="aw-in" style={stagger(1)}>
                <button type="button" onClick={() => { afterNav(); setView((v) => (v === 'auto' ? 'chat' : 'auto')); }} aria-pressed={view === 'auto'} className="aw-nav group w-full h-9 flex items-center gap-2 ps-1.5 pe-2 rounded-lg text-[13px]">
                  <span className="aw-nav-ico size-6 shrink-0 rounded-md flex items-center justify-center"><Timer size={14} /></span><span className="flex-1 truncate text-start">{t('agentWinAutomations')}</span>{autos.list.some((a) => a.enabled) && <span key={autos.list.filter((a) => a.enabled).length} className="rs-count text-[10.5px] px-1.5 min-w-[1.25rem] text-center rounded-full tabular-nums">{autos.list.filter((a) => a.enabled).length}</span>}
                </button>
            </div>

            <RailSection title={t('agentWinChats')} icon={<MessageSquare size={15} />} count={chats.length} storageKey="nova.agentWin.chatsOpen" className="aw-in" style={stagger(1)}>
              {!hasChat && <div className="px-2 text-[12px] text-zinc-500">{t('agentWinChatsNone')}</div>}
              {groupChats(chats).map((g, gi) => (
                <div key={g.k} className="rs-group">
                  <div className="rs-group-h flex items-center gap-2 px-2 h-6 text-[10.5px] font-medium uppercase tracking-wide text-zinc-500"><span className="truncate">{g.label}</span><span className="rs-rule h-px flex-1" aria-hidden /><span className="tabular-nums">{g.items.length}</span></div>
                  <ul className="space-y-0.5">
                    {g.items.map((s, i) => (
                      <li key={s.id} className="rs-row-in" style={{ '--i': Math.min(gi * 2 + i, 8) } as CSSProperties}>
                        <button type="button" onClick={() => openChat(s.id)} title={s.title} className={`${navBtn} rs-item`}>
                          <MessageSquare size={13} className="shrink-0 text-zinc-500" /><span className="truncate">{s.title || t('agentWinUntitled')}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </RailSection>

            <RailSection title={t('agentWinDone')} icon={<CheckCircle2 size={15} />} count={countFinishedTools(chats)} storageKey="nova.agentWin.doneOpen" defaultOpen={false} maxHeightClass="max-h-64" className="aw-in" style={stagger(2)}>
              <div className="-mx-1"><DonePane chats={chats} onOpenFile={openView} onOpenChat={openChatFromPane} /></div>
            </RailSection>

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
              <button type="button" onClick={() => custGo('overview')} className={`${navBtn} text-zinc-100`}><SlidersHorizontal size={14} className="text-indigo-300" /><span className="flex-1 truncate text-start">{t('czOpen')}</span></button>
              <button type="button" onClick={() => setOverview((o) => !o)} aria-expanded={overview} className={navBtn}><SlidersHorizontal size={14} className="text-zinc-500" />{t('agentWinOverview')}</button>
              {overview && (
                <div className="aw-in mx-2 mb-1 mt-0.5 space-y-1.5 text-[12px]">
                  <div><div className="text-zinc-500">{t('agentWinModel')}</div><div className="truncate text-zinc-200" title={model}>{model || '—'}</div></div>
                  <div><div className="text-zinc-500">{t('agentWinAutonomy')}</div><div className="text-zinc-200">{autoLabel}</div></div>
                  <p className="flex items-start gap-1.5 text-zinc-500"><ShieldCheck size={12} className="mt-0.5 shrink-0 text-emerald-400" />{t('agentWinLocal')}</p>
                </div>
              )}
              <button type="button" onClick={() => { afterNav(); window.dispatchEvent(new Event('nova:connectors')); }} className={navBtn}>
                <ConnectorsIcon size={14} className="text-zinc-500" /><span className="flex-1 truncate text-start">{t('cnWinTitle')}</span>{connOn > 0 && <span className="text-[11px] px-1.5 rounded-full bg-emerald-500/20 text-emerald-200 tabular-nums">{connOn}</span>}
              </button>
              <div className="flex items-center gap-0.5">
                <button type="button" onClick={() => setMcpListOpen((v) => { save(MCP_KEY, !v); return !v; })} aria-expanded={mcpListOpen} aria-controls="aw-mcp" className={`${navBtn} flex-1 min-w-0`}>
                  <ChevronRight size={14} className={`shrink-0 text-zinc-500 rtl:-scale-x-100 transition-transform duration-(--dur-base) ease-(--ease-out-soft) ${mcpListOpen ? 'rotate-90 rtl:rotate-90' : ''}`} />
                  <PlugZap size={14} className="text-zinc-500" /><span className="flex-1 truncate text-start">{t('agentWinMcp')}</span><span className="text-[11px] text-zinc-500 tabular-nums">{servers.length}</span>
                </button>
                <button type="button" onClick={() => setMcpOpen(true)} title={t('agentWinMcpManage')} aria-label={t('agentWinMcpManage')} className="size-7 shrink-0 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press"><Settings size={14} /></button>
              </div>
              <div className="rail-collapse" data-open={mcpListOpen}>
                <ul id="aw-mcp" className="space-y-0.5" inert={!mcpListOpen}>
                  {(!mcpAvailable() || servers.length === 0) && <li className="ps-8 pe-2 py-1 text-[12px] text-zinc-500">{t('agentWinMcpNone')}</li>}
                  {servers.map((s) => (
                    <Fragment key={s.id}>
                    <li className="flex items-center gap-2 h-7 ps-8 pe-1 rounded-md hover:bg-white/[0.06]">
                      <span className={`size-2 rounded-full shrink-0 ${DOT[mcpDotState(s)] ?? DOT.stopped}`} aria-hidden />
                      <McpBrandMark name={s.name} />
                      <span className="truncate min-w-0 flex-1 text-[12.5px]" title={s.error || s.name}>{mcpDisplayName(s.name)}</span>
                      {isMcpLinked(s) && <span className="text-[11px] text-zinc-500 shrink-0">{t('agentWinTools').replace('{n}', String(s.tools.length))}</span>}
                      {!s.disabled && s.trusted && s.oauth && !s.signedIn && !s.authHeader && (s.state === 'auth' || s.state === 'ready') && (
                        <button type="button" disabled={!!signing[s.id]} onClick={() => signIn(s.id)} className="h-6 shrink-0 inline-flex items-center gap-1 rounded-md bg-indigo-500/25 px-2 text-[11px] text-indigo-100 hover:bg-indigo-500/35 disabled:opacity-60 motion-press">{signing[s.id] ? <Loader2 size={11} className="animate-spin" /> : null}{t('cnSignIn')}</button>
                      )}
                      {!s.disabled && s.trusted && s.state !== 'starting' && !(s.oauth && !s.signedIn && !s.authHeader && (s.state === 'auth' || s.state === 'ready')) && (
                        <button type="button" onClick={() => runServer(s.id, s.state)} title={s.state === 'stopped' ? t('agentWinStart') : t('agentWinRestart')} aria-label={s.state === 'stopped' ? t('agentWinStart') : t('agentWinRestart')} className="size-6 shrink-0 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press">
                          {s.state === 'stopped' ? <Play size={12} /> : <RotateCw size={12} />}
                        </button>
                      )}
                      {isRemovable(s) && (
                        <button type="button" disabled={rmBusy} onClick={() => { setRmAll(false); setRmArm((a) => (a === s.id ? null : s.id)); }} aria-expanded={rmArm === s.id} title={tm('mcpRemove')} aria-label={tm('mcpRemove')} className={`size-6 shrink-0 flex items-center justify-center rounded motion-press disabled:opacity-50 ${rmArm === s.id ? 'bg-rose-500/25 text-rose-100' : 'text-zinc-500 hover:bg-white/10 hover:text-rose-300'}`}>
                          <Trash2 size={12} />
                        </button>
                      )}
                    </li>
                    {rmArm === s.id && (
                      <li role="alert" className="aw-in ms-8 me-1 mb-1 rounded-md border border-rose-400/30 bg-rose-500/[0.08] p-2">
                        <p className="text-[11.5px] leading-snug text-zinc-200 break-words">{tm('mcpRemoveAsk').replace('{name}', mcpDisplayName(s.name))}</p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          <button type="button" disabled={rmBusy} onClick={() => removeOne(s)} className="min-h-7 flex-1 basis-20 rounded-md bg-rose-500/30 px-2 text-[11.5px] text-rose-50 hover:bg-rose-500/45 disabled:opacity-50 motion-press">{tm('mcpRemoveYes')}</button>
                          <button type="button" onClick={() => setRmArm(null)} className="min-h-7 flex-1 basis-20 rounded-md bg-white/[0.08] px-2 text-[11.5px] text-zinc-200 hover:bg-white/[0.14] motion-press">{tm('mcpRemoveNo')}</button>
                        </div>
                      </li>
                    )}
                    {signErr[s.id] && <li role="alert" className="ps-8 pe-2 pb-1 text-[11px] leading-snug text-rose-300">{t(signErr[s.id] as ConnectorsTextKey)}</li>}
                    </Fragment>
                  ))}
                  {offCount > 0 && (
                    <li className="ps-8 pe-1 py-0.5 min-w-0">
                      {rmAll ? (
                        <div role="alert" className="aw-in rounded-md border border-rose-400/30 bg-rose-500/[0.08] p-2">
                          <p className="text-[11.5px] leading-snug text-zinc-200 break-words">{tm('mcpRemoveAskMany').replace('{n}', String(offCount))}</p>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            <button type="button" disabled={rmBusy} onClick={removeOff} className="min-h-7 flex-1 basis-20 rounded-md bg-rose-500/30 px-2 text-[11.5px] text-rose-50 hover:bg-rose-500/45 disabled:opacity-50 motion-press">{tm('mcpRemoveYes')}</button>
                            <button type="button" onClick={() => setRmAll(false)} className="min-h-7 flex-1 basis-20 rounded-md bg-white/[0.08] px-2 text-[11.5px] text-zinc-200 hover:bg-white/[0.14] motion-press">{tm('mcpRemoveNo')}</button>
                          </div>
                        </div>
                      ) : (
                        <button type="button" disabled={rmBusy} onClick={() => { setRmArm(null); setRmAll(true); }} className="min-h-6 max-w-full inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-start text-[11.5px] text-zinc-400 hover:bg-white/[0.06] hover:text-rose-300 disabled:opacity-50 motion-press"><Trash2 size={12} className="shrink-0" /><span className="min-w-0 break-words">{tm('mcpRemoveOff')}</span> <span className="tabular-nums text-zinc-500">{offCount}</span></button>
                      )}
                    </li>
                  )}
                </ul>
              </div>
              <button type="button" onClick={() => close(onOpenSettings)} className={navBtn}><Settings size={14} className="text-zinc-500" />{t('agentWinSettings')}</button>
              <button type="button" onClick={() => setMoreOpen((v) => { save(MORE_KEY, !v); return !v; })} aria-expanded={moreOpen} aria-controls="aw-more" onPointerEnter={() => setWarm(true)} onFocus={() => setWarm(true)} className={navBtn}>
                <ChevronRight size={14} className={`shrink-0 text-zinc-500 rtl:-scale-x-100 transition-transform duration-(--dur-base) ease-(--ease-out-soft) ${moreOpen ? 'rotate-90 rtl:rotate-90' : ''}`} />
                <span className="flex-1 truncate text-start">{t('czMore')}</span>
              </button>
              <div className="rail-collapse" data-open={moreOpen}>
                <ul id="aw-more" className="space-y-0.5" aria-busy={scanBusy} inert={!moreOpen}>
                  {moreCats.map(({ k, Icon, label }, i) => (
                    <li key={k} className="rail-item" style={{ '--i': i } as React.CSSProperties}>
                      <button type="button" onClick={() => custGo(k)} className={`${navBtn} ps-6`}>
                        <Icon size={14} className={custCounts[k] > 0 ? 'text-indigo-300' : 'text-zinc-600'} />
                        <span className={`flex-1 truncate text-start ${custCounts[k] > 0 ? '' : 'text-zinc-500'}`}>{label()}</span>
                        <span className={`text-[11.5px] tabular-nums text-zinc-100/35 ${scanBusy && !custCounts[k] ? 'animate-pulse' : ''}`}>{scanBusy && !custCounts[k] ? '·' : custCounts[k]}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
           </div>
          </aside>

          {/* Orta + sağ panel üstte; alt terminal bunların ALTINDA tam genişlikte açılır (VS Code gibi), sağ panel kısalır ve kendi içinde kayar */}
          <div className="flex flex-1 min-w-0 min-h-0 flex-col">
          <div className="flex flex-1 min-w-0 min-h-0">
          {/* Orta: karşılama + sohbet */}
          <main className="aw-main aw-card aw-card-in flex-1 min-w-0 min-h-0 flex flex-col">
            {view === 'auto' && (
              <div className="aw-view flex-1 min-h-0 flex flex-col">
                <div className="flex items-center h-10 ps-4 pe-2 shrink-0 border-b border-white/[0.08]"><Timer size={15} className="text-zinc-400" /><h2 className="ms-2 flex-1 truncate text-[13px] font-medium text-zinc-100">{t('agentWinAutomations')}</h2><button type="button" onClick={() => setView('chat')} title={t('wcClose')} aria-label={t('wcClose')} className={iconBtn}><X size={15} /></button></div>
                <div className="flex-1 min-h-0 overflow-y-auto"><div className="@container mx-auto w-full max-w-[720px]"><AutomationsPane hasWorkspace={hasWorkspace} /></div></div>
              </div>
            )}
            <div className={`flex-1 min-h-0 flex-col ${view !== 'chat' ? 'hidden' : 'flex'}`}>
            <div className={showHero ? 'flex-1 min-h-0 flex flex-col w-full max-w-[860px] @4xl:max-w-[760px] @6xl:max-w-[860px] mx-auto' : 'aw-chat-col flex-1 min-h-0 flex flex-col w-full max-w-[920px] mx-auto'}>{children}</div>
            </div>
          </main>

          {/* Yan terminal: sağ yan sütun, yana genişler (aşağıdaki sağ panelle birlikte kayar) */}
          {termSide && (
            <div
              className="aw-term-side shrink-0 min-h-0 overflow-hidden border-white/[0.08] transition-[width] duration-(--dur-slow) ease-(--ease-out-soft)" data-open={termOpen}
              style={{ width: termOpen ? (termMax ? 'min(62%, 900px)' : 'min(44%, 560px)') : 0, minWidth: termOpen ? 280 : 0, borderInlineStartWidth: termOpen ? 1 : 0 }}
              aria-hidden={!termOpen} inert={!termOpen}
            >
              {termSeen && <TerminalDock root={rootPath} term={term} chats={chats} open={termOpen} maxed={termMax} onMax={() => setTermMax((v) => !v)} onClose={toggleTerm} side={true} onToggleSide={toggleTermSide} runTarget={runTarget} />}
            </div>
          )}

          {/* Dosya/fark görüntüleyici: sohbet ile sağ panel arasında editör gibi ayrı bölme; sekme açılınca genişler, kapanınca kapanır */}
          <aside ref={(el) => { viewEl.current = el; vres.bind(el); }} aria-label={t('agentWinViewer')} data-open={vtabs.length > 0} data-sized={vShown !== null} data-grown={grow > 0} data-drag={vres.drag} style={vShown !== null ? ({ '--aw-vw': `${vShown}px` } as CSSProperties) : undefined}
            className="aw-rail aw-rail-r aw-viewer absolute inset-y-2 end-[4rem] z-20 @4xl:static @4xl:z-auto w-[min(560px,92%)] @4xl:w-[28rem] @6xl:w-[40rem] @7xl:w-[52rem] min-w-0 shrink-0 aw-card ms-2">
            <div className="aw-rail-in relative h-full w-[min(560px,92vw)] max-w-full @4xl:w-[28rem] @6xl:w-[40rem] @7xl:w-[52rem]">
              {vtabs.length > 0 && <div role="separator" aria-orientation="vertical" aria-label={t('agentWinResize')} title={t('agentWinResize')} tabIndex={0} {...vres.gripProps}
                className="aw-vgrip hidden @4xl:block absolute inset-y-0 start-0 z-10 w-1.5 cursor-col-resize touch-none" />}
              {vtabs.length > 0 && <AgentFileView root={rootPath} tabs={vtabs} active={vact} nonce={vnonce} onSelect={setVact} onClose={closeView} onCloseAll={closeAllViews}
                onMode={(p, m) => setVtabs((v) => v.map((x) => (x.path === p ? { ...x, mode: m } : x)))} onOpenEditor={(p) => { afterNav(); onOpenFile(p); }} />}
            </div>
          </aside>

          {/* Sağ panel: Değişiklikler / Dosyalar */}
          <aside
            ref={(el) => { sideEl.current = el; rres.bind(el); }}
            aria-label={t('agentWinSide')}
            data-open={right}
            data-sized={rres.width !== null} data-drag={rres.drag} style={rres.width !== null ? ({ '--aw-vw': `${rres.width}px` } as CSSProperties) : undefined}
            className={`aw-rail aw-rail-r aw-viewer absolute inset-y-2 end-[4rem] z-20 @4xl:static @4xl:z-auto w-[min(320px,88%)] ${wideTab ? '@4xl:w-[26rem] @6xl:w-[32rem]' : '@4xl:w-64 @6xl:w-80'} min-w-0 shrink-0 aw-card ms-2`}
          >
            <div className={`aw-rail-in @container relative h-full w-[320px] max-w-full ${wideTab ? '@4xl:w-[26rem] @6xl:w-[32rem]' : '@4xl:w-64 @6xl:w-80'} flex flex-col`}>
              <div role="separator" aria-orientation="vertical" aria-label={t('agentWinResize')} title={t('agentWinResize')} tabIndex={0} {...rres.gripProps}
                className="aw-vgrip hidden @4xl:block absolute inset-y-0 start-0 z-10 w-1.5 cursor-col-resize touch-none" />
              <PaneSwitcher items={PANES.map((x) => ({ k: x.k, Icon: x.Icon, label: x.label(), count: x.k === 'changes' ? changes.length : x.k === 'board' ? activeRunCount(agentRuns) : 0 }))} active={tab} onPick={(k) => { if (k !== tab) pickTab(k); }} onClose={toggleRight} />
              <div key={tab} className={`aw-view min-h-0 min-w-0 flex-1 ${wideTab ? 'overflow-hidden' : 'overflow-y-auto overflow-x-hidden py-1'}`} role="tabpanel">
                {tab === 'files' && repoView && <AgentRepoPane canClone={!!standalone} onOpenFile={(p) => openRemote(repoView, p)} fullName={repoView} onClose={() => setRepoView('')} onOpened={() => { setRepoView(''); afterNav(); window.dispatchEvent(new Event('nova:aw-workspace')); }} />}
                {tab === 'board' && <AgentBoardPane runs={agentRuns} />}
                {tab === 'plan' && <PlanPane chats={chats} onOpenFile={openView} onOpenChat={openChatFromPane} />}
                {tab === 'browser' && <BrowserPane suggested={term.url} />}
                {tab === 'changes' && <ChangesPane changes={changes} git={git} root={rootPath} onOpenFile={openView} onChanged={onGitChanged} />}
                {!repoView && tab === 'files' && (
                  files.length === 0
                    ? <div className="px-3 py-2 text-[12px] text-zinc-500">{t('agentWinNeedFolder')}</div>
                    : <>
                      <div className="flex items-center gap-1.5 h-[22px] px-2 text-[13px] text-zinc-100 font-medium"><FolderOpen size={13} className="text-zinc-500" /><span className="truncate">{rootName}</span></div>
                      {files.map((f) => <FileRow key={f.id} item={f} depth={1} onOpen={openView} />)}
                    </>
                )}
              </div>
            </div>
          </aside>

          {/* Sağ panelin yanında ayrı küçük simge listesi */}
          <nav role="tablist" aria-orientation="vertical" aria-label={t('agentWinSide')} className="aw-card aw-card-in aw-actbar relative z-30 w-12 shrink-0 flex flex-col items-center gap-1 py-2 ms-2">
            {PANES.map(({ k, Icon, label }, i) => {
              const n = k === 'changes' ? changes.length : k === 'board' ? activeRunCount(agentRuns) : 0;
              return (
                <Fragment key={k}>
                  {i === 4 && <span className="my-1 h-px w-6 bg-white/[0.12]" role="separator" aria-hidden />}
                  <button type="button" role="tab" aria-selected={right && tab === k} aria-label={label()} title={label()} onClick={() => pickTab(k)} className="aw-act size-10 flex items-center justify-center rounded-lg">
                    <Icon size={19} strokeWidth={1.75} />{n > 0 && <span className="absolute top-0.5 end-0.5 min-w-4 h-4 px-1 rounded-full bg-indigo-500 text-[10px] leading-4 text-center text-white">{n}</span>}
                  </button>
                </Fragment>
              );
            })}
          </nav>
          </div>
          {!termSide && (
            <div
              className="aw-term aw-card shrink-0 overflow-hidden transition-[height,margin] duration-(--dur-slow) ease-(--ease-out-soft)" data-open={termOpen}
              style={{ height: termOpen ? (termMax ? '70%' : 'min(18rem, 42%)') : 0, marginTop: termOpen ? 8 : 0, borderWidth: termOpen ? 1 : 0 }}
              aria-hidden={!termOpen} inert={!termOpen}
            >
              {termSeen && <TerminalDock root={rootPath} term={term} chats={chats} open={termOpen} maxed={termMax} onMax={() => setTermMax((v) => !v)} onClose={toggleTerm} side={false} onToggleSide={toggleTermSide} runTarget={runTarget} />}
            </div>
          )}
          </div>
        </div>
      </div>
      {custOpen && (
        <Suspense fallback={null}>
          <CustomizationsWindow root={rootPath} scan={scan} busy={scanBusy} refresh={refreshScan} counts={custCounts} initial={custCat} onClose={() => setCustOpen(false)} onOpenFile={(p) => { setCustOpen(false); openView(p); }} onOpenMcp={() => { setCustOpen(false); setMcpOpen(true); }} onOpenSettings={() => close(onOpenSettings)} />
        </Suspense>
      )}
      {profileOpen && (
        <Suspense fallback={null}>
          <GithubProfileWindow onClose={() => setProfileOpen(false)} />
        </Suspense>
      )}
      {mcpOpen && (
        <Suspense fallback={null}>
          <McpWindow onClose={() => setMcpOpen(false)} />
        </Suspense>
      )}
      {remoteOpen && onRemoteOpened && (
        <Suspense fallback={null}>
          <RemoteDialog onClose={() => setRemoteOpen(false)} onOpened={(r) => { setRemoteOpen(false); onRemoteOpened(r); }} />
        </Suspense>
      )}
    </div>
  );
}
