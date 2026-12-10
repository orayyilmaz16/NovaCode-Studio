import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronDown, Eye, EyeOff, KeyRound, MessageSquareText, ShieldCheck, TriangleAlert } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextMcp';
import type { McpEvent } from '../types';
import { McpBrandMark } from './McpBrandMark';
import { CONNECTORS, mcpDisplayName } from '../services/connectorCatalog';
import { tokenGuideFor } from '../services/tokenGuides';
import { TokenGuideBody } from './TokenGuideBody';

const tx = (k: string) => t(k as Parameters<typeof t>[0]);
type Ask = Extract<McpEvent, { type: 'prompt' }>;
type Vals = Record<string, string | boolean>;

// MCP soru/form penceresi (elicitation ve ${input:…} değerleri): yanıt yalnız ilgili sunucuya gider; Esc = vazgeç, süre dolunca ana süreç iptal eder.
// Belirteç (gizli alan) isteğinde: hangi anahtar, nasıl alınır, hangi izinler, sayfayı aç ve biçim uyarısı gösterilir (tokenGuides.ts).
export const McpAskDialog: React.FC = () => {
  const [queue, setQueue] = useState<Ask[]>([]);
  const [vals, setVals] = useState<Vals>({});
  const [reveal, setReveal] = useState<Record<string, boolean>>({});
  const [guideOpen, setGuideOpen] = useState(true);
  const cur = queue[0];

  const finish = useCallback((ask: Ask, accept: boolean, v: Vals) => {
    const values: Record<string, string | number | boolean> = {};
    for (const f of ask.fields) {
      const x = v[f.key];
      if (x === undefined || x === '') continue;
      values[f.key] = f.type === 'boolean' ? x === true : f.type === 'number' || f.type === 'integer' ? Number(x) : typeof x === 'string' ? x.trim() : String(x);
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
    setVals(init); setReveal({}); setGuideOpen(true);
  }, [cur?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!cur) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') finish(cur, false, vals); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [cur, vals, finish]);

  const secretField = cur?.kind === 'input' ? cur.fields.find((f) => f.secret) : undefined;
  const guide = useMemo(() => (secretField && cur ? tokenGuideFor(cur.server) : null), [secretField, cur]);

  if (!cur) return null;
  const input = cur.kind === 'input';
  const name = mcpDisplayName(cur.server);
  const hasBrand = CONNECTORS.some((c) => c.id === cur.server && !!c.brand);
  const missing = cur.fields.some((f) => f.required && f.type !== 'boolean' && (vals[f.key] === undefined || String(vals[f.key]).trim() === ''));
  const secretVal = secretField ? String(vals[secretField.key] ?? '').trim() : '';
  const prefixWarn = !!(guide?.prefixes && secretVal.length > 0 && !guide.prefixes.some((p) => secretVal.startsWith(p)));
  const btn = 'min-h-9 px-4 rounded-lg text-[12.5px] flex items-center justify-center gap-1.5 text-center transition-colors motion-press';
  const field = 'mt-1 w-full h-9 rounded-lg border border-nv-border bg-nv-editor/70 px-2.5 text-[12.5px] text-zinc-100 outline-none focus:border-indigo-400';

  return (
    <div className="fixed inset-0 z-[240] flex items-center justify-center bg-black/55 backdrop-blur-md p-3">
      <form
        role="alertdialog"
        aria-modal="true"
        aria-label={tx(input ? 'mcpAskInput' : 'mcpAskElicit')}
        className="animate-menu w-[min(560px,100%)] max-h-[min(92vh,760px)] flex flex-col rounded-2xl border border-nv-border bg-nv-side overflow-hidden"
        onSubmit={(e) => { e.preventDefault(); if (!missing) finish(cur, true, vals); }}
      >
        <div className="flex items-center gap-3 px-4 pt-4 pb-3 border-b border-nv-border shrink-0">
          <div className="size-11 rounded-xl bg-nv-active flex items-center justify-center shrink-0 overflow-hidden">
            {hasBrand ? <McpBrandMark name={cur.server} size={36} /> : secretField ? <KeyRound size={20} className="text-indigo-300" /> : <MessageSquareText size={20} className="text-indigo-300" />}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-[14px] font-medium text-zinc-100 truncate">{tx(input ? 'mcpAskInput' : 'mcpAskElicit')}</h2>
            <p className="mt-0.5 text-[12.5px] text-zinc-300 truncate" title={cur.server}>{name}{queue.length > 1 ? ` · ${queue.length} ${tx('mcpApprQueue')}` : ''}</p>
          </div>
        </div>

        <div className="min-h-0 overflow-y-auto px-4 py-3 space-y-3">
          {cur.message && <p className="text-[12.5px] text-zinc-300 break-words whitespace-pre-wrap">{cur.message}</p>}

          {guide && (
            <section className="aw-in rounded-xl border border-nv-border bg-white/[0.03]" style={{ '--i': 0 } as React.CSSProperties}>
              <button type="button" onClick={() => setGuideOpen((o) => !o)} aria-expanded={guideOpen} className="w-full min-h-9 flex items-center gap-2 px-3 py-2 text-start text-[12.5px] text-zinc-100 motion-press">
                <KeyRound size={14} className="shrink-0 text-indigo-300" />
                <span className="flex-1 min-w-0">{tx('mcpGuideTitle')}</span>
                <ChevronDown size={14} className={`shrink-0 text-zinc-500 transition-transform duration-(--dur-base) ease-(--ease-out-soft) ${guideOpen ? 'rotate-180' : ''}`} />
              </button>
              <div className="rail-collapse" data-open={guideOpen}>
                <div className="px-3 pb-3 space-y-2.5" inert={!guideOpen}>
                  <TokenGuideBody server={cur.server} />
                </div>
              </div>
            </section>
          )}

          <div className="space-y-2.5">
            {cur.fields.map((f, i) => (
              <label key={f.key} className="block text-[12px] text-zinc-400">
                <span className="break-words">{f.title}{f.required ? <span className="text-zinc-500"> · {tx('mcpAskRequired')}</span> : null}</span>
                {f.description && <span className="block text-[11px] text-zinc-500 break-words">{f.description}</span>}
                {f.type === 'boolean' ? (
                  <input type="checkbox" className="mt-1 accent-indigo-500" checked={vals[f.key] === true} onChange={(e) => setVals((v) => ({ ...v, [f.key]: e.target.checked }))} />
                ) : f.enum ? (
                  <select className={field} value={String(vals[f.key] ?? '')} onChange={(e) => setVals((v) => ({ ...v, [f.key]: e.target.value }))}>
                    {f.enum.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : (
                  <span className="relative block">
                    <input
                      className={`${field} ${f.secret ? 'pe-11 font-mono' : ''}`}
                      autoFocus={i === 0}
                      dir={f.secret ? 'ltr' : undefined}
                      type={f.secret && !reveal[f.key] ? 'password' : f.type === 'string' || f.secret ? 'text' : 'number'}
                      autoComplete="off"
                      spellCheck={false}
                      value={String(vals[f.key] ?? '')}
                      onChange={(e) => setVals((v) => ({ ...v, [f.key]: e.target.value }))}
                    />
                    {f.secret && (
                      <button type="button" onClick={() => setReveal((r) => ({ ...r, [f.key]: !r[f.key] }))} title={tx(reveal[f.key] ? 'mcpGuideHide' : 'mcpGuideShow')} aria-label={tx(reveal[f.key] ? 'mcpGuideHide' : 'mcpGuideShow')} aria-pressed={!!reveal[f.key]} className="absolute end-1 top-2 mt-1 size-7 flex items-center justify-center rounded-md text-zinc-500 hover:bg-white/10 hover:text-zinc-100 motion-press">
                        {reveal[f.key] ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    )}
                  </span>
                )}
              </label>
            ))}
            {prefixWarn && guide?.prefixes && (
              <p role="status" className="flex items-start gap-1.5 text-[11.5px] leading-snug text-amber-300"><TriangleAlert size={12} className="mt-0.5 shrink-0" />{tx('mcpGuideFormat').replace('{p}', guide.prefixes.join(' / '))}</p>
            )}
          </div>

          <div className="flex items-start gap-2 rounded-lg bg-emerald-500/[0.07] px-2.5 py-2 text-[11.5px] leading-snug text-zinc-400">
            <ShieldCheck size={13} className="mt-0.5 shrink-0 text-emerald-400" />
            <div className="min-w-0 space-y-1">
              <p className="break-words">{input ? tx('mcpAskWhy').replace('{name}', name) : tx('mcpAskElicitNote')}</p>
              <p className="text-zinc-500">{tx('mcpAskWaitMin')}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 px-4 py-3 border-t border-nv-border shrink-0 sm:flex-row sm:justify-end">
          <button type="button" className={`${btn} bg-zinc-700/60 hover:bg-zinc-700 text-zinc-200`} onClick={() => finish(cur, false, vals)}>{tx('mcpAskDecline')}</button>
          <button type="submit" disabled={missing} className={`${btn} bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-50`}>{tx('mcpAskSend')}</button>
        </div>
      </form>
    </div>
  );
};
