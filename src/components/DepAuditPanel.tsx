import React, { useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiPreview';
import { useConfirm } from './ConfirmDialog';
import { askAssistant } from '../services/aiBridge';
import { adviseAudit, parseAudit, upgradePrompt, type AuditSummary } from '../services/depAudit';

// Bağımlılık güvenlik taraması (G52): Ayarlar > Yapay zekâ. Tarama onaylıdır (npm kayıt sunucusuna ad/sürüm gider); yükseltme ajana yalnız tıklayınca verilir.
type St = { p: 'idle' } | { p: 'busy' } | { p: 'msg'; text: string } | { p: 'done'; s: AuditSummary; advice: string | null };
const btn = 'h-8 px-3 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[12px] motion-press disabled:opacity-40';
const TONE: Record<string, string> = { critical: 'text-rose-400', high: 'text-rose-300', moderate: 'text-amber-300', low: 'text-zinc-400', info: 'text-zinc-500' };

export const DepAuditPanel: React.FC = () => {
  const api = window.electronAPI?.ai;
  const { confirm, dialog } = useConfirm();
  const [st, setSt] = useState<St>({ p: 'idle' });
  if (!api?.auditRun) return null;
  const run = async () => {
    if (!(await confirm(t('daConfirm')))) return;
    setSt({ p: 'busy' });
    const r = await api.auditRun!({ confirmed: true });
    if (!r.success || !r.json) { setSt({ p: 'msg', text: t(r.error === 'no-lock' ? 'daNoLock' : r.error === 'no-root' ? 'daNoRoot' : 'daFailed') }); return; }
    const s = parseAudit(r.json);
    if (!s) { setSt({ p: 'msg', text: t('daFailed') }); return; }
    if (!s.total) { setSt({ p: 'msg', text: t('daClean') }); return; }
    setSt({ p: 'done', s, advice: null });
    const a = await adviseAudit(s);
    setSt({ p: 'done', s, advice: a.ok ? a.text : '' });
  };
  return (
    <section className="mt-6 rounded-lg border border-nv-border bg-nv-side/40 px-4 py-3" aria-labelledby="da-title" data-dep-audit>
      <h3 id="da-title" className="text-[13px] text-zinc-100">{t('daTitle')}</h3>
      <p className="mt-1 text-[12px] text-zinc-500 leading-relaxed max-w-[560px]">{t('daDesc')}</p>
      <div className="mt-2"><button type="button" className={btn} disabled={st.p === 'busy'} onClick={() => void run()}>{st.p === 'busy' ? t('daBusy') : t('daRun')}</button></div>
      {st.p === 'msg' && <p role="status" className="mt-2 text-[12px] text-zinc-300">{st.text}</p>}
      {st.p === 'done' && (
        <div className="mt-2 max-w-[560px]">
          <p className="text-[12px] text-zinc-300">{t('daCounts').replace('{c}', String(st.s.counts.critical)).replace('{h}', String(st.s.counts.high)).replace('{m}', String(st.s.counts.moderate)).replace('{l}', String(st.s.counts.low))}</p>
          <ul className="mt-1 text-[11.5px] max-h-48 overflow-auto" dir="ltr">{st.s.items.map((i) => <li key={i.name} className="flex gap-2"><span className={`shrink-0 ${TONE[i.severity]}`}>{i.severity}</span><span className="font-mono text-zinc-300 shrink-0">{i.name}</span><span className="truncate text-zinc-500" title={i.title}>{i.title}</span></li>)}</ul>
          {st.advice === null ? <p className="mt-2 text-[12px] text-zinc-500">{t('daBusy')}</p> : st.advice ? (
            <><pre className="mt-2 whitespace-pre-wrap break-words text-[12px] text-zinc-200 font-sans" dir="auto">{st.advice}</pre>
              <button type="button" className={`${btn} mt-2`} onClick={() => askAssistant(upgradePrompt(st.advice as string, st.s), 'agent')}>{t('daHandOff')}</button></>
          ) : <p className="mt-2 text-[12px] text-zinc-500">{t('daNoAdvice')}</p>}
        </div>
      )}
      {dialog}
    </section>
  );
};
