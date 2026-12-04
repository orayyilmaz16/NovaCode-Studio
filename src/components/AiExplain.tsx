import React, { useEffect, useRef, useState } from 'react';
import { LoaderCircle, RotateCcw, Sparkles, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextDev';
import { explain } from '../services/debugAi';

// "Yapay zekâ ile açıkla": hata ayıklama ve test sonucu için yerel modelle kısa analiz. Bağlam tıklanınca toplanır (getContext),
// yalnız yerel modele gider; sonuç düz metindir (HTML basılmaz). Yeni istek öncekini iptal eder, panel kapanınca istek bırakılır.
interface Props {
  kind: 'debug' | 'test';
  /** Bağlam metni (boşsa istek atılmaz); asenkron olabilir (ör. değişkenleri çeker). */
  getContext: () => string | Promise<string>;
  /** Düğme etkin mi (açıklanacak bir şey var mı) */
  enabled: boolean;
  className?: string;
}

type State = { phase: 'idle' } | { phase: 'busy' } | { phase: 'done'; text: string } | { phase: 'error'; key: 'aiExplainNoModel' | 'aiExplainFailed' | 'aiExplainEmpty' };

export const AiExplain: React.FC<Props> = ({ kind, getContext, enabled, className = '' }) => {
  const [st, setSt] = useState<State>({ phase: 'idle' });
  const seq = useRef(0); // eski isteğin geç gelen yanıtı yeni sonucu ezmesin
  const alive = useRef(true);
  useEffect(() => () => { alive.current = false; void window.electronAPI?.ai?.explainCancel?.(); }, []);

  const run = async () => {
    const my = ++seq.current;
    setSt({ phase: 'busy' });
    let ctx = '';
    try { ctx = await getContext(); } catch { ctx = ''; }
    const r = await explain(kind, ctx);
    if (!alive.current || my !== seq.current) return;
    if (r.ok) setSt({ phase: 'done', text: r.text });
    else if (r.error === 'aborted') setSt({ phase: 'idle' });
    else setSt({ phase: 'error', key: r.error === 'no-model' ? 'aiExplainNoModel' : r.error === 'empty' ? 'aiExplainEmpty' : 'aiExplainFailed' });
  };
  const close = () => { seq.current++; void window.electronAPI?.ai?.explainCancel?.(); setSt({ phase: 'idle' }); };
  const busy = st.phase === 'busy';

  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => void run()}
        disabled={!enabled || busy}
        className="inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[12px] bg-indigo-500/15 text-indigo-200 hover:bg-indigo-500/25 disabled:opacity-40 disabled:hover:bg-indigo-500/15 transition-colors duration-(--dur-fast)"
      >
        {busy ? <LoaderCircle size={13} className="animate-spin" /> : <Sparkles size={13} />}
        {busy ? t('aiExplainBusy') : t('aiExplainBtn')}
      </button>
      {(st.phase === 'done' || st.phase === 'error') && (
        <div role="status" className="animate-fade-in mt-2 rounded-lg border border-white/[0.08] bg-white/[0.04] p-2.5 text-start">
          <div className="flex items-center gap-1.5 mb-1.5">
            <Sparkles size={12} className="text-indigo-300 shrink-0" />
            <span className="text-[11px] font-semibold text-zinc-200 truncate">{t('aiExplainTitle')}</span>
            <span className="ms-auto flex items-center">
              {st.phase === 'error' && st.key !== 'aiExplainEmpty' && (
                <button type="button" onClick={() => void run()} className="size-5 grid place-items-center rounded text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.08]" title={t('aiExplainRetry')} aria-label={t('aiExplainRetry')}><RotateCcw size={11} /></button>
              )}
              <button type="button" onClick={close} className="size-5 grid place-items-center rounded text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.08]" title={t('aiExplainClose')} aria-label={t('aiExplainClose')}><X size={12} /></button>
            </span>
          </div>
          {st.phase === 'done' ? (
            <>
              <div className="whitespace-pre-wrap break-words text-[12px] leading-snug text-zinc-200 select-text">{st.text}</div>
              <p className="mt-2 text-[10.5px] leading-snug text-zinc-500">{t('aiExplainLocal')}</p>
            </>
          ) : (
            <p className="text-[12px] leading-snug text-amber-200/90">{t(st.key)}</p>
          )}
        </div>
      )}
    </div>
  );
};
