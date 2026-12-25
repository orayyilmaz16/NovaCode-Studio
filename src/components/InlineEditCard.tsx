import React, { useEffect, useRef, useState } from 'react';
import { Check, LoaderCircle, RotateCcw, Sparkles, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAi';
import { trackInline } from '../services/usageStats';
import { INLINE_EDIT_EVENT, INLINE_MAX, diffOps, inlineEdit, type DiffOp, type InlineEditDetail } from '../services/inlineEdit';

// Satır içi düzenleme kartı (G31): talimat yaz → önerilen fark → Kabul / Ret / Yeniden dene. Sonuç düz metin (HTML basılmaz), yalnız yerel model.
type St = { phase: 'ask' } | { phase: 'busy' } | { phase: 'review'; text: string; ops: DiffOp[] } | { phase: 'error'; key: string };
const ERR = { secret: 'cakSecret', empty: 'aiExplainEmpty', 'too-long': 'iedTooLong', truncated: 'iedTruncated', 'no-change': 'iedNoChange', 'no-model': 'aiExplainNoModel', failed: 'aiExplainFailed' } as const;

export const InlineEditCard: React.FC = () => {
  const [d, setD] = useState<InlineEditDetail | null>(null);
  const [st, setSt] = useState<St>({ phase: 'ask' });
  const [ins, setIns] = useState('');
  const seq = useRef(0);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const startRun = (det: InlineEditDetail, instruction: string) => {
    const my = ++seq.current; setSt({ phase: 'busy' });
    void inlineEdit(det, instruction).then((r) => {
      if (my !== seq.current) return;
      if (r.ok) setSt({ phase: 'review', text: r.text, ops: diffOps(det.code, r.text) });
      else if (r.error === 'aborted') setSt({ phase: 'ask' });
      else setSt({ phase: 'error', key: ERR[r.error] });
    });
  };
  useEffect(() => {
    // Hazır talimatlı istek (preset, örn. belge yorumu ekle) kartı açar açmaz çalışır; sonuç yine fark olarak onaya sunulur
    const h = (e: Event) => { const det = (e as CustomEvent<InlineEditDetail>).detail; if (det) { seq.current++; setD(det); setIns(det.preset ?? ''); setSt({ phase: 'ask' }); if (det.preset) startRun(det, det.preset); } };
    window.addEventListener(INLINE_EDIT_EVENT, h);
    return () => { window.removeEventListener(INLINE_EDIT_EVENT, h); seq.current++; void window.electronAPI?.ai?.explainCancel?.(); };
  }, []);
  useEffect(() => { if (d && st.phase === 'ask') taRef.current?.focus(); }, [d, st.phase]);
  if (!d) return null;
  const shut = () => { seq.current++; void window.electronAPI?.ai?.explainCancel?.(); setD(null); };
  const close = () => { if (st.phase === 'review') trackInline(false); shut(); }; // öneri görülüp kabul edilmeden kapandı = ret (G77)
  const run = () => { if (ins.trim()) startRun(d, ins); };
  const accept = () => { if (st.phase !== 'review') return; if (d.apply(st.text)) { trackInline(true); shut(); } else setSt({ phase: 'error', key: 'iedStale' }); };
  const btn = 'inline-flex items-center gap-1 h-6 px-2 rounded bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40';
  return (
    <div role="dialog" aria-label={t('iedTitle')} data-inline-edit onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } }} className="fixed bottom-10 end-6 z-40 w-[380px] max-w-[92vw] rounded-lg border border-white/[0.08] bg-zinc-900 p-2.5 text-start text-[12px] text-zinc-200 shadow-(--float-shadow)">
      <div className="flex items-center gap-1.5 mb-1.5">
        <Sparkles size={12} className="text-indigo-300 shrink-0" />
        <span className="min-w-0 truncate text-[11px] font-semibold">{t('iedTitle')}</span>
        <button type="button" onClick={close} aria-label={t('cakClose')} title={t('cakClose')} className="ms-auto size-5 grid place-items-center rounded text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.08]"><X size={12} /></button>
      </div>
      {(st.phase === 'ask' || st.phase === 'error') && (
        <>
          <textarea ref={taRef} value={ins} onChange={(e) => setIns(e.target.value)} maxLength={300} rows={2} placeholder={t('iedPlaceholder')} aria-label={t('iedPlaceholder')}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); run(); } }} className="w-full resize-none rounded bg-transparent border border-zinc-700 px-2 py-1 outline-none focus:border-indigo-500" />
          {d.code.length > INLINE_MAX && <p className="mt-1 text-amber-200/90">{t('iedTooLong').replace('{n}', String(INLINE_MAX))}</p>}
          {st.phase === 'error' && <p className="mt-1 leading-snug text-amber-200/90">{t(st.key as 'iedTooLong').replace('{n}', String(INLINE_MAX))}</p>}
          <div className="mt-1.5 flex items-center gap-1.5"><button type="button" className={btn} disabled={!ins.trim() || d.code.length > INLINE_MAX} onClick={run}>{t('iedRun')}</button><span className="text-[10.5px] text-zinc-500">{t('aiExplainLocal')}</span></div>
        </>
      )}
      {st.phase === 'busy' && <div className="flex items-center gap-1.5 text-zinc-400"><LoaderCircle size={13} className="animate-spin" />{t('cakBusy')}</div>}
      {st.phase === 'review' && (
        <>
          <pre data-inline-diff className="max-h-64 overflow-auto rounded border border-zinc-800 p-1.5 font-mono text-[11px] leading-snug select-text">
            {st.ops.map((o, i) => <div key={i} className={o.t === '+' ? 'bg-emerald-500/15 text-emerald-200' : o.t === '-' ? 'bg-rose-500/15 text-rose-200 line-through decoration-rose-400/40' : 'text-zinc-400'}><span className="select-none opacity-60">{o.t === ' ' ? '  ' : o.t + ' '}</span>{o.s || ' '}</div>)}
          </pre>
          <p className="mt-1.5 text-[10.5px] text-zinc-500">{t('iedUndoHint')}</p>
          <div className="mt-1.5 flex gap-1.5">
            <button type="button" className={btn} onClick={accept}><Check size={11} />{t('iedAccept')}</button>
            <button type="button" className={btn} onClick={close}><X size={11} />{t('iedReject')}</button>
            <button type="button" className={btn} onClick={() => setSt({ phase: 'ask' })}><RotateCcw size={11} />{t('iedRetry')}</button>
          </div>
        </>
      )}
    </div>
  );
};
