import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';

// Kenar çubuğu için ortak açılır/kapanır bölüm: yumuşak yükseklik geçişi, kapalıyken odaklanamaz (inert), durum yerelde hatırlanır.
// Eylem düğmeleri üzerine gelince ya da klavye odağı bölümdeyken görünür (dokunmatik/klavye için erişilebilir).
// Genişliğe duyarlılık: başlık metni kırpılır, sayaç ve eylemler asla taşmaz; kapsayıcı genişliği panellerin `@container/sp` değerinden gelir.

const KEY = 'nova.sidebar.sections.v1';
type Store = Record<string, boolean>;
const read = (): Store => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '{}');
    return v && typeof v === 'object' ? (v as Store) : {};
  } catch { return {}; }
};
const write = (id: string, open: boolean) => {
  try {
    const s = read();
    s[id] = open;
    const keys = Object.keys(s);
    if (keys.length > 60) delete s[keys[0]];
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch { /* kota/özel mod */ }
};
/** Kayıtlı durum varsa o, yoksa varsayılan. */
export const loadSectionOpen = (id: string, fallback: boolean): boolean => {
  const v = read()[id];
  return typeof v === 'boolean' ? v : fallback;
};

interface Props {
  /** Kalıcılık anahtarı (panel.bölüm). */
  id: string;
  title: string;
  count?: number;
  defaultOpen?: boolean;
  actions?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

export const SidebarSection: React.FC<Props> = ({ id, title, count, defaultOpen = true, actions, className = '', children }) => {
  const [open, setOpen] = useState(() => loadSectionOpen(id, defaultOpen));
  const toggle = () => setOpen((v) => { write(id, !v); return !v; });
  return (
    <section className={`min-w-0 ${className}`} aria-label={title}>
      <div className="group/sec flex items-center h-6 pe-1.5 min-w-0">
        <button
          onClick={toggle}
          aria-expanded={open}
          className="flex-1 min-w-0 h-full flex items-center gap-1 ps-1 text-start text-[11px] font-semibold uppercase tracking-wide text-zinc-400 rounded-(--r-md) motion-press hover:text-zinc-200 hover:bg-nv-hover/60"
        >
          <ChevronRight size={13} className={`shrink-0 text-zinc-500 transition-transform duration-(--dur-base) ease-(--ease-out-soft) ${open ? 'rotate-90' : ''}`} />
          <span className="truncate min-w-0">{title}</span>
          {count !== undefined && count > 0 && <span className="shrink-0 px-1.5 rounded-full bg-indigo-500/25 text-indigo-300 text-[10px] font-medium normal-case tracking-normal">{count}</span>}
        </button>
        {actions && <span className="shrink-0 flex items-center opacity-0 group-hover/sec:opacity-100 group-focus-within/sec:opacity-100 transition-opacity duration-(--dur-fast)">{actions}</span>}
      </div>
      <div
        inert={!open}
        aria-hidden={!open}
        style={{ display: 'grid', gridTemplateRows: open ? '1fr' : '0fr', opacity: open ? 1 : 0, transition: 'grid-template-rows var(--dur-slow) var(--ease-out-soft), opacity var(--dur-base) ease' }}
      >
        <div className="min-h-0 overflow-hidden">{children}</div>
      </div>
    </section>
  );
};
