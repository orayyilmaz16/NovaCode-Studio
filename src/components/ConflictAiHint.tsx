import React, { useState } from 'react';
import type { GitConflictBlock } from '../types';
import { t } from '../i18n/uiText';
import '../i18n/uiTextGitConflict';
import { suggestResolution, type Pick, type SuggestResult } from '../services/conflictAi';

// Çakışma bloğu için yapay zekâ önerisi (G55). Yalnız seçim önerir; "Öneriyi seç" yalnızca blok seçimini doldurur, dosyaya yazmaz
// (yazma/aşamalama yine çözücünün onaylı düğmeleriyle).
type St = { phase: 'idle' } | { phase: 'busy' } | { phase: 'done'; r: SuggestResult };
const PICK_KEY = { ours: 'gcfOurs', theirs: 'gcfTheirs', both: 'gcfBoth' } as const;

export const ConflictAiHint: React.FC<{ file: string; block: GitConflictBlock; disabled?: boolean; onPick: (p: Pick) => void }> = ({ file, block, disabled, onPick }) => {
  const [st, setSt] = useState<St>({ phase: 'idle' });
  const run = async () => { setSt({ phase: 'busy' }); setSt({ phase: 'done', r: await suggestResolution(file, block) }); };
  return (
    <div data-conflict-ai className="text-[11.5px]">
      <button type="button" className="btn-ghost" disabled={disabled || st.phase === 'busy'} onClick={() => void run()}>{st.phase === 'busy' ? t('gcfAiBusy') : t('gcfAiAsk')}</button>
      {st.phase === 'done' && !st.r.ok && <p role="status" className="mt-1 text-zinc-400">{st.r.error === 'secret' ? t('gcfAiSecret') : t('gcfAiFailed')}</p>}
      {st.phase === 'done' && st.r.ok && (
        <div role="status" className="mt-1 rounded border border-nv-border p-2 space-y-1" dir="auto">
          {st.r.s.ours && <p><span className="text-zinc-400">{t('gcfAiOurs')}:</span> {st.r.s.ours}</p>}
          {st.r.s.theirs && <p><span className="text-zinc-400">{t('gcfAiTheirs')}:</span> {st.r.s.theirs}</p>}
          {st.r.s.pick ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-zinc-200">{t('gcfAiPick').replace('{pick}', t(PICK_KEY[st.r.s.pick]))}</span>
              {st.r.s.why && <span className="text-zinc-400">— {st.r.s.why}</span>}
              <button type="button" className="btn-ghost" disabled={disabled} onClick={() => onPick((st.r as Extract<SuggestResult, { ok: true }>).s.pick as Pick)}>{t('gcfAiApply')}</button>
            </div>
          ) : <p className="text-zinc-400">{t('gcfAiNoPick')}</p>}
          <p className="text-[10.5px] text-zinc-500">{t('gcfAiNote')}</p>
        </div>
      )}
    </div>
  );
};
