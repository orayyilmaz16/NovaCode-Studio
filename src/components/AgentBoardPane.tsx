import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, CircleSlash, Loader2, ShieldQuestion, Square, Trash2, XCircle } from 'lucide-react';
import { t, type TextKey } from '../i18n/uiText';
import '../i18n/uiTextAgentBoard';
import type { AgentRunInfo } from '../types';

// Çoklu ajan panosu: aynı anda çalışan ajanların durumu ve dosya çakışması uyarısı. Kural: docs/brain/actions/agent-board.md
const tk = (k: string) => t(k as TextKey);
const fill = (s: string, n: number) => s.replace('{n}', String(n));
const STATUS: Record<AgentRunInfo['status'], { key: string; icon: React.ReactNode; tone: string }> = {
  running: { key: 'abRunning', icon: <Loader2 size={13} className="animate-spin" />, tone: 'text-indigo-300' },
  approval: { key: 'abApproval', icon: <ShieldQuestion size={13} />, tone: 'text-amber-300' },
  done: { key: 'abDone', icon: <CheckCircle2 size={13} />, tone: 'text-emerald-400' },
  error: { key: 'abError', icon: <XCircle size={13} />, tone: 'text-rose-400' },
  cancelled: { key: 'abCancelled', icon: <CircleSlash size={13} />, tone: 'text-zinc-400' },
};
const mmss = (ms: number) => { const s = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

export function AgentBoardPane({ runs }: { runs: AgentRunInfo[] }) {
  const [now, setNow] = useState(() => Date.now());
  const active = runs.some((r) => !r.endedAt);
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000); // yalnız çalışan ajan varken geçen süreyi çizer
    return () => window.clearInterval(id);
  }, [active]);
  const finished = runs.some((r) => r.endedAt);
  if (!runs.length) return <div className="px-3 py-3 text-[12px] leading-snug text-zinc-500">{tk('abEmpty')}</div>;
  return (
    <div className="px-2 py-1 flex flex-col gap-2">
      <div className="flex items-center justify-between px-1 text-[12px] text-zinc-400">
        <span>{fill(tk('abActive'), runs.filter((r) => !r.endedAt).length)}</span>
        {finished && (
          <button onClick={() => void window.electronAPI?.ai?.runsClear?.()} className="inline-flex items-center gap-1 text-zinc-400 hover:text-zinc-100 motion-press">
            <Trash2 size={12} />{tk('abClear')}
          </button>
        )}
      </div>
      {runs.map((r) => {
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
    </div>
  );
}
