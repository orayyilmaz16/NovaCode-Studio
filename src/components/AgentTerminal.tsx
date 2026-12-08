import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Columns2, Loader2, Maximize2, Minimize2, Plus, RotateCw, ScrollText, SquareTerminal, GitBranch, Trash2, X, XCircle } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAgentWin';
import { dropPty, pushPtyData, tapPty } from '../services/ptyBus';
import { PopupMenu } from './Menu';
import type { AiSession, ToolCard } from '../services/aiClient';

// Agent Window alt terminal çekmecesi (VS Code paneli gibi): Terminal ve Çıktı sekmeleri; çoklu oturum, yan yana bölme,
// kabuk profilleri (PowerShell, CMD, Git Bash, WSL…). Oturumlar yalnız bu bilgisayarda, çalışma klasöründe açılır; çıktı oturumu açan pencereye gider.

const PtyView = lazy(() => import('./PtyView'));

const SHELL_KEY = 'nova.aw.term.shell';
const MAX_SPLIT = 4;
const MAX_GROUPS = 8;
const stripAnsi = (s: string) => s.replace(new RegExp(`${String.fromCharCode(27)}\\[[0-9;?]*[A-Za-z]`, 'g'), '');
const LOCAL_URL = /https?:\/\/(?:localhost|127\.0\.0\.1):\d{2,5}[^\s'")\]]*/;

export interface TermProfile { id: string; label: string }
type PaneState = 'starting' | 'running' | 'exited' | 'failed';
interface Pane { id: string; shell: string; state: PaneState }
interface Group { gid: string; panes: Pane[]; active: string }

let seq = 0;
const newId = () => `ag-${Date.now().toString(36)}-${(seq++).toString(36)}`;
const readShell = () => { try { return localStorage.getItem(SHELL_KEY) || ''; } catch { return ''; } };

/** Ajan penceresinin PTY oturumları: gruplar (sekmeler), her grupta bölünmüş paneller. Pencere kapanınca hepsi durdurulur. */
export function useAgentTerminals(root: string, settingShell: string) {
  const api = typeof window !== 'undefined' ? window.electronAPI?.pty : undefined;
  const [groups, setGroups] = useState<Group[]>([]);
  const [gid, setGid] = useState('');
  const [url, setUrl] = useState('');
  const [profiles, setProfiles] = useState<TermProfile[]>([]);
  const [saved, setSaved] = useState(readShell);
  const groupsRef = useRef<Group[]>([]);
  const ids = useRef(new Set<string>());
  const rootRef = useRef(root);
  rootRef.current = root;
  const shell = saved || settingShell || 'powershell';

  const setPane = useCallback((id: string, patch: Partial<Pane>) => {
    groupsRef.current = groupsRef.current.map((g) => (g.panes.some((p) => p.id === id) ? { ...g, panes: g.panes.map((p) => (p.id === id ? { ...p, ...patch } : p)) } : g));
    setGroups(groupsRef.current);
  }, []);

  useEffect(() => {
    if (!api) return;
    void api.profiles?.().then((l: TermProfile[]) => setProfiles(l)).catch(() => undefined);
  }, [api]);

  useEffect(() => {
    if (!api) return;
    const live = ids.current;
    const offD = api.onData(({ id, data }: { id: string; data: string }) => { if (live.has(id)) pushPtyData(id, data); });
    const offX = api.onExit(({ id }: { id: string }) => { if (live.has(id)) setPane(id, { state: 'exited' }); });
    const offT = tapPty((i, d) => { if (!live.has(i)) return; const m = LOCAL_URL.exec(stripAnsi(d)); if (m) setUrl(m[0]); });
    return () => {
      offD?.(); offX?.(); offT();
      for (const i of live) { void api.stop(i); dropPty(i); }
      live.clear();
      groupsRef.current = [];
      setGroups([]);
    };
  }, [api, setPane]);

  const launch = useCallback((p: Pane) => {
    if (!api) return;
    ids.current.add(p.id);
    void (async () => {
      const go = (sh: string) => api.start({ id: p.id, shell: sh, cwd: rootRef.current, cols: 80, rows: 24 }).catch(() => ({ success: false }));
      let res = await go(p.shell);
      if (!res.success && p.shell !== 'powershell') res = await go('powershell'); // profil bulunamazsa varsayılan kabuk
      if (ids.current.has(p.id)) setPane(p.id, { state: res.success ? 'running' : 'failed' });
    })();
  }, [api, setPane]);

  const halt = useCallback((id: string) => { if (!api) return; void api.stop(id); dropPty(id); ids.current.delete(id); }, [api]);

  // Yan etkiler (PTY başlatma/durdurma) güncelleyicinin dışında: StrictMode çift çağırsa da tek oturum açılır
  const add = useCallback((sh?: string) => {
    const gs = groupsRef.current;
    if (!api || !rootRef.current || gs.length >= MAX_GROUPS) return;
    const p: Pane = { id: newId(), shell: sh || shell, state: 'starting' };
    const g: Group = { gid: newId(), panes: [p], active: p.id };
    groupsRef.current = [...gs, g];
    launch(p);
    setGroups(groupsRef.current);
    setGid(g.gid);
  }, [api, shell, launch]);

  const split = useCallback(() => {
    const g = groupsRef.current.find((x) => x.gid === gid);
    if (!g || g.panes.length >= MAX_SPLIT) return;
    const cur = g.panes.find((p) => p.id === g.active) ?? g.panes[0];
    const p: Pane = { id: newId(), shell: cur.shell, state: 'starting' };
    launch(p);
    groupsRef.current = groupsRef.current.map((x) => (x.gid === gid ? { ...x, panes: [...x.panes, p], active: p.id } : x));
    setGroups(groupsRef.current);
  }, [gid, launch]);

  const closePane = useCallback((id: string) => {
    halt(id);
    groupsRef.current = groupsRef.current.flatMap((g) => {
      if (!g.panes.some((p) => p.id === id)) return [g];
      const panes = g.panes.filter((p) => p.id !== id);
      return panes.length ? [{ ...g, panes, active: g.active === id ? panes[panes.length - 1].id : g.active }] : [];
    });
    setGroups(groupsRef.current);
  }, [halt]);

  const closeGroup = useCallback((g: string) => {
    groupsRef.current.find((x) => x.gid === g)?.panes.forEach((p) => halt(p.id));
    groupsRef.current = groupsRef.current.filter((x) => x.gid !== g);
    setGroups(groupsRef.current);
  }, [halt]);

  const restart = useCallback((id: string) => {
    const g = groupsRef.current.find((x) => x.panes.some((p) => p.id === id));
    const old = g?.panes.find((p) => p.id === id);
    if (!g || !old) return;
    halt(id);
    const p: Pane = { id: newId(), shell: old.shell, state: 'starting' };
    launch(p);
    groupsRef.current = groupsRef.current.map((x) => (x === g ? { ...x, panes: x.panes.map((y) => (y.id === id ? p : y)), active: x.active === id ? p.id : x.active } : x));
    setGroups(groupsRef.current);
  }, [halt, launch]);

  const focusPane = useCallback((g: string, id: string) => { setGid(g); if (groupsRef.current.find((x) => x.gid === g)?.active === id) return; groupsRef.current = groupsRef.current.map((x) => (x.gid === g ? { ...x, active: id } : x)); setGroups(groupsRef.current); }, []);
  const setDefault = useCallback((id: string) => { setSaved(id); try { localStorage.setItem(SHELL_KEY, id); } catch { /* depolama kapalı */ } }, []);

  // Etkin grup silinince sonuncuya geç
  useEffect(() => { if (groups.length && !groups.some((g) => g.gid === gid)) setGid(groups[groups.length - 1].gid); }, [groups, gid]);

  const labelOf = (id: string) => profiles.find((p) => p.id === id)?.label ?? (id === 'powershell' ? 'PowerShell' : id === 'cmd' ? 'CMD' : id === 'gitbash' ? 'Git Bash' : id.startsWith('ssh:') ? 'SSH' : id);
  return { groups, gid, url, profiles, shell, add, split, closePane, closeGroup, restart, focusPane, setDefault, labelOf, available: !!api };
}

export type AgentTerm = ReturnType<typeof useAgentTerminals>;

const hdrBtn = 'size-7 shrink-0 flex items-center justify-center rounded-md text-zinc-400 hover:bg-white/10 hover:text-zinc-100 disabled:opacity-35 disabled:pointer-events-none motion-press';
const shellIcon = (id: string, size = 13, cls = '') => (id === 'gitbash' ? <GitBranch size={size} className={cls} /> : <SquareTerminal size={size} className={cls} />);

const stepTarget = (c: ToolCard) => {
  const v = c.input.command ?? c.input.path ?? c.input.query ?? c.input.uri ?? c.input.name ?? Object.values(c.input).find((x) => typeof x === 'string' && x);
  return String(v ?? '').replace(/\s+/g, ' ').slice(0, 160);
};

/** Çıktı sekmesi: ajanın araç çağrıları ve sonuçları (en yeni altta). */
function OutputView({ chats }: { chats: AiSession[] }) {
  const rows: { c: ToolCard; k: string }[] = [];
  for (const s of chats) for (const m of s.messages) for (const c of m.tools ?? []) rows.push({ c, k: `${s.id}-${c.id}` });
  const shown = rows.slice(-80);
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }); }, [shown.length]);
  if (!shown.length) return <div className="px-4 py-3 text-[12px] text-zinc-500">{t('agentWinTermOutputNone')}</div>;
  return (
    <div className="px-3 py-2 font-mono text-[12px] leading-relaxed">
      {shown.map(({ c, k }) => (
        <div key={k} className="mb-2">
          <div className="flex items-center gap-2 min-w-0">
            {c.status === 'running' ? <Loader2 size={12} className="shrink-0 animate-spin text-indigo-300" /> : c.status === 'ok' ? <Check size={12} className="shrink-0 text-emerald-400" /> : <X size={12} className="shrink-0 text-rose-400" />}
            <span className="shrink-0 text-indigo-300">{c.name.startsWith('mcp__') ? c.name.split('__').slice(1).join(' › ') : c.name}</span>
            <span className="truncate min-w-0 text-zinc-300">{stepTarget(c)}</span>
          </div>
          {c.result && <pre className="ms-5 mt-0.5 max-h-32 overflow-auto whitespace-pre-wrap break-words text-zinc-500">{c.result.slice(0, 2000)}</pre>}
        </div>
      ))}
      <div ref={endRef} />
    </div>
  );
}

