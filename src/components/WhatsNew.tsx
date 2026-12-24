import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, ListChecks, Sparkles, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import { Markdown } from './Markdown';
import { useFocusTrap } from '../services/useFocusTrap';
import type { WhatsNewEntry } from '../services/whatsNew';
import { TRY_EVENT } from '../services/tryActions';

// Güncelleme sonrası ilk açılış karşılaması: yeni sürüm ve notları. Düz yüzey, tek vurgu (indigo); metin 8 dilde, notlar derlemeden gömülü.
export const WhatsNew: React.FC<{
  from: string;
  to: string;
  entries: WhatsNewEntry[];
  showNext: boolean;
  onToggleShow: (v: boolean) => void;
  onAll: () => void;
  onClose: () => void;
}> = ({ from, to, entries, showNext, onToggleShow, onAll, onClose }) => {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, true, onClose);
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => { window.addEventListener(TRY_EVENT, onClose); return () => window.removeEventListener(TRY_EVENT, onClose); }, [onClose]); // "denemek için tıkla" eylemi başlayınca karşılama kapanır
  const [latest, ...older] = entries;
  const btn = 'h-8 px-3 rounded-md text-[12.5px] flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors';

  return (
    <div className="fixed inset-0 z-[215] flex items-center justify-center bg-black/50 px-4" onMouseDown={onClose}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={t('wnTab')} onMouseDown={(e) => e.stopPropagation()} className="animate-menu w-[min(600px,94vw)] max-h-[84vh] flex flex-col rounded-xl border border-nv-border bg-nv-side shadow-[var(--float-shadow)]">
        <div className="flex items-center justify-between gap-3 ps-4 pe-2 h-11 border-b border-nv-border shrink-0">
          <div className="h-full flex items-center border-b-2 border-indigo-500 text-zinc-100 text-[12.5px] gap-1.5"><Sparkles size={14} className="text-indigo-300" />{t('wnTab')}</div>
          <button className="size-8 rounded-md flex items-center justify-center text-zinc-400 hover:text-zinc-100 hover:bg-nv-hover" onClick={onClose} aria-label={t('wnStart')}><X size={16} /></button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden p-5">
          <div className="flex items-start gap-3">
            <div className="size-10 rounded-lg bg-indigo-500/15 text-indigo-300 flex items-center justify-center shrink-0"><Sparkles size={20} /></div>
            <div className="min-w-0">
              <h2 className="text-[16px] font-semibold text-zinc-100 leading-tight">{t('wnTitle')}</h2>
              <div className="mt-1 text-[12px] text-zinc-400 font-mono" dir="ltr">{t('wnSub').replace('{from}', from).replace('{to}', to)}</div>
            </div>
          </div>
          <p className="mt-3 text-[13px] text-zinc-300 leading-relaxed">{t('wnHello')}</p>

          <div className="mt-4 rounded-lg border border-nv-border bg-nv-bg/40 p-3">
            {latest ? (
              <>
                <div className="flex items-center gap-2 mb-1.5 text-[12px]">
                  <span className="font-mono text-indigo-300" dir="ltr">v{latest.version}</span>
                  {latest.date && <span className="text-zinc-500" dir="ltr">{latest.date}</span>}
                </div>
                <Markdown source={latest.body} compact />
              </>
            ) : (
              <p className="text-zinc-500 text-[12.5px]">{t('wnNoNotes')}</p>
            )}
          </div>

          {older.length > 0 && (
            <div className="mt-4">
              <div className="text-[11px] uppercase tracking-wide text-zinc-500 mb-1.5">{t('wnOlder')}</div>
              <div className="rounded-lg border border-nv-border divide-y divide-nv-border">
                {older.map((e) => {
                  const on = open === e.version;
                  return (
                    <div key={e.version}>
                      <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : e.version)} className="w-full h-9 px-3 flex items-center gap-2 text-start text-[12.5px] text-zinc-300 hover:bg-nv-hover">
                        {on ? <ChevronDown size={14} className="rtl:rotate-0" /> : <ChevronRight size={14} className="rtl:rotate-180" />}
                        <span className="font-mono" dir="ltr">v{e.version}</span>
                        {e.date && <span className="text-zinc-500" dir="ltr">{e.date}</span>}
                      </button>
                      {on && <div className="px-3 pb-3"><Markdown source={e.body} compact /></div>}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-t border-nv-border shrink-0">
          <label className="flex items-center gap-2 text-[12px] text-zinc-400 cursor-pointer select-none">
            <input type="checkbox" checked={showNext} onChange={(e) => onToggleShow(e.target.checked)} className="accent-indigo-500" />
            {t('wnShow')}
          </label>
          <div className="flex items-center gap-2">
            <button className={`${btn} bg-zinc-700/60 hover:bg-zinc-700 text-zinc-200`} onClick={onAll}><ListChecks size={14} />{t('wnAll')}</button>
            <button className={`${btn} bg-indigo-600 hover:bg-indigo-500 text-white`} onClick={onClose} autoFocus>{t('wnStart')}</button>
          </div>
        </div>
      </div>
    </div>
  );
};
