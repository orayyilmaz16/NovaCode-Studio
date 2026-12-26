import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GitHistory } from './GitHistory';
import { GitHistoryFilter } from './GitHistoryFilter';
import { GitStashPanel } from './GitStashPanel';
import { GitBisectPanel } from './GitBisectPanel';
import { GitFileHistory } from './GitFileHistory';
import { GitCompare } from './GitCompare';
import { CommitTemplateButton } from './CommitTemplateButton';
import { useFileHistoryRequest, requestFileHistory, useHeadCompareRequest, clearHeadCompare } from '../services/fileHistoryBridge';
import { HISTORY_MAX, useGitHistoryPages } from '../services/useGitHistoryPages';
import { AiCommitButton } from './AiCommitButton';
import { CodeReviewPanel } from './CodeReviewPanel';
import { CommitSplitPanel } from './CommitSplitPanel';
import type { SplitGroup } from '../services/commitSplit';
import { GitPrimaryButton } from './GitPrimaryButton';
import { isPrimaryBusy, primaryAction } from '../services/gitPrimaryAction';
import { aiErrorKey } from '../services/aiCommitButton';
import { PrDraft } from './PrDraft';
import { ResizableBody } from './ResizableBody';
import { useConfirm } from './ConfirmDialog';
const ConflictResolver = lazy(() => import('./ConflictResolver').then((m) => ({ default: m.ConflictResolver })));
import {
  GitBranch,
  GitCommit,
  GitMerge,
  GitPullRequest,
  UploadCloud,
  DownloadCloud,
  RefreshCw,
  AlertCircle,
  CircleDot,
  ExternalLink,
  Plus,
  Minus,
  Undo2,
  RefreshCcw,
  Loader2,
  CloudUpload,
  ChevronDown,
  ChevronRight,
  MoreHorizontal,
  FileText,
  Tag,
  Archive,
  Check,
  CopyPlus,
  GitCompareArrows,
  X
} from 'lucide-react';
import type { FileItem, GitCommitFile, GitCommitInfo, GitFile, GitLogFilter, GitResult, GitStash, GitStatus, GithubRepoInfo } from '../types';
import { t } from '../i18n/uiText';
import '../i18n/uiTextScm';
import '../i18n/uiTextGitExtras';
import '../i18n/uiTextGitLocal';
import '../i18n/uiTextGitConflict';
import '../i18n/uiTextGitHist';
import { lintCommitMessage } from '../services/commitType';
import { GitWorktreePanel } from './GitWorktreePanel';
import { GitPrPanel } from './GitPrPanel';
import { GitRebasePanel } from './GitRebasePanel';
import { useGithubAuth } from '../services/useGithubAuth';
import { useSettingValue } from '../services/SettingsContext';
import { explainGit, splitPath } from '../services/gitExplain';
import { languageFromName } from '../services/lang';
import { FileTypeIcon } from './FileTypeIcon';
import { PopupMenu, type MenuItem } from './Menu';
import type { PickerMode } from './BranchPicker';
import '../i18n/uiTextTheme'; // taşınan metinler (gecikmeli sözlük)

interface GitPanelProps {
  status: GitStatus;
  currentRepoPath: string | null;
  onRefresh: () => void | Promise<void>;
  onLog?: (type: 'info' | 'error', text: string) => void;
  /** Fark sekmesi aç (salt okunur). */
  onOpenDiff: (item: FileItem) => void;
  onOpenFile: (path: string) => void;
  /** Dal/etiket seçiciyi aç (uygulama kabuğunda durur; durum çubuğuyla ortaktır). */
  onPicker: (mode: PickerMode) => void;
  /** Seçici gibi dış kaynaklı işlem sonuçları. */
  notice?: { id: number; ok: boolean; text: string } | null;
}

type Feedback = { kind: 'ok' | 'err'; text: string } | null;
type Ask = { kind: 'tag'; name: string; msg: string } | { kind: 'stash'; msg: string } | null;

const STATUS_COLOR: Record<string, string> = {
  M: 'text-amber-400',
  A: 'text-emerald-400',
  U: 'text-emerald-400',
  D: 'text-rose-400',
  R: 'text-sky-400',
  C: 'text-sky-400',
  '!': 'text-rose-400'
};
const NAME_COLOR: Record<string, string> = {
  M: 'text-amber-200',
  A: 'text-emerald-200',
  U: 'text-emerald-200',
  D: 'text-rose-300 line-through',
  R: 'text-sky-200',
  '!': 'text-rose-300'
};

const iconBtn = 'p-1 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 disabled:opacity-40 disabled:hover:bg-transparent';
const field = 'w-full bg-nv-editor border border-zinc-700/80 rounded px-2 py-1.5 text-xs text-zinc-200 outline-none focus:border-indigo-500';
const primaryBtn = 'w-full flex items-center justify-center gap-1.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white rounded font-medium transition-colors cursor-pointer text-xs';

interface FileRowProps {
  f: GitFile;
  side: 'staged' | 'unstaged' | 'conflict';
  busy: boolean;
  onOpenDiff: (f: GitFile, side: 'staged' | 'unstaged') => void;
  onOpenFile: (f: GitFile) => void;
  onStage: (f: GitFile) => void;
  onUnstage: (f: GitFile) => void;
  onDiscard: (f: GitFile) => void;
  onResolve: (f: GitFile, side: 'ours' | 'theirs') => void;
}

const FileRow: React.FC<FileRowProps> = ({ f, side, busy, onOpenDiff, onOpenFile, onStage, onUnstage, onDiscard, onResolve }) => {
  const { dir, name } = splitPath(f.path);
  const letter = side === 'conflict' ? '!' : side === 'staged' ? f.index : f.untracked ? 'U' : f.worktree;
  return (
    <div
      className="flex items-center gap-1.5 ps-3 pe-2 h-[22px] rounded hover:bg-zinc-800/50 group cursor-pointer"
      title={f.orig ? `${f.orig} → ${f.path}` : f.path}
      onClick={() => (side === 'conflict' ? onOpenFile(f) : onOpenDiff(f, side))}
    >
      <FileTypeIcon name={name} size={15} />
      <span className="truncate flex-1 min-w-0">
        <span className={NAME_COLOR[letter] ?? 'text-zinc-200'}>{name}</span>
        {dir && <span className="text-zinc-500 ms-1.5 text-[11px]">{dir}</span>}
      </span>
      <span className="hidden group-hover:flex items-center" onClick={(e) => e.stopPropagation()}>
        {side !== 'conflict' && letter !== 'D' && (
          <button className={iconBtn} title={t('scmOpenFile')} aria-label={t('scmOpenFile')} onClick={() => onOpenFile(f)}>
            <FileText size={12} />
          </button>
        )}
        {side === 'conflict' && (
          <>
            <button className={iconBtn} title={t('scmAcceptOurs')} aria-label={t('scmAcceptOurs')} disabled={busy} onClick={() => onResolve(f, 'ours')}>
              <Undo2 size={12} />
            </button>
            <button className={iconBtn} title={t('scmAcceptTheirs')} aria-label={t('scmAcceptTheirs')} disabled={busy} onClick={() => onResolve(f, 'theirs')}>
              <DownloadCloud size={12} />
            </button>
          </>
        )}
        {side === 'unstaged' && (
          <button className={iconBtn} title={t('gitDiscard')} aria-label={t('gitDiscard')} disabled={busy} onClick={() => onDiscard(f)}>
            <Undo2 size={12} />
          </button>
        )}
        {side === 'unstaged' || side === 'conflict' ? (
          <button className={iconBtn} title={t('gitStage')} aria-label={t('gitStage')} disabled={busy} onClick={() => onStage(f)}>
            <Plus size={12} />
          </button>
        ) : (
          <button className={iconBtn} title={t('gitUnstage')} aria-label={t('gitUnstage')} disabled={busy} onClick={() => onUnstage(f)}>
            <Minus size={12} />
          </button>
        )}
      </span>
      <span className={`font-mono text-[10px] font-bold w-4 text-center ${STATUS_COLOR[letter] ?? 'text-zinc-400'}`}>{letter}</span>
    </div>
  );
};

