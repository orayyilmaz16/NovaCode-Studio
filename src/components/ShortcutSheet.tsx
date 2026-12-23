import React, { useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Pencil, Search, X } from 'lucide-react';
import { t, type TextKey } from '../i18n/uiText';
import '../i18n/uiTextHelp'; // yardım metinleri (gecikmeli sözlük)
import '../i18n/uiTextDev'; // hata ayıklama adları (sabit tuş satırları)
import '../i18n/uiTextComp'; // kısayol düzenleyici metinleri ("yok" etiketi)
import { formatCombo, getBindings, getOverrides, subscribeBindings } from '../services/keybindings';
import { buildSheet, closeShortcutSheet, countRows, openShortcutEditor } from '../services/shortcutSheet';
import { useFocusTrap } from '../services/useFocusTrap';

// Klavye kısayolları hızlı başvurusu: salt okunur, aranabilir, gruplu. Düzenleme KeybindingsEditor'dadır ("Kısayolları düzenle").
// Düz yüzey, tek vurgu; metin 8 dilde. Kural: docs/brain/actions/shortcuts.md
export const ShortcutSheet: React.FC = () => {
  const overrides = useSyncExternalStore(subscribeBindings, getOverrides, getOverrides);
  const [query, setQuery] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);
  useFocusTrap(rootRef, true, closeShortcutSheet);
  const groups = useMemo(() => buildSheet(getBindings(), overrides, (k: TextKey) => t(k), query), [overrides, query]);
  const total = countRows(groups);

  return (
    <div className="app-no-drag fixed inset-0 z-[200] flex items-center justify-center bg-black/65 p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) closeShortcutSheet(); }}>
      <div ref={rootRef} role="dialog" aria-modal="true" aria-labelledby="sh-title" className="animate-menu w-[min(680px,100%)] max-h-[min(640px,100%)] flex flex-col rounded-xl border border-nv-border bg-nv-editor text-zinc-300 shadow-[var(--float-shadow)]">
        <div className="flex items-center gap-2 px-4 pt-4 pb-3">
          <h2 id="sh-title" className="text-[15px] font-medium text-zinc-100 flex-1 min-w-0 truncate">{t('shTitle')}</h2>
          <button className="btn-ghost shrink-0" onClick={openShortcutEditor}><Pencil size={13} />{t('shEdit')}</button>
          <button className="icon-btn shrink-0" onClick={closeShortcutSheet} aria-label={t('updClose')} title={t('updClose')}><X size={15} /></button>
        </div>
        <div className="px-4 pb-3">
          <label className="flex items-center gap-2 h-8 px-2 rounded border border-nv-border bg-nv-side text-[13px]">
            <Search size={14} className="text-zinc-500 shrink-0" aria-hidden="true" />
            <input data-autofocus type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('shSearch')} aria-label={t('shSearch')} className="bg-transparent outline-none flex-1 min-w-0 text-zinc-200 placeholder:text-zinc-500" />
          </label>
          <p className="sr-only" role="status" aria-live="polite">{total > 0 ? t('shCount').replace('{n}', String(total)) : t('shNone')}</p>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-2">
          {groups.length === 0 && <p className="py-6 text-center text-[13px] text-zinc-500">{t('shNone')}</p>}
          {groups.map((g) => (
            <section key={g.id} aria-labelledby={`sh-g-${g.id}`} className="mb-4">
              <h3 id={`sh-g-${g.id}`} className="mb-1 text-[11.5px] font-medium uppercase tracking-wide text-zinc-500">{t(g.titleKey)}</h3>
              <ul>
                {g.rows.map((r) => (
                  <li key={r.id} className="flex items-center gap-2 min-h-8 px-2 -mx-2 rounded hover:bg-nv-hover text-[13px]">
                    <span className="flex-1 min-w-0 truncate" title={r.label}>{r.label}</span>
                    {r.custom && <span className="text-[11px] text-indigo-400 shrink-0">{t('shCustom')}</span>}
                    {r.fixed && <span className="text-[11px] text-zinc-500 shrink-0">{t('shFixed')}</span>}
                    {r.combo
                      ? <kbd dir="ltr" className="shrink-0 px-1.5 rounded bg-zinc-800 text-[11px] font-mono text-zinc-300">{formatCombo(r.combo)}</kbd>
                      : <span className="shrink-0 text-[11px] text-zinc-500">{t('kbNone')}</span>}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <p className="px-4 py-3 border-t border-nv-border text-[11px] text-zinc-500">{t('shNote')}</p>
      </div>
    </div>
  );
};

export default ShortcutSheet;
