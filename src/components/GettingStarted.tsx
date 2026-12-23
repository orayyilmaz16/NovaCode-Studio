import React, { useSyncExternalStore } from 'react';
import { Check, FilePlus, FolderOpen, GitBranch, Keyboard, Sparkles, SquareTerminal, X } from 'lucide-react';
import { t, type TextKey } from '../i18n/uiText';
import '../i18n/uiTextHelp'; // yardım metinleri (gecikmeli sözlük)
import { GS_STEPS, gettingStarted, type GsStep } from '../services/gettingStarted';
import { openShortcutSheet } from '../services/shortcutSheet';

// Başlarken listesi (karşılama): 6 adım, her satır tek dokunuşla eylemi çalıştırır ve adımı tamamlar; onay kutusuyla elle de işaretlenir.
// Düz yüzey, tek vurgu; ilerleme metinle de verilir (renge bağımlı değil). Veri yalnız bu cihazda. Kural: docs/brain/actions/smart-welcome.md
const ICON: Record<GsStep, React.ReactNode> = {
  openFolder: <FolderOpen size={16} />, newFile: <FilePlus size={16} />, ai: <Sparkles size={16} />, git: <GitBranch size={16} />, terminal: <SquareTerminal size={16} />, shortcuts: <Keyboard size={16} />,
};
const LABEL: Record<GsStep, TextKey> = { openFolder: 'gsFolder', newFile: 'gsNewFile', ai: 'gsAi', git: 'gsGit', terminal: 'gsTerminal', shortcuts: 'gsShortcuts' };

export interface GettingStartedProps {
  onOpenFolder: () => void; onNewFile: () => void; onOpenAI: () => void; onOpenGit: () => void; onOpenTerminal: () => void;
}

export const GettingStarted: React.FC<GettingStartedProps> = (p) => {
  const data = useSyncExternalStore(gettingStarted.subscribe, gettingStarted.get, gettingStarted.get);
  const run: Record<GsStep, () => void> = { openFolder: p.onOpenFolder, newFile: p.onNewFile, ai: p.onOpenAI, git: p.onOpenGit, terminal: p.onOpenTerminal, shortcuts: openShortcutSheet };
  const n = data.done.length;
  const m = GS_STEPS.length;

  if (data.hidden) {
    return <button className="mb-8 text-[12px] text-indigo-300 hover:text-indigo-200 motion-press" onClick={() => gettingStarted.setHidden(false)}>{t('gsShow')}</button>;
  }
  return (
    <section aria-labelledby="wel-gs" className="mb-10">
      <div className="flex items-center gap-3 mb-2">
        <h2 id="wel-gs" className="text-[16px] font-normal text-zinc-200">{t('gsTitle')}</h2>
        <span className="text-[12px] text-zinc-500" role="status">{n === m ? t('gsAllDone') : t('gsProgress').replace('{n}', String(n)).replace('{m}', String(m))}</span>
        <button className="ms-auto icon-btn" onClick={() => gettingStarted.setHidden(true)} aria-label={t('gsHide')} title={t('gsHide')}><X size={14} /></button>
      </div>
      <div className="h-1 rounded-full bg-nv-active mb-3 overflow-hidden" role="progressbar" aria-valuemin={0} aria-valuemax={m} aria-valuenow={n} aria-label={t('gsTitle')}>
        <div className="h-full bg-indigo-500" style={{ width: `${(n / m) * 100}%` }} />
      </div>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
        {GS_STEPS.map((s) => {
          const done = data.done.includes(s);
          const label = t(LABEL[s]);
          return (
            <li key={s} className="flex items-center gap-1">
              <button
                role="checkbox" aria-checked={done} aria-label={t('gsToggle').replace('{step}', label)} title={t('gsToggle').replace('{step}', label)}
                onClick={() => gettingStarted.toggle(s)}
                className={`size-6 shrink-0 rounded-full border flex items-center justify-center ${done ? 'bg-indigo-500 border-indigo-500 text-white' : 'border-zinc-600 text-transparent hover:border-zinc-400'}`}
              ><Check size={13} aria-hidden="true" /></button>
              <button onClick={() => { gettingStarted.markDone(s); run[s](); }} className="group motion-press flex items-center gap-2 h-8 px-2 rounded-md text-[13px] hover:bg-nv-hover flex-1 min-w-0 text-start">
                <span className={`shrink-0 ${done ? 'text-zinc-500' : 'text-indigo-400'}`} aria-hidden="true">{ICON[s]}</span>
                <span className={`truncate ${done ? 'text-zinc-500 line-through' : 'text-indigo-300 group-hover:text-indigo-200'}`}>{label}</span>
                <span className="sr-only">{done ? t('gsDone') : t('gsTodo')}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-[11px] text-zinc-500">{t('gsNote')}</p>
    </section>
  );
};

export default GettingStarted;
