import React, { useCallback, useEffect, useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextMcp';
import type { McpEvent } from '../types';
import { McpBrandMark } from './McpBrandMark';
import { CONNECTORS, mcpDisplayName } from '../services/connectorCatalog';

const tx = (k: string) => t(k as Parameters<typeof t>[0]);
type Req = Extract<McpEvent, { type: 'approval' }>;

// MCP onayları (sampling ve harici istemci yazması): her istek ayrı sorulur, Esc = reddet, süre dolunca ana süreç reddeder.
export const McpApprovalDialog: React.FC = () => {
  const [queue, setQueue] = useState<Req[]>([]);
  const cur = queue[0];
  const answer = useCallback((id: string, allow: boolean) => {
    void window.electronAPI?.mcp?.approve(id, allow);
    setQueue((q) => q.filter((r) => r.id !== id));
  }, []);

  useEffect(() => {
    const off = window.electronAPI?.mcp?.onEvent((e: McpEvent) => {
      if (e.type === 'approval') setQueue((q) => (q.some((r) => r.id === e.id) ? q : [...q, e]));
      else if (e.type === 'approval-end') setQueue((q) => q.filter((r) => r.id !== e.id));
    });
    return () => { if (typeof off === 'function') off(); };
  }, []);

  useEffect(() => {
    if (!cur) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') answer(cur.id, false); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [cur, answer]);

  if (!cur) return null;
  const host = cur.kind === 'host-write';
  const hasBrand = CONNECTORS.some((c) => c.id === cur.server && !!c.brand);
  const btn = 'min-h-9 px-4 rounded-lg text-[12.5px] flex items-center justify-center gap-1.5 text-center transition-colors motion-press';
  return (
    <div className="fixed inset-0 z-[245] flex items-center justify-center bg-black/55 backdrop-blur-md p-3">
      <div role="alertdialog" aria-modal="true" aria-label={tx(host ? 'mcpApprHostWrite' : 'mcpApprSampling')} className="animate-menu w-[min(560px,100%)] max-h-[min(92vh,760px)] flex flex-col rounded-2xl border border-nv-border bg-nv-side overflow-hidden">
        <div className="flex items-start gap-3 p-4 min-h-0 overflow-y-auto">
          <div className="size-11 rounded-xl bg-nv-active flex items-center justify-center shrink-0 overflow-hidden">{hasBrand ? <McpBrandMark name={cur.server} size={36} /> : <ShieldAlert size={20} className="text-amber-300" />}</div>
          <div className="min-w-0 flex-1">
            <h2 className="text-[14px] font-medium text-zinc-100">{tx(host ? 'mcpApprHostWrite' : 'mcpApprSampling')}</h2>
            <p className="mt-1 text-[12.5px] text-zinc-300 break-words" title={cur.server}>{mcpDisplayName(cur.server)}{queue.length > 1 ? ` · ${queue.length} ${tx('mcpApprQueue')}` : ''}</p>
            <p className="mt-1 text-[12px] text-zinc-400 break-words">{cur.summary}</p>
            <pre className="mt-2 max-h-[34vh] overflow-auto whitespace-pre-wrap break-words rounded-md border border-nv-border bg-black/20 p-2 text-[11.5px] text-zinc-300 select-text">{cur.preview}</pre>
            <p className="mt-2 text-[12px] text-zinc-500 leading-relaxed">{tx(host ? 'mcpApprHostNote' : 'mcpApprSamplingNote')}</p>
          </div>
        </div>
        <div className="flex flex-col-reverse gap-2 px-4 py-3 border-t border-nv-border shrink-0 sm:flex-row sm:justify-end">
          <button className={`${btn} bg-zinc-700/60 hover:bg-zinc-700 text-zinc-200`} onClick={() => answer(cur.id, false)} autoFocus>{tx('mcpApprDeny')}</button>
          <button className={`${btn} bg-indigo-600 hover:bg-indigo-500 text-white`} onClick={() => answer(cur.id, true)}>{tx('mcpApprAllow')}</button>
        </div>
      </div>
    </div>
  );
};
