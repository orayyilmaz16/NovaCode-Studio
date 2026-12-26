import React, { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextDev';
import { COV_MAX_CHARS, COV_PATHS, coverageGapPrompt, pct, parseIstanbul, parseLcov, ranges, rankGaps, type FileGap } from '../services/coverageGaps';
import { askAssistant } from '../services/aiBridge';

// Kapsam boşlukları (G49): coverage/lcov.info (ya da coverage-final.json) yerelde okunur; kapsanmayan satır/dallar dosya bazında listelenir,
// "Test öner" düğmesine basman ajanı başlatır (dosya yazımı ve komutlar yine ajan onay kipine tabidir). Rapor cihazdan çıkmaz; sonuç düz metin.
type St = { phase: 'idle' } | { phase: 'busy' } | { phase: 'none' } | { phase: 'ok'; rows: FileGap[] };

export const CoverageGaps: React.FC<{ root: string }> = ({ root }) => {
  const [st, setSt] = useState<St>({ phase: 'idle' });
  const load = async () => {
    setSt({ phase: 'busy' });
    for (const rel of COV_PATHS) {
      const txt = await window.electronAPI?.readFile(`${root.replace(/[\\/]+$/, '')}/${rel}`, { maxBytes: COV_MAX_CHARS }).catch(() => null);
      if (typeof txt !== 'string') continue;
      const files = rel.endsWith('.info') ? parseLcov(txt) : parseIstanbul(txt);
      if (files && files.length) return setSt({ phase: 'ok', rows: rankGaps(files, root) });
    }
    setSt({ phase: 'none' });
  };
  return (
    <section data-coverage-gaps className="mt-3 border-t border-nv-border/60 pt-2 text-[12px]">
      <button type="button" onClick={() => void load()} disabled={st.phase === 'busy'} className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 disabled:opacity-50"><ShieldAlert size={13} />{t('cvLoad')}</button>
      {st.phase === 'none' && <p role="status" className="mt-2 text-zinc-400">{t('cvNone')}</p>}
      {st.phase === 'ok' && (st.rows.length === 0
        ? <p role="status" className="mt-2 text-emerald-400">{t('cvClean')}</p>
        : <ul className="mt-2 space-y-1.5">{st.rows.map((g) => (
          <li key={g.file} className="rounded border border-zinc-800 px-2 py-1.5" dir="ltr">
            <div className="flex items-center gap-2"><span className="font-mono text-zinc-200 truncate" title={g.file}>{g.file}</span><span className="ms-auto text-zinc-500 shrink-0">%{pct(g)}</span>
              <button type="button" onClick={() => askAssistant(coverageGapPrompt(g), 'agent')} className="shrink-0 h-6 px-2 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200">{t('cvSuggest')}</button></div>
            <div className="text-[11px] text-zinc-500 font-mono">{t('cvLines')}: {ranges(g.lines) || '—'}{g.branches ? ` · ${t('cvBranches')}: ${g.branches}` : ''}</div>
          </li>))}</ul>)}
    </section>
  );
};
