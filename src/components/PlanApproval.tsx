import React, { useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAi';
import { applyPrompt, parsePlanSteps } from '../services/agentPlan';

/** `/plan` yanıtının altında: adımları seç, "Seçilenleri uygula" ajanı yalnız onaylı adımlarla çalıştırır. */
export const PlanApproval: React.FC<{ text: string; busy: boolean; onApply: (prompt: string) => void }> = ({ text, busy, onApply }) => {
  const steps = React.useMemo(() => parsePlanSteps(text), [text]);
  const [chosen, setChosen] = useState<Set<number>>(() => new Set(steps.map((s) => s.n)));
  const [done, setDone] = useState(false);
  if (!steps.length) return null;
  const toggle = (n: number) => setChosen((s) => { const x = new Set(s); if (x.has(n)) x.delete(n); else x.add(n); return x; });
  const prompt = applyPrompt(steps, chosen);
  return (
    <div className="mt-2 rounded-md border border-zinc-700 p-2 text-[12px]" data-plan-approval role="group" aria-label={t('aiPlanTitle')}>
      <p className="mb-1 text-zinc-400">{t('aiPlanTitle')}</p>
      <ul className="space-y-0.5">
        {steps.map((s) => (
          <li key={s.n}><label className="flex items-start gap-1.5 cursor-pointer"><input type="checkbox" checked={chosen.has(s.n)} disabled={done} onChange={() => toggle(s.n)} className="mt-0.5" /><span className={chosen.has(s.n) ? '' : 'text-zinc-500 line-through'}>{s.n}. {s.text}</span></label></li>
        ))}
      </ul>
      <button type="button" disabled={!prompt || busy || done} onClick={() => { if (prompt) { setDone(true); onApply(prompt); } }} className="motion-press mt-2 h-7 px-3 rounded-md bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white">{done ? t('aiPlanSent') : t('aiPlanApply').replace('{n}', String(chosen.size))}</button>
    </div>
  );
};
