import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, ChevronRight, FolderOpen, Monitor, Server } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAi';
import { getRecentFolders, type RecentFolder } from '../services/recentFolders';

interface Props {
  rootPath?: string | null;
  onPickFolder: () => void;
  onOpenRecent: (path: string) => void;
  onOpenRemote?: () => void;
}

const trimEnd = (p: string) => p.replace(/[\\/]+$/, '');
const baseName = (p: string) => trimEnd(p).split(/[\\/]/).pop() || p;
const same = (a: string, b: string) => trimEnd(a).toLowerCase() === trimEnd(b).toLowerCase();

/** Sohbet kutusunun üstündeki konum sekmesi: "Bu bilgisayar / klasör". Tıklayınca klasör seç, son klasörler ve SSH menüsü açılır. */
export const LocationPicker: React.FC<Props> = ({ rootPath, onPickFolder, onOpenRecent, onOpenRemote }) => {
  const [open, setOpen] = useState(false);
  const [recent, setRecent] = useState<RecentFolder[]>([]);
  const wrap = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    void getRecentFolders(true).then((l) => { if (alive) setRecent(l); });
    first.current?.focus();
    const down = (e: MouseEvent) => { if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } };
    document.addEventListener('mousedown', down);
    document.addEventListener('keydown', key, true);
    return () => { alive = false; document.removeEventListener('mousedown', down); document.removeEventListener('keydown', key, true); };
  }, [open]);

  const pick = useCallback((fn: () => void) => { setOpen(false); fn(); }, []);
  const others = recent.filter((r) => !rootPath || !same(r.path, rootPath)).slice(0, 5);
  const item = 'w-full flex items-center gap-2 px-2.5 h-8 text-start text-[12px] text-zinc-300 hover:bg-white/[0.07] focus-visible:bg-white/[0.07] outline-none min-w-0';

  return (
    <div ref={wrap} className="relative mb-[-1px] ms-2 inline-block max-w-[calc(100%-1rem)]">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu" aria-expanded={open} title={rootPath || t('aiLocPick')}
        className="inline-flex max-w-full items-center gap-3 rounded-t-lg border border-b-0 border-zinc-700/80 bg-nv-input/50 px-3 h-8 text-[12px] text-zinc-400 hover:text-zinc-200 motion-press"
      >
        <span className="inline-flex items-center gap-1.5 shrink-0"><Monitor size={13} />{t('aiThisComputer')}</span>
        <span className="inline-flex items-center gap-1.5 min-w-0"><FolderOpen size={13} className="shrink-0" /><span className="truncate">{rootPath ? baseName(rootPath) : t('aiLocNone')}</span></span>
        <ChevronRight size={13} className={`shrink-0 transition-transform ${open ? 'rotate-90' : ''}`} />
      </button>
      {open && (
        <div role="menu" className="absolute start-0 bottom-full mb-1 z-40 w-[min(300px,calc(100vw-2rem))] rounded-lg border border-zinc-700 bg-zinc-900 float-card overflow-hidden py-1">
          {rootPath && (
            <div className="flex items-center gap-2 px-2.5 h-8 text-[12px] text-zinc-100 min-w-0" role="presentation" title={rootPath}>
              <Check size={13} className="shrink-0 text-indigo-300" /><span className="truncate">{baseName(rootPath)}</span>
            </div>
          )}
          {others.length > 0 && <div className="px-2.5 pt-1.5 pb-0.5 text-[10.5px] uppercase tracking-wide text-zinc-500" role="presentation">{t('aiLocRecent')}</div>}
          {others.map((r) => (
            <button key={r.path} type="button" role="menuitem" title={r.path} className={item} onClick={() => pick(() => onOpenRecent(r.path))}>
              <FolderOpen size={13} className="shrink-0 text-zinc-500" /><span className="truncate">{r.name}</span>
            </button>
          ))}
          {(rootPath || others.length > 0) && <div className="my-1 border-t border-zinc-800" role="separator" />}
          <button ref={first} type="button" role="menuitem" className={item} onClick={() => pick(onPickFolder)}>
            <FolderOpen size={13} className="shrink-0 text-zinc-500" />{t('aiLocPick')}
          </button>
          {onOpenRemote && (
            <button type="button" role="menuitem" className={item} onClick={() => pick(onOpenRemote)}>
              <Server size={13} className="shrink-0 text-zinc-500" />{t('aiLocRemote')}
            </button>
          )}
        </div>
      )}
    </div>
  );
};
