import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';

const CHAT_MIN = 300; // sohbet sütunu bunun altına sıkıştırılmaz (09.12.2026: 360 → 300, görüntüleyiciye daha çok yer)
const STEP = 24;

interface Opts {
  storageKey: string;
  min: number;
  /** Mutlak üst sınır (px); gövdede sohbete bırakılan yerle birlikte daha küçük olan geçerli. */
  cap: number;
  /** Yan panellerin yer aldığı gövde (flex satırı). */
  bodyRef: RefObject<HTMLElement | null>;
}

const read = (k: string, min: number) => { try { const n = Number(localStorage.getItem(k)); return n >= min ? n : null; } catch { return null; } };

/**
 * Yan panel genişliği: sol kenar tutamağıyla sürükleme, ←/→ tuşları, çift tıkla sıfırlama; px olarak saklanır.
 * Üst sınır = min(cap, gövde − diğer sütunlar − sohbet asgarisi); pencere küçülünce gösterilen genişlik de sınırlanır.
 */
export function useResizableWidth({ storageKey, min, cap, bodyRef }: Opts) {
  const [stored, setStored] = useState<number | null>(() => read(storageKey, min));
  const [drag, setDrag] = useState(false);
  const [max, setMax] = useState(cap);
  const ref = useRef<HTMLElement | null>(null); // sütunun kendisi (ilk ebeveyni aside)

  const measure = () => {
    const body = bodyRef.current;
    const me = ref.current;
    if (!body || !me) return;
    // Kardeşler sütunun KENDİ satırındadır (sohbet + paneller); gövdenin doğrudan çocukları sayılırsa tüm satır "diğer sütun" sanılıp üst sınır asgariye çöker
    const row = me.parentElement ?? body;
    let others = 0;
    for (const c of Array.from(row.children) as HTMLElement[]) {
      if (c === me || c.tagName === 'MAIN') continue;
      const cs = getComputedStyle(c);
      if (cs.position === 'absolute') continue;
      others += c.getBoundingClientRect().width + parseFloat(cs.marginInlineStart || '0') + parseFloat(cs.marginInlineEnd || '0');
    }
    const meCs = getComputedStyle(me);
    const next = Math.max(min, Math.min(cap, Math.floor(row.clientWidth - others - CHAT_MIN - parseFloat(meCs.marginInlineStart || '0'))));
    setMax((m) => (m === next ? m : next));
  };
  useEffect(() => {
    measure();
    const body = bodyRef.current;
    if (!body) return;
    const ro = new ResizeObserver(measure);
    ro.observe(body);
    return () => ro.disconnect();
  });

  const clamp = (n: number) => Math.round(Math.max(min, Math.min(n, max)));
  const width = stored === null ? null : clamp(stored);
  const persist = (n: number | null) => { try { if (n === null) localStorage.removeItem(storageKey); else localStorage.setItem(storageKey, String(n)); } catch { /* depolama kapalı */ } };
  const reset = () => { setStored(null); persist(null); };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const el = e.currentTarget;
    const col = el.closest('aside') as HTMLElement | null;
    ref.current = col;
    measure();
    const rtl = getComputedStyle(el).direction === 'rtl';
    const startX = e.clientX;
    const startW = col?.getBoundingClientRect().width ?? min;
    el.setPointerCapture(e.pointerId);
    setDrag(true);
    let last = startW;
    const move = (ev: globalThis.PointerEvent) => { last = clamp(startW + (rtl ? ev.clientX - startX : startX - ev.clientX)); setStored(last); };
    const end = () => {
      el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', end); el.removeEventListener('pointercancel', end);
      setDrag(false); persist(last);
    };
    el.addEventListener('pointermove', move); el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Home') { e.preventDefault(); reset(); return; }
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const col = e.currentTarget.closest('aside') as HTMLElement | null;
    const cur = width ?? col?.getBoundingClientRect().width ?? min;
    const grow = (e.key === 'ArrowLeft') !== (getComputedStyle(e.currentTarget).direction === 'rtl');
    const n = clamp(cur + (grow ? STEP : -STEP));
    setStored(n); persist(n);
  };

  return {
    width, drag, min, max, reset,
    /** Sütun öğesini ölçüm için bağlar (aside ref). */
    bind: (el: HTMLElement | null) => { ref.current = el; },
    gripProps: { onPointerDown, onKeyDown, onDoubleClick: reset, 'aria-valuemin': min, 'aria-valuemax': max, 'aria-valuenow': width ?? undefined },
  };
}
