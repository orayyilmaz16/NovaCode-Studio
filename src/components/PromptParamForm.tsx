import { useEffect, useRef, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiChat';
import { MAX_LONG, type TemplateParam } from '../services/promptLibrary';

// Parametreli şablon formu: `/ad` yazılıp gönderilince, şablonda {{ad:varsayılan}} alanları varsa gönderimden önce değerleri sorar.
// Girişler varsayılanla dolu gelir; Enter gönderir (çok satırlı alanda Ctrl+Enter), Esc vazgeçer. Değerler yalnız yerel modele giden istem metninde kullanılır.
interface Props {
  command: string;
  params: readonly TemplateParam[];
  onSubmit: (values: Record<string, string>) => void;
  onCancel: () => void;
}

const field = 'w-full h-7 rounded bg-nv-input border border-zinc-700 focus:border-indigo-500 outline-none text-zinc-100 text-[12.5px] px-2';

export function PromptParamForm({ command, params, onSubmit, onCancel }: Props) {
  const [vals, setVals] = useState<Record<string, string>>(() => Object.fromEntries(params.map((p) => [p.name, p.def])));
  const first = useRef<HTMLInputElement & HTMLTextAreaElement & HTMLSelectElement>(null);
  useEffect(() => { first.current?.focus(); first.current?.select?.(); }, []);
  return (
    <form
      role="group"
      aria-label={t('aixParamsTitle').replace('{name}', command)}
      className="float-card mx-3 mb-1.5 rounded-[var(--r-lg)] border border-nv-border bg-nv-side p-3 space-y-2 text-[12.5px] shrink-0"
      onSubmit={(e) => { e.preventDefault(); onSubmit(vals); }}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onCancel(); } }}
    >
      <div className="font-medium text-zinc-100 truncate">{t('aixParamsTitle').replace('{name}', `/${command}`)}</div>
      {params.map((p, i) => (
        <label key={p.name} className="block">
          <span className="block mb-0.5 text-[11.5px] text-zinc-400 font-mono">{p.name}</span>
          {p.kind === 'select' ? (
            <select
              ref={i === 0 ? first : undefined}
              value={vals[p.name] ?? p.def}
              onChange={(e) => setVals((v) => ({ ...v, [p.name]: e.target.value }))}
              className={field}
            >
              {(p.options ?? []).map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          ) : p.kind === 'long' ? (
            <textarea
              ref={i === 0 ? first : undefined}
              value={vals[p.name] ?? ''}
              maxLength={MAX_LONG}
              rows={4}
              spellCheck={false}
              onChange={(e) => setVals((v) => ({ ...v, [p.name]: e.target.value }))}
              onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }}
              className={`${field} h-auto py-1 resize-y`}
            />
          ) : (
            <input
              ref={i === 0 ? first : undefined}
              value={vals[p.name] ?? ''}
              maxLength={500}
              spellCheck={false}
              onChange={(e) => setVals((v) => ({ ...v, [p.name]: e.target.value }))}
              className={field}
            />
          )}
        </label>
      ))}
      <div className="flex items-center gap-1.5 pt-0.5">
        <button type="submit" className="h-7 px-2.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[12px]">{t('aixParamsSend')}</button>
        <button type="button" onClick={onCancel} className="h-7 px-2 rounded text-[12px] text-zinc-400 hover:text-zinc-200">{t('axCancel')}</button>
      </div>
    </form>
  );
}
