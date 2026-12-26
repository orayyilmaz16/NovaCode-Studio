import React, { useState } from 'react';
import { ScrollText, Trash2 } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiChat';
import type { ChatSummary } from '../services/chatSummary';

/** Sohbet özeti kartı (G23): atılan eski iletilerin yerel model özeti; açılır, düzenlenir, silinir. Düz metin (HTML basılmaz). */
export const SummaryCard: React.FC<{ summary: ChatSummary; onChange: (text: string) => void; onClear: () => void }> = ({ summary, onChange, onClear }) => {
  const [open, setOpen] = useState(false);
  return (
    <div data-chat-summary className="mx-3 mt-2 rounded border border-zinc-800 text-[11.5px]">
      <div className="flex items-center gap-1.5 px-2 py-1">
        <ScrollText size={12} className="text-zinc-500 shrink-0" aria-hidden />
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="min-w-0 truncate text-zinc-300 hover:text-zinc-100">{t('aiSumTitle')}{summary.edited ? ` · ${t('aiSumEdited')}` : ''}</button>
        <button type="button" onClick={onClear} title={t('aiSumDelete')} aria-label={t('aiSumDelete')} className="ms-auto size-5 grid place-items-center rounded text-zinc-500 hover:text-zinc-100 hover:bg-white/10"><Trash2 size={11} /></button>
      </div>
      {open && (
        <div className="px-2 pb-2">
          <textarea value={summary.text} onChange={(e) => onChange(e.target.value.slice(0, 1500))} rows={5} maxLength={1500} aria-label={t('aiSumTitle')} className="w-full resize-y rounded bg-transparent border border-zinc-700 px-2 py-1 outline-none focus:border-zinc-500" />
          <p className="mt-1 text-zinc-500">{t('aiSumHint')}</p>
        </div>
      )}
    </div>
  );
};
