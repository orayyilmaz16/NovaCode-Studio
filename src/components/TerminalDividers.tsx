import React, { useEffect, useRef, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextTerm';
import { dividers, KEY_STEP, MIN_FRAC, resizeAt, type PaneLayout } from '../services/terminalLayout';

// Bölünmüş terminallerin ayırıcıları: fareyle sürükle, ok tuşlarıyla boyutlandır (Shift = büyük adım), çift tıkla eşitle.
// Sürükleme penceredeki pointermove/up ile izlenir (yakalama düşse de takılmaz). Maliyet: xterm yeniden boyutlandırması (yeniden akış + PTY resize) pahalıdır; sürüklerken yalnız ayırıcı çizgisi kayar,
// bölmeler bırakınca BİR KEZ boyutlanır. Klavye adımları doğrudan uygulanır (tek adım = tek yeniden boyutlandırma).
interface Props {
  layout: PaneLayout;
  /** `index`. ve sonraki bölme arasındaki sınır `delta` (toplamın kesri) kadar kaydı. */
  onResize: (index: number, delta: number) => void;
  onEqualize: () => void;
}

export const TerminalDividers: React.FC<Props> = ({ layout, onResize, onEqualize }) => {
  const root = useRef<HTMLDivElement>(null);
  const start = useRef<{ pos: number; sign: number; size: number } | null>(null);
  const [drag, setDrag] = useState<{ i: number; delta: number } | null>(null);
  const row = layout.dir === 'row';
  const isRtl = () => !!root.current && getComputedStyle(root.current).direction === 'rtl';

  const live = useRef<{ i: number; delta: number } | null>(null);
  const stop = useRef<(() => void) | null>(null);
  useEffect(() => () => stop.current?.(), []); // bileşen kalkarsa pencere dinleyicileri kalmaz

  // Sürükleme pencere düzeyinde dinlenir: işaretçi yakalama (setPointerCapture) bazı durumlarda düşer ya da hiç kurulamaz
  // (öğe yeniden kurulur, sentetik işaretçi); o zaman ayırıcı 6 px olduğundan hareket xterm'e giderdi ve sürükleme takılırdı.
  const down = (e: React.PointerEvent<HTMLDivElement>, i: number) => {
    if (e.button !== 0 || !root.current) return;
    e.preventDefault();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* yakalanamadı: pencere dinleyicileri yeter */ }
    const r = root.current.getBoundingClientRect();
    const s = { pos: row ? e.clientX : e.clientY, sign: row && isRtl() ? -1 : 1, size: Math.max(1, row ? r.width : r.height) };
    start.current = s;
    live.current = { i, delta: 0 };
    setDrag(live.current);
    stop.current?.();
    const move = (ev: PointerEvent) => {
      const want = (s.sign * ((row ? ev.clientX : ev.clientY) - s.pos)) / s.size;
      const next = resizeAt(layout, i, want); // sınırlar (en küçük pay) burada uygulanır: önizleme gerçek sonuçla aynıdır
      live.current = { i, delta: next.sizes[i] - layout.sizes[i] };
      setDrag(live.current);
    };
    const end = (ev: PointerEvent) => {
      const d = ev.type === 'pointerup' ? live.current?.delta ?? 0 : 0; // iptal: uygulanmaz
      stop.current?.();
      setDrag(null);
      if (d) onResize(i, d);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    stop.current = () => {
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end);
      start.current = null; live.current = null; stop.current = null;
    };
  };
  const key = (e: React.KeyboardEvent<HTMLDivElement>, i: number) => {
    const dec = row ? (isRtl() ? 'ArrowRight' : 'ArrowLeft') : 'ArrowUp';
    const inc = row ? (isRtl() ? 'ArrowLeft' : 'ArrowRight') : 'ArrowDown';
    if (e.key !== dec && e.key !== inc) { if (e.key === 'Enter') { e.preventDefault(); onEqualize(); } return; }
    e.preventDefault();
    onResize(i, (e.key === inc ? 1 : -1) * (e.shiftKey ? 5 : 1) * KEY_STEP);
  };

  return (
    <div ref={root} className="absolute inset-0 z-10 pointer-events-none">
      {dividers(layout).map(({ index, pos }) => {
        const live = drag?.i === index ? drag.delta * 100 : 0;
        const at = pos + live;
        const dragging = drag?.i === index;
        const pair = layout.sizes[index] + layout.sizes[index + 1];
        return (
          <div
            key={index}
            role="separator"
            tabIndex={0}
            aria-orientation={row ? 'vertical' : 'horizontal'}
            aria-label={t('tmDivider')}
            aria-valuemin={Math.round(MIN_FRAC * 100)}
            aria-valuemax={Math.round((pair - MIN_FRAC) * 100)}
            aria-valuenow={Math.round((layout.sizes[index] + (dragging ? drag.delta : 0)) * 100)}
            data-term-divider=""
            onPointerDown={(e) => down(e, index)}
            onDoubleClick={onEqualize}
            onKeyDown={(e) => key(e, index)}
            style={row ? { insetInlineStart: `calc(${at}% - 3px)`, top: 0, bottom: 0, width: 6 } : { top: `calc(${at}% - 3px)`, insetInline: 0, height: 6 }}
            className={`group absolute pointer-events-auto flex items-center justify-center touch-none outline-none ${row ? 'cursor-col-resize' : 'cursor-row-resize'}`}
          >
            <span aria-hidden className={`${row ? 'w-px h-full' : 'h-px w-full'} transition-colors duration-(--dur-fast) ease-(--ease-out-soft) group-hover:bg-indigo-400 group-focus-visible:bg-indigo-400 ${dragging ? 'bg-indigo-400' : 'bg-nv-border'}`} />
          </div>
        );
      })}
    </div>
  );
};

export default TerminalDividers;
