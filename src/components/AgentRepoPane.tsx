import { useEffect, useMemo, useState } from 'react';
import { ChevronRight, ExternalLink, Folder, FolderGit2, GitCommitHorizontal, Loader2, Lock, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAgentWin';
import { FileTypeIcon } from './FileTypeIcon';
import { openGithubRepo } from '../services/agentGithubOpen';
import type { GithubRepoBrowse } from '../types';

type Entry = GithubRepoBrowse['tree'][number];

const fmtSize = (n: number) => (n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(n < 10240 ? 1 : 0)} KB` : `${(n / 1048576).toFixed(1)} MB`);
const fmtDate = (iso: string) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString(); };
const STATUS_CLS: Record<string, string> = { added: 'text-emerald-400', removed: 'text-rose-400', modified: 'text-amber-300', renamed: 'text-sky-300' };

function Row({ e, depth, kids, open, toggle, onFile }: { e: Entry; depth: number; kids: Map<string, Entry[]>; open: Set<string>; toggle: (p: string) => void; onFile: (p: string) => void }) {
  const name = e.path.split('/').pop() ?? e.path;
  const isOpen = e.dir && open.has(e.path);
  const children = e.dir ? kids.get(e.path) ?? [] : [];
  return (
    <>
      <button type="button" onClick={() => (e.dir ? toggle(e.path) : onFile(e.path))} aria-expanded={e.dir ? isOpen : undefined}
        title={e.dir ? e.path : `${e.path} · ${fmtSize(e.size)}`} style={{ paddingInlineStart: 8 + Math.min(depth, 8) * 12 }}
        className="w-full min-w-0 flex items-center gap-1.5 h-[22px] pe-2 text-start text-[12.5px] text-zinc-300 hover:bg-white/[0.06] motion-press">
        {e.dir ? <ChevronRight size={12} className={`shrink-0 text-zinc-500 rtl:-scale-x-100 transition-transform duration-(--dur-base) ease-(--ease-out-soft) ${isOpen ? 'rotate-90 rtl:rotate-90' : ''}`} /> : <span className="w-3 shrink-0" />}
        {e.dir ? <Folder size={14} className="shrink-0 text-amber-400" /> : <FileTypeIcon name={name} size={14} />}
        <span className="truncate flex-1" dir="ltr">{name}</span>
        {e.dir ? <span className="shrink-0 text-[10.5px] text-zinc-600">{children.length}</span> : <span className="shrink-0 text-[10.5px] text-zinc-500" dir="ltr">{fmtSize(e.size)}</span>}
      </button>
      {isOpen && children.map((c) => <Row key={c.path} e={c} depth={depth + 1} kids={kids} open={open} toggle={toggle} onFile={onFile} />)}
    </>
  );
}

function CommitRow({ fullName, c, url }: { fullName: string; c: GithubRepoBrowse['commits'][number]; url: string }) {
  const [open, setOpen] = useState(false);
  const [files, setFiles] = useState<{ name: string; status: string; add: number; del: number }[] | null>(null);
  const [fail, setFail] = useState(false);
  const gh = window.electronAPI?.github;
  const toggle = () => {
    const next = !open; setOpen(next);
    if (next && files === null && gh) void gh.repoCommit(fullName, c.sha).then((r) => { if (r.ok) setFiles(r.files); else setFail(true); }).catch(() => setFail(true));
  };
  return (
    <li>
      <button type="button" onClick={toggle} aria-expanded={open} title={c.message} className="w-full min-w-0 flex items-start gap-1.5 px-2 py-1 text-start hover:bg-white/[0.06] motion-press">
        <ChevronRight size={12} className={`mt-1 shrink-0 text-zinc-500 rtl:-scale-x-100 transition-transform duration-(--dur-base) ease-(--ease-out-soft) ${open ? 'rotate-90 rtl:rotate-90' : ''}`} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[12.5px] text-zinc-200">{c.message || c.sha.slice(0, 7)}</span>
          <span className="block truncate text-[10.5px] text-zinc-500" dir="ltr">{c.sha.slice(0, 7)} · {c.author}{c.date ? ` · ${fmtDate(c.date)}` : ''}</span>
        </span>
      </button>
      {open && (
        <div className="ps-6 pe-2 pb-1">
          {files === null && !fail && <Loader2 size={12} className="animate-spin text-zinc-500" />}
          {fail && <p role="alert" className="text-[11.5px] text-rose-300">{t('agentWinRepoErr')}</p>}
          {files?.map((f) => (
            <div key={f.name} className="flex items-center gap-1.5 h-5 text-[11.5px] min-w-0" title={f.name}>
              <FileTypeIcon name={f.name.split('/').pop() ?? f.name} size={13} />
              <span className={`shrink-0 w-3 text-center font-medium ${STATUS_CLS[f.status] ?? 'text-zinc-400'}`}>{f.status[0]?.toUpperCase()}</span>
              <span className="truncate flex-1 text-zinc-300" dir="ltr">{f.name}</span>
              <span className="shrink-0 text-emerald-400" dir="ltr">+{f.add}</span><span className="shrink-0 text-rose-400" dir="ltr">−{f.del}</span>
            </div>
          ))}
          <button type="button" onClick={() => void gh?.openExternal(url)} className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-zinc-500 hover:text-zinc-200"><ExternalLink size={10} />{t('agentWinRepoOpenGh')}</button>
        </div>
      )}
    </li>
  );
}

/** Açık klasörler ve sekme; panel kapanıp açılsa da Agent Window kapanana dek yaşar (yalnız bellekte). */
const paneMemo = new Map<string, { open: Set<string>; view: 'files' | 'commits' }>();
export const clearRepoPaneMemo = () => paneMemo.clear();

interface Props { /** Dosyaya tıklanınca sağdaki görüntüleyicide açılır (GitHub'a yönlendirmez). */ onOpenFile: (path: string) => void; fullName: string; onClose: () => void; onOpened: () => void; /** Klonlama yalnız ayrı Agent Window'da (ana süreç yetkisi); editördeki pencerede düğme gizli. */ canClone?: boolean }

/**
 * Sağ panel: GitHub deposuna klonlamadan gözat. Klasör yapısı (dosya boyutlarıyla) ve son commit'ler (tıklayınca değişen dosyalar, +/−)
 * kullanıcının kendi token'ıyla ana süreçten gelir; yalnız bellekte tutulur. "Klonla ve aç" depoyu yerel klasör olarak açar.
 */
export function AgentRepoPane({ fullName, onClose, onOpened, canClone, onOpenFile }: Props) {
  const gh = window.electronAPI?.github;
  const [data, setData] = useState<GithubRepoBrowse | null>(null);
  const [err, setErr] = useState('');
  const [view, setViewState] = useState<'files' | 'commits'>(() => paneMemo.get(fullName)?.view ?? 'commits');
  const [open, setOpenState] = useState<Set<string>>(() => paneMemo.get(fullName)?.open ?? new Set());
  const [busy, setBusy] = useState(false);
  const remember = (o: Set<string>, v: 'files' | 'commits') => { paneMemo.set(fullName, { open: o, view: v }); };
  const setView = (v: 'files' | 'commits') => { setViewState(v); remember(open, v); };

  useEffect(() => {
    let live = true;
    // Klasör/sekme durumu pencere açık kaldıkça (kenar çubuğu değişse de) korunur; yalnız depo değişince o deponun kaydı gelir.
    const m = paneMemo.get(fullName);
    setData(null); setErr(''); setOpenState(m?.open ?? new Set()); setViewState(m?.view ?? 'commits');
    if (!gh) { setErr(t('agentWinRepoErr')); return; }
    void gh.repoBrowse(fullName).then((r) => {
      if (!live) return;
      if (r.ok) setData(r); else setErr(t(r.error === 'empty' ? 'agentWinRepoEmpty' : 'agentWinRepoErr'));
    }).catch(() => { if (live) setErr(t('agentWinRepoErr')); });
    return () => { live = false; };
  }, [gh, fullName]);

  const { roots, kids } = useMemo(() => {
    const m = new Map<string, Entry[]>(); const top: Entry[] = [];
    for (const e of data?.tree ?? []) {
      const i = e.path.lastIndexOf('/');
      if (i < 0) top.push(e); else { const k = e.path.slice(0, i); const l = m.get(k); if (l) l.push(e); else m.set(k, [e]); }
    }
    const order = (a: Entry, b: Entry) => (a.dir === b.dir ? a.path.localeCompare(b.path) : a.dir ? -1 : 1);
    top.sort(order); for (const l of m.values()) l.sort(order);
    return { roots: top, kids: m };
  }, [data]);

  const toggle = (p: string) => { const n = new Set(open); if (n.has(p)) n.delete(p); else n.add(p); setOpenState(n); remember(n, view); };

  const clone = async () => {
    if (busy) return;
    setBusy(true); setErr('');
    try {
      const r = await openGithubRepo(fullName);
      if (r === 'opened') onOpened(); else if (r !== 'canceled') setErr(r.error);
    } finally { setBusy(false); }
  };

  const tabBtn = (k: 'files' | 'commits', label: string) => (
    <button type="button" role="tab" aria-selected={view === k} onClick={() => setView(k)} className={`h-6 px-2 rounded text-[11.5px] motion-press ${view === k ? 'bg-white/15 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'}`}>{label}</button>
  );

  return (
    <div className="flex flex-col min-h-0">
      <div className="px-2 pt-1 pb-1.5 border-b border-white/[0.08]">
        <div className="flex items-center gap-1.5 min-w-0">
          {data?.private ? <Lock size={13} className="shrink-0 text-amber-300/80" /> : <FolderGit2 size={13} className="shrink-0 text-zinc-500" />}
          <span className="truncate flex-1 text-[13px] font-medium text-zinc-100" dir="ltr" title={fullName}>{fullName}</span>
          <button type="button" onClick={onClose} title={t('agentWinRepoClose')} aria-label={t('agentWinRepoClose')} className="size-6 shrink-0 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press"><X size={13} /></button>
        </div>
        {data && <div className="mt-0.5 text-[11px] text-zinc-500 flex items-center gap-1" dir="ltr"><GitCommitHorizontal size={11} />{data.branch}</div>}
        <div className="mt-1.5 flex items-center gap-1">
          <div role="tablist" className="flex gap-1">{tabBtn('commits', t('agentWinRepoCommits'))}{tabBtn('files', t('agentWinRepoFiles'))}</div>
          {canClone && <button type="button" onClick={() => void clone()} disabled={busy} className="ms-auto h-6 px-2 inline-flex items-center gap-1 rounded bg-indigo-500/20 text-[11.5px] text-indigo-100 hover:bg-indigo-500/30 disabled:opacity-60 motion-press">
            {busy && <Loader2 size={11} className="animate-spin" aria-label={t('agentWinGhCloning')} />}{t('agentWinRepoClone')}
          </button>}
        </div>
      </div>
      {err && <p role="alert" className="px-3 py-2 text-[12px] text-rose-300">{err}</p>}
      {!data && !err && <div className="flex items-center gap-2 px-3 py-2 text-zinc-500"><Loader2 size={13} className="animate-spin" /></div>}
      {data && view === 'files' && (
        <div className="py-1">
          {roots.map((e) => <Row key={e.path} e={e} depth={0} kids={kids} open={open} toggle={toggle} onFile={onOpenFile} />)}
          {data.truncated && <p className="px-3 py-1 text-[11px] text-zinc-500">{t('agentWinRepoCut')}</p>}
        </div>
      )}
      {data && view === 'commits' && (
        <ul className="py-1">{data.commits.map((c) => <CommitRow key={c.sha} fullName={fullName} c={c} url={`${data.url}/commit/${c.sha}`} />)}</ul>
      )}
    </div>
  );
}
