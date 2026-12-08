import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Check, Undo2, X } from 'lucide-react';
import { t } from '../i18n/uiText';

export interface LayoutRow {
  id: string;
  label: string;
  icon: ReactNode;
  /** Tik işareti (seçili seçenek / açık parça) */
  checked?: boolean;
  /** 'radio' aynı gruptaki seçenektir; 'toggle' aç/kapat */
  kind: 'toggle' | 'radio' | 'action';
  shortcut?: string;
  disabled?: boolean;
  hint?: string;
  run: () => void;
}

export interface LayoutSection {
  id: string;
  /** İlk satırın sağında gri görünen grup başlığı (VS Code gibi) */
  caption: string;
  rows: LayoutRow[];
}

interface Props {
  sections: LayoutSection[];
  onReset: () => void;
  onClose: () => void;
}

/** "Ctrl+Alt+B" → ['Ctrl','Alt','B'] */
const keys = (s: string) => s.split('+');

/**
 * VS Code "Düzeni Özelleştir" penceresi: ok tuşlarıyla gezilen, Enter/Boşluk ile uygulanan, açık kalan liste.
 * Satırlar App'te kurulur (ayar/durum bağları orada); bu bileşen yalnız sunum ve klavye davranışıdır.
 */
export function LayoutMenu({ sections, onReset, onClose: onCloseNow }: Props) {
  const [closing, setClosing] = useState(false);
  const timer = useRef<number>(0);
  // Kapanış animasyonu: önce geri çekilir, sonra gerçekten kapanır
  const onCloseRef = useRef<() => void>(() => {});
  const onClose = () => {
    if (closing) return;
    setClosing(true);
    timer.current = window.setTimeout(onCloseNow, 150);
  };
  onCloseRef.current = onClose;
  useEffect(() => () => window.clearTimeout(timer.current), []);
  // Panel başlığın üstüne biner: sürükleme bölgesi açıkken kapatılır
  useEffect(() => {
    document.documentElement.setAttribute('data-overlay-open', '');
    return () => document.documentElement.removeAttribute('data-overlay-open');
  }, []);
  // Pencere kalıcı (arka plan etkileşimli): odak dışarıdayken de Esc ile kapanır
  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onCloseRef.current(); };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, []);
  const flat = useMemo(() => sections.flatMap((s) => s.rows), [sections]);
  const [sel, setSel] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const prev = useRef<Element | null>(null);

  // Açılırken odak listeye gider, kapanınca eski odak geri verilir
  useEffect(() => {
    prev.current = document.activeElement;
    listRef.current?.focus();
    return () => { (prev.current as HTMLElement | null)?.focus?.(); };
  }, []);

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>('[data-sel="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [sel]);

  const move = (d: number) => {
    if (!flat.length) return;
    let i = sel;
    for (let n = 0; n < flat.length; n++) {
      i = (i + d + flat.length) % flat.length;
      if (!flat[i].disabled) break;
    }
    setSel(i);
  };
  const activate = (i: number) => {
    const r = flat[i];
    if (r && !r.disabled) r.run();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); move(1); return; }
    if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); return; }
    if (e.key === 'Home') { e.preventDefault(); setSel(0); return; }
    if (e.key === 'End') { e.preventDefault(); setSel(flat.length - 1); return; }
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(sel); return; }
    if (e.key === 'Tab') { e.preventDefault(); move(e.shiftKey ? -1 : 1); }
  };

  let idx = -1;
  return (
    <div className="lm-backdrop fixed inset-0 z-[210] app-no-drag pointer-events-none" data-closing={closing}>
      <div
        role="dialog"
        aria-modal="false"
        aria-label={t('layoutCustomize')}
        onMouseDown={(e) => e.stopPropagation()}
        onKeyDown={onKeyDown}
        className="lm-panel float-card pointer-events-auto absolute left-1/2 -translate-x-1/2 top-10 w-[min(600px,94vw)] max-h-[calc(100vh-80px)] flex flex-col rounded-[var(--r-lg)] border border-nv-border bg-nv-side overflow-hidden text-[13px] text-zinc-200"
      >
        <div className="relative flex items-center justify-center h-10 shrink-0 border-b border-white/[0.08]">
          <span className="font-medium text-zinc-100">{t('layoutCustomize')}</span>
          <div className="absolute end-1.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
            <button type="button" onClick={onReset} title={t('layoutReset')} aria-label={t('layoutReset')} className="size-7 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press">
              <Undo2 size={15} />
            </button>
            <button type="button" onClick={onClose} title={t('layoutClose')} aria-label={t('layoutClose')} className="size-7 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press">
              <X size={16} />
            </button>
          </div>
        </div>

        <div ref={listRef} tabIndex={0} role="listbox" aria-label={t('layoutCustomize')} aria-activedescendant={`lm-${flat[sel]?.id}`} className="flex-1 min-h-0 overflow-y-auto py-1 outline-none">
          {sections.map((sec, si) => (
            <div key={sec.id} role="group" aria-label={sec.caption} className={si > 0 ? 'mt-1 pt-1 border-t border-white/[0.08]' : ''}>
              {sec.rows.map((r, ri) => {
                idx += 1;
                const i = idx;
                const on = i === sel;
                return (
                  <div
                    key={r.id}
                    id={`lm-${r.id}`}
                    role="option"
                    aria-selected={on}
                    aria-checked={r.kind === 'action' ? undefined : !!r.checked}
                    aria-disabled={r.disabled || undefined}
                    data-sel={on}
                    title={r.hint}
                    style={{ '--i': i } as React.CSSProperties}
                    onMouseMove={() => { if (!on && !r.disabled) setSel(i); }}
                    onClick={() => activate(i)}
                    className={`lm-row flex items-center gap-2 mx-1 px-2 h-8 rounded-md cursor-default ${r.disabled ? 'opacity-40' : ''} ${on ? 'bg-indigo-500/25 text-zinc-50' : ''}`}
                  >
                    <span className="w-4 shrink-0 flex items-center justify-center text-zinc-300">{r.icon}</span>
                    <span className="truncate min-w-0">{r.label}</span>
                    {r.kind !== 'action' && r.checked && <Check size={14} className="lm-check shrink-0 text-indigo-300" />}
                    <span className="flex-1" />
                    {ri === 0 && <span className="text-[11.5px] text-zinc-500 shrink-0 truncate max-w-[45%]">{sec.caption}</span>}
                    {r.shortcut && (
                      <span className="flex items-center gap-1 shrink-0 ms-2" aria-label={r.shortcut}>
                        {keys(r.shortcut).map((k, ki) => (
                          <kbd key={ki} className="px-1.5 min-w-5 h-5 inline-flex items-center justify-center rounded bg-white/10 text-[11px] text-zinc-300 font-sans">{k}</kbd>
                        ))}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
