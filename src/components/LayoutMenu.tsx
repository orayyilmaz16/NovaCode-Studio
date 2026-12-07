import { useEffect, useRef } from 'react';
import { Check } from 'lucide-react';
import { t } from '../i18n/uiText';

export interface LayoutToggle {
  id: string;
  label: string;
  checked: boolean;
  disabled?: boolean;
  hint?: string;
  onToggle: () => void;
}

interface Props {
  /** Düğmenin ekran konumu; menü bunun altına, sağa hizalı açılır */
  anchor: { right: number; bottom: number };
  sidebarRight: boolean;
  onSidebarSide: (side: 'left' | 'right') => void;
  toggles: LayoutToggle[];
  onReset: () => void;
  onClose: () => void;
}

/** VS Code "Düzeni Özelleştir" benzeri küçük menü: çalışma alanı parçalarını tek yerden aç/kapat. */
export function LayoutMenu({ anchor, sidebarRight, onSidebarSide, toggles, onReset, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const down = (e: MouseEvent) => {
      const el = ref.current;
      if (el && !el.contains(e.target as Node)) onClose();
    };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    document.addEventListener('mousedown', down, true);
    document.addEventListener('keydown', key, true);
    ref.current?.querySelector<HTMLElement>('button')?.focus();
    return () => {
      document.removeEventListener('mousedown', down, true);
      document.removeEventListener('keydown', key, true);
    };
  }, [onClose]);

  const seg = (side: 'left' | 'right', label: string) => {
    const on = (side === 'right') === sidebarRight;
    return (
      <button
        type="button"
        role="radio"
        aria-checked={on}
        onClick={() => onSidebarSide(side)}
        className={`flex-1 h-7 rounded text-[12px] motion-press ${on ? 'bg-indigo-500/25 text-indigo-100' : 'text-zinc-300 hover:bg-white/5'}`}
      >
        {label}
      </button>
    );
  };

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={t('layoutCustomize')}
      style={{ top: anchor.bottom + 6, right: Math.max(8, window.innerWidth - anchor.right) }}
      className="app-no-drag fixed z-[60] w-[280px] max-w-[calc(100vw-16px)] rounded-[var(--frame-r)] float-card border border-nv-border bg-nv-side p-2 text-[12px] text-zinc-200 animate-fade-in"
    >
      <div className="px-2 pt-1 pb-2 text-[11px] uppercase tracking-wide text-zinc-500">{t('layoutCustomize')}</div>

      <div className="px-2 pb-2">
        <div className="mb-1 text-zinc-400">{t('layoutSidebarPos')}</div>
        <div role="radiogroup" aria-label={t('layoutSidebarPos')} className="flex gap-1 p-0.5 rounded bg-white/[0.04]">
          {seg('left', t('optLeft'))}
          {seg('right', t('optRight'))}
        </div>
      </div>

      <div className="my-1 border-t border-white/[0.08]" />

      {toggles.map((it) => (
        <button
          key={it.id}
          type="button"
          role="menuitemcheckbox"
          aria-checked={it.checked}
          aria-disabled={it.disabled || undefined}
          title={it.hint}
          onClick={() => { if (!it.disabled) it.onToggle(); }}
          className={`w-full flex items-center gap-2 px-2 h-8 rounded text-start motion-press ${it.disabled ? 'opacity-40 cursor-default' : 'hover:bg-white/5'}`}
        >
          <span className="w-4 shrink-0 flex items-center justify-center text-indigo-300">{it.checked && <Check size={14} />}</span>
          <span className="flex-1 min-w-0 truncate">{it.label}</span>
        </button>
      ))}

      <div className="my-1 border-t border-white/[0.08]" />
      <button type="button" onClick={onReset} className="w-full px-2 h-8 rounded text-start text-zinc-300 hover:bg-white/5 motion-press">
        {t('layoutReset')}
      </button>
    </div>
  );
}
