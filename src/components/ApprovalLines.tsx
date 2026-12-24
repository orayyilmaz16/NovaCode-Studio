import { useId, useMemo, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiPreview';
import { changeIndexes, decisionFor, toggleIndex, type ApprovalOp } from '../services/partialApproval';

// Ajan düzenleme onayı: değişen satırları tek tek kabul/ret (varsayılan hepsi seçili). "Seçilenleri uygula" yalnız işaretli satırları yazar;
// hiçbiri işaretli değilse düğme kapalıdır (reddetmek için "Reddet" kullanılır). Düz metin basılır (HTML yok); canlı bölge kullanmaz.
interface Props { ops: ApprovalOp[]; /** Karar: true (hepsi) ya da seçilen sıra numaraları. */ onApply: (decision: true | number[]) => void }

export function ApprovalLines({ ops, onApply }: Props) {
  const all = useMemo(() => changeIndexes(ops), [ops]);
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState<Set<number>>(() => new Set(all));
  const id = useId();
  const dec = decisionFor(sel, all);
  const btn = 'min-h-6 px-2.5 rounded text-[11.5px] motion-press';
  return (
    <div className="mt-2">
      <button type="button" aria-expanded={open} aria-controls={`${id}-l`} onClick={() => setOpen((o) => !o)} className={`${btn} border border-nv-border text-zinc-200 hover:bg-nv-hover`}>{open ? t('aipLineHide') : t('aipLinePick')}</button>
      {open && (
        <div id={`${id}-l`} className="mt-1.5 rounded bg-black/25 p-1.5">
          <ul className="max-h-48 overflow-auto font-mono text-[10.5px] leading-snug" aria-label={t('aipLinePick')}>
            {ops.map((o, k) => {
              if (o.t === 'hunk') return <li key={k} className="px-1 pt-1 text-zinc-500">{o.text}</li>;
              if (o.t === 'gap') return <li key={k} className="px-1 text-zinc-600">{t('aipLineGap').replace('{n}', String(o.n))}</li>;
              if (o.t === 'ctx') return <li key={k} className="px-1 text-zinc-500 whitespace-pre-wrap break-all">{`  ${o.text}` || ' '}</li>;
              const on = sel.has(o.i);
              const kind = o.t === 'add' ? t('aipLineAdded') : t('aipLineRemoved');
              return (
                <li key={k}>
                  <label className={`flex items-start gap-1.5 px-1 rounded cursor-pointer hover:bg-white/5 ${o.t === 'add' ? 'text-emerald-300' : 'text-rose-300'}`}>
                    <input type="checkbox" checked={on} onChange={() => setSel((s) => toggleIndex(s, o.i))} aria-label={`${kind}: ${o.text.slice(0, 80) || '\u00a0'}`} className="mt-[0.2em] shrink-0 accent-indigo-500" />
                    <span className="whitespace-pre-wrap break-all">{o.t === 'add' ? '+ ' : '- '}{o.text || ' '}</span>
                  </label>
                </li>
              );
            })}
          </ul>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <button type="button" className={`${btn} text-zinc-300 hover:text-zinc-100`} onClick={() => setSel(new Set(all))}>{t('aipLineAll')}</button>
            <button type="button" className={`${btn} text-zinc-300 hover:text-zinc-100`} onClick={() => setSel(new Set())}>{t('aipLineNone')}</button>
            <button type="button" disabled={dec === false} onClick={() => { if (dec !== false) onApply(dec); }} className={`${btn} ms-auto bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-40`}>
              {t('aipLineApply').replace('{n}', String(sel.size)).replace('{total}', String(all.length))}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
