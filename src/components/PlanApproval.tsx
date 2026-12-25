import React, { useState } from 'react';
import { ArrowDown, ArrowUp, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAi';
import { addStep, applyPrompt, moveStep, parsePlanSteps, removeStep, stepStates, type StepState } from '../services/agentPlan';

const STATE_KEY = { todo: 'aiPlanTodo', doing: 'aiPlanDoing', done: 'aiPlanDone', blocked: 'aiPlanBlocked', skipped: 'aiPlanSkipped' } as const satisfies Record<StepState, string>;
const STATE_CLS: Record<StepState, string> = { todo: 'text-zinc-500', doing: 'text-indigo-300', done: 'text-emerald-400', blocked: 'text-rose-400', skipped: 'text-zinc-600' };

/** `/plan` yanıtının altında canlı görev panosu (G1): adımları seç/ekle/sil/sırala, "Seçilenleri uygula" ajanı yalnız onaylı adımlarla çalıştırır;
 *  uygulama başlayınca her adım yapılacak/sürüyor/bitti/engelli olarak ajanın `STEP n: done` satırlarından izlenir. followText: plandan sonraki ajan yanıtları. */
export const PlanApproval: React.FC<{ text: string; busy: boolean; followText?: string; onApply: (prompt: string) => void }> = ({ text, busy, followText = '', onApply }) => {
  const [steps, setSteps] = useState(() => parsePlanSteps(text));
  const [chosen, setChosen] = useState<Set<number>>(() => new Set(steps.map((s) => s.n)));
  const [done, setDone] = useState(false);
  const [draft, setDraft] = useState('');
  if (!steps.length) return null;
  const toggle = (n: number) => setChosen((s) => { const x = new Set(s); if (x.has(n)) x.delete(n); else x.add(n); return x; });
  const prompt = applyPrompt(steps, chosen);
  const states = stepStates(steps, chosen, done, busy, followText);
  const add = () => { const next = addStep(steps, draft); if (next.length !== steps.length) { setChosen((c) => new Set(c).add(next[next.length - 1].n)); setSteps(next); setDraft(''); } };
  const ib = 'motion-press size-5 inline-flex items-center justify-center rounded text-zinc-500 hover:text-zinc-200 disabled:opacity-30';
  return (
    <div className="mt-2 rounded-md border border-zinc-700 p-2 text-[12px]" data-plan-approval role="group" aria-label={t('aiPlanTitle')}>
      <p className="mb-1 text-zinc-400">{t('aiPlanTitle')}</p>
      <ul className="space-y-0.5">
        {steps.map((s, i) => {
          const st = states.get(s.n)!;
          return (
            <li key={s.n} className="flex items-start gap-1" data-step-state={st.state}>
              <label className="flex flex-1 min-w-0 items-start gap-1.5 cursor-pointer"><input type="checkbox" checked={chosen.has(s.n)} disabled={done} onChange={() => toggle(s.n)} className="mt-0.5" /><span className={`min-w-0 wrap-anywhere ${chosen.has(s.n) ? '' : 'text-zinc-500 line-through'}`}><span className="text-zinc-500">{s.n}.</span> {s.text}{st.note ? <span className="text-zinc-500"> — {st.note}</span> : null}</span></label>
              {done && <span className={`shrink-0 text-[10px] ${STATE_CLS[st.state]}`}>{t(STATE_KEY[st.state])}</span>}
              {!done && <span className="shrink-0 flex">
                <button type="button" className={ib} disabled={i === 0} aria-label={t('aiPlanUp')} title={t('aiPlanUp')} onClick={() => setSteps(moveStep(steps, s.n, -1))}><ArrowUp size={11} /></button>
                <button type="button" className={ib} disabled={i === steps.length - 1} aria-label={t('aiPlanDown')} title={t('aiPlanDown')} onClick={() => setSteps(moveStep(steps, s.n, 1))}><ArrowDown size={11} /></button>
                <button type="button" className={ib} aria-label={t('aiPlanRemove')} title={t('aiPlanRemove')} onClick={() => { setSteps(removeStep(steps, s.n)); setChosen((c) => { const x = new Set(c); x.delete(s.n); return x; }); }}><X size={11} /></button>
              </span>}
            </li>
          );
        })}
      </ul>
      {!done && <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} placeholder={t('aiPlanAdd')} aria-label={t('aiPlanAdd')} maxLength={300} className="mt-1.5 w-full h-6 rounded bg-transparent border border-zinc-700 px-2 text-[12px] text-zinc-200 outline-none focus:border-indigo-500" data-plan-add />}
      <button type="button" disabled={!prompt || busy || done} onClick={() => { if (prompt) { setDone(true); onApply(prompt); } }} className="motion-press mt-2 h-7 px-3 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-40">{done ? t('aiPlanSent') : t('aiPlanApply').replace('{n}', String(chosen.size))}</button>
    </div>
  );
};
