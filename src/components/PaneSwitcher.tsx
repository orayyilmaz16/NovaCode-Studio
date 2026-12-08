import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import { useExclusiveMenu } from '../services/exclusiveMenu';

export interface PaneItem<K extends string> { k: K; Icon: ComponentType<{ size?: number; className?: string }>; label: string; count?: number }

interface Props<K extends string> {
  items: PaneItem<K>[];
  active: K;
  onPick: (k: K) => void;
  onClose: () => void;
}

/** Sağ panel başlığı: etkin bölme adı + açılır liste (hepsi arasında geçiş) + kapat çarpısı. */
export function PaneSwitcher<K extends string>({ items, active, onPick, onClose }: Props<K>) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const shut = useCallback(() => setOpen(false), []);
  useExclusiveMenu(open, shut);
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } };
    document.addEventListener('pointerdown', down, true);
    document.addEventListener('keydown', key, true);
    return () => { document.removeEventListener('pointerdown', down, true); document.removeEventListener('keydown', key, true); };
  }, [open]);
  const cur = items.find((x) => x.k === active) ?? items[0];
  return (
    <div ref={box} className="relative shrink-0 flex items-center h-10 ps-1.5 pe-1.5 border-b border-white/[0.08]">
      <button
        type="button" onClick={() => setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={open}
        className="min-w-0 flex-1 h-8 px-1.5 flex items-center gap-2 rounded-lg text-start text-zinc-300 hover:text-zinc-100 hover:bg-white/[0.06] motion-press"
      >
        <cur.Icon size={15} className="shrink-0 text-indigo-300" />
        <span className="truncate text-[11.5px] font-semibold uppercase tracking-wide">{cur.label}</span>
        {!!cur.count && <span className="shrink-0 rounded-full bg-indigo-500/20 px-1.5 text-[10.5px] tabular-nums text-indigo-100">{cur.count}</span>}
        <ChevronDown size={13} className={`ms-auto shrink-0 text-zinc-500 transition-transform duration-(--dur-base) ease-(--ease-out-soft) ${open ? 'rotate-180' : ''}`} />
      </button>
      <button type="button" onClick={onClose} title={t('wcClose')} aria-label={t('wcClose')} className="size-7 shrink-0 flex items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.08] motion-press"><X size={14} /></button>
      {open && (
        <div role="menu" className="pane-menu animate-menu absolute inset-x-1.5 top-full mt-1 z-30 max-h-[min(60vh,320px)] overflow-y-auto rounded-xl border border-zinc-700/80 bg-zinc-900 p-1">
          {items.map(({ k, Icon, label, count }) => (
            <button
              key={k} type="button" role="menuitemradio" aria-checked={k === active}
              onClick={() => { setOpen(false); onPick(k); }}
              className={`w-full h-8 px-2 flex items-center gap-2 rounded-lg text-start text-[12px] motion-press ${k === active ? 'bg-nv-active text-zinc-50' : 'text-zinc-300 hover:bg-white/[0.06]'}`}
            >
              <Icon size={14} className={k === active ? 'text-indigo-300' : 'text-zinc-500'} />
              <span className="flex-1 truncate">{label}</span>
              {!!count && <span className="rounded-full bg-indigo-500/20 px-1.5 text-[10.5px] tabular-nums text-indigo-100">{count}</span>}
              {k === active && <Check size={13} className="text-indigo-300" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
