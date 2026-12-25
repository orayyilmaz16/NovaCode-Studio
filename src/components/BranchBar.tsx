import React from 'react';
import { GitBranch } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiChat';
import type { AiSession } from '../services/aiClient';

/** Sohbet dalları çubuğu (G40): aynı köke bağlı sohbetler arasında geçiş. Yalnız bağlantılı dal varsa görünür. */
export const BranchBar: React.FC<{ items: AiSession[]; activeId: string; onPick: (id: string) => void }> = ({ items, activeId, onPick }) => {
  if (items.length < 2) return null;
  return (
    <div data-branch-bar role="tablist" aria-label={t('aiBranchBar')} className="flex items-center gap-1 px-2 py-1 border-b border-nv-border overflow-x-auto text-[11px]">
      <GitBranch size={12} className="text-zinc-500 shrink-0" aria-hidden />
      {items.map((s, i) => (
        <button key={s.id} type="button" role="tab" aria-selected={s.id === activeId} onClick={() => onPick(s.id)} title={s.title}
          className={`shrink-0 max-w-[140px] truncate h-5 px-2 rounded ${s.id === activeId ? 'bg-nv-active text-zinc-50' : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/10'}`}>
          {i === 0 ? t('aiBranchMain') : `${t('aiBranchN')} ${i}`}
        </button>
      ))}
    </div>
  );
};
