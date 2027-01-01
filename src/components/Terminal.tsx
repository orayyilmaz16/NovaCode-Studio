import React, { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Plus, ChevronDown, Trash2, Maximize2, Minimize2, X, SquareTerminal, FolderOpen, CircleX, ScrollText, Bug, FlaskConical, GitBranch, Network, Columns2, Rows2, Download, ClipboardCopy, RotateCcw, Circle, Sparkles } from 'lucide-react';
import type { ConsoleLog } from '../types';
import { t } from '../i18n/uiText';
import { useSettingValue } from '../services/SettingsContext';
import { cdCommand, commandToAnsi, envCommand, parseAnsi, shortenPath, tokenizeCommand, TOKEN_COLOR } from '../services/terminalText';
import { PopupMenu } from './Menu';
import { announce } from '../services/announcer';
import '../i18n/uiTextDev'; // gerçek terminal metinleri (gecikmeli yüklenen ek sözlük)
import '../i18n/uiTextScm'; // Sorunlar sekmesi metinleri
import { ProblemsPanel } from './ProblemsPanel';
import { useProblems } from '../services/problems';
import { dropPty, pushPtyData } from '../services/ptyBus';
import { clearDebugConsole, useDebug } from '../services/debugStore';
import { OutputPanel } from './OutputPanel';
import { DebugConsolePanel } from './DebugConsolePanel';
import { TestPanel } from './TestPanel';
import { PortsPanel } from './PortsPanel';
import type { PtyHandle } from './PtyView';
import '../i18n/uiTextTheme'; // taşınan metinler (gecikmeli sözlük)
import '../i18n/uiTextWorkflow'; // çıktıyı dosyaya kaydet metinleri
import '../i18n/uiTextTerm'; // komut çıktısı kopyala/kaydet + bölme menüsü metinleri
import { countLines, exportFileName, looksSensitive, pipeOutputToText, saveTextFile } from '../services/terminalExport';
import { addPane, canAddPane, equalize, folderLayout, loadFolderStore, loadStore, MAX_PANES, neighborPane, normalizeSizes, paneRects, rememberFolder, rememberSizes, removePane, resizeAt, saveFolderStore, saveStore, setDir, type FolderStore, type NavDir, type PaneDir, type PaneLayout, type SizeStore } from '../services/terminalLayout';
import '../i18n/uiTextShellInt'; // kabuk entegrasyonu, hatayı yapay zekâya sor, renkli HTML kopyası metinleri
import { rerunBlock, runBlockAction, toggleRecording } from '../services/terminalBlockOps';
import { blockLabelKey, buildBlockMenu, buildRerunMenu, rerunLabelKey, type BlockMode, type BlockWhich } from '../services/terminalMenu';
import { riskKey, safeSuggestion } from '../services/terminalNl';
import { buildAskPayload, extractErrors, isFailure, recipientFor, type AskPayload } from '../services/terminalAsk';
import { TerminalAskDialog } from './TerminalAskDialog';
import { askAssistant } from '../services/aiBridge';
import { DEFAULT_CHAT_MODEL } from '../services/aiClient';
import { TerminalDividers } from './TerminalDividers';

const PtyView = React.lazy(() => import('./PtyView')); // xterm.js yalnız ilk gerçek terminal açılınca yüklenir

interface TerminalProps {
  logs: ConsoleLog[];
  onClear: () => void;
  cwd?: string | null;
  branch?: string | null;
  /** Panel görünür mü (ilk terminal ilk görünüşte açılır; panel gizliyken oturumlar canlı kalır). */
  visible: boolean;
  maximized: boolean;
  onToggleMaximize: () => void;
  onClose: () => void;
  onOpenFolder?: () => void;
}

/** Profil kimliği: 'powershell' | 'cmd' (klasik de olabilir) ya da gerçek terminal profili ('gitbash', 'winps', 'wsl:<dağıtım>', 'cygwin', 'msys2', 'nu', 'sh:<yol>'). */
type ShellId = string;
const isPipeShell = (s: string): s is 'powershell' | 'cmd' => s === 'powershell' || s === 'cmd';
type PanelTab = 'terminal' | 'log' | 'problems' | 'debug' | 'tests' | 'ports';

interface Session {
  id: string;
  shell: ShellId;
  /** pipe: klasik (satır içi istem, boru); pty: gerçek terminal (xterm.js + PTY). */
  kind: 'pipe' | 'pty';
  running: boolean;
  status: string;
  /** Oturum hiç başlatılamadı (PTY'de çıktı olmadığı için hata ayrıca gösterilir). */
  failed?: boolean;
  output: string;
  cwd: string;
  /** Oturum, kabuk entegrasyonu (OSC 133) açıkken başlatıldı. */
  integration?: boolean;
}

const BASE_LABEL: Record<string, string> = { powershell: 'PowerShell', cmd: 'CMD', gitbash: 'Git Bash', winps: 'Windows PowerShell' };
/** Sekme sırası: geçiş yönü (yeni içerik hangi yönden girer) buradan hesaplanır. */
const TAB_ORDER: PanelTab[] = ['problems', 'log', 'debug', 'terminal', 'ports', 'tests'];
const ESC = '\u001b';
const MAX_HISTORY = 100;

