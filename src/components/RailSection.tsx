import { useId, useState, type CSSProperties, type ReactNode } from 'react';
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
  const toggle = () => setOpen((v) => { write(storageKey, !v); return !v; });
  return (
    <section className={`min-h-0 ${className}`} style={style} aria-label={title}>
      <button
        type="button" onClick={toggle} aria-expanded={open} aria-controls={bodyId}
        className="w-full h-8 flex items-center gap-2 px-2 rounded-lg text-[12.5px] font-medium text-zinc-300 hover:text-zinc-100 hover:bg-white/[0.06] motion-press"
      >
        {icon && <span className="shrink-0 text-indigo-300" aria-hidden>{icon}</span>}
        <span className="truncate">{title}</span>
        {count > 0 && <span className="shrink-0 rounded-full bg-indigo-500/20 px-1.5 text-[10.5px] font-normal text-indigo-100">{count}</span>}
        <ChevronRight size={13} className={`ms-auto shrink-0 text-zinc-500 rtl:-scale-x-100 transition-transform duration-(--dur-base) ease-(--ease-out-soft) ${open ? 'rotate-90 rtl:rotate-90' : ''}`} />
      </button>
      <div className="rail-collapse" data-open={open}><div id={bodyId} inert={!open} aria-hidden={!open} className={`mt-0.5 overflow-y-auto ${maxHeightClass}`}>{children}</div></div>
    </section>
  );
}
