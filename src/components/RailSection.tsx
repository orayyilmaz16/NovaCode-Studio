import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';

const read = (key: string, fallback: boolean) => { try { const v = localStorage.getItem(key); return v === null ? fallback : v === '1'; } catch { return fallback; } };
const write = (key: string, v: boolean) => { try { localStorage.setItem(key, v ? '1' : '0'); } catch { /* depolama kapalı */ } };

interface Props {
  title: string;
  /** Başlığın solundaki simge (vurgu renginde). */
  icon?: ReactNode;
  /** Başlığın yanındaki sayı (0 ise gizli). */
  count?: number;
  /** Açık/kapalı durumunun yerel depolamadaki anahtarı. */
  storageKey: string;
  defaultOpen?: boolean;
  /** Açıkken içeriğin en büyük yüksekliği (taşarsa kayar). */
  maxHeightClass?: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/** Sol şeritte açılır/kapanır bölüm: kapalıyken yalnız başlık satırı yer kaplar; durum kalıcıdır. */
export function RailSection({ title, icon, count = 0, storageKey, defaultOpen = true, maxHeightClass = 'max-h-56', className = '', style, children }: Props) {
  const [open, setOpen] = useState(() => read(storageKey, defaultOpen));
  const bodyId = useId();
  // Kaydırma çubuğu yükseklik animasyonu bitince açılır: açılırken taşan içerik çubuğu yanıp söndürmesin
  const [settled, setSettled] = useState(open);
  const timer = useRef(0);
  useEffect(() => {
    window.clearTimeout(timer.current);
    if (!open) { setSettled(false); return; }
    timer.current = window.setTimeout(() => setSettled(true), 300);
    return () => window.clearTimeout(timer.current);
  }, [open]);
  const toggle = () => setOpen((v) => { write(storageKey, !v); return !v; });
  return (
    <section className={`rs min-h-0 ${className}`} style={style} aria-label={title} data-open={open}>
      <button
        type="button" onClick={toggle} aria-expanded={open} aria-controls={bodyId}
        className="rs-head w-full h-9 flex items-center gap-2 ps-1.5 pe-2 rounded-[inherit] text-[12.5px] font-medium text-zinc-300 hover:text-zinc-100 motion-press"
      >
        {icon && <span className="rs-tile size-6 shrink-0 rounded-md flex items-center justify-center" aria-hidden>{icon}</span>}
        <span className="truncate">{title}</span>
        {count > 0 && <span key={count} className="rs-count shrink-0 rounded-full px-1.5 min-w-[1.25rem] text-center text-[10.5px] font-normal tabular-nums">{count}</span>}
        <ChevronRight size={13} className={`ms-auto shrink-0 text-zinc-500 rtl:-scale-x-100 transition-transform duration-(--dur-base) ease-(--ease-out-soft) ${open ? 'rotate-90 rtl:rotate-90' : ''}`} />
      </button>
      <div className="rail-collapse" data-open={open}><div id={bodyId} data-settled={settled} inert={!open} aria-hidden={!open} className={`rs-body overflow-y-auto ${maxHeightClass}`}>{children}</div></div>
    </section>
  );
}
