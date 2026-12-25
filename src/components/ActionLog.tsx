import React, { useState } from 'react';
import { ListChecks } from 'lucide-react';
import { t } from '../i18n/uiText';
import { saveTextFile } from '../services/terminalExport';
import { announce } from '../services/announcer';

// Ajan eylem günlüğü ("Ajan ne yaptı?"): ana süreçte bellekte tutulan, sır maskeli günlük. Kalıcı değildir; Markdown dışa aktarma kullanıcının seçtiği dosyaya yazar.
type Entry = { n: number; at: number; tool: string; target: string; risk?: string; ok: boolean; ms: number };
const fmt = (ms: number) => (ms >= 1000 ? `${(ms / 1000).toFixed(1)} s` : `${ms} ms`);

export const ActionLog: React.FC<{ runId: string }> = ({ runId }) => {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<{ entries: Entry[]; markdown: string } | null>(null);
  const toggle = async () => {
    const next = !open;
    setOpen(next);
    if (next) setData(await (window.electronAPI?.ai?.actionLog(runId) ?? Promise.resolve({ entries: [], markdown: '' })).catch(() => ({ entries: [], markdown: '' })));
  };
  const exportMd = async () => {
    if (!data?.markdown) return;
    const r = await saveTextFile(`agent-log-${new Date().toISOString().slice(0, 10)}.md`, data.markdown);
    if (r === 'saved') announce(t('vtCopied'));
  };
  return (
    <div className="my-1" data-action-log>
      <button type="button" aria-expanded={open} onClick={() => void toggle()} className="flex items-center gap-1 text-[10.5px] text-zinc-500 hover:text-zinc-300"><ListChecks size={12} />{t('alTitle')}</button>
      {open && data && (
        data.entries.length === 0 ? <p className="mt-1 text-[10.5px] text-zinc-500">{t('alEmpty')}</p> : (
          <div className="mt-1 rounded border border-zinc-800 p-1.5">
            <p className="text-[10px] text-zinc-500">{t('alCols')}</p>
            <ol dir="ltr" className="mt-1 max-h-40 overflow-auto font-mono text-[10.5px] text-zinc-300 space-y-0.5">
              {data.entries.map((e) => (
                <li key={e.n} className="flex gap-2"><span className={e.ok ? 'text-emerald-400' : 'text-rose-400'}>{e.ok ? '✓' : '✗'}</span><span className="shrink-0">{e.tool}</span><span className="truncate flex-1" title={e.target}>{e.target}</span>{e.risk && e.risk !== 'read' && <span className={e.risk === 'write' ? 'text-zinc-500' : 'text-rose-300'}>{e.risk}</span>}<span className="text-zinc-500 shrink-0">{fmt(e.ms)}</span></li>
              ))}
            </ol>
            <button type="button" onClick={() => void exportMd()} className="mt-1 text-[10.5px] underline decoration-dotted text-zinc-400 hover:text-zinc-200">{t('alExport')}</button>
          </div>
        )
      )}
    </div>
  );
};
