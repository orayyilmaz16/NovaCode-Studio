import React, { useEffect, useRef, useState } from 'react';
import { Copy, LoaderCircle, MessageSquare, Sparkles, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAi';
import '../i18n/uiTextDev';
import { CODE_ASK_EVENT, buildCodeContext, codeAsk, type CodeAskDetail } from '../services/codeAsk';
import { askAssistant } from '../services/aiBridge';

// Editörde seçili kod için küçük yüzen kart (G34): sonuç düz metin (HTML basılmaz), yalnız yerel model, sohbet açılmaz.
// Yeni istek öncekini iptal eder; kart kapanınca istek bırakılır.
const TITLE = { 'code-explain': 'cakExplain', 'code-simplify': 'cakSimplify', 'code-perf': 'cakPerf', 'code-security': 'cakSecurity', 'line-why': 'lwTitle' } as const;
type St = { phase: 'busy' } | { phase: 'done'; text: string } | { phase: 'error'; key: 'aiExplainNoModel' | 'aiExplainFailed' | 'aiExplainEmpty' | 'cakSecret' | 'lwNone' | 'lwNoGit' };

export const CodeAskCard: React.FC = () => {
  const [d, setD] = useState<CodeAskDetail | null>(null);
  const [st, setSt] = useState<St | null>(null);
  const [cut, setCut] = useState(false);
  const seq = useRef(0);
  useEffect(() => {
    const h = (e: Event) => {
      const det = (e as CustomEvent<CodeAskDetail>).detail;
      if (!det) return;
      const my = ++seq.current;
      setD(det); setSt({ phase: 'busy' }); setCut(!!buildCodeContext(det.file, det.lang, det.code)?.cut);
      void codeAsk(det).then((r) => {
        if (my !== seq.current) return;
        if (r.ok) setSt({ phase: 'done', text: r.text });
        else if (r.error === 'aborted') { setD(null); setSt(null); }
        else setSt({ phase: 'error', key: r.error === 'secret' ? 'cakSecret' : r.error === 'none' ? 'lwNone' : r.error === 'nogit' ? 'lwNoGit' : r.error === 'no-model' ? 'aiExplainNoModel' : r.error === 'empty' ? 'aiExplainEmpty' : 'aiExplainFailed' });
      });
    };
    window.addEventListener(CODE_ASK_EVENT, h);
    return () => { window.removeEventListener(CODE_ASK_EVENT, h); seq.current++; void window.electronAPI?.ai?.explainCancel?.(); };
  }, []);
  if (!d || !st) return null;
  const close = () => { seq.current++; void window.electronAPI?.ai?.explainCancel?.(); setD(null); setSt(null); };
  const text = st.phase === 'done' ? st.text : '';
  return (
    <div role="status" data-code-ask className="fixed bottom-10 end-6 z-40 w-[340px] max-w-[90vw] rounded-lg border border-white/[0.08] bg-zinc-900 p-2.5 text-start text-[12px] text-zinc-200 shadow-(--float-shadow) motion-rise">
      <div className="flex items-center gap-1.5 mb-1.5">
        <Sparkles size={12} className="text-indigo-300 shrink-0" />
        <span className="min-w-0 truncate text-[11px] font-semibold">{t(TITLE[d.kind])}</span>
        <button type="button" onClick={close} aria-label={t('cakClose')} title={t('cakClose')} className="ms-auto size-5 grid place-items-center rounded text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.08]"><X size={12} /></button>
      </div>
      {st.phase === 'busy' && <div className="flex items-center gap-1.5 text-zinc-400"><LoaderCircle size={13} className="animate-spin" />{t('cakBusy')}</div>}
      {st.phase === 'error' && <p className="leading-snug text-amber-200/90">{t(st.key)}</p>}
      {st.phase === 'done' && (
        <>
          <div className="max-h-64 overflow-auto whitespace-pre-wrap break-words leading-snug select-text">{text}</div>
          {cut && <p className="mt-1.5 text-[10.5px] text-zinc-500">{t('cakCut')}</p>}
          <p className="mt-1.5 text-[10.5px] leading-snug text-zinc-500">{t('aiExplainLocal')}</p>
          <div className="mt-2 flex gap-1.5">
            <button type="button" className="inline-flex items-center gap-1 h-6 px-2 rounded bg-zinc-800 hover:bg-zinc-700" onClick={() => void navigator.clipboard?.writeText(text)}><Copy size={11} />{t('cakCopy')}</button>
            <button type="button" className="inline-flex items-center gap-1 h-6 px-2 rounded bg-zinc-800 hover:bg-zinc-700" onClick={() => { askAssistant(`${t(TITLE[d.kind])}\n\n\`\`\`\n${d.code.slice(0, 3000).replace(/```/g, "'''")}\n\`\`\`\n\n${text}`, 'ask'); close(); }}><MessageSquare size={11} />{t('cakToChat')}</button>
          </div>
        </>
      )}
    </div>
  );
};
