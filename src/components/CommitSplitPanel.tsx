import React, { useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextDev';
import { suggestSplit, type SplitFile, type SplitGroup, type SplitResult } from '../services/commitSplit';

// Commit bölme önerisi (G58): Git panelinde. Yalnız yollar gider; "Bu grubu sahnele" yalnız sahnelemeyi değiştirir (dosyalara dokunmaz),
// sahnede başka dosya varsa önce onay istenir. Commit'in kendisi kullanıcıda kalır.
type St = { phase: 'idle' } | { phase: 'busy' } | { phase: 'done'; r: SplitResult };
const ERR = { few: 'csFew', empty: 'csFew', 'no-model': 'csFailed', failed: 'csFailed', aborted: 'csFailed' } as const;

export const CommitSplitPanel: React.FC<{
  files: SplitFile[]; stagedPaths: string[]; disabled?: boolean;
  onStage: (g: SplitGroup) => Promise<boolean>;
}> = ({ files, stagedPaths, disabled, onStage }) => {
  const [st, setSt] = useState<St>({ phase: 'idle' });
  const [okMsg, setOkMsg] = useState(false);
  const run = async () => { setOkMsg(false); setSt({ phase: 'busy' }); setSt({ phase: 'done', r: await suggestSplit(files, t('csRest')) }); };
  return (
    <section data-commit-split className="text-[12px]">
      <button type="button" onClick={() => void run()} disabled={disabled || st.phase === 'busy'} className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 disabled:opacity-50">{st.phase === 'busy' ? t('csBusy') : t('csRun')}</button>
      {st.phase === 'done' && !st.r.ok && <p role="status" className="mt-2 text-zinc-400">{t(ERR[st.r.error])}</p>}
      {st.phase === 'done' && st.r.ok && (
        <div className="mt-2">
          <ul className="space-y-1.5">{st.r.groups.map((g) => {
            const outside = stagedPaths.filter((p) => !g.files.includes(p)).length;
            return (
              <li key={g.title + g.files.join('|')} className="rounded border border-zinc-800 px-2 py-1.5" dir="ltr">
                <div className="flex items-center gap-2"><span className="font-medium text-zinc-200 truncate" title={g.title}>{g.title}</span>
                  <button type="button" disabled={disabled} onClick={async () => { if (await onStage(g)) setOkMsg(true); }} data-outside={outside} className="ms-auto shrink-0 h-6 px-2 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 disabled:opacity-50">{t('csStage')}</button></div>
                <ul className="mt-1 text-[11px] text-zinc-400 font-mono">{g.files.map((p) => <li key={p} className="truncate" title={p}>{p}</li>)}</ul>
              </li>);
          })}</ul>
          {okMsg && <p role="status" className="mt-1.5 text-emerald-400">{t('csStaged')}</p>}
          {st.r.dropped > 0 && <p className="mt-1 text-[11px] text-zinc-500">{t('csDropped').replace('{n}', String(st.r.dropped))}</p>}
          {st.r.skipped > 0 && <p className="mt-1 text-[11px] text-zinc-500">{t('csSkipped').replace('{n}', String(st.r.skipped))}</p>}
        </div>
      )}
      <p className="mt-1.5 text-[11px] text-zinc-500">{t('csNote')}</p>
    </section>
  );
};
