import React, { useCallback, useEffect, useState } from 'react';
import { MessageSquareText } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextMcp';
import type { McpEvent } from '../types';

const tx = (k: string) => t(k as Parameters<typeof t>[0]);
type Ask = Extract<McpEvent, { type: 'prompt' }>;
type Vals = Record<string, string | boolean>;

// MCP soru/form penceresi (elicitation ve ${input:…} değerleri): yanıt yalnız ilgili sunucuya gider; Esc = vazgeç, süre dolunca ana süreç iptal eder.
export const McpAskDialog: React.FC = () => {
  const [queue, setQueue] = useState<Ask[]>([]);
  const [vals, setVals] = useState<Vals>({});
  const cur = queue[0];

  const finish = useCallback((ask: Ask, accept: boolean, v: Vals) => {
    const values: Record<string, string | number | boolean> = {};
    for (const f of ask.fields) {
      const x = v[f.key];
      if (x === undefined || x === '') continue;
      values[f.key] = f.type === 'boolean' ? x === true : f.type === 'number' || f.type === 'integer' ? Number(x) : String(x);
    }
    void window.electronAPI?.mcp?.answer(ask.id, accept ? { action: 'accept', values } : { action: 'decline' });
    setQueue((q) => q.filter((r) => r.id !== ask.id));
  }, []);

  useEffect(() => {
    const off = window.electronAPI?.mcp?.onEvent((e: McpEvent) => {
      if (e.type === 'prompt') setQueue((q) => (q.some((r) => r.id === e.id) ? q : [...q, e]));
      else if (e.type === 'prompt-end') setQueue((q) => q.filter((r) => r.id !== e.id));
    });
    return () => { if (typeof off === 'function') off(); };
  }, []);

  useEffect(() => {
    if (!cur) return;
    const init: Vals = {};
    for (const f of cur.fields) init[f.key] = f.type === 'boolean' ? false : f.enum?.[0] ?? '';
    setVals(init);
  }, [cur?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!cur) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') finish(cur, false, vals); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [cur, vals, finish]);

  if (!cur) return null;
  const input = cur.kind === 'input';
  const missing = cur.fields.some((f) => f.required && f.type !== 'boolean' && (vals[f.key] === undefined || vals[f.key] === ''));
  const btn = 'h-8 px-3 rounded-md text-[12.5px] flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors';
  const field = 'mt-1 w-full h-8 rounded-md border border-nv-border bg-nv-editor/70 px-2 text-[12.5px] text-zinc-100 outline-none focus:border-indigo-400';
  return (
    <div className="fixed inset-0 z-[220] flex items-center justify-center bg-black/50 px-4">
      <form
        role="alertdialog"
        aria-modal="true"
        aria-label={tx(input ? 'mcpAskInput' : 'mcpAskElicit')}
        className="animate-menu w-[min(520px,94vw)] max-h-[82vh] flex flex-col rounded-xl border border-nv-border bg-nv-side overflow-hidden"
        onSubmit={(e) => { e.preventDefault(); if (!missing) finish(cur, true, vals); }}
      >
        <div className="flex items-start gap-3 p-4 min-h-0 overflow-y-auto">
          <div className="size-10 rounded-xl bg-nv-active flex items-center justify-center shrink-0"><MessageSquareText size={20} className="text-indigo-300" /></div>
          <div className="min-w-0 flex-1">
            <h2 className="text-[14px] font-medium text-zinc-100">{tx(input ? 'mcpAskInput' : 'mcpAskElicit')}</h2>
            <p className="mt-1 text-[12.5px] font-mono text-zinc-300 break-all">{cur.server}{queue.length > 1 ? ` · ${queue.length} ${tx('mcpApprQueue')}` : ''}</p>
            {cur.message && <p className="mt-2 text-[12.5px] text-zinc-300 break-words whitespace-pre-wrap">{cur.message}</p>}
            <div className="mt-2 space-y-2">
              {cur.fields.map((f, i) => (
                <label key={f.key} className="block text-[12px] text-zinc-400">
                  {f.title}{f.required ? <span className="text-zinc-500"> · {tx('mcpAskRequired')}</span> : null}
                  {f.description && <span className="block text-[11px] text-zinc-500">{f.description}</span>}
                  {f.type === 'boolean' ? (
                    <input type="checkbox" className="mt-1 accent-indigo-500" checked={vals[f.key] === true} onChange={(e) => setVals((v) => ({ ...v, [f.key]: e.target.checked }))} />
                  ) : f.enum ? (
                    <select className={field} value={String(vals[f.key] ?? '')} onChange={(e) => setVals((v) => ({ ...v, [f.key]: e.target.value }))}>
                      {f.enum.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input
                      className={field}
                      autoFocus={i === 0}
                      type={f.secret ? 'password' : f.type === 'string' ? 'text' : 'number'}
                      autoComplete="off"
                      value={String(vals[f.key] ?? '')}
                      onChange={(e) => setVals((v) => ({ ...v, [f.key]: e.target.value }))}
                    />
                  )}
                </label>
              ))}
            </div>
            <p className="mt-3 text-[11.5px] text-zinc-500 leading-relaxed">{tx(input ? 'mcpAskInputNote' : 'mcpAskElicitNote')}</p>
          </div>
        </div>
        <div className="flex flex-wrap justify-end gap-2 px-4 py-3 border-t border-nv-border shrink-0">
          <button type="button" className={`${btn} bg-zinc-700/60 hover:bg-zinc-700 text-zinc-200`} onClick={() => finish(cur, false, vals)}>{tx('mcpAskDecline')}</button>
          <button type="submit" disabled={missing} className={`${btn} bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-50`}>{tx('mcpAskSend')}</button>
        </div>
      </form>
    </div>
  );
};