interface DockProps { root: string; term: AgentTerm; chats: AiSession[]; open: boolean; maxed: boolean; onMax: () => void; onClose: () => void }

export function TerminalDock({ root, term, chats, open, maxed, onMax, onClose }: DockProps) {
  const { groups, gid, available, profiles, shell } = term;
  const [tab, setTab] = useState<'term' | 'out'>('term');
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  // Açılınca hiç oturum yoksa varsayılan profille bir terminal başlat
  useEffect(() => { if (open && root && available && groups.length === 0) term.add(); }, [open, root, available, groups.length, term]);

  const tabBtn = (k: 'term' | 'out', label: string, Icon: typeof SquareTerminal) => (
    <button type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
      className={`h-9 px-3 flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-wide border-b-2 motion-press ${tab === k ? 'border-indigo-400 text-zinc-100' : 'border-transparent text-zinc-500 hover:text-zinc-300'}`}>
      <Icon size={13} />{label}
    </button>
  );
  const cur = groups.find((g) => g.gid === gid);
  const profileItems = [
    ...profiles.map((p) => ({ label: p.label, icon: shellIcon(p.id), onClick: () => { setTab('term'); term.add(p.id); } })),
    { separator: true as const },
    { label: t('agentWinTermDefault'), disabled: true, onClick: () => {} },
    ...profiles.map((p) => ({ label: p.label, checked: p.id === shell, icon: shellIcon(p.id), onClick: () => term.setDefault(p.id) })),
  ];

  return (
    <div className="h-full min-h-0 flex flex-col">
      <div className="flex items-center ps-1 pe-1.5 shrink-0 border-b border-white/[0.08]" role="tablist">
        {tabBtn('term', t('agentWinTerminal'), SquareTerminal)}
        {tabBtn('out', t('agentWinTermOutput'), ScrollText)}
        <span className="flex-1" />
        {tab === 'term' && available && root && (
          <>
            <button type="button" onClick={() => term.add()} title={t('agentWinTermNew')} aria-label={t('agentWinTermNew')} className={hdrBtn}><Plus size={14} /></button>
            <button type="button" onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); setMenu({ x: r.left - 140, y: r.bottom + 4 }); }} title={t('agentWinTermProfiles')} aria-label={t('agentWinTermProfiles')} className={`${hdrBtn} -ms-1.5 w-5`}><ChevronDown size={13} /></button>
            <button type="button" onClick={term.split} disabled={!cur || cur.panes.length >= MAX_SPLIT} title={t('agentWinTermSplit')} aria-label={t('agentWinTermSplit')} className={hdrBtn}><Columns2 size={14} /></button>
            <button type="button" onClick={() => term.closeGroup(gid)} disabled={!cur} title={t('agentWinTermKill')} aria-label={t('agentWinTermKill')} className={hdrBtn}><Trash2 size={14} /></button>
            <span className="w-px h-4 mx-1 bg-white/10" aria-hidden />
          </>
        )}
        <button type="button" onClick={onMax} title={maxed ? t('agentWinTermRestore') : t('agentWinTermMax')} aria-label={maxed ? t('agentWinTermRestore') : t('agentWinTermMax')} className={hdrBtn}>{maxed ? <Minimize2 size={13} /> : <Maximize2 size={13} />}</button>
        <button type="button" onClick={onClose} title={t('wcClose')} aria-label={t('wcClose')} className={hdrBtn}><X size={14} /></button>
      </div>

      <div className="flex-1 min-h-0 flex bg-nv-side">
        {(!root || !available) && tab === 'term' ? (
          <div className="px-4 py-3 text-[12px] text-zinc-500">{t('agentWinTermNeedFolder')}</div>
        ) : (
          <div className={`flex-1 min-w-0 relative ${tab === 'term' ? '' : 'invisible pointer-events-none'}`}>
            {groups.map((g) => {
              const shown = tab === 'term' && g.gid === gid;
              return (
                <div key={g.gid} className={`absolute inset-0 flex ${shown ? 'aw-term-in' : 'invisible pointer-events-none'}`}>
                  {g.panes.map((p, i) => (
                    <div key={p.id} onMouseDown={() => term.focusPane(g.gid, p.id)}
                      className={`group/pane relative flex-1 min-w-0 min-h-0 ${i > 0 ? 'border-s border-white/[0.08]' : ''}`}>
                      {p.state === 'starting' && <div className="flex items-center gap-2 px-3 py-2 text-[12px] text-zinc-500"><Loader2 size={13} className="animate-spin" />{t('agentWinTermStarting')}</div>}
                      {(p.state === 'running' || p.state === 'exited') && (
                        <Suspense fallback={null}>
                          <PtyView id={p.id} cwd={root} active={shown && g.active === p.id} fontSize={12.5} lineHeight={1.2} cursor="bar" scrollback={5000} />
                        </Suspense>
                      )}
                      {(p.state === 'exited' || p.state === 'failed') && (
                        <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 px-3 h-8 bg-nv-side/95 border-t border-white/[0.08] text-[12px] text-zinc-400">
                          <XCircle size={13} className="text-rose-400 shrink-0" /><span className="truncate flex-1">{p.state === 'failed' ? t('agentWinTermFailed') : t('agentWinTermExited')}</span>
                          <button type="button" onClick={() => term.restart(p.id)} className="h-6 px-2 flex items-center gap-1 rounded text-zinc-200 hover:bg-white/10 motion-press"><RotateCw size={12} />{t('agentWinTermRestart')}</button>
                        </div>
                      )}
                      {g.panes.length > 1 && (
                        <button type="button" onClick={() => term.closePane(p.id)} title={t('agentWinTermKill')} aria-label={t('agentWinTermKill')}
                          className="absolute top-1 end-1 z-10 size-6 flex items-center justify-center rounded bg-nv-side/80 text-zinc-400 opacity-0 group-hover/pane:opacity-100 focus-visible:opacity-100 hover:text-zinc-100 motion-press"><X size={12} /></button>
                      )}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        )}
        {tab === 'out' && <div className="flex-1 min-w-0 overflow-y-auto aw-term-in"><OutputView chats={chats} /></div>}
        {tab === 'term' && groups.length > 1 && (
          <ul className="w-40 shrink-0 overflow-y-auto border-s border-white/[0.08] py-1" aria-label={t('agentWinTerminal')}>
            {groups.map((g) => {
              const p = g.panes.find((x) => x.id === g.active) ?? g.panes[0];
              return (
                <li key={g.gid} className="group/row">
                  <div className={`flex items-center gap-1.5 h-7 ps-2 pe-1 text-[12px] ${g.gid === gid ? 'bg-white/[0.08] text-zinc-100' : 'text-zinc-400 hover:bg-white/[0.05]'}`}>
                    <button type="button" onClick={() => term.focusPane(g.gid, g.active)} className="flex items-center gap-1.5 flex-1 min-w-0 h-full text-start">
                      {shellIcon(p.shell, 13, p.state === 'running' ? 'text-emerald-400 shrink-0' : 'text-zinc-500 shrink-0')}
                      <span className="truncate">{term.labelOf(p.shell)}{g.panes.length > 1 ? ` (${g.panes.length})` : ''}</span>
                    </button>
                    <button type="button" onClick={() => term.closeGroup(g.gid)} title={t('agentWinTermKill')} aria-label={t('agentWinTermKill')} className="size-5 shrink-0 flex items-center justify-center rounded text-zinc-500 opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100 hover:bg-white/10 hover:text-zinc-100"><X size={11} /></button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {menu && <PopupMenu x={menu.x} y={menu.y} onClose={() => setMenu(null)} items={profileItems} />}
    </div>
  );
}
