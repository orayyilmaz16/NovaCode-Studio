import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { ExternalLink, FolderGit2, Loader2, Lock, RefreshCw, Search, SlidersHorizontal, Star, UserRound } from 'lucide-react';
import { t, type TextKey } from '../i18n/uiText';
import '../i18n/uiTextAgentWin';
import { useGithubAuth } from '../services/useGithubAuth';
import type { GithubRepo, GithubRepoInfo } from '../types';
import { RailSection } from './RailSection';

const PREFS_KEY = 'nova.agentWin.gh.prefs';
const PATHS_KEY = 'nova.agentWin.gh.paths';
type Sort = 'recent' | 'name' | 'stars';
interface Prefs { priv: boolean; forks: boolean; archived: boolean; sort: Sort }
const DEFAULT: Prefs = { priv: true, forks: false, archived: false, sort: 'recent' };

const loadPrefs = (): Prefs => { try { return { ...DEFAULT, ...(JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') as Partial<Prefs>) }; } catch { return DEFAULT; } };
const loadPaths = (): Record<string, string> => { try { const o = JSON.parse(localStorage.getItem(PATHS_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch { return {}; } };
const store = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* depolama kapalı */ } };

const ERR: Record<string, TextKey> = { exists: 'agentWinGhErrExists', 'clone-failed': 'agentWinGhErrClone' };

function Check({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex items-center gap-2 h-6 text-[12px] text-zinc-300 cursor-pointer">
      <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} className="accent-indigo-400" />{label}
    </label>
  );
}

interface Props { rootPath: string; onOpened: () => void; onProfile: () => void; className?: string; style?: CSSProperties }

/**
 * Agent Window sol şeridi: GitHub depoları (klasör/proje gibi), açık projenin uzak (remote) bilgisi ve tercihler.
 * Veri kullanıcının kendi token'ıyla ana süreçten gelir (renderer token görmez); yalnız bellekte tutulur. Tercihler ve
 * "depo → yerel klasör" eşleşmesi yalnız bu cihazın yerel depolamasındadır.
 */
export function AgentGithub({ rootPath, onOpened, onProfile, className, style }: Props) {
  const { auth, ready, available } = useGithubAuth();
  const gh = window.electronAPI?.github;
  const aw = window.electronAPI?.agentWin;
  const [repos, setRepos] = useState<GithubRepo[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [info, setInfo] = useState<GithubRepoInfo | null>(null);
  const [q, setQ] = useState('');
  const [prefs, setPrefs] = useState<Prefs>(loadPrefs);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const [spin, setSpin] = useState(false);
  const connected = auth.connected;

  const load = useCallback(async (refresh = false) => {
    if (!gh || !connected) return;
    setSpin(true);
    try {
      const r = await gh.listRepos(refresh ? { refresh: true } : undefined);
      if (r.ok) { setRepos(r.repos); setFailed(false); } else setFailed(true);
    } catch { setFailed(true); } finally { setSpin(false); }
  }, [gh, connected]);
  useEffect(() => { if (connected) void load(); else { setRepos(null); setInfo(null); } }, [connected, load]);

  // Açık projenin uzak (origin) bilgisi: klasör değişince yenilenir
  useEffect(() => {
    let live = true;
    if (!gh || !connected || !rootPath) { setInfo(null); return; }
    void gh.repoInfo(rootPath).then((r) => { if (live) setInfo(r.available ? r : null); }).catch(() => { if (live) setInfo(null); });
    return () => { live = false; };
  }, [gh, connected, rootPath]);

  const setPref = (p: Partial<Prefs>) => setPrefs((v) => { const n = { ...v, ...p }; store(PREFS_KEY, n); return n; });

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const out = (repos ?? []).filter((r) => (prefs.priv || !r.private) && (prefs.forks || !r.fork) && (prefs.archived || !r.archived)
      && (!needle || r.fullName.toLowerCase().includes(needle) || r.description.toLowerCase().includes(needle) || r.language.toLowerCase().includes(needle)));
    if (prefs.sort === 'name') out.sort((a, b) => a.name.localeCompare(b.name));
    else if (prefs.sort === 'stars') out.sort((a, b) => b.stars - a.stars);
    return out; // 'recent': ana süreç zaten son itişe göre sıralı getirir
  }, [repos, q, prefs]);

  const open = async (r: GithubRepo) => {
    if (!aw || busy) return;
    setMsg(''); setBusy(r.fullName);
    try {
      const paths = loadPaths();
      let res: Awaited<ReturnType<typeof aw.githubClone>> | undefined;
      if (paths[r.fullName]) {
        const o = await aw.openRecent(paths[r.fullName]); // daha önce klonlanmış klasör (son klasörlerdeyse) doğrudan açılır
        if (!('error' in o)) res = o;
      }
      if (!res) {
        res = await aw.githubClone(r.fullName);
        if (res && !('error' in res)) store(PATHS_KEY, { ...paths, [r.fullName]: res.rootPath });
      }
      if (res && 'error' in res) setMsg(t(ERR[res.error] ?? 'agentWinGhErrClone'));
      else if (res) onOpened();
    } catch { setMsg(t('agentWinGhErrClone')); } finally { setBusy(''); }
  };

  if (!available || !ready) return null;
  const sortBtn = (s: Sort, label: TextKey) => (
    <button type="button" onClick={() => setPref({ sort: s })} aria-pressed={prefs.sort === s} className={`h-6 px-2 rounded text-[11.5px] motion-press ${prefs.sort === s ? 'bg-white/15 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'}`}>{t(label)}</button>
  );

  return (
    <RailSection title={t('agentWinGh')} icon={<FolderGit2 size={15} />} count={repos?.length ?? 0} storageKey="nova.agentWin.ghOpen" defaultOpen={false} maxHeightClass="max-h-80" className={className} style={style}>
      {!connected ? (
        <div className="px-2 pb-1">
          <button type="button" onClick={onProfile} className="w-full h-8 inline-flex items-center justify-center gap-1.5 rounded-md bg-indigo-500/20 text-[12.5px] text-indigo-100 hover:bg-indigo-500/30 motion-press"><UserRound size={13} />{t('agentWinGhConnect')}</button>
        </div>
      ) : (
        <div className="space-y-1.5 px-1 pb-1">
          {info && (
            <div className="rounded-md bg-white/[0.04] px-2 py-1.5 text-[12px] min-w-0">
              <div className="text-[10.5px] uppercase tracking-wide text-zinc-500">{t('agentWinGhCurrent')}</div>
              <button type="button" onClick={() => info.url && void gh?.openExternal(info.url)} title={t('agentWinGhOpenGh')} className="flex items-center gap-1 max-w-full text-zinc-100 hover:underline"><span className="truncate" dir="ltr">{info.fullName}</span><ExternalLink size={11} className="shrink-0 text-zinc-500" /></button>
              <div className="mt-0.5 flex flex-wrap gap-x-2 text-[11px] text-zinc-500" dir="ltr">
                <span>{info.defaultBranch}</span><span className="inline-flex items-center gap-0.5"><Star size={10} />{info.stars}</span>
                <span>{t('agentWinGhIssues').replace('{n}', String(info.openIssues))}</span><span>{t('agentWinGhPrs').replace('{n}', String(info.pulls?.length ?? 0))}</span>
              </div>
            </div>
          )}
          <div className="flex items-center gap-1">
            <label className="flex-1 min-w-0 flex items-center gap-1.5 h-7 px-2 rounded-md bg-white/[0.05] focus-within:bg-white/[0.08] text-zinc-400">
              <Search size={12} className="shrink-0" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('agentWinGhSearch')} aria-label={t('agentWinGhSearch')} maxLength={80} className="flex-1 min-w-0 bg-transparent outline-none text-[12px] text-zinc-100 placeholder:text-zinc-500" />
            </label>
            <button type="button" onClick={() => void load(true)} title={t('agentWinGhRefresh')} aria-label={t('agentWinGhRefresh')} className="size-7 shrink-0 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press"><RefreshCw size={13} className={spin ? 'animate-spin' : ''} /></button>
            <button type="button" onClick={() => setPrefsOpen((v) => !v)} aria-expanded={prefsOpen} title={t('agentWinGhPrefs')} aria-label={t('agentWinGhPrefs')} className={`size-7 shrink-0 flex items-center justify-center rounded hover:bg-white/10 hover:text-zinc-100 motion-press ${prefsOpen ? 'bg-white/10 text-zinc-100' : 'text-zinc-400'}`}><SlidersHorizontal size={13} /></button>
          </div>
          {prefsOpen && (
            <div className="rounded-md bg-white/[0.04] px-2 py-1.5">
              <Check on={prefs.priv} onChange={(v) => setPref({ priv: v })} label={t('agentWinGhPrivate')} />
              <Check on={prefs.forks} onChange={(v) => setPref({ forks: v })} label={t('agentWinGhForks')} />
              <Check on={prefs.archived} onChange={(v) => setPref({ archived: v })} label={t('agentWinGhArchived')} />
              <div className="mt-1 flex flex-wrap gap-1">{sortBtn('recent', 'agentWinGhSortRecent')}{sortBtn('name', 'agentWinGhSortName')}{sortBtn('stars', 'agentWinGhSortStars')}</div>
            </div>
          )}
          {failed && <p role="alert" className="px-1 text-[11.5px] text-rose-300">{t('agentWinGhErrList')}</p>}
          {msg && <p role="alert" className="px-1 text-[11.5px] text-rose-300">{msg}</p>}
          {repos === null && !failed ? <div className="flex items-center gap-2 px-1 py-1 text-[12px] text-zinc-500"><Loader2 size={12} className="animate-spin" /></div>
            : list.length === 0 && !failed ? <div className="px-1 py-1 text-[12px] text-zinc-500">{t('agentWinGhNone')}</div>
            : (
              <ul className="space-y-0.5">
                {list.map((r) => (
                  <li key={r.fullName}>
                    <button type="button" onClick={() => void open(r)} disabled={!!busy} title={`${r.fullName}${r.description ? ' — ' + r.description : ''}\n${t('agentWinGhHint')}`}
                      className="w-full min-w-0 flex items-center gap-2 px-2 h-8 rounded-lg text-start text-[12.5px] text-zinc-300 hover:bg-white/[0.06] disabled:opacity-60 motion-press">
                      {busy === r.fullName ? <Loader2 size={13} className="shrink-0 animate-spin text-indigo-300" aria-label={t('agentWinGhCloning')} /> : r.private ? <Lock size={13} className="shrink-0 text-amber-300/80" /> : <FolderGit2 size={13} className="shrink-0 text-zinc-500" />}
                      <span className="truncate flex-1" dir="ltr">{r.name}</span>
                      {r.language && <span className="shrink-0 max-w-[5rem] truncate text-[10.5px] text-zinc-500">{r.language}</span>}
                    </button>
                  </li>
                ))}
              </ul>
            )}
        </div>
      )}
    </RailSection>
  );
}
