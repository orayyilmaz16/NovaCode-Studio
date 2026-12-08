import { lazy, Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { AlertTriangle, ArrowRight, Check, CheckCircle2, Circle, GitBranch, GitCommit, ListChecks, Loader2, Plus, Play, RefreshCw, RotateCw, Trash2, X, XCircle } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAgentWin';
import { dropPty, pushPtyData, tapPty } from '../services/ptyBus';
import {
  AUTO_LIMIT, EVERY_LIST, dueAutomation, NAME_MAX, PROMPT_MAX, addAutomation, clearRunLog, getAutomations, markRun, patchAutomation, removeAutomation, subscribeAutomations,
  type Automation, type Every,
} from '../services/agentAutomations';
import { FileTypeIcon } from './FileTypeIcon';
import type { AiSession, ToolCard } from '../services/aiClient';
import type { GitCommitInfo, GitFile } from '../types';

// Ajan penceresi sağ paneli: Plan, Biten işlemler, Otomasyonlar, Tarayıcı, Terminal.
// Veri yalnız bu cihazda: sohbetler (localStorage), otomasyonlar (localStorage), terminal (yerel PTY), tarayıcı (yalnız localhost).

const PtyView = lazy(() => import('./PtyView'));

const pad = (n: number) => String(n).padStart(2, '0');
/** GG.AA.YYYY SS:DD */
export const fmtTime = (at: number) => { const d = new Date(at); return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const FILE_TOOLS = new Set(['write_file', 'replace_in_file', 'edit_lines']);
const stepLabel = (c: ToolCard) => {
  if (c.name.startsWith('mcp__')) { const [, server, ...rest] = c.name.split('__'); return `${server} › ${rest.join('__')}`; }
  return c.name;
};
const stepTarget = (c: ToolCard) => {
  const v = c.input.path ?? c.input.command ?? c.input.query ?? c.input.uri ?? c.input.name ?? Object.values(c.input).find((x) => typeof x === 'string' && x);
  return String(v ?? '').replace(/\s+/g, ' ').slice(0, 80);
};
const filePathOf = (c: ToolCard) => (FILE_TOOLS.has(c.name) && typeof c.input.path === 'string' ? c.input.path : '');
const empty = 'px-3 py-3 text-[12px] leading-snug text-zinc-500';
const rowBtn = 'w-full min-w-0 flex items-center gap-2 px-3 py-1 text-start hover:bg-white/[0.06] motion-press';

function StatusIcon({ s }: { s: ToolCard['status'] }) {
  return s === 'running' ? <Loader2 size={13} className="shrink-0 animate-spin text-indigo-300" /> : s === 'ok' ? <Check size={13} className="shrink-0 text-emerald-400" /> : <X size={13} className="shrink-0 text-rose-400" />;
}

// ---------------------------------------------------------------- Plan
/** En son ajan sohbetinin canlı adımları: istek, çalışan/biten araçlar, onay bekleyenler. */
export function PlanPane({ chats, onOpenFile, onOpenChat }: { chats: AiSession[]; onOpenFile: (p: string) => void; onOpenChat: (id: string) => void }) {
  const s = chats[0];
  const lastUser = s ? [...s.messages].reverse().find((m) => m.role === 'user') : undefined;
  const lastBot = s ? [...s.messages].reverse().find((m) => m.role === 'assistant') : undefined;
  const tools = lastBot?.tools ?? [];
  const waiting = (lastBot?.approvals ?? []).filter((a) => !a.decided);
  if (!s || !lastUser) return <div className={empty}>{t('agentWinPlanNone')}</div>;
  const running = !!lastBot?.streaming;
  return (
    <div className="py-1">
      <button type="button" onClick={() => onOpenChat(s.id)} className={`${rowBtn} flex-col !items-start gap-0.5`} title={s.title}>
        <span className="text-[11px] uppercase tracking-wide text-zinc-500">{t('agentWinPlanRequest')}</span>
        <span className="text-[12.5px] text-zinc-200 line-clamp-3 break-words">{lastUser.text}</span>
      </button>
      <div className="flex items-center gap-2 px-3 h-7 text-[12px] text-zinc-400">
        {running ? <Loader2 size={13} className="animate-spin text-indigo-300" /> : <ListChecks size={13} />}
        <span>{running ? t('agentWinPlanRunning') : t('agentWinPlanSteps').replace('{n}', String(tools.length))}</span>
      </div>
      <ul>
        {tools.map((c) => {
          const path = filePathOf(c);
          return (
            <li key={c.id}>
              <button type="button" disabled={!path} onClick={() => path && onOpenFile(path)} title={stepTarget(c)} className={`${rowBtn} h-7 disabled:cursor-default disabled:hover:bg-transparent`}>
                <StatusIcon s={c.status} />
                <span className="font-mono text-[11.5px] text-zinc-300 shrink-0">{stepLabel(c)}</span>
                <span className="truncate min-w-0 flex-1 text-[11.5px] text-zinc-500" dir="ltr">{stepTarget(c)}</span>
              </button>
            </li>
          );
        })}
        {waiting.map((a) => (
          <li key={a.id} className="flex items-center gap-2 px-3 h-7 text-[12px] text-amber-300" title={a.summary}>
            <AlertTriangle size={13} className="shrink-0" /><span className="shrink-0">{t('agentWinPlanWaiting')}</span><span className="truncate min-w-0 text-zinc-500">{a.summary}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---------------------------------------------------------------- Biten işlemler
/** Bitmiş (çalışmayan) araç adımı sayısı: sol şerit başlığındaki rozet. */
export function countFinishedTools(chats: AiSession[]): number {
  let n = 0;
  for (const s of chats) for (const m of s.messages) for (const c of m.tools ?? []) if (c.status !== 'running') n++;
  return n;
}

export function DonePane({ chats, onOpenFile, onOpenChat }: { chats: AiSession[]; onOpenFile: (p: string) => void; onOpenChat: (id: string) => void }) {
  const auto = useSyncExternalStore(subscribeAutomations, getAutomations, getAutomations);
  const rows: { c: ToolCard; sid: string; title: string; at: number }[] = [];
  for (const s of chats) {
    for (const m of s.messages) for (const c of m.tools ?? []) if (c.status !== 'running') rows.push({ c, sid: s.id, title: s.title, at: s.updatedAt });
  }
  const shown = rows.slice(-60).reverse();
  const ok = rows.filter((r) => r.c.status === 'ok').length;
  const bad = rows.length - ok;
  if (!shown.length && !auto.log.length) return <div className={empty}>{t('agentWinDoneNone')}</div>;
  return (
    <div className="py-1">
      {auto.log.length > 0 && (
        <section className="mb-1">
          <div className="flex items-center gap-1 ps-3 pe-1 h-7 text-[11px] uppercase tracking-wide text-zinc-500">
            <span className="flex-1 truncate">{t('agentWinDoneRuns')}</span>
            <button type="button" onClick={clearRunLog} title={t('agentWinDoneClear')} aria-label={t('agentWinDoneClear')} className="size-6 flex items-center justify-center rounded text-zinc-500 hover:bg-white/10 hover:text-zinc-200 motion-press"><Trash2 size={12} /></button>
          </div>
          <ul>
            {auto.log.slice(0, 10).map((l) => (
              <li key={l.id} className="flex items-center gap-2 px-3 h-7 text-[12px] text-zinc-300">
                <CheckCircle2 size={13} className="shrink-0 text-emerald-400" /><span className="truncate min-w-0 flex-1">{l.title}</span><span className="shrink-0 text-[11px] text-zinc-500">{fmtTime(l.at)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {shown.length > 0 && (
        <section>
          <div className="flex items-center gap-2 px-3 h-7 text-[11px] uppercase tracking-wide text-zinc-500">
            <span className="flex-1 truncate">{t('agentWinDoneTools')}</span>
            <span className="normal-case text-emerald-400">{t('agentWinDoneOk').replace('{n}', String(ok))}</span>
            {bad > 0 && <span className="normal-case text-rose-400">{t('agentWinDoneFail').replace('{n}', String(bad))}</span>}
          </div>
          <ul>
            {shown.map(({ c, sid, title }, i) => {
              const path = filePathOf(c);
              return (
                <li key={`${c.id}-${i}`}>
                  <button type="button" onClick={() => (path ? onOpenFile(path) : onOpenChat(sid))} title={`${title} · ${stepTarget(c)}`} className={`${rowBtn} h-7`}>
                    <StatusIcon s={c.status} />
                    <span className="font-mono text-[11.5px] text-zinc-300 shrink-0">{stepLabel(c)}</span>
                    <span className="truncate min-w-0 flex-1 text-[11.5px] text-zinc-500" dir="ltr">{stepTarget(c)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Otomasyonlar
const EVERY_KEY: Record<Every, 'agentWinEveryManual' | 'agentWinEveryOpen' | 'agentWinEvery15' | 'agentWinEvery60' | 'agentWinEveryDay'> = {
  manual: 'agentWinEveryManual', onOpen: 'agentWinEveryOpen', '15m': 'agentWinEvery15', '1h': 'agentWinEvery60', daily: 'agentWinEveryDay',
};
/** Ajana istemi yeni bir sohbette gönderir; onay/otonomi kuralları AIAssistant'ta aynen geçerlidir. */
export const sendToAgent = (prompt: string) => window.dispatchEvent(new CustomEvent('nova:ai-send', { detail: prompt }));

/** Zamanı gelen otomasyonları, ajan boştayken ve klasör açıkken tek tek çalıştırır (yalnız pencere açıkken). */
export function useAutomationScheduler(hasWorkspace: boolean) {
  const busy = useRef(false);
  const ran = useRef(new Set<string>());
  const first = useRef(true);
  useEffect(() => {
    const onState = (e: Event) => { busy.current = !!(e as CustomEvent<{ busy: boolean }>).detail?.busy; };
    window.addEventListener('nova:ai-mode-state', onState);
    return () => window.removeEventListener('nova:ai-mode-state', onState);
  }, []);
  useEffect(() => {
    if (!hasWorkspace) return;
    const tick = () => {
      if (busy.current) return;
      const a = dueAutomation(Date.now(), first.current, ran.current);
      first.current = false;
      if (!a) return;
      ran.current.add(a.id);
      busy.current = true; // ajanın durum olayı gelene dek ikinci bir çalıştırma başlamasın
      markRun(a.id, 'auto');
      sendToAgent(a.prompt);
    };
    const first1 = window.setTimeout(tick, 4000);
    const iv = window.setInterval(tick, 30_000);
    return () => { window.clearTimeout(first1); window.clearInterval(iv); };
  }, [hasWorkspace]);
}

const field = 'w-full rounded-md bg-nv-input/60 border border-white/[0.08] px-2 text-[12.5px] text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-400/60';

export function AutomationsPane({ hasWorkspace }: { hasWorkspace: boolean }) {
  const { list } = useSyncExternalStore(subscribeAutomations, getAutomations, getAutomations);
  const [form, setForm] = useState<{ name: string; prompt: string; every: Every } | null>(null);
  const templates: { name: string; prompt: string; every: Every }[] = [
    { name: t('aiTaskBuild'), prompt: t('aiTaskBuildP'), every: 'manual' },
    { name: t('aiTaskTest'), prompt: t('aiTaskTestP'), every: '1h' },
    { name: t('aiTaskReview'), prompt: t('aiTaskReviewP'), every: 'daily' },
    { name: t('aiTaskSecurity'), prompt: t('aiTaskSecurityP'), every: 'daily' },
  ];
  const run = (a: Automation) => { if (!hasWorkspace) return; markRun(a.id, 'manual'); sendToAgent(a.prompt); };
  const full = list.length >= AUTO_LIMIT;
  return (
    <div className="py-1">
      <p className="px-3 py-1.5 text-[11.5px] leading-snug text-zinc-500">{t('agentWinAutoLocal')}</p>
      {!hasWorkspace && <p className="px-3 pb-1.5 text-[12px] text-amber-300">{t('agentWinAutoNeedFolder')}</p>}
      {list.length === 0 && !form && <div className={empty}>{t('agentWinAutoNone')}</div>}
      <ul>
        {list.map((a) => (
          <li key={a.id} className="px-3 py-1.5 border-b border-white/[0.05]">
            <div className="flex items-center gap-1.5 min-w-0">
              <button
                type="button" role="switch" aria-checked={a.enabled} aria-label={`${t('agentWinAutoToggle')}: ${a.name}`} title={t('agentWinAutoToggle')}
                onClick={() => patchAutomation(a.id, { enabled: !a.enabled })}
                className={`relative h-4 w-7 shrink-0 rounded-full motion-press ${a.enabled ? 'bg-indigo-500' : 'bg-zinc-700'}`}
              ><span className={`absolute top-0.5 size-3 rounded-full bg-white transition-[inset-inline-start] duration-(--dur-base) ${a.enabled ? 'start-3.5' : 'start-0.5'}`} /></button>
              <span className="truncate min-w-0 flex-1 text-[13px] text-zinc-100" title={a.prompt}>{a.name}</span>
              <button type="button" disabled={!hasWorkspace} onClick={() => run(a)} title={t('agentWinAutoRun')} aria-label={t('agentWinAutoRun')} className="size-6 shrink-0 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 disabled:opacity-40 motion-press"><Play size={12} /></button>
              <button type="button" onClick={() => removeAutomation(a.id)} title={t('agentWinAutoDelete')} aria-label={t('agentWinAutoDelete')} className="size-6 shrink-0 flex items-center justify-center rounded text-zinc-500 hover:bg-white/10 hover:text-rose-400 motion-press"><Trash2 size={12} /></button>
            </div>
            <div className="mt-1 flex items-center gap-2 text-[11px] text-zinc-500">
              <select
                value={a.every} onChange={(e) => patchAutomation(a.id, { every: e.target.value as Every })} aria-label={t('agentWinAutomations')}
                className="rounded bg-transparent border border-white/[0.08] px-1 h-5 text-[11px] text-zinc-300 focus:outline-none"
              >{EVERY_LIST.map((e) => <option key={e} value={e} className="bg-nv-side">{t(EVERY_KEY[e])}</option>)}</select>
              <span className="truncate min-w-0">{a.lastRun ? t('agentWinAutoLast').replace('{t}', fmtTime(a.lastRun)).replace('{n}', String(a.runs)) : t('agentWinAutoNever')}</span>
            </div>
          </li>
        ))}
      </ul>

      {form ? (
        <form
          className="m-3 space-y-2"
          onSubmit={(e) => { e.preventDefault(); if (addAutomation(form)) setForm(null); }}
        >
          <input value={form.name} maxLength={NAME_MAX} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={t('agentWinAutoName')} aria-label={t('agentWinAutoName')} className={`${field} h-8`} />
          <textarea value={form.prompt} maxLength={PROMPT_MAX} rows={4} onChange={(e) => setForm({ ...form, prompt: e.target.value })} placeholder={t('agentWinAutoPrompt')} aria-label={t('agentWinAutoPrompt')} className={`${field} py-1.5 resize-none`} />
          <select value={form.every} onChange={(e) => setForm({ ...form, every: e.target.value as Every })} className={`${field} h-8`} aria-label={t('agentWinAutomations')}>
            {EVERY_LIST.map((e) => <option key={e} value={e} className="bg-nv-side">{t(EVERY_KEY[e])}</option>)}
          </select>
          <div className="flex gap-2">
            <button type="submit" disabled={!form.name.trim() || !form.prompt.trim()} className="h-7 px-3 rounded-md bg-indigo-500 text-[12.5px] text-white disabled:opacity-40 motion-press">{t('agentWinAutoSave')}</button>
            <button type="button" onClick={() => setForm(null)} className="h-7 px-3 rounded-md text-[12.5px] text-zinc-300 hover:bg-white/[0.08] motion-press">{t('agentWinAutoCancel')}</button>
          </div>
        </form>
      ) : (
        <div className="px-3 pt-2 space-y-2">
          <button type="button" disabled={full} onClick={() => setForm({ name: '', prompt: '', every: 'manual' })} className="w-full h-8 flex items-center gap-2 px-2 rounded-md text-[13px] text-zinc-100 hover:bg-white/[0.08] disabled:opacity-40 motion-press"><Plus size={14} />{t('agentWinAutoNew')}</button>
          {full && <p className="text-[11.5px] text-amber-300">{t('agentWinAutoLimit')}</p>}
          <div className="text-[11px] uppercase tracking-wide text-zinc-500 pt-1">{t('agentWinAutoTemplates')}</div>
          <ul className="space-y-0.5">
            {templates.map((x) => (
              <li key={x.name}><button type="button" onClick={() => setForm(x)} className="w-full h-7 flex items-center gap-2 px-2 rounded-md text-[12.5px] text-zinc-300 hover:bg-white/[0.06] motion-press"><ArrowRight size={12} className="shrink-0 text-zinc-500 rtl:rotate-180" /><span className="truncate">{x.name}</span></button></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Terminal
type TermState = 'idle' | 'starting' | 'running' | 'exited' | 'failed';
const stripAnsi = (s: string) => s.replace(new RegExp(`${String.fromCharCode(27)}\\[[0-9;?]*[A-Za-z]`, 'g'), '');
const LOCAL_URL = /https?:\/\/(?:localhost|127\.0\.0\.1):\d{2,5}[^\s'")\]]*/;

/** Ajan penceresinin kendi PTY oturumu (çalışma klasöründe, yerel). Çıktı oturumu açan pencereye gider (electron/terminal/pty.cjs). */
export function useAgentTerminal(root: string, shell: string) {
  const api = typeof window !== 'undefined' ? window.electronAPI?.pty : undefined;
  const [state, setState] = useState<TermState>('idle');
  const [id, setId] = useState('');
  const [url, setUrl] = useState('');
  const idRef = useRef('');

  useEffect(() => {
    if (!api) return;
    const offD = api.onData(({ id: i, data }: { id: string; data: string }) => { if (i === idRef.current) pushPtyData(i, data); });
    const offX = api.onExit(({ id: i }: { id: string }) => { if (i === idRef.current) setState('exited'); });
    const offT = tapPty((i, d) => { if (i !== idRef.current) return; const m = LOCAL_URL.exec(stripAnsi(d)); if (m) setUrl(m[0]); });
    return () => {
      offD?.(); offX?.(); offT();
      if (idRef.current) { void api.stop(idRef.current); dropPty(idRef.current); idRef.current = ''; }
    };
  }, [api]);

  const start = useCallback(async () => {
    if (!api || !root) return;
    if (idRef.current) { void api.stop(idRef.current); dropPty(idRef.current); }
    const nid = `ag-${Date.now().toString(36)}`;
    idRef.current = nid;
    setId(nid); setState('starting');
    let res = await api.start({ id: nid, shell: shell || 'powershell', cwd: root, cols: 80, rows: 24 }).catch(() => ({ success: false }));
    if (!res.success && shell && shell !== 'powershell') res = await api.start({ id: nid, shell: 'powershell', cwd: root, cols: 80, rows: 24 }).catch(() => ({ success: false }));
    if (idRef.current === nid) setState(res.success ? 'running' : 'failed');
  }, [api, root, shell]);

  return { state, id, url, start, available: !!api };
}

export function TerminalPane({ root, term }: { root: string; term: ReturnType<typeof useAgentTerminal> }) {
  const { state, id, start, available } = term;
  useEffect(() => { if (root && available && state === 'idle') void start(); }, [root, available, state, start]);
  if (!root || !available) return <div className={empty}>{t('agentWinTermNeedFolder')}</div>;
  return (
    <div className="h-full min-h-0 flex flex-col">
      <div className="relative flex-1 min-h-0 bg-nv-side">
        {(state === 'starting' || state === 'idle') && <div className="flex items-center gap-2 px-3 py-2 text-[12px] text-zinc-500"><Loader2 size={13} className="animate-spin" />{t('agentWinTermStarting')}</div>}
        {(state === 'running' || state === 'exited') && id && (
          <Suspense fallback={null}>
            <PtyView id={id} cwd={root} active fontSize={12.5} lineHeight={1.2} cursor="bar" scrollback={5000} />
          </Suspense>
        )}
      </div>
      {(state === 'exited' || state === 'failed') && (
        <div className="shrink-0 flex items-center gap-2 px-3 h-8 border-t border-white/[0.08] text-[12px] text-zinc-400">
          <XCircle size={13} className="text-rose-400 shrink-0" /><span className="truncate flex-1">{state === 'failed' ? t('agentWinTermFailed') : t('agentWinTermExited')}</span>
          <button type="button" onClick={() => void start()} className="h-6 px-2 flex items-center gap-1 rounded text-zinc-200 hover:bg-white/10 motion-press"><RotateCw size={12} />{t('agentWinTermRestart')}</button>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- Tarayıcı
/** Yalnız yerel geliştirme adresleri (CSP `frame-src` ile de sınırlı). Geçersizse null. */
export function localUrlOf(raw: string): string | null {
  const s = raw.trim();
  if (!s || s.length > 300) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : `http://${s}`);
    if (u.protocol !== 'http:' || u.username || u.password) return null;
    if (u.hostname !== 'localhost' && u.hostname !== '127.0.0.1') return null;
    return u.href;
  } catch { return null; }
}

export function BrowserPane({ suggested }: { suggested: string }) {
  const [input, setInput] = useState('');
  const [url, setUrl] = useState('');
  const [bad, setBad] = useState(false);
  const [tick, setTick] = useState(0);
  const go = (raw: string) => {
    const u = localUrlOf(raw);
    setBad(!u);
    if (u) { setUrl(u); setInput(u); setTick((n) => n + 1); }
  };
  const sug = localUrlOf(suggested);
  return (
    <div className="h-full min-h-0 flex flex-col">
      <form className="shrink-0 flex items-center gap-1 p-1.5 border-b border-white/[0.08]" onSubmit={(e) => { e.preventDefault(); go(input); }}>
        <input value={input} onChange={(e) => { setInput(e.target.value); setBad(false); }} placeholder={t('agentWinBrowserUrl')} aria-label={t('agentWinBrowserUrl')} dir="ltr" spellCheck={false} aria-invalid={bad} className={`${field} h-7 ${bad ? '!border-rose-500/70' : ''}`} />
        <button type="submit" title={t('agentWinBrowserOpen')} aria-label={t('agentWinBrowserOpen')} className="size-7 shrink-0 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press"><ArrowRight size={14} className="rtl:rotate-180" /></button>
        <button type="button" disabled={!url} onClick={() => setTick((n) => n + 1)} title={t('agentWinBrowserRefresh')} aria-label={t('agentWinBrowserRefresh')} className="size-7 shrink-0 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 disabled:opacity-40 motion-press"><RefreshCw size={13} /></button>
      </form>
      {bad && <p className="px-3 py-1.5 text-[11.5px] text-rose-400">{t('agentWinBrowserBad')}</p>}
      {sug && sug !== url && (
        <button type="button" onClick={() => go(sug)} className="shrink-0 flex items-center gap-2 px-3 h-7 text-start text-[12px] text-indigo-200 hover:bg-white/[0.06] motion-press" title={sug}>
          <Circle size={8} className="shrink-0 fill-emerald-400 text-emerald-400" /><span className="shrink-0 text-zinc-500">{t('agentWinBrowserFound')}</span><span className="truncate min-w-0" dir="ltr">{sug}</span>
        </button>
      )}
      <div className="relative flex-1 min-h-0">
        {url
          ? <iframe key={`${url}#${tick}`} title={t('agentWinBrowser')} src={url} referrerPolicy="no-referrer" sandbox="allow-scripts allow-forms allow-modals allow-popups" className="absolute inset-0 w-full h-full bg-white border-0" />
          : <p className={empty}>{t('agentWinBrowserEmpty')}</p>}
      </div>
      <p className="shrink-0 px-3 py-1.5 border-t border-white/[0.08] text-[11px] leading-snug text-zinc-500">{t('agentWinBrowserOnly')}</p>
    </div>
  );
}

// ---------------------------------------------------------------- Değişiklikler (git durumu)
export interface GitSummary { isRepo: boolean; branch?: string; ahead?: number; behind?: number; hasUpstream?: boolean; hasRemote?: boolean; merging?: boolean }
const stLabel = (f: GitFile, letter: string) => (f.conflict ? t('agentWinStConflict') : f.untracked ? t('agentWinStUntracked') : letter === 'A' ? t('agentWinStAdded') : letter === 'D' ? t('agentWinStDeleted') : letter === 'R' || letter === 'C' ? t('agentWinStRenamed') : t('agentWinStModified'));
const stColor = (f: GitFile, letter: string) => (f.conflict ? 'text-rose-400' : letter === 'D' ? 'text-rose-400' : f.untracked || letter === 'A' ? 'text-emerald-400' : letter === 'R' || letter === 'C' ? 'text-sky-300' : 'text-amber-300');

type Num = { add: number; del: number; binary: boolean };
function ChangeRow({ f, letter, num, onOpen }: { f: GitFile; letter: string; num?: Num; onOpen: (p: string) => void }) {
  const name = f.path.split('/').pop() ?? f.path;
  const dir = f.path.slice(0, f.path.length - name.length).replace(/\/$/, '');
  const L = f.untracked ? 'U' : f.conflict ? '!' : letter;
  return (
    <button type="button" onClick={() => onOpen(f.path)} title={`${f.path} · ${stLabel(f, letter)}${f.orig ? ` ← ${f.orig}` : ''}`} className={`${rowBtn} h-[28px]`}>
      <FileTypeIcon name={name} size={15} />
      <span className="text-[13px] text-zinc-200 truncate min-w-0 max-w-[55%]">{name}</span>
      <span className="truncate min-w-0 flex-1 text-[11px] text-zinc-500" dir="ltr">{dir}</span>
      {num && !num.binary && (num.add > 0 || num.del > 0) && (
        <span className="shrink-0 flex items-center gap-1 font-mono text-[11px]" dir="ltr" title={`+${num.add} −${num.del}`}>
          {num.add > 0 && <span className="text-emerald-400">+{num.add}</span>}{num.del > 0 && <span className="text-rose-400">−{num.del}</span>}
        </span>
      )}
      <span className={`shrink-0 text-[11px] ${stColor(f, letter)}`}>{stLabel(f, letter)}</span>
      <span className={`w-4 shrink-0 text-center text-[11px] font-medium ${stColor(f, letter)}`} aria-hidden>{L}</span>
    </button>
  );
}

/** Git durumu: dal, push/pull farkı, hangi dosya eklendi/silindi/değişti, hazırlandı mı, commit edildi mi + son commitler. Yalnız okur. */
export function ChangesPane({ changes, git, root, onOpenFile }: { changes: GitFile[]; git?: GitSummary; root: string; onOpenFile: (p: string) => void }) {
  const [log, setLog] = useState<GitCommitInfo[]>([]);
  const [nums, setNums] = useState<{ files: Record<string, Num>; total: { files: number; add: number; del: number } } | null>(null);
  const key = `${root}|${git?.branch ?? ''}|${changes.map((c) => `${c.path}:${c.index}${c.worktree}`).join(',')}|${git?.ahead ?? 0}`;
  useEffect(() => {
    const api = window.electronAPI;
    if (!root || !api?.gitLog || git?.isRepo === false) { setLog([]); setNums(null); return; }
    let alive = true;
    if (api.gitNumstat) void api.gitNumstat(root).then((r) => { if (alive) setNums(r.success && r.files && r.total ? { files: r.files, total: r.total } : null); }).catch(() => { if (alive) setNums(null); });
    void api.gitLog(root, 5).then((r) => { if (alive) setLog(r.success ? r.commits.slice(0, 5) : []); }).catch(() => { if (alive) setLog([]); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  if (git && !git.isRepo) return <div className={empty}>{t('agentWinGitNotRepo')}</div>;
  const conflicts = changes.filter((f) => f.conflict);
  const staged = changes.filter((f) => !f.conflict && !f.untracked && f.index);
  const unstaged = changes.filter((f) => !f.conflict && (f.untracked || f.worktree));
  const ahead = git?.ahead ?? 0, behind = git?.behind ?? 0;
  const sec = (title: string, n: number) => <div className="flex items-center gap-2 px-3 h-7 text-[11px] uppercase tracking-wide text-zinc-500"><span className="flex-1 truncate">{title}</span><span className="normal-case">{n}</span></div>;
  return (
    <div className="py-1">
      <div className="px-3 pb-1.5 space-y-1 text-[12px]">
        {git?.branch && <div className="flex items-center gap-1.5 text-zinc-200"><GitBranch size={13} className="shrink-0 text-zinc-500" /><span className="truncate font-medium" dir="ltr">{git.branch}</span></div>}
        <div className={changes.length ? 'text-amber-300' : 'text-emerald-400'}>{changes.length ? t('agentWinGitDirty').replace('{n}', String(changes.length)) : t('agentWinGitClean')}</div>
        {changes.length > 0 && nums && <div className="text-zinc-400" dir="auto">{t('agentWinGitTotals').replace('{f}', String(changes.length)).replace('{a}', String(nums.total.add)).replace('{d}', String(nums.total.del))}</div>}
        {git && (
          <div className="text-zinc-500">
            {git.hasRemote === false ? null : !git.hasUpstream ? t('agentWinGitNoUpstream') : ahead || behind
              ? [ahead ? `↑ ${t('agentWinGitAhead').replace('{n}', String(ahead))}` : '', behind ? `↓ ${t('agentWinGitBehind').replace('{n}', String(behind))}` : ''].filter(Boolean).join(' · ')
              : t('agentWinGitSynced')}
          </div>
        )}
      </div>
      {conflicts.length > 0 && <section>{sec(t('agentWinGitConflicts'), conflicts.length)}{conflicts.map((f) => <ChangeRow key={`c-${f.path}`} f={f} letter="U" onOpen={onOpenFile} />)}</section>}
      {staged.length > 0 && <section>{sec(t('agentWinGitStaged'), staged.length)}{staged.map((f) => <ChangeRow key={`s-${f.path}`} f={f} letter={f.index} num={nums?.files[f.path]} onOpen={onOpenFile} />)}</section>}
      {unstaged.length > 0 && <section>{sec(t('agentWinGitUnstaged'), unstaged.length)}{unstaged.map((f) => <ChangeRow key={`u-${f.path}`} f={f} letter={f.worktree || 'M'} num={nums?.files[f.path]} onOpen={onOpenFile} />)}</section>}
      {log.length > 0 && (
        <section className="mt-1">
          {sec(t('agentWinGitRecent'), log.length)}
          <ul>
            {log.map((c) => (
              <li key={c.hash} className="flex items-center gap-2 px-3 h-7 text-[12px]" title={`${c.hash} · ${c.author} · ${c.when}`}>
                <GitCommit size={13} className="shrink-0 text-zinc-500" /><span className="truncate min-w-0 flex-1 text-zinc-300">{c.subject}</span>{(c.added || c.deleted) ? <span className="shrink-0 flex items-center gap-1 font-mono text-[11px]" dir="ltr">{c.added ? <span className="text-emerald-400">+{c.added}</span> : null}{c.deleted ? <span className="text-rose-400">−{c.deleted}</span> : null}</span> : null}<span className="shrink-0 font-mono text-[11px] text-zinc-500">{c.hash.slice(0, 7)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
