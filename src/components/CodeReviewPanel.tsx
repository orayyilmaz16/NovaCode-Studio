import React, { useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextDev';
import { fixPrompt, reviewChanges, type ReviewResult } from '../services/codeReview';
import { askAssistant } from '../services/aiBridge';
import { goToLine } from '../services/editorBridge';
import { useAgentTouched } from '../services/agentTouched';

// Kod inceleme (G37): Git panelinde. Yorumlar yerel modelden gelir, yalnız farkta gerçekten eklenen satırlara işaret edenler gösterilir.
type St = { phase: 'idle' } | { phase: 'busy' } | { phase: 'done'; r: ReviewResult };
const TAG = { bug: 'crTagBug', style: 'crTagStyle', security: 'crTagSecurity' } as const;
const ERR = { 'no-diff': 'crNoDiff', 'no-model': 'crNoModel', empty: 'crNoDiff', failed: 'crFailed', aborted: 'crFailed' } as const;

export const CodeReviewPanel: React.FC<{ root: string; disabled?: boolean; onOpenFile: (path: string) => void }> = ({ root, disabled, onOpenFile }) => {
  const [st, setSt] = useState<St>({ phase: 'idle' });
  const touched = useAgentTouched();
  const [scoped, setScoped] = useState(false);
  const run = async (only?: readonly string[]) => { setScoped(!!only); setSt({ phase: 'busy' }); setSt({ phase: 'done', r: await reviewChanges(root, only) }); };
  const open = (file: string, line: number) => { onOpenFile(`${root.replace(/[\\/]+$/, '')}/${file}`); window.setTimeout(() => goToLine(line), 300); };
  return (
    <section data-code-review className="text-[12px]">
      <button type="button" onClick={() => void run()} disabled={disabled || st.phase === 'busy'} className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 disabled:opacity-50">{st.phase === 'busy' ? t('crBusy') : t('crRun')}</button>
      {touched.length > 0 && <button type="button" onClick={() => void run(touched)} disabled={disabled || st.phase === 'busy'} data-review-agent className="ms-2 inline-flex items-center h-7 px-2.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 disabled:opacity-50">{t('crAgentRun').replace('{n}', String(touched.length))}</button>}
      {st.phase === 'done' && !st.r.ok && <p role="status" className="mt-2 text-zinc-400">{t(scoped && st.r.error === 'no-diff' ? 'crAgentNone' : ERR[st.r.error])}</p>}
      {st.phase === 'done' && st.r.ok && (
        <div className="mt-2">
          {st.r.items.length === 0 && <p role="status" className="text-emerald-400">{t('crClean')}</p>}
          <ul className="space-y-1.5">{st.r.items.map((i) => (
            <li key={`${i.file}:${i.line}`} className="rounded border border-zinc-800 px-2 py-1.5" dir="ltr">
              <div className="flex items-center gap-2"><span className="shrink-0 text-[11px] text-zinc-400">{t(TAG[i.tag])}</span><button type="button" className="font-mono text-zinc-200 truncate hover:underline" title={t('crGo')} onClick={() => open(i.file, i.line)}>{i.file}:{i.line}</button>
                <button type="button" onClick={() => askAssistant(fixPrompt(i), 'agent')} className="ms-auto shrink-0 h-6 px-2 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200">{t('crFix')}</button></div>
              <div className="mt-0.5 text-zinc-300 break-words" dir="auto">{i.comment}</div>
            </li>))}</ul>
          {st.r.dropped > 0 && <p className="mt-1.5 text-[11px] text-zinc-500">{t('crDropped').replace('{n}', String(st.r.dropped))}</p>}
          {st.r.cut && <p className="mt-1 text-[11px] text-zinc-500">{t('crCut')}</p>}
        </div>
      )}
      <p className="mt-1.5 text-[11px] text-zinc-500">{t('crNote')}</p>
    </section>
  );
};