// İstem: PS (mavi) + yol (turkuaz) + dal (mor) + ok
const promptAnsi = (shell: ShellId, cwd: string, branch?: string | null) =>
  `${shell === 'powershell' ? `${ESC}[1;38;5;4mPS${ESC}[0m ` : ''}${ESC}[38;5;6m${shortenPath(cwd)}${ESC}[0m` +
  `${branch ? ` ${ESC}[38;5;5m(${branch})${ESC}[0m` : ''}${ESC}[0m> `;

/** Oturum kimliği son eki: tahmin edilemez olsun diye kripto rastgelelikten (Math.random değil). */
const randSuffix = () => Array.from(crypto.getRandomValues(new Uint8Array(3)), (b) => b.toString(16).padStart(2, '0')).join('');
const baseName = (p: string) => p.split(/[\\/]/).filter(Boolean).pop() ?? p;

const Output: React.FC<{ text: string }> = React.memo(({ text }) => {
  const spans = useMemo(() => parseAnsi(text), [text]);
  return (
    <pre className="whitespace-pre-wrap break-all m-0 text-zinc-300 select-text">
      {spans.map((s, i) => (
        <span
          key={i}
          style={{
            color: s.color,
            backgroundColor: s.bg,
            fontWeight: s.bold ? 700 : undefined,
            opacity: s.dim ? 0.6 : undefined,
            fontStyle: s.italic ? 'italic' : undefined,
            textDecoration: s.underline ? 'underline' : undefined
          }}
        >
          {s.text}
        </span>
      ))}
    </pre>
  );
});

const TerminalImpl: React.FC<TerminalProps> = ({ logs, onClear, cwd, branch, visible, maximized, onToggleMaximize, onClose, onOpenFolder }) => {
  const wantShell = String(useSettingValue('defaultShell') || 'powershell');
  const colorInput = useSettingValue('terminalColorInput') !== false;
  const fontSize = Number(useSettingValue('terminalFontSize')) || 12;
  const lineHeight = Number(useSettingValue('terminalLineHeight')) || 1.4;
  const scrollback = Number(useSettingValue('terminalScrollback')) || 200_000;
  const cursor = String(useSettingValue('terminalCursor'));
  const terminalMode = useSettingValue('terminalMode');
  const shellInt = useSettingValue('terminalShellIntegration') === true; // varsayılan kapalı
  const askModel = String(useSettingValue('aiAskModel') || DEFAULT_CHAT_MODEL);

  const [tab, setTab] = useState<PanelTab>('terminal');
  // Fluent geçişi: etkin sekmeyi gösteren tek "hap" sekmeler arasında kayar; içerik yön bilgisiyle belirir
  const listRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [pillReady, setPillReady] = useState(false);
  const prevTab = useRef<PanelTab>(tab);
  const paneDir = useRef(1);
  if (prevTab.current !== tab) {
    paneDir.current = TAB_ORDER.indexOf(tab) >= TAB_ORDER.indexOf(prevTab.current) ? 1 : -1;
    prevTab.current = tab;
  }
  const measurePill = useCallback(() => {
    const el = listRef.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
    if (!el) return;
    const next = { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
    setPill((p) => (p && p.x === next.x && p.y === next.y && p.w === next.w && p.h === next.h ? p : next));
  }, []);
  useLayoutEffect(() => { measurePill(); }, [tab, measurePill]);
  // Dar panelde etkin sekme görünür alana kayar; ok tuşları/Home/End ile sekmeler arası gezinilir (roving tabindex)
  useEffect(() => { listRef.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.scrollIntoView({ inline: 'nearest', block: 'nearest' }); }, [tab]);
  const onTabsKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];
    if (!keys.includes(e.key)) return;
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const i = TAB_ORDER.indexOf(tab);
    const step = e.key === 'ArrowRight' ? (rtl ? -1 : 1) : e.key === 'ArrowLeft' ? (rtl ? 1 : -1) : 0;
    const next = e.key === 'Home' ? TAB_ORDER[0] : e.key === 'End' ? TAB_ORDER[TAB_ORDER.length - 1] : TAB_ORDER[(i + step + TAB_ORDER.length) % TAB_ORDER.length];
    e.preventDefault();
    setTab(next);
    requestAnimationFrame(() => e.currentTarget.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus());
  };
  useEffect(() => {
    const list = listRef.current;
    if (!list || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measurePill); // dar panelde etiket gizlenince ya da rozet gelince hap ölçüsü güncellenir
    ro.observe(list);
    list.querySelectorAll('[role="tab"]').forEach((b) => ro.observe(b));
    return () => ro.disconnect();
  }, [measurePill]);
  useEffect(() => {
    if (!pill || pillReady) return;
    const r = requestAnimationFrame(() => setPillReady(true)); // ilk yerleşim kaymasız; sonrakiler animasyonlu
    return () => cancelAnimationFrame(r);
  }, [pill, pillReady]);
  const [testClear, setTestClear] = useState(0);
  const debug = useDebug();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [layout, setLayout] = useState<PaneLayout | null>(null); // birlikte gösterilen 2-4 gerçek terminal (yan yana ya da alt alta)
  const [splitMenu, setSplitMenu] = useState<{ x: number; y: number } | null>(null);
  const [blockMenu, setBlockMenu] = useState<{ x: number; y: number } | null>(null);
  const [failed, setFailed] = useState<Record<string, number | null>>({}); // oturum -> son komut başarısızsa çıkış kodu (kabuk entegrasyonu)
  const [ask, setAsk] = useState<{ payload: AskPayload } | null>(null); // yapay zekâya gönderme onayı bekleyen metin
  const [note, setNote] = useState<{ text: string; warn: boolean } | null>(null); // başlıkta kısa görünür bildirim (komut çıktısı kopyalandı/kaydedildi, sır uyarısı)
  const [input, setInput] = useState('');
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [ptyOk, setPtyOk] = useState<boolean | null>(null); // null: henüz denetlenmedi
  const [profiles, setProfiles] = useState<{ id: string; label: string }[]>([]); // bilgisayarda kurulu kabuk profilleri (gerçek terminal)
  const gitBashOk = profiles.some((p) => p.id === 'gitbash');
  const shellLabel = (id: string) => profiles.find((p) => p.id === id)?.label ?? BASE_LABEL[id] ?? (id.startsWith('ssh:') ? 'SSH' : id);
  const shellIcon = (id: string, cls: string, size = 13) => (id === 'gitbash' ? <GitBranch size={size} className={cls} /> : <SquareTerminal size={size} className={cls} />);
  const ptyHandles = useRef(new Map<string, PtyHandle>());

  const api = typeof window !== 'undefined' ? window.electronAPI : undefined;
  const nlOn = useSettingValue('termNlCommand') === true; // "# istek" komut önerisi (varsayılan kapalı)
  const hasShell = !!api?.termStart;
  // Varsayılan tür: gerçek terminal (PTY) kullanılabilirse ve ayar 'klasik' değilse o
  const defaultKind: 'pipe' | 'pty' = terminalMode === 'classic' || !ptyOk ? 'pipe' : 'pty';
  // Git Bash yalnız gerçek terminalde (PTY) çalışır; kullanılamıyorsa varsayılan PowerShell'e düşer
  // Uzak (SSH) çalışma alanında varsayılan kabuk uzak sunucudaki kabuktur (yerel kabuklar uzak klasörde açılamaz)
  const remoteId = /^ssh:\/\/([a-z0-9-]{1,40})\//.exec(cwd ?? '')?.[1];
  const defaultShell: ShellId = remoteId ? `ssh:${remoteId}` : isPipeShell(wantShell) || (defaultKind === 'pty' && profiles.some((p) => p.id === wantShell)) ? wantShell : 'powershell';
  const counter = useRef(0);
  const history = useRef<Map<string, string[]>>(new Map());
  const historyPos = useRef(-1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  const autoOpened = useRef(false);
  const scrollbackRef = useRef(scrollback);
  scrollbackRef.current = scrollback;
  const sessionsRef = useRef<Session[]>([]);
  sessionsRef.current = sessions;
  useEffect(() => {
    if (!api?.pty) { setPtyOk(false); return; }
    void api.pty.available().then((r) => {
      setPtyOk(!!r.available);
      if (r.available) void api.pty?.profiles?.().then(setProfiles).catch(() => setProfiles([]));
    }).catch(() => setPtyOk(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const active = sessions.find((s) => s.id === activeId) ?? null;
  const pair = layout && activeId && layout.ids.includes(activeId) ? layout : null; // etkin oturum düzendeyse hepsi birlikte görünür
  const layoutRef = useRef(layout); layoutRef.current = layout;
  // Bölme düzeni çalışma klasörüne göre saklanır (yalnız yön/sayı/boyut; yol düz metin tutulmaz) ve klasör yeniden açılınca geri yüklenir
  const folderStore = useRef<FolderStore | null>(null);
  const restoring = useRef(false);
  const commitLayout = (next: PaneLayout | null, at: string | undefined) => {
    setLayout(next);
    if (!at || restoring.current) return;
    folderStore.current = rememberFolder((folderStore.current ??= loadFolderStore()), at, next);
    saveFolderStore(folderStore.current);
  };
  const commitRef = useRef(commitLayout); commitRef.current = commitLayout;
  const sizeStore = useRef<SizeStore | null>(null);
  const store = () => (sizeStore.current ??= loadStore());
  const rects = useMemo(() => (pair ? paneRects(pair) : null), [pair]);
  const noteTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(noteTimer.current), []);
  const flash = useCallback((text: string, warn = false) => {
    announce(text);
    setNote({ text, warn });
    window.clearTimeout(noteTimer.current);
    noteTimer.current = window.setTimeout(() => setNote(null), warn ? 9000 : 4500);
  }, []);
  const patch = useCallback((id: string, fn: (s: Session) => Session) => {
    setSessions((prev) => prev.map((s) => (s.id === id ? fn(s) : s)));
  }, []);

  // ---- Ana süreçten gelen olaylar (kimlikle eşleşir) ----
  useEffect(() => {
    if (!api?.onTermOutput || !api?.onTermExit) return;
    const offOut = api.onTermOutput(({ id, text, stream }) => {
      const colored = stream === 'stderr' ? `${ESC}[38;5;1m${text}${ESC}[0m` : text;
      // Geliştirme sunucusu adresi (ör. Vite: Local: http://localhost:5173/) → önizleme panelinde tek tıkla açılır
      const plain = text.replace(/\x1b\[[0-9;]*[A-Za-z]/g, '');
      const m = /https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\]):\d{2,5}[^\s'")>]*/i.exec(plain);
      if (m) window.dispatchEvent(new CustomEvent('nova:localhost', { detail: m[0] }));
      patch(id, (s) => ({ ...s, output: (s.output + colored).slice(-scrollbackRef.current) }));
    });
    const offCwd = api.onTermCwd?.(({ id, cwd: next }) => {
      if (next) patch(id, (s) => (s.cwd === next ? s : { ...s, cwd: next }));
    });
    const offExit = api.onTermExit(({ id, code }) => {
      patch(id, (s) => ({ ...s, running: false, status: t('termEnded').replace('{code}', String(code ?? '?')) }));
    });
    const offPtyData = api.pty?.onData(({ id, data }) => {
      pushPtyData(id, data);
      // Geliştirme sunucusu adresi → önizleme (klasik terminaldeki davranışla aynı)
      const plain = data.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '');
      const m = /https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\]):\d{2,5}[^\s'")>]*/i.exec(plain);
      if (m) window.dispatchEvent(new CustomEvent('nova:localhost', { detail: m[0] }));
    });
    const offPtyExit = api.pty?.onExit(({ id, code }) => {
      const msg = t('termEnded').replace('{code}', String(code ?? '?'));
      pushPtyData(id, `\r\n\x1b[2m${msg}\x1b[0m\r\n`);
      patch(id, (s) => ({ ...s, running: false, status: msg }));
    });
    return () => {
      offOut?.();
      offCwd?.();
      offExit?.();
      offPtyData?.();
      offPtyExit?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createSession = useCallback(
    async (shell: ShellId, kind: 'pipe' | 'pty' = defaultKind): Promise<string | undefined> => {
      if (!cwd || sessions.length >= 12) return undefined;
      if (!isPipeShell(shell)) kind = 'pty'; // PowerShell/CMD dışındaki profiller (bash, WSL…) boru ile değil, yalnız PTY ile açılır
      counter.current += 1;
      if (kind === 'pty' && api?.pty) {
        // Gerçek terminal: oturumu burada başlatırız; xterm görünümü (PtyView) yalnız çizer ve çıktıyı tampondan oynatır
        const id = `p-${counter.current}-${randSuffix()}`;
        setSessions((prev) => [...prev, { id, shell, kind: 'pty', running: true, status: '', output: '', cwd, integration: shellInt }]);
        setActiveId(id);
        setTab('terminal');
        const res = await api.pty.start({ id, shell, cwd, cols: 100, rows: 28, ...(shellInt ? { integration: true } : {}) });
        if (!res.success) patch(id, (s) => ({ ...s, running: false, failed: true, status: res.error === 'too-many' ? t('termTooMany') : res.error === 'no-pty' ? t('termPtyUnavailable') : res.error === 'no-gitbash' ? t('termNoGitBash') : t('termStartFailed') }));
        return id;
      }
      if (!api?.termStart || !isPipeShell(shell)) return undefined;
      const id = `t-${counter.current}-${randSuffix()}`;
      setSessions((prev) => [...prev, { id, shell, kind: 'pipe', running: false, status: t('termStarting'), output: '', cwd }]);
      setActiveId(id);
      setTab('terminal');
      const res = await api.termStart(shell, cwd, id);
      patch(id, (s) => ({ ...s, running: res.success, status: res.success ? '' : res.error === 'too-many' ? t('termTooMany') : t('termStartFailed') }));
      inputRef.current?.focus();
      return id;
    },
    [api, cwd, sessions.length, patch, defaultKind, shellInt]
  );

  // Menü / komut paleti köprüsü: yeni terminal, temizle, komut çalıştır (ör. dosyayı çalıştır)
  // Terminal hazır olmadan gelen komutlar sırayla çalışır (cd, ardından run): tek yuva olsaydı sonraki öncekini ezerdi
  const pendingRun = useRef<string[]>([]);
  const flushing = useRef(false);
  const flushPending = async (send: (line: string) => Promise<void>) => {
    if (flushing.current) return;
    flushing.current = true;
    try {
      while (pendingRun.current.length) {
        const c = pendingRun.current.shift() as string;
        await send(c);
      }
    } finally { flushing.current = false; }
  };
  const readyIds = useRef<Set<string>>(new Set());
  const activeRef = useRef(active);
  activeRef.current = active;
  const runLineRef = useRef<(line: string) => Promise<void>>(async () => {});
  useEffect(() => {
    const onBridge = (e: Event) => {
      const d = (e as CustomEvent<{ action: 'run' | 'cd' | 'env' | 'new' | 'clear' | 'tab'; command?: string; dir?: string; vars?: Record<string, string>; tab?: PanelTab; stay?: boolean }>).detail;
      if (!d) return;
      if (d.action === 'tab') { if (d.tab === 'problems' || d.tab === 'terminal' || d.tab === 'log' || d.tab === 'debug' || d.tab === 'tests' || d.tab === 'ports') setTab(d.tab); return; }
      // cd: etkin kabuğa uygun komut (CMD'de sürücü değiştirmek için /d gerekir). Özel karakterler (& $ ^ vb.) kabuğa uygun alıntılanır;
      // yalnız denetim karakteri/yeni satır (ve CMD'de alıntı içinde bile genişleyen %) içeren yollar reddedilir
      const cdCmd = d.action === 'cd' && d.dir ? cdCommand(active?.shell ?? 'powershell', d.dir) : null;
      if (d.action === 'cd' && d.dir && cdCmd) {
        const cmd = cdCmd;
        if (!d.stay) setTab('terminal');
        if (active?.running && !pendingRun.current.length) void runLine(cmd);
        else {
          pendingRun.current.push(cmd);
          if (visible && sessions.length === 0 && cwd) { autoOpened.current = true; void createSession(defaultShell); }
        }
        return;
      }
      if (d.action === 'env' && d.vars) {
        // Görev ortam değişkenleri (TR3): yalnız doğrulanmış ad/değer, etkin kabuğa uygun komutla, yalnız bu oturuma
        for (const [k, v] of Object.entries(d.vars).slice(0, 20)) {
          const cmd = envCommand(active?.shell ?? 'powershell', k, v);
          if (!cmd) continue;
          if (active?.running && !pendingRun.current.length) void runLine(cmd);
          else pendingRun.current.push(cmd);
        }
        return;
      }
      if (d.action === 'new') void createSession(defaultShell);
      else if (d.action === 'clear') clearActive();
      else if (d.action === 'run' && d.command) {
        if (!d.stay) setTab('terminal');
        if (active?.running && !pendingRun.current.length) void runLine(d.command);
        else {
          pendingRun.current.push(d.command);
          if (visible && sessions.length === 0 && cwd) { autoOpened.current = true; void createSession(defaultShell); }
        }
      }
    };
    window.addEventListener('nova:term', onBridge);
    return () => window.removeEventListener('nova:term', onBridge);
  });
  // Ana süreçteki `term:ready` (kabuk ilk işareti): bekleyen komut sabit gecikme olmadan burada gönderilir (B-12)
  useEffect(() => {
    const off = api?.onTermReady?.(({ id }) => {
      readyIds.current.add(id);
      window.dispatchEvent(new CustomEvent('nova:term-ready', { detail: { id } }));
      const cur = activeRef.current;
      if (pendingRun.current.length && cur && cur.id === id && cur.running) void flushPending((c) => runLineRef.current(c));
    });
    return () => off?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    // pipe oturumlarında `term:ready` beklenir (kabuk henüz komut almayabilir); olay desteği yoksa ya da pty ise doğrudan gönderilir
    if (pendingRun.current.length && active?.running && (active.kind !== 'pipe' || !api?.onTermReady || readyIds.current.has(active.id))) {
      void flushPending((c) => runLine(c));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active?.running, active?.id]);

  // Panel ilk kez görününce ve klasör varsa ilk terminali aç
  useEffect(() => {
    if (!visible) {
      autoOpened.current = false;
      return;
    }
    if (hasShell && cwd && ptyOk !== null && sessions.length === 0 && !autoOpened.current) {
      autoOpened.current = true;
      void createSession(defaultShell).then((first) => { if (first) void restoreSplit(first); });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, cwd, hasShell, ptyOk]);

  /** Bu çalışma klasörü için saklı bölme düzeni varsa, ilk terminalin yanına eksik terminalleri açıp düzeni kurar. */
  const restoreSplit = async (first: string) => {
    const saved = cwd && defaultKind === 'pty' ? folderLayout((folderStore.current ??= loadFolderStore()), cwd) : null;
    if (!saved || !cwd) return;
    restoring.current = true;
    try {
      const ids = [first];
      for (let i = 1; i < saved.n; i++) { const nid = await createSession(sessionsRef.current.find((x) => x.id === first)?.shell ?? defaultShell, 'pty'); if (!nid) break; ids.push(nid); }
      if (ids.length >= 2) {
        setLayout({ dir: saved.dir, ids, sizes: normalizeSizes(ids.length === saved.n ? saved.sizes : undefined, ids.length) });
        setActiveId(first);
        announce(t('tsSplitRestored').replace('{n}', String(ids.length)));
      }
    } finally { restoring.current = false; }
  };

  const closeSession = useCallback(
    async (id: string) => {
      const kind = sessionsRef.current.find((x) => x.id === id)?.kind;
      if (kind === 'pty') { await api?.pty?.stop(id); dropPty(id); ptyHandles.current.delete(id); } else await api?.termStop(id);
      history.current.delete(id);
      setFailed((p) => { if (!(id in p)) return p; const { [id]: _gone, ...rest } = p; return rest; });
      const lay = layoutRef.current;
      if (lay && lay.ids.includes(id)) commitRef.current(removePane(lay, id), sessionsRef.current.find((x) => x.id === id)?.cwd); // bölmeden biri kapanınca kalanlar boşluğu doldurur; tek kalan tam alana döner
      setSessions((prev) => {
        const next = prev.filter((s) => s.id !== id);
        setActiveId((cur) => (cur === id ? next[next.length - 1]?.id ?? null : cur));
        // Son terminal kapanınca panel de kapanır (VS Code gibi); yeniden açınca yenisi başlar
        if (next.length === 0) {
          autoOpened.current = false;
          setTimeout(onClose, 0);
        }
        return next;
      });
    },
    [api, onClose]
  );

  // ---- Kaydırma: kullanıcı en alttaysa yeni çıktıyı izle ----
  const onScroll = () => {
    const el = scrollRef.current;
    if (el) stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
  };
  useEffect(() => {
    const el = scrollRef.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [active?.output, active?.status, logs, tab, activeId, input]);

  // Uzun komutta kaydırma konumunu üstteki renkli katmanla eşle
  useEffect(() => {
    if (overlayRef.current && inputRef.current) overlayRef.current.scrollLeft = inputRef.current.scrollLeft;
  });

  // Etkin oturum değişince girdi ve geçmiş konumunu sıfırla
  useEffect(() => {
    setInput('');
    historyPos.current = -1;
    stick.current = true;
    inputRef.current?.focus();
  }, [activeId]);

  const activeShell = active?.shell;
  const tokens = useMemo(() => (activeShell ? tokenizeCommand(input, activeShell) : []), [input, activeShell]);

  // ---- Komut gönderme ----
  const runLine = async (line: string) => {
    // Gerçek terminal: satır doğrudan PTY'ye yazılır (kabuk kendi istemini ve geçmişini yönetir)
    if (active?.kind === 'pty') { if (active.running) await api?.pty?.write(active.id, line + '\r'); return; }
    if (!active || !active.running || !api?.termInput) return;
    const echo = `${promptAnsi(active.shell, active.cwd, branch)}${colorInput ? commandToAnsi(line, active.shell) : line}\n`;
    patch(active.id, (s) => ({ ...s, output: (s.output + echo).slice(-scrollbackRef.current) }));
    stick.current = true;
    const res = await api.termInput(active.id, line);
    if (!res.success) patch(active.id, (s) => ({ ...s, status: t('termSendFailed') }));
  };

  runLineRef.current = runLine;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const line = input;
    setInput('');
    historyPos.current = -1;
    if (active && line.trim()) {
      const h = history.current.get(active.id) ?? [];
      if (h[h.length - 1] !== line) h.push(line);
      if (h.length > MAX_HISTORY) h.shift();
      history.current.set(active.id, h);
    }
    void runLine(line);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!active) return;
    const h = history.current.get(active.id) ?? [];
    if (e.key === 'ArrowUp' && h.length) {
      e.preventDefault();
      historyPos.current = historyPos.current < 0 ? h.length - 1 : Math.max(0, historyPos.current - 1);
      setInput(h[historyPos.current]);
    } else if (e.key === 'ArrowDown' && historyPos.current >= 0) {
      e.preventDefault();
      historyPos.current += 1;
      if (historyPos.current >= h.length) {
        historyPos.current = -1;
        setInput('');
      } else {
        setInput(h[historyPos.current]);
      }
    } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      patch(active.id, (s) => ({ ...s, output: '' }));
    } else if (e.ctrlKey && e.key.toLowerCase() === 'c' && !window.getSelection()?.toString()) {
      // Seçim yoksa: satırı iptal et (^C), kabuk gibi
      e.preventDefault();
      const echo = `${promptAnsi(active.shell, active.cwd, branch)}${input}^C\n`;
      patch(active.id, (s) => ({ ...s, output: (s.output + echo).slice(-scrollbackRef.current) }));
      setInput('');
      historyPos.current = -1;
    }
  };

  const focusInput = () => {
    if (!window.getSelection()?.toString()) inputRef.current?.focus();
  };

  /** Etkin terminalin çıktısını düz metin dosyası olarak dışa aktarır (kayıt penceresini ana süreç açar). */
  const saveActive = async () => {
    if (!active) return;
    const text = active.kind === 'pty' ? ptyHandles.current.get(active.id)?.getText() ?? '' : pipeOutputToText(active.output);
    if (!text.trim()) { announce(t('wfTermSaveEmpty')); return; }
    const r = await saveTextFile(exportFileName(active.shell, new Date()), text + '\n');
    if (r === 'saved') { const w = looksSensitive(text); flash(t('wfTermSaved').replace('{n}', String(countLines(text))) + (w ? ` ${t('tbSecretWarn')}` : ''), w); }
    else if (r === 'failed') flash(t('tbSaveFail'), true);
  };

  /** Tek komutun çıktısını (komut işaretçilerinden) panoya kopyalar (düz ya da renkli HTML) ya da dosyaya kaydeder; olası parola/anahtar için kısa uyarı verilir. */
  const blockOut = (which: BlockWhich, mode: BlockMode) => (active?.kind === 'pty' ? runBlockAction(ptyHandles.current.get(active.id), which, mode, active.shell, flash) : Promise.resolve());

  const recOut = () => (active?.kind === 'pty' ? toggleRecording(ptyHandles.current.get(active.id), active.shell, flash) : Promise.resolve());
  const rerunOut = (which: BlockWhich) => (active?.kind === 'pty' && active.running ? rerunBlock(ptyHandles.current.get(active.id), which, (line) => api?.pty?.write(active.id, line), flash) : Promise.resolve());

  /** Alt+Ok: bölünmüş görünümde komşu bölmeye geçer (komşu yoksa false: tuş kabuğa gider). */
  const navigatePane = (from: string, dir: NavDir): boolean => {
    const l = layoutRef.current;
    if (!l || !l.ids.includes(from)) return false;
    const to = neighborPane(l, from, dir, getComputedStyle(document.documentElement).direction === 'rtl');
    if (!to) return false;
    setActiveId(to);
    ptyHandles.current.get(to)?.focus();
    announce(t('tmPaneN').replace('{n}', String(l.ids.indexOf(to) + 1)).replace('{total}', String(l.ids.length)));
    return true;
  };

  /** Başarısız komutun çıktısını yapay zekâya sor: önce AÇIK ONAY penceresi açılır; onay yoksa hiçbir şey gitmez. */
  const openAsk = () => {
    if (!active || active.kind !== 'pty') return;
    const f = ptyHandles.current.get(active.id)?.getFailedBlock();
    if (!f) { flash(t('tsAskNone')); return; }
    setAsk({ payload: buildAskPayload({ command: f.command, output: f.output, exit: f.exit, shell: shellLabel(active.shell), intro: t('tsAskIntro'), cmdLabel: t('tsAskCmdLabel'), outLabel: t('tsAskOutLabel') }) });
  };
  /** "# istek" (G71): yerel modelden tek satırlık komut ister, satıra YAZAR (Enter göndermez); risk etiketini bildirir. */
  const nlSuggest = (pid: string, request: string) => {
    const shell = sessions.find((s) => s.id === pid)?.shell ?? '';
    flash(t('tsNlThinking'));
    void api?.ai?.shellSuggest?.(request, shellLabel(shell)).then((r) => {
      const cmd = r?.success ? safeSuggestion(r.command) : '';
      if (!cmd) { flash(t('tsNlFailed'), true); return; }
      window.setTimeout(() => { void api?.pty?.write(pid, cmd); }, 250); // kabuk yorum satırını bitirip yeni istemi çizsin
      flash(t('tsNlReady').replace('{risk}', t(riskKey(r?.risk?.level))), r?.risk?.level === 'destructive' || r?.risk?.level === 'privileged');
    }, () => flash(t('tsNlFailed'), true));
  };
  /** Başarısız komut çıktısından hata satırlarını panoya kopyalar (G72): tamamen yerel. */
  const copyErrors = () => {
    if (!active || active.kind !== 'pty') return;
    const f = ptyHandles.current.get(active.id)?.getFailedBlock();
    if (!f) { flash(t('tsAskNone')); return; }
    const d = extractErrors(f.output);
    void navigator.clipboard?.writeText(d.text).then(() => flash(t('tsErrDigestDone').replace('{n}', String(d.matched || d.text.split('\n').length)).replace('{total}', String(d.total))), () => flash(t('tsAskNone')));
  };
  const sendAsk = () => {
    if (!ask) return;
    askAssistant(ask.payload.text, 'ask'); // yalnız sohbet kipi (araç/dosya erişimi yok), yerel Ollama
    setAsk(null);
    flash(t('tsAskSent'));
    ptyHandles.current.get(activeId ?? '')?.focus();
  };
  const cancelAsk = () => { setAsk(null); flash(t('tsAskCancelled')); ptyHandles.current.get(activeId ?? '')?.focus(); };

  // ---- Bölme: tek yönde 2-4 terminal; yeni terminal etkin bölmenin yanına eklenir ----
  const splitWith = (dir: PaneDir) => {
    if (!active || active.kind !== 'pty' || !canAddPane(pair, sessions.length)) return;
    const base = active.id;
    void createSession(active.shell, 'pty').then((nid) => {
      if (!nid) return;
      const cur = layoutRef.current && layoutRef.current.ids.includes(base) ? layoutRef.current : null;
      const next = addPane(cur, base, nid, cur ? cur.dir : dir, store());
      commitLayout(next, active.cwd);
      if (next) announce(t('tmSplitDone').replace('{n}', String(next.ids.length)));
    });
  };
  const applySizes = (next: PaneLayout) => { commitLayout(next, active?.cwd ?? cwd ?? undefined); sizeStore.current = rememberSizes(store(), next); saveStore(sizeStore.current); };
  const flipSplit = () => {
    if (!pair) return;
    const dir: PaneDir = pair.dir === 'row' ? 'col' : 'row';
    commitLayout(setDir(pair, dir, store()), active?.cwd ?? cwd ?? undefined);
    announce(t('tmFlipped').replace('{dir}', t(dir === 'row' ? 'tmSplitRight' : 'tmSplitDown')));
  };
  const clearActive = () => (tab === 'log' ? onClear() : tab === 'debug' ? clearDebugConsole() : tab === 'tests' ? setTestClear((n) => n + 1) : active?.kind === 'pty' ? ptyHandles.current.get(active.id)?.clear() : active && patch(active.id, (s) => ({ ...s, output: '' })));

  // ---- Üst çubuk ----
  const problemCount = useProblems();
  const errorLogs = useMemo(() => logs.filter((l) => l.type === 'error').length, [logs]);
  const badge = (n: number, tone: string) => (n > 0 ? <span className={`px-1.5 min-w-4 rounded-full text-[10px] leading-4 text-center ${tone}`}>{n > 99 ? '99+' : n}</span> : null);
  const tabs: { id: PanelTab; label: string; icon: React.ReactNode; extra?: React.ReactNode }[] = [
    {
      id: 'problems', label: t('prbTab'), icon: <CircleX size={13} />,
      extra: badge(problemCount.errors + problemCount.warnings, problemCount.errors ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-400/20 text-amber-200')
    },
    { id: 'log', label: t('pnlOutput'), icon: <ScrollText size={13} />, extra: badge(errorLogs, 'bg-rose-500/20 text-rose-300') },
    {
      id: 'debug', label: t('pnlDebug'), icon: <Bug size={13} />,
      extra: debug.status !== 'idle' ? <span className={`size-1.5 rounded-full ${debug.status === 'paused' ? 'bg-amber-400' : 'bg-emerald-400 animate-pulse'}`} /> : null
    },
    { id: 'terminal', label: t('termTab'), icon: <SquareTerminal size={13} />, extra: sessions.length > 1 ? badge(sessions.length, 'bg-white/10 text-zinc-300') : null },
    { id: 'ports', label: t('pnlPorts'), icon: <Network size={13} /> },
    { id: 'tests', label: t('pnlTests'), icon: <FlaskConical size={13} /> },
  ];
  // Fluent tarzı sekme: etkin zemin ve alt vurgu çubuğu tek "hap"tır (listRef içinde), sekmeler arasında kayar.
  // Düğmenin kendi zemini yalnız hover'da görünür; kaplama değişkenleri açık/koyu temada uyar.
  const tabBtn = (it: (typeof tabs)[number]) => (
    <button
      key={it.id}
      role="tab"
      aria-selected={tab === it.id}
      tabIndex={tab === it.id ? 0 : -1}
      onClick={() => setTab(it.id)}
      title={it.label}
      className={`relative z-10 inline-flex items-center gap-1.5 h-7 self-center px-3 rounded-lg text-[12px] whitespace-nowrap transition-colors duration-(--dur-fast) ease-(--ease-out-soft) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-400 ${tab === it.id ? 'text-zinc-50' : 'text-zinc-400 hover:text-zinc-100'}`}
    >
      <span className="@md:hidden">{it.icon}</span>
      <span className="hidden @md:inline">{it.label}</span>
      {it.extra}
    </button>
  );


  const cursorShape = cursor === 'bar' ? 'bar' : cursor === 'underline' ? 'underline' : 'block';
  const inputStyle = { caretShape: cursorShape, caretColor: 'var(--color-zinc-100)' } as React.CSSProperties;

  return (
    <div className="@container flex flex-col h-full rounded-t-xl border-t border-nv-border overflow-hidden bg-nv-editor text-zinc-300 font-mono" style={{ fontSize }}>
      <div className="flex items-center justify-between h-9 ps-1.5 pe-2 gap-2 bg-(--term-bar) shrink-0 font-sans">
        <div ref={listRef} className="relative flex items-stretch h-full min-w-0 overflow-x-auto [scrollbar-width:none]" role="tablist" aria-label={t('termTab')} onKeyDown={onTabsKey}>
          {pill && (
            <span
              aria-hidden
              className={`absolute top-1 bottom-1 rounded-lg bg-(--active-overlay) pointer-events-none ${pillReady ?'transition-[transform,width] duration-(--dur-slow) ease-(--ease-out-soft)' : ''}`}
              style={{ left: 0, width: pill.w, transform: `translateX(${pill.x}px)` }}
            />
          )}
          {tabs.map(tabBtn)}
        </div>
        {note && tab === 'terminal' && <span title={note.text} className={`min-w-0 flex-1 truncate text-[11.5px] text-end animate-fade-in ${note.warn ? 'text-amber-300' : 'text-zinc-400'}`}>{note.text}</span>}
        <div className="flex items-center gap-0.5">
          {tab === 'terminal' && hasShell && (
            <div className="flex items-center rounded-md bg-(--hover-overlay) me-1 animate-fade-in">
              <button onClick={() => void createSession(defaultShell)} disabled={!cwd} title={t('termNew')} aria-label={t('termNew')} className="icon-btn w-6! disabled:opacity-40">
                <Plus size={15} />
              </button>
              {gitBashOk && (
                <button onClick={() => void createSession('gitbash', 'pty')} disabled={!cwd} title="Git Bash" aria-label="Git Bash" className="icon-btn w-6! disabled:opacity-40">
                  <GitBranch size={14} />
                </button>
              )}
              <span aria-hidden className="w-px h-3.5 bg-zinc-500/30" />
              <button
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  setMenu({ x: r.left - 140, y: r.bottom + 4 });
                  // Liste açılırken kurulu kabuklar yeniden taranır (yeni kurulan WSL/Git Bash hemen görünsün)
                  if (ptyOk) void api?.pty?.profiles?.(true).then(setProfiles).catch(() => {});
                }}
                disabled={!cwd}
                title={t('termPickShell')}
                aria-label={t('termPickShell')}
                className="icon-btn w-5! disabled:opacity-40"
              >
                <ChevronDown size={13} />
              </button>
            </div>
          )}
          {tab === 'terminal' && active && (
            <button onClick={() => void saveActive()} title={t('wfTermSave')} aria-label={t('wfTermSave')} className="icon-btn">
              <Download size={14} />
            </button>
          )}
          {tab === 'terminal' && active && (
            <button
              onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setBlockMenu({ x: r.left - 200, y: r.bottom + 4 }); }}
              title={t('tbMenu')} aria-label={t('tbMenu')} aria-haspopup="menu" aria-expanded={!!blockMenu} data-term-block
              className="icon-btn"
            ><ClipboardCopy size={14} /></button>
          )}
          {(tab === 'log' || tab === 'debug' || tab === 'tests' || (tab === 'terminal' && active)) && (
            <button onClick={clearActive} title={`${t('termClear')} (Ctrl+L)`} aria-label={t('termClear')} className="icon-btn">
              <Trash2 size={14} />
            </button>
          )}
          {tab === 'terminal' && active?.kind === 'pty' && (
            <button
              onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setSplitMenu({ x: r.left - 140, y: r.bottom + 4 }); }}
              title={pair ? `${t('tmSplitMenu')} · ${t('tsSplitNav')}` : t('tmSplitMenu')} aria-label={t('tmSplitMenu')} aria-haspopup="menu" aria-expanded={!!splitMenu} aria-pressed={!!pair} data-term-split
              className={`icon-btn ${pair ? 'text-indigo-300' : ''}`}
            ><Columns2 size={14} /></button>
          )}
          {tab === 'terminal' && active && (
            <button onClick={() => void closeSession(active.id)} title={t('termKill')} aria-label={t('termKill')} className="icon-btn">
              <X size={15} />
            </button>
          )}
          <button onClick={onToggleMaximize} title={maximized ? t('termRestore') : t('termMaximize')} aria-label={maximized ? t('termRestore') : t('termMaximize')} className="icon-btn">
            {maximized ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
          <button onClick={onClose} title={t('termClosePanel')} aria-label={t('termClosePanel')} className="icon-btn">
            <ChevronDown size={16} />
          </button>
        </div>
      </div>

      <div className="flex flex-1 min-h-0">
        {/* Ana alan */}
        <div className="flex-1 min-w-0 flex flex-col">
        {tab === 'terminal' && active && (
          <div key={active.id} className="flex items-center gap-2 h-8 px-3 shrink-0 font-sans text-[11.5px] text-zinc-400 min-w-0 animate-fade-in" dir="ltr">
            <span className={`size-1.5 rounded-full shrink-0 ${active.running ? 'bg-emerald-400' : 'bg-zinc-500'}`} />
            <span className="text-zinc-200 font-medium shrink-0">{shellLabel(active.shell)}</span>
            {ptyOk && (
              <span className="shrink-0 px-2 h-[18px] inline-flex items-center rounded-full bg-white/[0.07] text-[10px] text-zinc-300">
                {active.kind === 'pty' ? t('termFull') : t('termClassic')}
              </span>
            )}
            <span className="truncate min-w-0 text-zinc-500" title={active.cwd}>{shortenPath(active.cwd, 64)}</span>
            {branch && (
              <span className="shrink-0 inline-flex items-center gap-1 px-2 h-[18px] rounded-full bg-violet-400/10 text-violet-300">
                <GitBranch size={11} />{branch}
              </span>
            )}
            {active.kind === 'pty' && isFailure(failed[active.id]) && (
              <button type="button" onClick={copyErrors} data-term-copy-errors title={t('tsErrDigestTip')} aria-label={t('tsErrDigestTip')} className="ms-auto shrink-0 inline-flex items-center px-2 h-[20px] rounded-full bg-zinc-700/40 text-zinc-300 hover:bg-zinc-700/70 transition-colors duration-(--dur-fast) ease-(--ease-out-soft)">{t('tsErrDigestBtn')}</button>
            )}
            {active.kind === 'pty' && isFailure(failed[active.id]) && (
              <button
                type="button" onClick={openAsk} data-term-ask-ai
                title={t('tsAskBtnTitle').replace('{code}', String(failed[active.id]))} aria-label={t('tsAskBtnTitle').replace('{code}', String(failed[active.id]))}
                className="shrink-0 ms-1 inline-flex items-center gap-1 px-2 h-[20px] rounded-full bg-rose-400/10 text-rose-300 hover:bg-rose-400/20 transition-colors duration-(--dur-fast) ease-(--ease-out-soft) focus-visible:outline-2 focus-visible:outline-indigo-400"
              ><Sparkles size={11} />{t('tsAskBtn')}</button>
            )}
          </div>
        )}
        <div className="flex-1 min-h-0 relative">
          {sessions.filter((x) => x.kind === 'pty').map((x) => (
            <Suspense key={x.id} fallback={null}>
              <PtyView
                id={x.id}
                cwd={x.cwd}
                active={tab === 'terminal' && x.id === activeId}
                shown={tab === 'terminal' && (x.id === activeId || (!!pair && pair.ids.includes(x.id)))}
                rect={rects?.[x.id] ?? null}
                label={pair && pair.ids.includes(x.id) ? t('tmPaneN').replace('{n}', String(pair.ids.indexOf(x.id) + 1)).replace('{total}', String(pair.ids.length)) : undefined}
                onFocusPane={(pid) => { if (pair?.ids.includes(pid)) setActiveId(pid); }}
                fontSize={fontSize}
                lineHeight={lineHeight}
                cursor={cursor === 'bar' ? 'bar' : cursor === 'underline' ? 'underline' : 'block'}
                scrollback={scrollback}
                onReady={(pid, h) => { if (h) ptyHandles.current.set(pid, h); else ptyHandles.current.delete(pid); }}
                integration={x.integration}
                onBlocks={(pid, info) => setFailed((p) => (p[pid] === info.failedExit ? p : { ...p, [pid]: info.failedExit }))}
                onNavigate={navigatePane}
                onNlCommand={nlOn ? nlSuggest : undefined}
              />
            </Suspense>
          ))}
          {tab === 'terminal' && pair && (
            <TerminalDividers layout={pair} onResize={(i, d) => applySizes(resizeAt(pair, i, d))} onEqualize={() => applySizes(equalize(pair))} />
          )}
          {/* Gerçek terminal başlatılamadıysa (ör. Git Bash yok) nedeni göster: PTY'de başka çıktı olmaz */}
          {tab === 'terminal' && active?.kind === 'pty' && active.failed && (
            <div role="alert" className="absolute inset-x-3 top-3 z-10 flex items-start gap-2 rounded-lg px-3 py-2 bg-rose-500/10 text-rose-300 font-sans text-[12px] animate-fade-in">
              <CircleX size={14} className="mt-px shrink-0" />
              <span className="min-w-0">{active.status}</span>
            </div>
          )}
          {/* Sekme/oturum değişince içerik yön bilgisiyle yumuşakça belirir (gerçek terminal PtyView içinde kendi belirmesini yapar) */}
          {!(tab === 'terminal' && active?.kind === 'pty') && (
          <div
            key={tab === 'terminal' ? `terminal-${activeId}` : tab}
            className="absolute inset-0 animate-pane-in"
            style={{ '--pane-dir': paneDir.current } as React.CSSProperties}
          >
          {tab === 'problems' ? (
            <ProblemsPanel rootPath={cwd ?? undefined} />
          ) : tab === 'log' ? (
            <OutputPanel logs={logs} lineHeight={lineHeight} />
          ) : tab === 'debug' ? (
            <DebugConsolePanel lineHeight={lineHeight} />
          ) : tab === 'ports' ? (
            <PortsPanel />
          ) : tab === 'tests' ? (
            <TestPanel
              root={cwd ?? null}
              clearKey={testClear}
              onOpenFolder={onOpenFolder}
            />
          ) : !cwd && sessions.length === 0 ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-zinc-500 font-sans text-[13px]">
              <SquareTerminal size={20} className="opacity-60" />
              <span>{t('termNeedFolder')}</span>
              {onOpenFolder && (
                <button onClick={onOpenFolder} className="flex items-center gap-1.5 h-7 px-3 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[12px] transition-colors">
                  <FolderOpen size={13} />
                  {t('openFolder')}
                </button>
              )}
            </div>
          ) : (
            <div ref={scrollRef} dir="ltr" onScroll={onScroll} onClick={focusInput} className="absolute inset-0 overflow-y-auto px-3 py-1.5" style={{ lineHeight }} data-terminal-scroll="">
              {active && (
                <>
                  <Output text={active.output} />
                  {active.status && <div className="text-amber-300/90 animate-fade-in">{active.status}</div>}
                  {active.running && (
                    <form onSubmit={submit} className="flex items-center" style={{ minHeight: `${lineHeight}em` }}>
                      <span className="shrink-0 max-w-[60%] truncate whitespace-pre select-none" title={active.cwd}>
                        {active.shell === 'powershell' && <span className="font-bold" style={{ color: 'var(--ansi-4)' }}>PS </span>}
                        <span style={{ color: 'var(--ansi-6)' }}>{shortenPath(active.cwd)}</span>
                        {branch && <span style={{ color: 'var(--ansi-5)' }}> ({branch})</span>}
                        <span className="text-zinc-300">&gt; </span>
                      </span>
                      <div className="relative flex-1 min-w-0 self-stretch">
                        <div ref={overlayRef} aria-hidden className="absolute inset-0 flex items-center whitespace-pre overflow-hidden pointer-events-none">
                          {tokens.map((tk, i) => (
                            <span key={i} style={{ color: colorInput ? TOKEN_COLOR[tk.kind] ?? 'var(--color-zinc-200)' : 'var(--color-zinc-200)' }}>
                              {tk.text}
                            </span>
                          ))}
                        </div>
                        <input
                          ref={inputRef}
                          type="text"
                          value={input}
                          onChange={(e) => setInput(e.target.value)}
                          onKeyDown={onKeyDown}
                          spellCheck={false}
                          autoComplete="off"
                          autoFocus
                          aria-label={t('termPlaceholder')}
                          className="absolute inset-0 w-full h-full bg-transparent text-transparent outline-none"
                          style={inputStyle}
                        />
                      </div>
                    </form>
                  )}
                </>
              )}
              {!active && cwd && <div className="text-zinc-500 font-sans">{t('termStarting')}</div>}
            </div>
          )}
          </div>
          )}
        </div>
        </div>

        {/* Oturum listesi: birden fazla terminal varken (VS Code gibi) sağda; Fluent kart satırları */}
        {tab === 'terminal' && sessions.length > 1 && (
          <div className="w-44 shrink-0 border-s border-nv-border overflow-y-auto font-sans p-1.5 flex flex-col gap-0.5 animate-fade-in" role="tablist" aria-label={t('termTab')}>
            {sessions.map((s) => {
              const on = s.id === activeId;
              return (
                <div
                  key={s.id}
                  role="tab"
                  aria-selected={on}
                  tabIndex={0}
                  onClick={() => setActiveId(s.id)}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setActiveId(s.id)}
                  className={`group relative flex items-center gap-2 h-8 ps-3 pe-1 rounded-md cursor-pointer text-[12px] animate-tab-in transition-[background-color,color,transform] duration-(--dur-fast) ease-(--ease-out-soft) active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-indigo-400 ${on ? 'bg-(--active-overlay) text-zinc-50' : 'text-zinc-400 hover:bg-(--hover-overlay) hover:text-zinc-100'}`}
                >
                  <span className={`absolute start-[3px] top-2 bottom-2 w-[3px] rounded-full bg-indigo-400 origin-center transition-[transform,opacity] duration-(--dur-base) ease-(--ease-out-soft) ${on ? 'scale-y-100 opacity-100' : 'scale-y-0 opacity-0'}`} />
                  {shellIcon(s.shell, s.running ? 'text-emerald-400 shrink-0' : 'text-zinc-500 shrink-0')}
                  <span className="truncate flex-1">
                    {shellLabel(s.shell)}{ptyOk && s.kind === 'pipe' ? <span className="text-zinc-500"> · {t('termClassic')}</span> : null} <span className="text-zinc-500">{baseName(s.cwd)}</span>
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      void closeSession(s.id);
                    }}
                    aria-label={t('termKill')}
                    title={t('termKill')}
                    className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 p-1 rounded-sm hover:bg-(--active-overlay) transition-[opacity,background-color] duration-(--dur-fast)"
                  >
                    <X size={12} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {ask && <TerminalAskDialog payload={ask.payload} recipient={recipientFor(askModel)} onSend={sendAsk} onCancel={cancelAsk} />}

      {splitMenu && (
        <PopupMenu
          x={splitMenu.x}
          y={splitMenu.y}
          onClose={() => setSplitMenu(null)}
          items={[
            ...(pair
              ? [
                  { label: t('tmAddPane'), icon: <Columns2 size={13} />, disabled: !canAddPane(pair, sessions.length) || !cwd, hint: pair.ids.length >= MAX_PANES ? t('tmMaxPanes') : sessions.length >= 12 ? t('oiSplitMax') : undefined, onClick: () => splitWith(pair.dir) },
                  { label: t('tmFlip'), icon: <Columns2 size={13} />, onClick: flipSplit },
                  { label: t('tmEqualize'), icon: <Columns2 size={13} />, onClick: () => applySizes(equalize(pair)) },
                  { separator: true as const },
                  { label: t('oiUnsplit'), icon: <X size={13} />, onClick: () => { commitLayout(null, active?.cwd ?? cwd ?? undefined); announce(t('oiSplitOff')); } }
                ]
              : [
                  { label: t('tmSplitRight'), icon: <Columns2 size={13} />, disabled: !canAddPane(null, sessions.length) || !cwd, hint: sessions.length >= 12 ? t('oiSplitMax') : undefined, onClick: () => splitWith('row') },
                  { label: t('tmSplitDown'), icon: <Rows2 size={13} />, disabled: !canAddPane(null, sessions.length) || !cwd, hint: sessions.length >= 12 ? t('oiSplitMax') : undefined, onClick: () => splitWith('col') }
                ])
          ]}
        />
      )}

      {blockMenu && (
        <PopupMenu
          x={blockMenu.x}
          y={blockMenu.y}
          onClose={() => setBlockMenu(null)}
          items={buildBlockMenu({ hasTerminal: active?.kind === 'pty' }).flatMap((it) => [
            ...(it.separatorBefore ? [{ separator: true as const }] : []),
            {
              label: t(blockLabelKey(it.mode, it.which)),
              icon: it.mode === 'save' ? <Download size={13} /> : <ClipboardCopy size={13} />,
              disabled: !!it.disabled,
              hint: it.disabled ? t('tbClassicOnly') : undefined,
              onClick: () => void blockOut(it.which, it.mode)
            }
          ]).concat(buildRerunMenu({ hasTerminal: active?.kind === 'pty' && !!active.running }).flatMap((it) => [
            ...(it.separatorBefore ? [{ separator: true as const }] : []),
            { label: t(rerunLabelKey(it.which)), icon: <RotateCcw size={13} />, disabled: !!it.disabled, hint: it.disabled ? t('tbClassicOnly') : undefined, onClick: () => void rerunOut(it.which) }
          ])).concat([{ label: t(active?.kind === 'pty' && ptyHandles.current.get(active.id)?.isRecording() ? 'tbRecStop' : 'tbRecStart'), icon: <Circle size={13} />, disabled: active?.kind !== 'pty', hint: active?.kind !== 'pty' ? t('tbClassicOnly') : undefined, onClick: () => void recOut() }])}
        />
      )}

      {menu && (
        <PopupMenu
          x={menu.x}
          y={menu.y}
          onClose={() => setMenu(null)}
          items={[
            ...(ptyOk
              ? [
                  // Bilgisayarda kurulu tüm kabuklar (PowerShell, CMD, Git Bash, WSL dağıtımları, Cygwin, MSYS2, Nushell…): gerçek terminal
                  ...profiles.map((p) => ({ label: p.label, icon: shellIcon(p.id, ''), onClick: () => void createSession(p.id, 'pty') })),
                  // Git Bash kurulu değilse de listelenir: soluk görünür, ipucu nedenini söyler
                  ...(gitBashOk ? [] : [{ label: 'Git Bash', icon: <GitBranch size={13} />, disabled: true, hint: t('termNoGitBash'), onClick: () => {} }]),
                  { separator: true as const }
                ]
              : []),
            { label: ptyOk ? `PowerShell · ${t('termClassic')}` : 'PowerShell', icon: <SquareTerminal size={13} />, onClick: () => void createSession('powershell', 'pipe') },
            { label: ptyOk ? `CMD · ${t('termClassic')}` : 'CMD', icon: <SquareTerminal size={13} />, onClick: () => void createSession('cmd', 'pipe') }
          ]}
        />
      )}
    </div>
  );
};

// memo: gizli terminal paneli, ilgisiz App durumu (palet, yeniden boyutlama) değişince yeniden çizilmesin (16.12.2026, render-bench ölçümü).
export const Terminal = React.memo(TerminalImpl);
