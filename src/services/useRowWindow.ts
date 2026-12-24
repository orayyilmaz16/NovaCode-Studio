import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { quantize, visibleRange, VIRTUAL_MIN, type WindowRange } from './gitVirtual';

// Sanallaştırılmış liste için DOM köprüsü: en yakın kaydırılabilir üst öğeyi bulur, görünür aralığı izler, açık satırın ek yüksekliğini ölçer.
// Veri ağa gitmez; yalnız ölçüm okur. Kapalıyken (küçük liste) hiçbir dinleyici kurmaz.
function scrollParent(el: HTMLElement | null): HTMLElement | null {
  for (let p = el?.parentElement ?? null; p; p = p.parentElement) {
    const oy = getComputedStyle(p).overflowY;
    if (oy === 'auto' || oy === 'scroll' || oy === 'overlay') return p;
  }
  return null;
}

export function useRowWindow(opts: { count: number; rowH: number; openIndex: number }) {
  const { count, rowH, openIndex } = opts;
  const enabled = count > VIRTUAL_MIN;
  const listRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ offset: 0, viewH: 900 });
  const [extra, setExtra] = useState(0);

  useEffect(() => {
    const el = listRef.current;
    if (!enabled || !el) return;
    const sp = scrollParent(el);
    const target: HTMLElement | Window = sp ?? window;
    let raf = 0;
    const read = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const top = sp ? sp.getBoundingClientRect().top : 0;
      const viewH = sp ? sp.clientHeight : window.innerHeight;
      const offset = quantize(top - rect.top, Math.max(1, Math.floor(rowH / 2)));
      setView((v) => (v.offset === offset && v.viewH === viewH ? v : { offset, viewH }));
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    target.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null;
    if (ro) { ro.observe(el); if (sp) ro.observe(sp); }
    return () => {
      if (raf) cancelAnimationFrame(raf);
      target.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      ro?.disconnect();
    };
  }, [enabled, rowH]);

  // Açık commit kapanınca ek yükseklik sıfırlanır; açıkken ölçüm `measureOpen` ile gelir.
  useEffect(() => { if (openIndex < 0) setExtra(0); }, [openIndex]);
  const roRef = useRef<ResizeObserver | null>(null);
  const measureOpen = useCallback((el: HTMLElement | null) => {
    roRef.current?.disconnect();
    roRef.current = null;
    if (!el) return; // satır görünür alandan çıktı: son ölçüm korunur
    const set = () => setExtra((v) => { const h = Math.round(el.offsetHeight); return Math.abs(h - v) < 1 ? v : h; });
    set();
    if (typeof ResizeObserver !== 'undefined') { roRef.current = new ResizeObserver(set); roRef.current.observe(el); }
  }, []);
  useEffect(() => () => roRef.current?.disconnect(), []);

  const range: WindowRange = useMemo(
    () => (enabled ? visibleRange({ ...view, count, rowH, openIndex, openExtra: extra }) : { start: 0, end: count, before: 0, after: 0 }),
    [enabled, view, count, rowH, openIndex, extra]
  );
  return { listRef, range, enabled, measureOpen };
}
