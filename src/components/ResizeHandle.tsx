import React, { useCallback, useEffect, useRef, useState } from 'react';

interface ResizeHandleProps {
  /** horizontal: dikey çizgi, sağa/sola sürüklenir. vertical: yatay çizgi, yukarı/aşağı sürüklenir. */
  direction: 'horizontal' | 'vertical';
  /** Her harekette farkı (px) bildirir. */
  onResize: (delta: number) => void;
  title?: string;
  /** Çift tıklama / Home: varsayılan boyuta dön. */
  onReset?: () => void;
}

// Pointer olaylarıyla sürükleme. Pointer yakalandığı için fare panelin dışına çıksa da çalışır.
export const ResizeHandle: React.FC<ResizeHandleProps> = ({ direction, onResize, title, onReset }) => {
  const last = useRef<number | null>(null);
  const isH = direction === 'horizontal';
  const self = useRef<HTMLDivElement | null>(null);
  // Odaklanabilir ayırıcı (WAI-ARIA window splitter) aria-valuenow ister: önceki kardeş panelin kapsayıcıdaki payı (%), boyut değişince güncellenir.
  const [pct, setPct] = useState(50);
  const measure = useCallback(() => {
    const el = self.current, parent = el?.parentElement, prev = el?.previousElementSibling as HTMLElement | null;
    if (!el || !parent || !prev) return;
    const total = isH ? parent.clientWidth : parent.clientHeight;
    const part = isH ? prev.getBoundingClientRect().width : prev.getBoundingClientRect().height;
    if (total > 0) setPct(Math.max(0, Math.min(100, Math.round((part / total) * 100))));
  }, [isH]);
  useEffect(() => {
    measure();
    const parent = self.current?.parentElement;
    if (!parent || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(parent);
    return () => ro.disconnect();
  }, [measure]);

  return (
    <div
      ref={self}
      role="separator"
      aria-orientation={isH ? 'vertical' : 'horizontal'}
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      title={title}
      tabIndex={0}
      onDoubleClick={() => onReset?.()}
      onKeyDown={(e) => {
        // Ok tuşları 16 px (Shift: 48 px) boyutlandırır; Home varsayılana döner
        const step = e.shiftKey ? 48 : 16;
        const dec = isH ? 'ArrowLeft' : 'ArrowUp';
        const inc = isH ? 'ArrowRight' : 'ArrowDown';
        if (e.key === dec) { e.preventDefault(); onResize(-step); }
        else if (e.key === inc) { e.preventDefault(); onResize(step); }
        else if (e.key === 'Home' && onReset) { e.preventDefault(); onReset(); }
        if (typeof requestAnimationFrame === 'function') requestAnimationFrame(measure); // yeni boyut yerleşince aria-valuenow güncellenir
      }}
      onPointerDown={(e) => {
        last.current = isH ? e.clientX : e.clientY;
        e.currentTarget.setPointerCapture(e.pointerId);
        document.body.style.cursor = isH ? 'col-resize' : 'row-resize';
        document.documentElement.dataset.resizing = '1';
      }}
      onPointerMove={(e) => {
        if (last.current === null) return;
        const current = isH ? e.clientX : e.clientY;
        const delta = current - last.current;
        last.current = current;
        if (delta !== 0) onResize(delta);
      }}
      onPointerUp={(e) => {
        last.current = null;
        e.currentTarget.releasePointerCapture(e.pointerId);
        document.body.style.cursor = '';
        delete document.documentElement.dataset.resizing;
      }}
      className={`shrink-0 group relative z-10 outline-none focus-visible:[&_.resize-line]:opacity-100 ${
        isH ? 'w-1.5 cursor-col-resize' : 'h-1.5 cursor-row-resize'
      }`}
    >
      {/* İnce ortalanmış çizgi: hover'da yumuşakça belirir, sürüklerken belirginleşir */}
      <span aria-hidden className={`resize-line absolute rounded-full ${isH ? 'inset-y-2 inset-x-0 mx-auto w-0.5' : 'inset-x-2 inset-y-0 my-auto h-0.5'}`} />
    </div>
  );
};

// Sürüklerken genişlik her karede değişir; localStorage yazımı eşzamanlı ve pahalıdır. Yazım anahtar başına geciktirilir
// (son değer kazanır), okuma bekleyen değeri görür, pencere gizlenirken/kapanırken bekleyenler hemen yazılır (veri kaybı yok).
const WRITE_DELAY_MS = 250;
const pendingWrites = new Map<string, { value: number; timer: number }>();
let flushHooked = false;

function writeNow(key: string, value: number): void {
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    /* depolama kapalıysa sessizce geç */
  }
}

/** Bekleyen tüm yazımları hemen uygular (pencere gizlenirken/kapanırken ve testlerde). */
export function flushStoredNumbers(): void {
  for (const [key, p] of pendingWrites) { window.clearTimeout(p.timer); writeNow(key, p.value); }
  pendingWrites.clear();
}

/** Localstorage'da saklanan sayıyı güvenle okur; hata olursa varsayılanı döner. Bekleyen (henüz yazılmamış) değer önceliklidir. */
export function loadStoredNumber(key: string, fallback: number): number {
  const pending = pendingWrites.get(key);
  if (pending) return pending.value;
  try {
    const raw = window.localStorage.getItem(key);
    const n = raw === null ? NaN : Number(raw);
    return Number.isFinite(n) ? n : fallback;
  } catch {
    return fallback;
  }
}

export function saveStoredNumber(key: string, value: number): void {
  if (!flushHooked && typeof window !== 'undefined') {
    flushHooked = true;
    window.addEventListener('pagehide', flushStoredNumbers);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushStoredNumbers(); });
  }
  const prev = pendingWrites.get(key);
  if (prev) window.clearTimeout(prev.timer);
  const timer = window.setTimeout(() => { pendingWrites.delete(key); writeNow(key, value); }, WRITE_DELAY_MS);
  pendingWrites.set(key, { value, timer });
}

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
