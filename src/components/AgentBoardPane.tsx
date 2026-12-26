import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, CircleSlash, Loader2, ShieldQuestion, Square, Trash2, XCircle } from 'lucide-react';
import { t, type TextKey } from '../i18n/uiText';
import '../i18n/uiTextAgentBoard';
import '../i18n/uiTextAiPreview';
import type { AgentRunInfo } from '../types';
import { useAgentHistory } from '../services/agentRuns';
import { filterHistory, HISTORY_SEARCH_MIN } from '../services/historyFilter';
import { groupKanban, KANBAN_COLUMNS, type KanbanColumn } from '../services/agentKanban';
import { buildSteps, buildTimeline, TIMELINE_MIN } from '../services/agentTimeline';

// Çoklu ajan panosu: aynı anda çalışan ajanların durumu ve dosya çakışması uyarısı. Kural: docs/brain/actions/agent-board.md
const tk = (k: string) => t(k as TextKey);
const fill = (s: string, n: number) => s.replace('{n}', String(n));
const STATUS: Record<AgentRunInfo['status'], { key: string; icon: React.ReactNode; tone: string }> = {
  running: { key: 'abRunning', icon: <Loader2 size={13} className="animate-spin" />, tone: 'text-indigo-300' },
  queued: { key: 'abQueued', icon: <Loader2 size={13} />, tone: 'text-zinc-300' },
  approval: { key: 'abApproval', icon: <ShieldQuestion size={13} />, tone: 'text-amber-300' },
  done: { key: 'abDone', icon: <CheckCircle2 size={13} />, tone: 'text-emerald-400' },
  error: { key: 'abError', icon: <XCircle size={13} />, tone: 'text-rose-400' },
  cancelled: { key: 'abCancelled', icon: <CircleSlash size={13} />, tone: 'text-zinc-400' },
};
const BAR_TONE: Record<string, string> = { done: 'bg-emerald-400', error: 'bg-rose-400', cancelled: 'bg-zinc-400', approval: 'bg-amber-300', queued: 'bg-zinc-400', running: 'bg-indigo-300' };
const ddmmyyyy = (ms: number) => { const d = new Date(ms); const p = (n: number) => String(n).padStart(2, '0'); return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}`; };
const mmss = (ms: number) => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

const COL_KEY: Record<KanbanColumn, string> = { running: 'abColRunning', review: 'abColReview', done: 'abColDone' };
function KanbanView({ runs }: { runs: AgentRunInfo[] }) {
  const g = groupKanban(runs);
  return (
    <div className="grid grid-cols-1 gap-2" data-agent-kanban>
      {KANBAN_COLUMNS.map((c) => (
        <section key={c} aria-label={tk(COL_KEY[c])} className="rounded-lg border border-nv-border p-2">
          <h4 className="text-[11.5px] text-zinc-400">{tk(COL_KEY[c])} · {g[c].length}</h4>
          {g[c].length === 0 ? <p className="mt-1 text-[11.5px] text-zinc-600">{tk('abColEmpty')}</p> : (
            <ul className="mt-1 flex flex-col gap-1.5">{g[c].map((r) => { const st = STATUS[r.status]; return (
              <li key={r.runId} className="rounded border border-nv-border bg-white/[0.02] px-2 py-1.5">
                <div className="truncate text-[12.5px] text-zinc-100" title={r.label}>{r.label || tk('abUntitled')}</div>
                <div className={`mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] ${st.tone}`}>
                  <span className="inline-flex items-center gap-1">{st.icon}{tk(st.key)}</span>
                  <span className="text-zinc-500">{fill(tk('abStep'), r.step)}{r.files.length ? ` · ${fill(tk('abFiles'), r.files.length)}` : ''}{r.commands ? ` · ${fill(tk('abCmds'), r.commands)}` : ''}</span>
                  {r.conflicts.length > 0 && <span className="inline-flex items-center gap-0.5 text-amber-300"><AlertTriangle size={11} />{tk('abConflictBadge')}</span>}
                </div>
              </li>); })}</ul>
          )}
        </section>
      ))}
    </div>
  );
}

export function AgentBoardPane({ runs }: { runs: AgentRunInfo[] }) {
  const [now, setNow] = useState(() => Date.now());
  const [view, setView] = useState<'list' | 'board'>(() => { try { return localStorage.getItem('nova.agentBoard.view') === 'board' ? 'board' : 'list'; } catch { return 'list'; } });
  const pickView = (v: 'list' | 'board') => { setView(v); try { localStorage.setItem('nova.agentBoard.view', v); } catch { /* depolama kapalı */ } };
  const active = runs.some((r) => !r.endedAt);
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000); // yalnız çalışan ajan varken geçen süreyi çizer
    return () => window.clearInterval(id);
  }, [active]);
  const finished = runs.some((r) => r.endedAt);
  const hist = useAgentHistory(runs.filter((r) => r.endedAt).length);
  if (!runs.length) return <div className="flex flex-col gap-2"><div className="px-3 py-3 text-[12px] leading-snug text-zinc-500">{tk('abEmpty')}</div><HistorySection hist={hist} /></div>;
  return (
    <div className="px-2 py-1 flex flex-col gap-2">
      <div className="flex items-center justify-between px-1 text-[12px] text-zinc-400">
        <span>{fill(tk('abActive'), runs.filter((r) => !r.endedAt).length)}</span>
        <span role="group" className="inline-flex gap-1">{(['list', 'board'] as const).map((v) => <button key={v} type="button" aria-pressed={view === v} onClick={() => pickView(v)} className={`px-1.5 rounded motion-press ${view === v ? 'text-zinc-100 bg-white/[0.08]' : 'text-zinc-400 hover:text-zinc-100'}`}>{tk(v === 'list' ? 'abViewList' : 'abViewBoard')}</button>)}</span>
        {finished && (
          <button onClick={() => void window.electronAPI?.ai?.runsClear?.()} className="inline-flex items-center gap-1 text-zinc-400 hover:text-zinc-100 motion-press">
            <Trash2 size={12} />{tk('abClear')}
          </button>
        )}
      </div>
      {view === 'board' && <KanbanView runs={runs} />}
      {view === 'list' && runs.map((r) => {
        const st = STATUS[r.status];
        const over = r.endedAt || now;
        return (
          <section key={r.runId} aria-label={r.label || tk('abUntitled')} className="rounded-lg border border-nv-border bg-white/[0.02] p-2.5">
            <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <div className="truncate text-[13px] text-zinc-100" title={r.label}>{r.label || tk('abUntitled')}</div>
                <div className={`mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] ${st.tone}`}>
                  <span className="inline-flex items-center gap-1">{st.icon}{tk(st.key)}</span>
                  <span className="text-zinc-500">{fill(tk('abStep'), r.step)} · {mmss(over - r.startedAt)}</span>
                </div>
              </div>
              {!r.endedAt && (
                <button onClick={() => void window.electronAPI?.ai?.cancel(r.runId)} aria-label={tk('abStop')} title={tk('abStop')}
                  className="size-7 shrink-0 rounded-md text-zinc-400 hover:text-rose-300 hover:bg-white/[0.06] flex items-center justify-center motion-press"><Square size={12} className="fill-current" /></button>
              )}
            </div>
            {r.files.length > 0 && (
              <details className="mt-1.5 text-[12px] text-zinc-400">
                <summary className="cursor-pointer select-none">{fill(tk('abFiles'), r.files.length)}</summary>
                <ul className="mt-1 max-h-32 overflow-y-auto font-mono text-[11.5px] text-zinc-500" dir="ltr">
                  {r.files.map((f) => <li key={f} className={`truncate ${r.conflicts.includes(f) ? 'text-amber-300' : ''}`} title={f}>{f}</li>)}
                </ul>
              </details>
            )}
            {r.conflicts.length > 0 && (
              <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-[12px] leading-snug text-amber-300">
                <AlertTriangle size={13} className="mt-0.5 shrink-0" /><span>{tk('abConflict')}</span>
              </p>
            )}
            {r.status === 'error' && r.error && <p className="mt-1.5 text-[12px] text-rose-300 break-words">{r.error}</p>}
          </section>
        );
      })}
      <HistorySection hist={hist} />
    </div>
  );
}

/** İsteğe bağlı geçmiş: varsayılan kapalı; açıkça açılınca yerelde 30 gün saklanır, silme düğmesi vardır. */
function HistorySection({ hist }: { hist: ReturnType<typeof useAgentHistory> }) {
  const d = hist.data;
  const [q, setQ] = useState('');
  if (!d) return null;
  const shown = filterHistory(d.entries, q);
  const timeline = buildTimeline(d.entries);
  return (
    <details className="mx-2 mb-2 rounded-lg border border-nv-border p-2.5 text-[12px] text-zinc-400">
      <summary className="cursor-pointer select-none">{tk('abHistory')}{d.enabled ? ` (${d.entries.length})` : ''}</summary>
      <label className="mt-2 flex items-center gap-2 text-zinc-200">
        <input type="checkbox" checked={d.enabled} onChange={(e) => hist.setEnabled(e.target.checked)} />{tk('abHistoryOn')}
      </label>
      <p className="mt-1 leading-snug text-zinc-500">{fill(tk('abHistoryInfo'), d.retentionDays)}</p>
      {d.enabled && (d.entries.length === 0 ? <p className="mt-2 text-zinc-500">{tk('abHistoryEmpty')}</p> : (
        <>
          {d.entries.length >= HISTORY_SEARCH_MIN && (
            <input value={q} onChange={(e) => setQ(e.target.value)} maxLength={80} placeholder={tk('abHistorySearch')} aria-label={tk('abHistorySearch')}
              className="mt-2 w-full rounded-md bg-transparent border border-nv-border px-2 py-1 text-[12px] text-zinc-200 outline-none focus:border-[var(--accent)]" />
          )}
          {q && shown.length === 0 && <p className="mt-2 text-zinc-500">{tk('abHistoryNoMatch')}</p>}
          {timeline.length >= TIMELINE_MIN && (
            <div className="mt-2">
              <p className="text-zinc-500">{tk('abTimeline')}</p>
              <ul className="mt-1 flex flex-col gap-[3px]" aria-label={tk('abTimeline')}>
                {timeline.map((b) => (
                  <li key={b.runId} className="relative h-[7px] rounded-sm bg-white/5" title={`${b.label || tk('abUntitled')} · ${mmss(b.ms)}`}>
                    <span className={`absolute top-0 h-full rounded-sm ${BAR_TONE[b.status] ?? 'bg-zinc-500'}`} style={{ left: `${b.left}%`, width: `${b.width}%` }} />
                  </li>
                ))}
              </ul>
            </div>
          )}
          <ul className="mt-2 max-h-48 overflow-y-auto flex flex-col gap-1">
            {shown.map((h) => (
              <li key={h.runId}>
                <div className="flex items-center gap-2">
                  <span className={STATUS[h.status as AgentRunInfo['status']]?.tone}>{STATUS[h.status as AgentRunInfo['status']]?.icon}</span>
                  <span className="min-w-0 flex-1 truncate text-zinc-300" title={h.label}>{h.label || tk('abUntitled')}</span>
                  <span className="shrink-0 text-zinc-500">{ddmmyyyy(h.endedAt)} · {mmss(h.endedAt - h.startedAt)}</span>
                </div>
                {h.steps && h.steps.length > 0 && (
                  <details className="ms-5 mt-0.5">
                    <summary className="cursor-pointer select-none text-[11px] text-zinc-500">{fill(tk('abSteps'), h.steps.length)}</summary>
                    <ul className="mt-1 flex flex-col gap-[3px]" aria-label={tk('abSteps')}>
                      {buildSteps(h.steps, h.endedAt - h.startedAt).map((b, i) => (
                        <li key={i} className="relative h-[7px] rounded-sm bg-white/5" title={`${b.name} · ${mmss(b.ms)} · ${b.ok ? '✓' : '✗'}`}>
                          <span className={`absolute top-0 h-full rounded-sm ${b.ok ? 'bg-emerald-400' : 'bg-rose-400'}`} style={{ left: `${b.left}%`, width: `${b.width}%` }} />
                        </li>
                      ))}
                    </ul>
                    <p className="mt-1 text-[10.5px] leading-snug text-zinc-600">{tk('abStepsNote')}</p>
                  </details>
                )}
              </li>
            ))}
          </ul>
          <button onClick={hist.clear} className="mt-2 inline-flex items-center gap-1 text-zinc-400 hover:text-rose-300 motion-press"><Trash2 size={12} />{tk('abHistoryClear')}</button>
        </>
      ))}
    </details>
  );
}
