import React, { useRef, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextTerm';
import { dividers, KEY_STEP, MIN_FRAC, resizeAt, type PaneLayout } from '../services/terminalLayout';

// Bölünmüş terminallerin ayırıcıları: fareyle sürükle, ok tuşlarıyla boyutlandır (Shift = büyük adım), çift tıkla eşitle.
// Maliyet: xterm yeniden boyutlandırması (yeniden akış + PTY resize) pahalıdır; sürüklerken yalnız ayırıcı çizgisi kayar,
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

  const down = (e: React.PointerEvent<HTMLDivElement>, i: number) => {
    if (e.button !== 0 || !root.current) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const r = root.current.getBoundingClientRect();
    start.current = { pos: row ? e.clientX : e.clientY, sign: row && isRtl() ? -1 : 1, size: Math.max(1, row ? r.width : r.height) };
    setDrag({ i, delta: 0 });
  };
  const move = (e: React.PointerEvent<HTMLDivElement>, i: number) => {
    const s = start.current;
    if (!s) return;
    const want = (s.sign * ((row ? e.clientX : e.clientY) - s.pos)) / s.size;
    const next = resizeAt(layout, i, want); // sınırlar (en küçük pay) burada uygulanır: önizleme gerçek sonuçla aynıdır
    setDrag({ i, delta: next.sizes[i] - layout.sizes[i] });
  };
  const up = (e: React.PointerEvent<HTMLDivElement>, i: number) => {
    if (!start.current) return;
    start.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    const d = drag?.i === i ? drag.delta : 0;
    setDrag(null);
    if (d) onResize(i, d);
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
            onPointerMove={(e) => move(e, index)}
            onPointerUp={(e) => up(e, index)}
            onPointerCancel={() => { start.current = null; setDrag(null); }}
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