const Section: React.FC<{ id?: string; defaultHeight?: number; title: string; count?: number; open: boolean; onToggle: () => void; actions?: React.ReactNode; children: React.ReactNode }> = ({ id, defaultHeight, title, count, open, onToggle, actions, children }) => (
  <div className="py-1 border-b border-zinc-800/80">
    <div className="group/sec flex items-center h-6 pe-2 text-[11px] text-zinc-400 font-semibold uppercase tracking-wider">
      <button onClick={onToggle} aria-expanded={open} title={t('scmCollapse')} className="flex items-center gap-1 flex-1 min-w-0 ps-1.5 h-full text-start hover:text-zinc-200">
        <ChevronRight size={13} className={`shrink-0 transition-transform duration-(--dur-base) ease-(--ease-out-soft) ${open ? 'rotate-90' : ''}`} />
        <span className="truncate">{title}</span>
      </button>
      <span className="flex items-center opacity-0 pointer-events-none group-hover/sec:opacity-100 group-hover/sec:pointer-events-auto group-focus-within/sec:opacity-100 group-focus-within/sec:pointer-events-auto transition-opacity duration-(--dur-fast)">{actions}</span>
      {count !== undefined && count > 0 && <span className="ms-1 px-1.5 rounded-full bg-zinc-700/70 text-[10px] text-zinc-300 normal-case tracking-normal">{count}</span>}
    </div>
    <div
      inert={!open}
      aria-hidden={!open}
      style={{ display: 'grid', gridTemplateRows: open ? '1fr' : '0fr', opacity: open ? 1 : 0, transition: 'grid-template-rows var(--dur-slow) var(--ease-out-soft), opacity var(--dur-base) ease' }}
    >
      <div className="min-h-0 overflow-hidden px-1">
        {id ? <ResizableBody id={id} defaultHeight={defaultHeight}>{children}</ResizableBody> : children}
      </div>
    </div>
  </div>
);

