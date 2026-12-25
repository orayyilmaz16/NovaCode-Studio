import React, { useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAi';
import { loadStats, resetStats, summarize } from '../services/usageStats';

/** Ayarlar > Yapay zekâ: yerel kullanım sayaçları (G77). Yalnız bu cihazda; "Sıfırla" siler; hiçbir şey gönderilmez. */
export const UsageStatsPanel: React.FC = () => {
  const [s, setS] = useState(() => loadStats());
  const sum = summarize(s);
  const row = (label: string, value: string) => <div className="flex justify-between gap-3 py-0.5"><dt className="text-zinc-400">{label}</dt><dd className="text-zinc-200 tabular-nums">{value}</dd></div>;
  const dash = '—';
  return (
    <div data-usage-stats className="mt-4 rounded-md border border-zinc-800 p-3 text-[12.5px]">
      <h3 className="mb-1 text-[13px] font-semibold text-zinc-200">{t('usTitle')}</h3>
      <p className="mb-2 text-[11.5px] text-zinc-500">{t('usNote').replace('{date}', new Date(s.since).toLocaleDateString())}</p>
      <dl>
        {row(t('usRuns'), String(s.runs))}
        {row(t('usAvgRun'), sum.avgRunSec === null ? dash : `${sum.avgRunSec} s`)}
        {row(t('usTokens'), s.tokIn + s.tokOut > 0 ? `${s.tokIn.toLocaleString()} / ${s.tokOut.toLocaleString()}` : dash)}
        {row(t('usApprRate'), sum.apprRate === null ? dash : `%${sum.apprRate} (${s.apprYes}/${s.apprYes + s.apprNo})`)}
        {row(t('usInlRate'), sum.inlRate === null ? dash : `%${sum.inlRate} (${s.inlYes}/${s.inlYes + s.inlNo})`)}
      </dl>
      <button type="button" onClick={() => setS(resetStats())} className="mt-2 h-7 px-2.5 rounded border border-zinc-700 text-zinc-300 hover:bg-white/[0.06]">{t('usReset')}</button>
    </div>
  );
};
