import React, { useState, useSyncExternalStore } from 'react';
import { Undo2, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextMcp';
import { dismissUndo, getUndo, subscribeUndo, undoRemove } from '../services/mcpRemove';

const tx = (k: string) => t(k as Parameters<typeof t>[0]);

// Sunucu kaldırıldıktan sonra 8 sn "Geri al" bildirimi (mcpRemove.ts). Giriş oturumları geri gelmez; not olarak yazılır.
export const McpUndoToast: React.FC = () => {
  const u = useSyncExternalStore(subscribeUndo, getUndo, getUndo);
  const [busy, setBusy] = useState(false);
  if (!u) return null;
  const many = u.names.length > 1;
  return (
    <div role="status" aria-live="polite" className="fixed bottom-4 start-1/2 z-[250] w-[min(440px,calc(100%-1.5rem))] -translate-x-1/2 rtl:translate-x-1/2">
      <div className="animate-menu flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-nv-border bg-nv-side px-3 py-2.5 shadow-[var(--float-shadow)]">
        <div className="min-w-0 flex-1 basis-48">
          <p className="text-[12.5px] text-zinc-100 break-words">{many ? tx('mcpUndoMany').replace('{n}', String(u.names.length)) : tx('mcpUndoOne').replace('{name}', u.names[0])}</p>
          <p className="mt-0.5 text-[11px] leading-snug text-zinc-500">{tx('mcpUndoNote')}</p>
        </div>
        <div className="flex items-center gap-1.5">
          <button type="button" disabled={busy} onClick={() => { setBusy(true); void undoRemove().finally(() => setBusy(false)); }} className="min-h-8 inline-flex items-center gap-1.5 rounded-lg bg-indigo-500/25 px-3 text-[12px] text-indigo-100 hover:bg-indigo-500/35 disabled:opacity-60 motion-press"><Undo2 size={13} />{tx('mcpUndo')}</button>
          <button type="button" onClick={dismissUndo} aria-label={tx('mcpRemoveNo')} title={tx('mcpRemoveNo')} className="size-8 flex items-center justify-center rounded-lg text-zinc-500 hover:bg-white/10 hover:text-zinc-100 motion-press"><X size={14} /></button>
        </div>
      </div>
    </div>
  );
};