export const GitPanel: React.FC<GitPanelProps> = ({ status, currentRepoPath, onRefresh, onLog, onOpenDiff, onOpenFile, onPicker, notice }) => {
  const { auth } = useGithubAuth();
  const statusMs = Math.max(3, Number(useSettingValue('gitStatusInterval')) || 8) * 1000;
  const fetchMs = Math.max(15, Number(useSettingValue('gitFetchInterval')) || 60) * 1000;
  const autoFetch = useSettingValue('gitAutoFetch') !== false;
  const [message, setMessage] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiDone, setAiDone] = useState(0);
  const aiAvailable = typeof window !== 'undefined' && !!window.electronAPI?.ai?.commitMessage;
  const aiBusyRef = useRef(false);
  const repoNowRef = useRef<string | null>(currentRepoPath);
  repoNowRef.current = currentRepoPath;
  // Panel kapanırsa süren üretim iptal edilir (Ollama boşuna çalışmasın)
  useEffect(() => () => {
    if (aiBusyRef.current) void window.electronAPI?.ai?.commitMessageCancel?.();
  }, []);
  // Commit taslağı depo başına yerelde saklanır (panel kapansa ya da uygulama yeniden açılsa kaybolmaz); commit sonrası silinir.
  // Not: taslak yalnız bu cihazın localStorage'ındadır, hiçbir yere gönderilmez.
  const draftKey = currentRepoPath ? `nova.git.draft:${currentRepoPath}` : '';
  useEffect(() => {
    if (!draftKey) return;
    try { setMessage(localStorage.getItem(draftKey) || ''); } catch { /* depolama kapalı */ }
  }, [draftKey]);
  useEffect(() => {
    if (!draftKey) return;
    const id = setTimeout(() => {
      try { if (message) localStorage.setItem(draftKey, message); else localStorage.removeItem(draftKey); } catch { /* depolama kapalı */ }
    }, 400);
    return () => clearTimeout(id);
  }, [draftKey, message]);
  const subjectLen = Array.from(message.split('\n')[0]).length;
  const lint = lintCommitMessage(message); // yumuşak ipuçları (commit'i engellemez)
  const [busy, setBusy] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [ask, setAsk] = useState<Ask>(null);
  const [menu, setMenu] = useState<{ x: number; y: number; kind: 'more' | 'commit' } | null>(null);
  // Tüm bölümler açılır listedir; açık/kapalı durumu hatırlanır (yerel tercih)
  const [open, setOpen] = useState<Record<string, boolean>>(() => {
    const base: Record<string, boolean> = { branch: true, commit: true, merge: true, staged: true, changes: true, stash: true, github: true, pr: false, publish: false, history: true, bisect: false };
    try {
      const saved = JSON.parse(localStorage.getItem('nova.git.sections') || 'null');
      if (saved && typeof saved === 'object') return { ...base, ...saved };
    } catch { /* bozuk kayıt: varsayılana dön */ }
    return base;
  });
  useEffect(() => {
    try { localStorage.setItem('nova.git.sections', JSON.stringify(open)); } catch { /* depolama yoksa sessiz geç */ }
  }, [open]);
  const [cmpOpen, setCmpOpen] = useState(false);
  const [pr, setPr] = useState({ title: '', body: '', draft: false });
  const [pub, setPub] = useState({ name: '', isPrivate: true });
  const prOpen = !!open.pr;
  const pubOpen = !!open.publish;
  const historyOpen = !!open.history;
  const historyRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (historyOpen) requestAnimationFrame(() => historyRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
  }, [historyOpen]);
  const [histAll, setHistAll] = useState(() => { try { return localStorage.getItem('nova.git.histAll') !== '0'; } catch { return true; } });
  const setHistAllPersist = (v: boolean) => { setHistAll(v); try { localStorage.setItem('nova.git.histAll', v ? '1' : '0'); } catch { /* depolama kapalı */ } };
  const [commits, setCommits] = useState<GitCommitInfo[]>([]);
  // Geçmiş süzgeci: dal/etiket + arama (ana süreçte doğrulanır); etkinken şeritler çizilmez (düz liste)
  const [histFilter, setHistFilter] = useState<GitLogFilter>({});
  const [filterError, setFilterError] = useState(false);
  const logOpts = histFilter.ref || histFilter.query ? histFilter : undefined;
  const [stashes, setStashes] = useState<GitStash[]>([]);
  const { confirm, dialog } = useConfirm(); // tarayıcı onayı yerine ortak onay penceresi
  const [resolverOpen, setResolverOpen] = useState(false); // çakışma çözücü
  // Dosya geçmişi: gezgin menüsünden gelen istek (göreli yol) → o dosyayı değiştiren commit'ler
  const histReq = useFileHistoryRequest();
  const [fileHist, setFileHist] = useState<{ path: string; commits: Array<{ hash: string; author: string; when: string; subject: string }> } | null>(null);
  useEffect(() => {
    if (!histReq || !currentRepoPath || !api?.gitFileLog) { setFileHist(null); return; }
    let live = true;
    void api.gitFileLog(currentRepoPath, histReq, 30).then((r) => { if (live) setFileHist({ path: histReq, commits: r.success ? r.commits ?? [] : [] }); });
    return () => { live = false; };
  }, [histReq, currentRepoPath]);
  const [openCommit, setOpenCommit] = useState<string | null>(null);
  const [commitFiles, setCommitFiles] = useState<Record<string, GitCommitFile[]>>({});
  const [repoInfo, setRepoInfo] = useState<GithubRepoInfo | null>(null);
  const refreshRef = useRef(onRefresh);
  refreshRef.current = onRefresh;
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const isRepo = status.isRepo;
  // Yerel işlemler GitHub oturumu istemez; yalnız uzak işlemler (gönder/çek/getir/yayınla) oturum ister: oturum yoksa uzak eylemler kapalı sayılır.
  const hasRemote = !!status.hasRemote && auth.connected;
  const remoteLocked = !!status.hasRemote && !auth.connected;
  const files: GitFile[] = status.files ?? [];
  const conflicts = files.filter((f) => f.conflict);
  const staged = files.filter((f) => !f.conflict && f.index);
  const unstaged = files.filter((f) => !f.conflict && (f.worktree || f.untracked));
  // Sahnelemeden commit: sahne boşken tüm değişiklikler sahnelenip commit edilir (çakışma varsa kapalı)
  const canSmart = staged.length === 0 && unstaged.length > 0 && conflicts.length === 0;
  const canCommit = !!message.trim() && (staged.length > 0 || canSmart);
  const api = typeof window !== 'undefined' ? window.electronAPI : undefined;

  const say = useCallback(
    (kind: 'ok' | 'err', text: string) => {
      setFeedback({ kind, text });
      clearTimeout(feedbackTimer.current);
      feedbackTimer.current = setTimeout(() => setFeedback(null), kind === 'ok' ? 3500 : 9000);
      onLog?.(kind === 'ok' ? 'info' : 'error', text);
    },
    [onLog]
  );

  // Dış kaynaklı sonuç (dal seçici vb.) bu panelde de görünür
  useEffect(() => {
    if (notice) setFeedback({ kind: notice.ok ? 'ok' : 'err', text: notice.text });
  }, [notice]);

  // Bir Git işlemini çalıştırır: meşgul göstergesi, hata çevirisi, sonra durumu yeniler.
  const run = async (label: string, fn: () => Promise<GitResult>, okText?: string): Promise<boolean> => {
    if (busy) return false;
    setBusy(label);
    try {
      const res = await fn();
      if (res.success) {
        if (okText) say('ok', okText);
      } else {
        say('err', explainGit(res));
      }
      await refreshRef.current();
      return res.success;
    } catch (err) {
      say('err', String(err));
      return false;
    } finally {
      setBusy(null);
    }
  };

  // ---- Canlı güncellemeler ----
  // Tek zamanlayıcı (P-26): durum (statusMs), uzak getirme (fetchMs) ve GitHub bilgisi (30 sn) tek aralıkta, süresi dolana göre çalışır.
  // Pencere gizliyken hiçbiri çalışmaz; görünür/odaklı olunca hemen bir tur yapılır. Anlık güncelleme .git izleyicisinden gelir.
  const canFetch = autoFetch && hasRemote && auth.connected && !!api?.gitFetch;
  const canInfo = hasRemote && auth.connected && !!window.electronAPI?.github;
  useEffect(() => {
    if (!currentRepoPath || !isRepo) return;
    let cancelled = false;
    const gh = window.electronAPI?.github;
    const jobs: { every: number; last: number; run: () => Promise<void> | void }[] = [
      // 1) Terminal/başka araçta yapılan değişiklikler
      { every: statusMs, last: Date.now(), run: () => refreshRef.current() }
    ];
    // 2) Uzak depodaki yeni commit'ler (ahead/behind için) sessizce getirilir
    if (canFetch && api) jobs.push({ every: fetchMs, last: 0, run: async () => { await api.gitFetch(currentRepoPath); if (!cancelled) await refreshRef.current(); } });
    // 3) GitHub'daki açık PR'lar ve Actions koşuları
    if (canInfo && gh) jobs.push({ every: 30000, last: 0, run: async () => { const info = await gh.repoInfo(currentRepoPath); if (!cancelled) setRepoInfo(info); } });
    const tick = () => {
      if (document.hidden) return;
      const now = Date.now();
      for (const j of jobs) {
        if (now - j.last >= j.every) { j.last = now; void j.run(); }
      }
    };
    tick();
    const id = setInterval(tick, Math.min(...jobs.map((j) => j.every)));
    document.addEventListener('visibilitychange', tick);
    return () => {
      cancelled = true;
      clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [currentRepoPath, isRepo, canFetch, canInfo, api, statusMs, fetchMs]);

  useEffect(() => { if (!currentRepoPath || !isRepo || !canInfo) setRepoInfo(null); }, [currentRepoPath, isRepo, canInfo]);

  // 4) Geçmiş ve stash listesi, durum her yenilendiğinde tazelenir.
  useEffect(() => {
    if (!currentRepoPath || !isRepo || !api) return;
    let cancelled = false;
    void api.gitLog(currentRepoPath, histAll ? 150 : 60, histAll, 0, logOpts).then((r) => {
      if (cancelled) return;
      setFilterError(!r.success);
      if (r.success) setCommits(r.commits);
    });
    void api.gitStashList(currentRepoPath).then((r) => {
      if (!cancelled && r.success) setStashes(r.stashes);
    });
    return () => {
      cancelled = true;
    };
  }, [status, currentRepoPath, isRepo, api, histAll, histFilter]);

  // Geçmiş sayfalama (salt okunur): ilk sayfa yukarıdaki yoklamadan, eski sayfalar "Daha fazla yükle" ile gelir
  const histFirstSize = histAll ? 150 : 60;
  const fetchHistPage = useCallback(async (skip: number, limit: number) => {
    const r = await api?.gitLog(currentRepoPath ?? '', limit, histAll, skip, logOpts);
    return r?.success ? r.commits : null;
  }, [api, currentRepoPath, histAll, histFilter]);
  const pages = useGitHistoryPages({ repo: currentRepoPath, all: histAll, first: commits, firstSize: histFirstSize, fetchPage: fetchHistPage, filterKey: `${histFilter.ref ?? ''}|${histFilter.query ?? ''}` });
  const allCommits = pages.commits;

  // Gezgin "Git HEAD ile karşılaştır": panel hazır (depo, fark açıcı atanmış) olunca tek sefer işlenir
  const headReq = useHeadCompareRequest();
  const openDiffRef = useRef<null | ((req: { path: string; ref?: string; worktree?: boolean }, title: string) => Promise<void>)>(null);
  useEffect(() => {
    if (!headReq || !isRepo || !currentRepoPath || !openDiffRef.current) return;
    clearHeadCompare();
    void openDiffRef.current({ path: headReq.path, ref: 'HEAD', worktree: true }, t('glDiffHead').replace('{n}', splitPath(headReq.path).name));
  }, [headReq, isRepo, currentRepoPath, status]);

  useEffect(() => () => clearTimeout(feedbackTimer.current), []);

  // ---- Durum ekranları ----
  const center = 'flex flex-col items-center justify-center h-full p-4 text-center text-zinc-500 text-xs';

  // Commit yazarının GitHub profili: yalnız bağlı hesap + GitHub remote varken (kanca early return'lerden önce olmalı)
  const fetchAuthor = useMemo(
    () => (canInfo && repoInfo?.available && currentRepoPath && window.electronAPI?.github
      ? (h: string) => window.electronAPI!.github.commitAuthor(currentRepoPath, h)
      : undefined),
    [canInfo, repoInfo?.available, currentRepoPath]
  );

  if (!currentRepoPath || !api) {
    return (
      <div className={center}>
        <GitBranch size={32} className="mb-2 text-zinc-500 opacity-60" />
        <p className="mt-1">{t('gitOpenFolder')}</p>
      </div>
    );
  }

  const repo = currentRepoPath;
  const sep = repo.includes('\\') ? '\\' : '/';
  const absOf = (rel: string) => `${repo.replace(/[\\/]+$/, '')}${sep}${rel.split('/').join(sep)}`;

  if (!isRepo) {
    return (
      <div className={center}>
        <AlertCircle size={32} className="mb-2 text-amber-500 opacity-80" />
        <p className="font-semibold text-zinc-300">{t('gitNotRepo')}</p>
        <button onClick={() => run('init', () => api.gitInit(repo))} disabled={!!busy} className={`${primaryBtn} mt-3 max-w-[220px]`}>
          {busy === 'init' ? <Loader2 size={14} className="animate-spin" /> : <GitBranch size={14} />}
          <span>{t('gitInit')}</span>
        </button>
        {feedback && <p className={`mt-2 ${feedback.kind === 'err' ? 'text-rose-300' : 'text-emerald-300'}`}>{feedback.text}</p>}
      </div>
    );
  }

  // ---- Fark sekmesi ----
  const openFileDiff = async (req: { path: string; orig?: string; staged?: boolean; ref?: string; ref2?: string; base?: string; worktree?: boolean }, title: string) => {
    const res = await api.gitDiffFile(repo, req);
    if (!res.success) {
      say('err', explainGit(res));
      return;
    }
    const name = splitPath(req.path).name;
    const idKey = req.ref2 ? `pair:${req.ref}..${req.ref2}` : req.worktree ? `work:${req.ref}` : req.base ? `compare:${req.base}...${req.ref}` : req.ref ? `commit:${req.ref}` : req.staged ? 'staged' : 'unstaged';
    onOpenDiff({
      id: `diff:${idKey}:${req.path}`,
      name: title,
      type: 'file',
      language: languageFromName(name),
      diff: {
        original: res.original ?? '',
        modified: res.modified ?? '',
        filePath: absOf(req.path),
        note: res.binary ? 'binary' : res.tooLarge ? 'tooLarge' : undefined,
        source: req.ref ? undefined : { repo, path: req.path, orig: req.orig, staged: req.staged }
      }
    });
  };
  openDiffRef.current = openFileDiff;
  const showDiff = (f: GitFile, side: 'staged' | 'unstaged') =>
    openFileDiff({ path: f.path, orig: f.orig, staged: side === 'staged' }, t(side === 'staged' ? 'scmDiffStaged' : 'scmDiffWorking').replace('{n}', splitPath(f.path).name));
  const showCommitDiff = (hash: string, cf: GitCommitFile) =>
    openFileDiff({ path: cf.path, orig: cf.orig, ref: hash }, t('scmDiffCommit').replace('{n}', splitPath(cf.path).name).replace('{h}', hash));

  const toggleCommit = async (hash: string) => {
    if (openCommit === hash) {
      setOpenCommit(null);
      return;
    }
    setOpenCommit(hash);
    if (!commitFiles[hash]) {
      const r = await api.gitCommitFiles(repo, hash);
      if (r.success) setCommitFiles((m) => ({ ...m, [hash]: r.files }));
    }
  };

  // ---- Eylemler ----
  const doCommit = async (e?: React.FormEvent, after: 'none' | 'push' | 'sync' = 'none') => {
    e?.preventDefault();
    if (!canCommit) return;
    let ok = false;
    if (staged.length > 0) {
      ok = await run('commit', () => api.gitCommit(repo, message), t('gitCommitDone'));
    } else {
      // Sahne boş: tüm değişiklikler sahnelenip commit edilir (onaylı; gizli dosyalar ana süreçte hariç tutulur)
      if (!(await confirm(t('scmCommitAllConfirm').replace('{n}', String(unstaged.length))))) return;
      let skipped = 0;
      ok = await run('commit', async () => {
        const r = await api.gitCommitAll(repo, message);
        skipped = r.skipped?.length ?? 0;
        return r;
      }, t('gitCommitDone'));
      if (ok && skipped > 0) say('ok', `${t('gitCommitDone')} · ${t('scmCommitSkipped').replace('{n}', String(skipped))}`);
    }
    if (!ok) return;
    setMessage('');
    if (after === 'push') await run('push', () => api.gitPush(repo), t('gitDone'));
    else if (after === 'sync') await run('sync', () => api.gitSync(repo), t('gitSyncDone'));
  };

  // Yapay zekâ ile commit mesajı: sahnelenen değişikliklerden, yalnız yerel Ollama ile. Çalışırken aynı düğme durdurur.
  // Commit bölme önerisi (G58): grubu sahnele = grup dışındakileri sahneden çıkar (onayla), grubu sahnele, başlığı taslağa yaz. Dosyalar değişmez.
  const stageSplitGroup = async (g: SplitGroup): Promise<boolean> => {
    if (!repo || !api) return false;
    const outside = staged.map((f) => f.path).filter((p) => !g.files.includes(p));
    if (outside.length && !(await confirm(t('csConfirm').replace('{n}', String(outside.length))))) return false;
    if (outside.length && !(await run('unstage', () => api.gitUnstage(repo, outside)))) return false;
    if (!(await run('stage', () => api.gitStage(repo, g.files)))) return false;
    setMessage(g.title);
    return true;
  };
  const doAiMessage = async () => {
    const ai = window.electronAPI?.ai;
    if (!ai?.commitMessage) return;
    if (aiBusyRef.current) { void ai.commitMessageCancel?.(); return; }
    if (staged.length === 0 && unstaged.length === 0) { say('err', t('scmAiNoChanges')); return; }
    if (message.trim() && !(await confirm(t('scmAiOverwrite')))) return;
    const forRepo = repo;
    aiBusyRef.current = true;
    setAiBusy(true);
    try {
      const r = await ai.commitMessage(forRepo); // model ana süreçte, yalnız bu iş için otomatik seçilir
      if (forRepo !== repoNowRef.current) return; // arada başka depoya geçildi: sonucu yok say
      if (r.success && r.message) {
        setMessage(r.message);
        setAiDone((n) => n + 1); // düğmede kısa onay işareti
        if (r.model) say('ok', t('scmAiUsed').replace('{m}', r.model));
        return;
      }
      if (r.error === 'aborted') return;
      say('err', t(aiErrorKey(r.error)));
    } catch {
      say('err', t('scmAiFail'));
    } finally {
      aiBusyRef.current = false;
      setAiBusy(false);
    }
  };

  const doAmend = async () => {
    if (!(await confirm(t('scmAmendConfirm'), { danger: true }))) return;
    if (await run('commit', () => api.gitAmend(repo, message), t('gitCommitDone'))) setMessage('');
  };

  const doUndoCommit = async () => {
    if (!(await confirm(t('scmUndoConfirm'), { danger: true }))) return;
    await run('undo', () => api.gitUndoCommit(repo));
  };

  const doDiscard = async (list: GitFile[], all = false) => {
    if (!(await confirm(all ? t('scmDiscardAllConfirm') : t('gitDiscardConfirm'), { danger: true }))) return;
    await run('discard', () => api.gitDiscard(repo, list.map((f) => ({ path: f.path, untracked: f.untracked }))));
  };

  const doSubmitAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ask) return;
    if (ask.kind === 'stash') {
      if (await run('stash', () => api.gitStashPush(repo, ask.msg, true), t('scmStashDone'))) setAsk(null);
      return;
    }
    const name = ask.name.trim();
    if (!name) return;
    if (await run('tag', () => api.gitCreateTag(repo, name, ask.msg), t('gitDone'))) {
      setAsk(null);
      if (hasRemote && (await confirm(t('scmTagPushAsk')))) await run('pushtag', () => api.gitPushTag(repo, name), t('gitDone'));
    }
  };

  const doMergeAbort = async () => {
    if (!(await confirm(t('scmMergeAbortConfirm'), { danger: true }))) return;
    await run('merge', () => api.gitMergeAbort(repo));
  };

  const doCreatePr = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pr.title.trim() || busy) return;
    setBusy('pr');
    try {
      const res = await api.github.createPr(repo, pr);
      if (res.success) {
        say('ok', t('prCreated'));
        setPr({ title: '', body: '', draft: false });
        setOpen((o) => ({ ...o, pr: false }));
        if (res.url) void api.github.openExternal(res.url);
      } else {
        say('err', res.error === 'on-default-branch' ? t('prOnDefault') : res.error === 'pr-exists' ? t('prExists') : res.detail || t('gitFailed'));
      }
      await refreshRef.current();
    } finally {
      setBusy(null);
    }
  };

  const doPublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pub.name.trim() || busy) return;
    setBusy('publish');
    try {
      const res = await api.github.publishRepo(repo, { name: pub.name.trim(), isPrivate: pub.isPrivate });
      if (res.success) {
        say('ok', t('pubDone'));
        setOpen((o) => ({ ...o, publish: false }));
      } else {
        say('err', res.error === 'no-commits' ? t('pubNoCommits') : res.error === 'repo-exists' ? t('pubExists') : res.detail || t('gitFailed'));
      }
      await refreshRef.current();
    } finally {
      setBusy(null);
    }
  };

  const defaultBranch = repoInfo?.defaultBranch;
  const canPr = !!hasRemote && !!status.branch && !status.detached && (!defaultBranch || defaultBranch !== status.branch);
  const canPublish = status.hasRemote === false && auth.connected;
  // Dal yayınlanmamış: uzak depo var, bu dalın yukarı akışı yok, ayrık HEAD değil
  const canPublishBranch = hasRemote === true && !status.hasUpstream && !status.detached && !!status.branch;
  // Revert/cherry-pick takip edilen dosyalarda değişiklik varken çalışmaz (ana süreç de reddeder); düğmeler baştan pasif olsun
  const trackedDirty = files.some((f) => !f.untracked);
  const doPublishBranch = async () => {
    await run('publish-branch', () => api.gitPublishBranch(repo), t('scmPublishDone'));
  };
  // Akıllı ana düğme: durumdan hesaplanan eylem (saf karar: services/gitPrimaryAction.ts). Commit, form gönderimiyle yapılır.
  const primary = primaryAction({
    staged: staged.length,
    unstaged: unstaged.length,
    conflicts: conflicts.length,
    merging: !!status.merging,
    hasMessage: !!message.trim(),
    hasRemote: hasRemote === true,
    hasUpstream: !!status.hasUpstream,
    detached: !!status.detached,
    hasBranch: !!status.branch,
    ahead: status.ahead ?? 0,
    behind: status.behind ?? 0
  });
  const doPrimary = async () => {
    switch (primary.kind) {
      case 'publish': await doPublishBranch(); break;
      case 'push': await run('push', () => api.gitPush(repo), t('gitDone')); break;
      case 'pull': await run('pull', () => api.gitPull(repo), t('gitDone')); break;
      case 'sync': await run('sync', () => api.gitSync(repo), t('gitSyncDone')); break;
      default: break; // commit: form gönderimi (doCommit)
    }
  };
  // Açılan commit'in dosya satırları (tıklayınca o commit'teki farkı açar)
  const commitFileRows = (h: string) =>
    (commitFiles[h] ?? []).map((cf) => (
      <div
        key={`${h}-${cf.path}`}
        onClick={() => void showCommitDiff(h, cf)}
        title={cf.orig ? `${cf.orig} → ${cf.path}` : cf.path}
        className="group/cf flex items-center gap-1.5 ps-1 pe-1 h-[22px] rounded hover:bg-white/[0.06] cursor-pointer min-w-0 transition-colors duration-(--dur-fast)"
      >
        <FileTypeIcon name={splitPath(cf.path).name} size={13} />
        <span className={`truncate flex-1 min-w-0 text-[11.5px] ${NAME_COLOR[cf.status] ?? 'text-zinc-200'}`}>{splitPath(cf.path).name}</span>
        {!cf.binary && (cf.added || cf.deleted) ? (
          <span className="shrink-0 font-mono text-[10px] tabular-nums flex gap-1">
            {cf.added ? <span className="text-emerald-400">+{cf.added}</span> : null}
            {cf.deleted ? <span className="text-rose-400">−{cf.deleted}</span> : null}
          </span>
        ) : null}
        <span className={`shrink-0 w-4 text-center font-mono text-[10px] font-semibold ${STATUS_COLOR[cf.status] ?? 'text-zinc-400'}`}>{cf.status}</span>
      </div>
    ));
  // Geçmişteki bir commit'i geri al (yeni Revert commit'i) ya da geçerli dala uygula (cherry-pick); ikisi de geçmişi yeniden yazmaz
  const doCommitOp = async (kind: 'revert' | 'cherry', c: GitCommitInfo) => {
    const confirmText = kind === 'revert'
      ? t('scmRevertConfirm').replace('{s}', c.subject)
      : t('scmCherryConfirm').replace('{s}', c.subject).replace('{b}', status.branch || '');
    if (!(await confirm(confirmText))) return;
    // Çakışmada işlem açık bırakılır ('conflict-open'): çakışma çözücü açılır, orada çözülüp sürdürülür ya da iptal edilir
    let conflictOpen = false;
    const call = async () => {
      const r = await (kind === 'revert' ? api.gitRevert(repo, c.hash, { keepConflicts: true }) : api.gitCherryPick(repo, c.hash, { keepConflicts: true }));
      if (r.stderr === 'conflict-open') conflictOpen = true;
      return r;
    };
    await run(kind === 'revert' ? 'revert' : 'cherry', call, t(kind === 'revert' ? 'scmRevertDone' : 'scmCherryDone'));
    if (conflictOpen) setResolverOpen(true);
  };
  const isBusy = !!busy;
  const tog = (k: string) => setOpen((o) => ({ ...o, [k]: !o[k] }));
  const rowProps = {
    busy: isBusy,
    onOpenDiff: (f: GitFile, side: 'staged' | 'unstaged') => void showDiff(f, side),
    onOpenFile: (f: GitFile) => onOpenFile(absOf(f.path)),
    onStage: (x: GitFile) => void run('stage', () => api.gitStage(repo, [x.path])),
    onUnstage: (x: GitFile) => void run('unstage', () => api.gitUnstage(repo, [x.path])),
    onDiscard: (x: GitFile) => void doDiscard([x]),
    onResolve: (x: GitFile, side: 'ours' | 'theirs') => void run('resolve', () => api.gitResolve(repo, x.path, side))
  };
  const sectionBtn = 'p-0.5 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-700/70';

  const moreItems: MenuItem[] = [
    { label: t('gitPull'), icon: <DownloadCloud size={14} />, disabled: !hasRemote, onClick: () => void run('pull', () => api.gitPull(repo), t('gitDone')) },
    { label: t('gitPush'), icon: <UploadCloud size={14} />, disabled: !hasRemote, onClick: () => void run('push', () => api.gitPush(repo), t('gitDone')) },
    { label: t('scmPublishBranch'), icon: <CloudUpload size={14} />, disabled: !canPublishBranch, onClick: () => void doPublishBranch() },
    { label: t('scmFetch'), icon: <RefreshCw size={14} />, disabled: !hasRemote, onClick: () => void run('fetch', () => api.gitFetch(repo), t('gitDone')) },
    { label: t('gitSync'), icon: <RefreshCcw size={14} />, disabled: !hasRemote, onClick: () => void run('sync', () => api.gitSync(repo), t('gitSyncDone')) },
    { separator: true },
    { label: t('gitNewBranch'), icon: <Plus size={14} />, onClick: () => onPicker('checkout') },
    { label: t('bpCreateFrom'), icon: <GitBranch size={14} />, onClick: () => onPicker('from') },
    { label: t('scmMerge'), icon: <GitMerge size={14} />, onClick: () => onPicker('merge') },
    { label: t('scmDeleteBranch'), icon: <X size={14} />, onClick: () => onPicker('delete') },
    { separator: true },
    { label: t('scmNewTag'), icon: <Tag size={14} />, onClick: () => setAsk({ kind: 'tag', name: '', msg: '' }) },
    { label: t('scmDeleteTag'), icon: <Tag size={14} />, onClick: () => onPicker('deleteTag') },
    { separator: true },
    { label: t('scmStash'), icon: <Archive size={14} />, disabled: files.length === 0, onClick: () => setAsk({ kind: 'stash', msg: '' }) },
    { separator: true },
    { label: t('scmUndoCommit'), icon: <Undo2 size={14} />, disabled: commits.length === 0, onClick: () => void doUndoCommit() },
    { label: t('scmDiscardAll'), icon: <Undo2 size={14} />, danger: true, disabled: files.length === 0, onClick: () => void doDiscard(files, true) }
  ];
  const commitItems: MenuItem[] = [
    { label: t('scmCommitPush'), icon: <UploadCloud size={14} />, disabled: !canCommit || !hasRemote, onClick: () => void doCommit(undefined, 'push') },
    { label: t('scmCommitSync'), icon: <RefreshCcw size={14} />, disabled: !canCommit || !hasRemote, onClick: () => void doCommit(undefined, 'sync') },
    { separator: true },
    { label: t('gitSync'), icon: <RefreshCcw size={14} />, disabled: !hasRemote, onClick: () => void run('sync', () => api.gitSync(repo), t('gitSyncDone')) },
    { separator: true },
    { label: t('scmAmend'), icon: <GitCommit size={14} />, disabled: commits.length === 0, onClick: () => void doAmend() },
    { label: t('scmUndoCommit'), icon: <Undo2 size={14} />, disabled: commits.length === 0, onClick: () => void doUndoCommit() }
  ];

  return (
    <div className="no-scrollbar flex flex-col h-full bg-nv-side text-zinc-300 select-none text-xs overflow-y-auto">
      {/* Dal bölümü: diğer bölümlerle aynı açılır başlık; içerik: dal seçici + eşzamanla */}
      <Section title={t('gitBranchSection')} open={!!open.branch} onToggle={() => tog('branch')}>
      <div className="px-1.5 @min-[240px]/sp:px-2 pb-2 pt-1 space-y-2 min-w-0">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => onPicker('checkout')}
            disabled={isBusy}
            title={t('scmBranchTip')}
            aria-label={t('scmBranchTip')}
            className="flex-1 min-w-0 flex items-center gap-1.5 bg-nv-editor border border-zinc-700/80 hover:border-indigo-500 rounded px-2 py-1 text-indigo-300 font-mono text-[11px] text-start"
          >
            <GitBranch size={13} className="shrink-0" />
            <span className="truncate flex-1">{status.branch}</span>
            <ChevronDown size={12} className="shrink-0 text-zinc-500" />
          </button>
          <span title={t('gitLive')} className="size-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
        </div>

        {/* Dalı yayınla: dal uzak depoda yoksa görünür (uzak var, yukarı akış yok, ayrık HEAD değil) */}
        {/* Ana düğme zaten "Dalı yayınla"ya döndüyse (değişiklik yok) aynı düğme ikinci kez gösterilmez */}
        {canPublishBranch && primary.kind !== 'publish' && (
          <button
            type="button"
            onClick={() => void doPublishBranch()}
            disabled={isBusy}
            title={t('scmPublishBranchTip')}
            className="motion-press w-full flex items-center justify-center gap-1.5 py-1 rounded border border-indigo-500/60 text-indigo-300 hover:bg-indigo-500/10 disabled:opacity-50 disabled:hover:bg-transparent"
          >
            {busy === 'publish-branch' ? <Loader2 size={13} className="animate-spin" /> : <CloudUpload size={13} />}
            <span>{t('scmPublishBranch')}</span>
          </button>
        )}

        {remoteLocked && <p className="px-1 text-[10.5px] leading-snug text-zinc-500">{t('glRemoteNeedsAccount')}</p>}

        <div className="flex items-center justify-between">
          <span title={t('gitAheadBehind')} className="font-mono text-[10px] text-zinc-400">
            {status.hasUpstream ? (
              <>
                <span className={status.ahead ? 'text-emerald-400' : ''}>↑{status.ahead ?? 0}</span>{' '}
                <span className={status.behind ? 'text-amber-300' : ''}>↓{status.behind ?? 0}</span>
              </>
            ) : null}
          </span>
          <div className="flex items-center">
            <button className={iconBtn} title={t('gitSync')} aria-label={t('gitSync')} disabled={isBusy || !hasRemote} onClick={() => run('sync', () => api.gitSync(repo), t('gitSyncDone'))}>
              {busy === 'sync' ? <Loader2 size={14} className="animate-spin" /> : <RefreshCcw size={14} />}
            </button>
            <button className={iconBtn} title={t('gitPull')} aria-label={t('gitPull')} disabled={isBusy || !hasRemote} onClick={() => run('pull', () => api.gitPull(repo), t('gitDone'))}>
              <DownloadCloud size={14} />
            </button>
            <button className={iconBtn} title={t('gitPush')} aria-label={t('gitPush')} disabled={isBusy || !hasRemote} onClick={() => run('push', () => api.gitPush(repo), t('gitDone'))}>
              <UploadCloud size={14} />
            </button>
            <button className={iconBtn} title={t('scmMerge')} aria-label={t('scmMerge')} disabled={isBusy} onClick={() => onPicker('merge')}>
              <GitMerge size={14} />
            </button>
            <button className={iconBtn} title={t('gxCompareTitle')} aria-label={t('gxCompareTitle')} aria-pressed={cmpOpen} onClick={() => setCmpOpen((v) => !v)}>
              <GitCompareArrows size={14} />
            </button>
            <button className={iconBtn} title={t('scmRefreshTip')} aria-label={t('scmRefreshTip')} onClick={() => void onRefresh()}>
              <RefreshCw size={13} />
            </button>
            <button
              className={iconBtn}
              title={t('scmMore')}
              aria-label={t('scmMore')}
              onClick={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setMenu({ x: r.right - 200, y: r.bottom + 4, kind: 'more' });
              }}
            >
              <MoreHorizontal size={14} />
            </button>
          </div>
        </div>

        {/* Durum özeti: birleştirme, çakışma, ayrık HEAD, hazırlanan ve değişen dosya sayıları */}
        <div className="flex flex-wrap gap-1.5" aria-label={t('actGit')}>
          {status.merging && (
            <span className="inline-flex items-center gap-1 h-5 px-2 rounded-full bg-amber-400/15 text-amber-200 text-[10.5px]"><GitMerge size={11} />{t('scmMerging')}</span>
          )}
          {conflicts.length > 0 && (
            <span className="inline-flex items-center gap-1 h-5 px-2 rounded-full bg-rose-500/15 text-rose-300 text-[10.5px]"><AlertCircle size={11} />{conflicts.length} {t('gitSumConflicts')}</span>
          )}
          {status.detached && (
            <span className="inline-flex items-center gap-1 h-5 px-2 rounded-full bg-violet-400/15 text-violet-300 text-[10.5px]"><GitBranch size={11} />{t('gitSumDetached')}</span>
          )}
          {staged.length > 0 && (
            <span title={t('gitSumStagedTip')} className="inline-flex items-center gap-1 h-5 px-2 rounded-full bg-emerald-500/15 text-emerald-300 text-[10.5px]"><Check size={11} />{staged.length} {t('gitStaged')}</span>
          )}
          {files.filter((f) => !f.conflict && (f.worktree || f.untracked)).length > 0 && (
            <span title={t('gitSumChangedTip')} className="inline-flex items-center gap-1.5 h-5 ps-1 pe-2 rounded-full bg-amber-400/15 text-amber-200 text-[10.5px]"><span className="inline-flex items-center justify-center min-w-[16px] h-[15px] px-1 rounded-full bg-amber-300 text-zinc-900 text-[9.5px] font-semibold tabular-nums">{files.filter((f) => !f.conflict && (f.worktree || f.untracked)).length}</span>{t('gitChanges')}</span>
          )}
          {files.length === 0 && !status.merging && (
            <span className="inline-flex items-center gap-1 h-5 px-2 rounded-full bg-white/[0.06] text-zinc-400 text-[10.5px]"><Check size={11} />{t('gitClean')}</span>
          )}
        </div>

        {status.hasRemote === false && <p className="text-[11px] text-amber-300/90 leading-relaxed">{t('gitNoRemote')}</p>}

        {/* Birleştirme sürüyor */}
        {status.merging && (
          <div className="rounded border border-amber-700/50 bg-amber-950/25 p-2 space-y-1.5">
            <div className="flex items-center gap-1.5 text-amber-200 font-medium">
              <GitMerge size={13} />
              <span>{t('scmMerging')}</span>
            </div>
            {conflicts.length > 0 && <p className="text-[11px] text-amber-300/90 leading-relaxed">{t('scmMergeConflictMsg')}</p>}
            <div className="flex gap-1.5">
              <button
                disabled={isBusy || conflicts.length > 0}
                onClick={() => run('merge', () => api.gitMergeContinue(repo), t('scmMergedOk'))}
                className="flex-1 flex items-center justify-center gap-1 py-1 rounded bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white"
              >
                <Check size={12} />
                <span>{t('scmMergeContinue')}</span>
              </button>
              <button disabled={isBusy} onClick={() => void doMergeAbort()} className="px-2 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 disabled:opacity-50">
                {t('scmMergeAbort')}
              </button>
            </div>
          </div>
        )}

        {/* Etiket / stash için satır içi giriş (Electron'da prompt() yok) */}
        {ask && (
          <form onSubmit={doSubmitAsk} className="space-y-1.5">
            {ask.kind === 'tag' && (
              <input value={ask.name} onChange={(e) => setAsk({ ...ask, name: e.target.value })} placeholder={t('scmTagName')} spellCheck={false} autoFocus className={`${field} font-mono`} />
            )}
            <input
              value={ask.msg}
              onChange={(e) => setAsk({ ...ask, msg: e.target.value })}
              placeholder={ask.kind === 'tag' ? t('scmTagMsg') : t('scmStashPrompt')}
              autoFocus={ask.kind === 'stash'}
              className={field}
            />
            <div className="flex gap-1.5">
              <button type="submit" disabled={isBusy || (ask.kind === 'tag' && !ask.name.trim())} className="flex-1 px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white">
                {t('gitCreate')}
              </button>
              <button type="button" onClick={() => setAsk(null)} className="px-2 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300" aria-label={t('ghCancel')}>
                <X size={13} />
              </button>
            </div>
          </form>
        )}
      </div>
      </Section>

      {cmpOpen && (
        <GitCompare repo={repo} onClose={() => setCmpOpen(false)}
          onOpenFile={(f, base, head) => void openFileDiff({ path: f.path, orig: f.orig, ref: head, base }, t('gxCompareDiffTitle').replace('{n}', splitPath(f.path).name).replace('{b}', base).replace('{h}', head))} />
      )}

      {/* Commit: açılır bölüm; mesaj alanı ve karakter sayacı */}
      <Section title={t('gitCommit')} count={staged.length} open={!!open.commit} onToggle={() => tog('commit')}>
      <form onSubmit={(e) => void doCommit(e)} className="p-1 pb-2 space-y-2">
        <div className="relative">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              // Ctrl/⌘+Enter: commit (IME ile yazarken Enter'a basılırsa tetiklenmez)
              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !e.nativeEvent.isComposing) { e.preventDefault(); void doCommit(); }
            }}
            readOnly={aiBusy}
            aria-busy={aiBusy}
            data-writing={aiBusy}
            placeholder={aiBusy ? t('scmAiWriting') : t('gitCommitPlaceholder')}
            className={`${field} ai-field resize-none h-16 @min-[260px]/sp:h-20 @min-[420px]/sp:h-28 font-sans pb-4 pe-8`}
          />
          {/* Yapay zekâ ile mesaj yaz (yerel Ollama). Her zaman görünür: arka uç yoksa (web ya da eski masaüstü sürümü) pasif kalır ve
              nedenini söyler; değişiklik varken aktif olur, üretirken animasyonlu ve durdurulabilir, bitince onay gösterir. */}
          <AiCommitButton
            available={aiAvailable}
            busy={aiBusy}
            gitBusy={isBusy}
            staged={staged.length}
            unstaged={unstaged.length}
            doneToken={aiDone}
            onClick={() => void doAiMessage()}
          />
          <span className={`pointer-events-none absolute end-2 bottom-1.5 font-mono text-[10px] tabular-nums ${subjectLen > 72 ? 'text-amber-300' : 'text-zinc-500'}`}>{message.length}</span>
        </div>
        {lint.length > 0 && subjectLen <= 72 && <p role="status" data-lint={lint[0]} className="text-[11px] text-zinc-400 leading-relaxed">{t(lint[0] === 'noType' ? 'scmLintNoType' : lint[0] === 'trailingDot' ? 'scmLintTrailingDot' : 'scmLintNoBlank')}</p>}
        {subjectLen > 72 && <p role="status" className="text-[11px] text-amber-300 leading-relaxed">{t('scmSubjectLong').replace('{n}', String(subjectLen))}</p>}
        <PrDraft repo={repo} disabled={isBusy || aiBusy} />
        {aiAvailable && repo && (staged.length + unstaged.length >= 3) && <CommitSplitPanel files={files.filter((f) => !f.conflict && (f.index || f.worktree || f.untracked)).map((f) => ({ path: f.path, st: f.index || (f.untracked ? 'A' : f.worktree) }))} stagedPaths={staged.map((f) => f.path)} disabled={isBusy || aiBusy} onStage={stageSplitGroup} />}
        {aiAvailable && repo && (staged.length + unstaged.length > 0) && <CodeReviewPanel root={repo} disabled={isBusy || aiBusy} onOpenFile={onOpenFile} />}
        <div className="flex items-center gap-1">
          <CommitTemplateButton repo={repo} message={message} disabled={isBusy || aiBusy} onChange={setMessage} />
          <div className="flex flex-1 min-w-0">
          {/* Akıllı ana düğme: değişiklik varken Commit; commit sonrası sıradaki adım (Dalı yayınla / Gönder / Çek / Eşzamanla) */}
          <GitPrimaryButton
            state={primary}
            working={isPrimaryBusy(primary.kind, busy)}
            otherBusy={isBusy}
            title={primary.kind === 'commit' ? `${canSmart ? t('scmCommitAllHint') : t('gitCommit')} (Ctrl/⌘+Enter)` : undefined}
            onClick={() => void doPrimary()}
          />
          <button
            type="button"
            disabled={isBusy}
            title={t('scmMore')}
            aria-label={t('scmMore')}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setMenu({ x: r.right - 220, y: r.bottom + 4, kind: 'commit' });
            }}
            className="px-1.5 rounded-e bg-indigo-700 hover:bg-indigo-600 disabled:bg-zinc-800 disabled:text-zinc-600 text-white border-s border-indigo-500/40"
          >
            <ChevronDown size={14} />
          </button>
          </div>
        </div>
        {canSmart && <p className="text-[11px] text-zinc-500 leading-relaxed">{t('scmCommitAllHint')}</p>}
        {feedback && (
          <div
            role="status"
            className={`text-[11px] py-1 px-2 rounded border leading-relaxed ${
              feedback.kind === 'ok' ? 'text-emerald-300 bg-emerald-950/30 border-emerald-800/50' : 'text-rose-300 bg-rose-950/30 border-rose-800/50'
            }`}
          >
            {feedback.text}
          </div>
        )}
      </form>
      </Section>

      {/* Çakışmalar */}
      {conflicts.length > 0 && (
        <Section
          id="merge"
          title={t('scmMergeChanges')}
          count={conflicts.length}
          open={!!open.merge}
          onToggle={() => tog('merge')}
          actions={
            <button className={sectionBtn} title={t('gitStageAll')} aria-label={t('gitStageAll')} disabled={isBusy} onClick={() => run('stage', () => api.gitStage(repo, conflicts.map((f) => f.path)))}>
              <Plus size={13} />
            </button>
          }
        >
          <button type="button" className="btn-ghost w-full justify-center mb-1" title={t('gcfOpenTip')} disabled={isBusy} onClick={() => setResolverOpen(true)}>
            <GitMerge size={13} aria-hidden />{t('gcfOpen')}
          </button>
          {conflicts.map((f) => (
            <FileRow key={`c-${f.path}`} f={f} side="conflict" {...rowProps} />
          ))}
        </Section>
      )}

      {/* Sahnelenenler */}
      {staged.length > 0 && (
        <Section
          id="staged"
          title={t('gitStaged')}
          count={staged.length}
          open={!!open.staged}
          onToggle={() => tog('staged')}
          actions={
            <button className={sectionBtn} title={t('gitUnstageAll')} aria-label={t('gitUnstageAll')} disabled={isBusy} onClick={() => run('unstage', () => api.gitUnstage(repo, staged.map((f) => f.path)))}>
              <Minus size={13} />
            </button>
          }
        >
          {staged.map((f) => (
            <FileRow key={`s-${f.path}`} f={f} side="staged" {...rowProps} />
          ))}
        </Section>
      )}

      {/* Değişiklikler */}
      <Section
        id="changes"
        title={t('gitChanges')}
        count={unstaged.length}
        open={!!open.changes}
        onToggle={() => tog('changes')}
        actions={
          unstaged.length > 0 ? (
            <>
              <button className={sectionBtn} title={t('scmDiscardAll')} aria-label={t('scmDiscardAll')} disabled={isBusy} onClick={() => void doDiscard(unstaged, true)}>
                <Undo2 size={13} />
              </button>
              <button className={sectionBtn} title={t('gitStageAll')} aria-label={t('gitStageAll')} disabled={isBusy} onClick={() => run('stage', () => api.gitStageAll(repo))}>
                <Plus size={13} />
              </button>
            </>
          ) : null
        }
      >
        {unstaged.length === 0
          ? staged.length === 0 && conflicts.length === 0 && (
              <div className="p-3 text-center text-zinc-500">
                <Check size={20} className="mx-auto mb-1 text-emerald-400 opacity-80" />
                <p>{t('gitClean')}</p>
              </div>
            )
          : unstaged.map((f) => <FileRow key={`u-${f.path}`} f={f} side="unstaged" {...rowProps} />)}
      </Section>

      {/* Stash: oluştur / listele / fark / uygula / sil / yeniden adlandır */}
      <Section id="stash" title={t('scmStashes')} count={stashes.length} open={!!open.stash} onToggle={() => tog('stash')}>
        <GitStashPanel repo={repo} stashes={stashes} busy={isBusy} canStash={files.length > 0} run={run} say={say} openDiff={openFileDiff} />
      </Section>

      {/* Etkileşimli rebase (son N commit) */}
      <Section title={t('scmRbTitle')} open={!!open.rebase} onToggle={() => tog('rebase')}>
        {open.rebase && <GitRebasePanel repo={repo} busy={isBusy} say={say} onDone={() => void onRefresh()} />}
      </Section>

      {/* Pull request'ler (GitHub oturumu varsa, salt okunur) */}
      <Section title={t('scmPrTitle')} open={!!open.prs} onToggle={() => tog('prs')}>
        {open.prs && <GitPrPanel repo={repo} connected={auth.connected} />}
      </Section>

      {/* Çalışma ağaçları (git worktree) */}
      <Section title={t('scmWtTitle')} open={!!open.worktrees} onToggle={() => tog('worktrees')}>
        <GitWorktreePanel repo={repo} busy={isBusy} run={run} say={say} />
      </Section>

      {/* Bisect rehberi: hatayı getiren commit'i ikili aramayla bulur */}
      <Section title={t('ghxBisectTitle')} open={!!open.bisect} onToggle={() => tog('bisect')}>
        <GitBisectPanel repo={repo} commits={allCommits} dirty={trackedDirty} headKey={status.branch ?? ''} onChanged={() => refreshRef.current()} say={say} />
      </Section>

      {/* Dosya geçmişi (gezgin: sağ tık → Dosya geçmişini göster) */}
      {fileHist && (
        <Section title={t('scmFileHistory').replace('{n}', splitPath(fileHist.path).name)} count={fileHist.commits.length} open onToggle={() => requestFileHistory(null)}
          actions={<button className={iconBtn} title={t('scmFileHistoryClose')} aria-label={t('scmFileHistoryClose')} onClick={(e) => { e.stopPropagation(); requestFileHistory(null); }}><X size={12} /></button>}>
          {fileHist.commits.length === 0 ? (
            <div className="ps-3 text-[11px] text-zinc-500 h-[22px] flex items-center">{t('scmFileHistoryNone')}</div>
          ) : (
            <GitFileHistory path={fileHist.path} commits={fileHist.commits} openDiff={(req, title) => void openFileDiff(req, title)} />
          )}
        </Section>
      )}

      {/* Pull request / yayınla: her biri açılır bölüm */}
      {canPr && (
        <Section title={t('prOpen')} open={prOpen} onToggle={() => tog('pr')}>
          <form onSubmit={doCreatePr} className="space-y-2 p-1 pb-2">
            <input value={pr.title} onChange={(e) => setPr({ ...pr, title: e.target.value })} placeholder={t('prTitle')} maxLength={256} className={field} />
            <div className="relative">
              <textarea value={pr.body} onChange={(e) => setPr({ ...pr, body: e.target.value })} placeholder={t('prBody')} className={`${field} resize-none h-20 font-sans pb-4`} />
              <span className="pointer-events-none absolute end-2 bottom-1.5 font-mono text-[10px] tabular-nums text-zinc-500">{pr.body.length}</span>
            </div>
            <label className="flex items-center gap-2 text-zinc-400">
              <input type="checkbox" checked={pr.draft} onChange={(e) => setPr({ ...pr, draft: e.target.checked })} />
              {t('prDraft')}
            </label>
            <button type="submit" disabled={!pr.title.trim() || isBusy} className={primaryBtn}>
              {busy === 'pr' ? <Loader2 size={14} className="animate-spin" /> : <GitPullRequest size={14} />}
              <span>{t('prSubmit')}</span>
            </button>
          </form>
        </Section>
      )}
      {canPublish && (
        <Section title={t('pubTitle')} open={pubOpen} onToggle={() => tog('publish')}>
          <form onSubmit={doPublish} className="space-y-2 p-1 pb-2">
            <input
              value={pub.name}
              onChange={(e) => setPub({ ...pub, name: e.target.value })}
              placeholder={t('pubName')}
              pattern="[A-Za-z0-9._\-]{1,100}"
              spellCheck={false}
              className={`${field} font-mono`}
            />
            <label className="flex items-center gap-2 text-zinc-400">
              <input type="checkbox" checked={pub.isPrivate} onChange={(e) => setPub({ ...pub, isPrivate: e.target.checked })} />
              {t('pubPrivate')}
            </label>
            <button type="submit" disabled={!pub.name.trim() || isBusy} className={primaryBtn}>
              {busy === 'publish' ? <Loader2 size={14} className="animate-spin" /> : <CloudUpload size={14} />}
              <span>{t('pubSubmit')}</span>
            </button>
          </form>
        </Section>
      )}

      {/* GitHub'da canlı durum: açılır bölüm; repo, PR'lar ve iş akışları */}
      {repoInfo?.available && (
        <Section title={t('ghLive')} count={repoInfo.pulls?.length ?? 0} open={!!open.github} onToggle={() => tog('github')}>
        <div className="space-y-1.5 p-1 pb-2">
          <div className="flex items-center justify-between gap-2">
            <button onClick={() => repoInfo.url && api.github.openExternal(repoInfo.url)} title={repoInfo.fullName} className="flex items-center gap-1 text-zinc-300 hover:text-white truncate max-w-full">
              <span className="truncate">{repoInfo.fullName}</span>
              <ExternalLink size={11} className="shrink-0" />
            </button>
          </div>
          <div className="flex items-center gap-3 text-zinc-400">
            <span className="flex items-center gap-1">
              <GitPullRequest size={12} /> {t('ghOpenPulls')}: {repoInfo.pulls?.length ?? 0}
            </span>
            <span className="flex items-center gap-1">
              <CircleDot size={12} /> {repoInfo.openIssues ?? 0}
            </span>
          </div>
          {repoInfo.pulls?.map((p) => (
            <button key={p.number} onClick={() => api.github.openExternal(p.url)} className="w-full flex items-center gap-2 text-start text-zinc-300 hover:text-white">
              <GitPullRequest size={11} className="text-emerald-400 shrink-0" />
              <span className="truncate flex-1">
                #{p.number} {p.title}
              </span>
            </button>
          ))}
          <div className="text-[10px] text-zinc-500 uppercase tracking-wider pt-1">{t('ghActions')}</div>
          {repoInfo.runs && repoInfo.runs.length > 0 ? (
            repoInfo.runs.map((r) => {
              const color =
                r.status !== 'completed'
                  ? 'bg-amber-400 animate-pulse'
                  : r.conclusion === 'success'
                    ? 'bg-emerald-400'
                    : r.conclusion === 'cancelled' || r.conclusion === 'skipped'
                      ? 'bg-zinc-500'
                      : 'bg-rose-400';
              return (
                <button key={r.id} onClick={() => api.github.openExternal(r.url)} className="w-full flex items-center gap-2 text-start text-zinc-300 hover:text-white">
                  <span className={`size-2 rounded-full shrink-0 ${color}`} />
                  <span className="truncate flex-1">{r.name}</span>
                  <span className="font-mono text-[10px] text-zinc-500 truncate max-w-[40%]">{r.branch}</span>
                </button>
              );
            })
          ) : (
            <div className="text-zinc-500">{t('ghNoRuns')}</div>
          )}
        </div>
        </Section>
      )}

      {/* Geçmiş: bölümler kapalıyken akışta yukarı çıkar (mt-auto ile dipte sabitlenmez); açılınca görünüme kaydırılır */}
      <div ref={historyRef}>
      {/* Geçmiş: dal grafı; açılır/kapanır. Yüksekliği içeriğine göre gelir ve panel kaydırmasıyla gezilir (sabit yükseklik boşluk bırakıyordu). Commit'e tıkla → dosyalar; dosyaya tıkla → fark */}
      <Section
        title={t('gitHistory')}
        count={allCommits.length}
        open={historyOpen}
        onToggle={() => tog('history')}
      >
        <div className="flex items-center gap-1 px-1 pb-1.5" role="group">
          {([[true, t('gitHistAll')], [false, t('gitHistCurrent')]] as const).map(([v, label]) => (
            <button
              key={String(v)}
              onClick={() => setHistAllPersist(v)}
              aria-pressed={histAll === v}
              className={`h-5 px-2 rounded-full text-[10.5px] font-normal normal-case tracking-normal transition-colors duration-(--dur-fast) ${histAll === v ? 'bg-indigo-500/20 text-indigo-100' : 'text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-200'}`}
            >
              {label}
            </button>
          ))}
        </div>
        <GitHistoryFilter repo={repo} value={histFilter} onChange={setHistFilter} resultCount={logOpts ? allCommits.length : null} error={filterError} />
        {allCommits.length === 0 ? (
          <div className="p-3 text-center text-zinc-500">{logOpts ? '' : t('gitNoCommits')}</div>
        ) : (
          <GitHistory
            flat={!!histFilter.query}
            commits={allCommits}
            currentBranch={status.branch}
            openCommit={openCommit}
            onToggle={(h) => void toggleCommit(h)}
            fetchAuthor={fetchAuthor}
            me={auth.profile}
            renderFiles={(h) => {
              const c = allCommits.find((x) => x.hash === h);
              const isMerge = (c?.parents?.length ?? 0) > 1;
              // Revert/cherry-pick: birleştirme commit'inde ve takip edilen dosyalarda değişiklik varken pasif (ana süreç de reddeder)
              const opOff = isBusy || isMerge || trackedDirty;
              const opWhy = isMerge ? t('scmGitMergeCommit') : trackedDirty ? t('scmGitDirty') : '';
              const opBtn = 'motion-press flex-1 min-w-0 inline-flex items-center justify-center gap-1 h-[22px] px-1.5 rounded border border-zinc-700/80 text-[11px] text-zinc-300 hover:border-indigo-500 hover:text-indigo-200 disabled:opacity-40 disabled:hover:border-zinc-700/80 disabled:hover:text-zinc-300';
              return (
                <>
                  {c && (
                    <div className="flex items-center gap-1 py-1">
                      <button type="button" disabled={opOff} title={opWhy || t('scmRevertTip')} aria-label={t('scmRevertTip')} onClick={() => void doCommitOp('revert', c)} className={opBtn}>
                        {busy === 'revert' ? <Loader2 size={11} className="animate-spin shrink-0" /> : <Undo2 size={11} className="shrink-0" />}
                        <span className="truncate">{t('scmRevert')}</span>
                      </button>
                      <button type="button" disabled={opOff} title={opWhy || t('scmCherryPickTip')} aria-label={t('scmCherryPickTip')} onClick={() => void doCommitOp('cherry', c)} className={opBtn}>
                        {busy === 'cherry' ? <Loader2 size={11} className="animate-spin shrink-0" /> : <CopyPlus size={11} className="shrink-0" />}
                        <span className="truncate">{t('scmCherryPick')}</span>
                      </button>
                    </div>
                  )}
                  {commitFileRows(h)}
                </>
              );
            }}
          />
        )}
        {allCommits.length > 0 && (pages.hasMore || pages.capped || pages.lastAdded !== null) && (
          <div className="flex items-center gap-2 px-1 pt-1.5">
            {pages.hasMore && (
              <button type="button" onClick={() => void pages.loadMore()} disabled={pages.loading} className="motion-press inline-flex items-center gap-1 h-[22px] px-2 rounded border border-zinc-700/80 text-[11px] text-zinc-300 hover:border-indigo-500 hover:text-indigo-200 disabled:opacity-50">
                {pages.loading && <Loader2 size={11} className="animate-spin" />}
                <span>{t('glMore')}</span>
              </button>
            )}
            <span aria-live="polite" className="text-[10.5px] text-zinc-500">
              {pages.capped ? t('ghxCap').replace('{n}', String(HISTORY_MAX)) : pages.exhausted ? t('glMoreEnd') : pages.lastAdded ? t('glMoreLoaded').replace('{n}', String(pages.lastAdded)) : ''}
            </span>
          </div>
        )}
      </Section>
      </div>

      {menu && <PopupMenu x={menu.x} y={menu.y} items={menu.kind === 'more' ? moreItems : commitItems} onClose={() => setMenu(null)} />}
      {resolverOpen && (
        <Suspense fallback={null}>
          <ConflictResolver repo={repo} onClose={() => setResolverOpen(false)} onChanged={() => refreshRef.current()} onOpenFile={(rel) => onOpenFile(absOf(rel))} />
        </Suspense>
      )}
      {dialog}
    </div>
  );
};
