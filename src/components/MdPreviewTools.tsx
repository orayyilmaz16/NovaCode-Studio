import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link2, List } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiTools';
import { onEditorScroll } from '../services/editorBridge';
import { extractHeadings, outlineDepths, readMdSync, scrollTopForLine, writeMdSync } from '../services/mdOutline';

// Markdown önizleme araçları: içindekiler (başlık listesi) ve editörle eşzamanlı kaydırma. Her şey cihaz içindedir.
// Başlık/satır işaretleri Markdown.tsx'ten gelir (data-md-h, data-md-line); mantık mdOutline.ts'te.

/** Editör kaydırınca önizleme kökünü karşılık gelen konuma getirir (tek yönlü: editör → önizleme, döngü yok). */
export function useMdScrollSync(rootRef: React.RefObject<HTMLElement | null>, on: boolean): void {
  useEffect(() => {
    if (!on) return;
    let raf = 0;
    let last: { line: number; atEnd: boolean } | null = null;
    const apply = () => {
      raf = 0;
      const root = rootRef.current;
      if (!root || !last) return;
      if (last.atEnd && last.line > 1) { root.scrollTop = root.scrollHeight; return; }
      const base = root.getBoundingClientRect().top - root.scrollTop;
      const marks = Array.from(root.querySelectorAll<HTMLElement>('[data-md-line]')).map((el) => ({ line: Number(el.dataset.mdLine), top: el.getBoundingClientRect().top - base }));
      root.scrollTop = scrollTopForLine(marks, last.line);
    };
    const off = onEditorScroll((i) => { last = i; if (!raf) raf = requestAnimationFrame(apply); });
    return () => { off(); if (raf) cancelAnimationFrame(raf); };
  }, [rootRef, on]);
}

interface Props {
  source: string;
  rootRef: React.RefObject<HTMLElement | null>;
  sync: boolean;
  onSync: (on: boolean) => void;
  btnClass: string;
}

export const MdPreviewTools: React.FC<Props> = ({ source, rootRef, sync, onSync, btnClass }) => {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const heads = useMemo(() => (open ? extractHeadings(source) : []), [open, source]);
  const depths = useMemo(() => outlineDepths(heads), [heads]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey, true);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey, true); };
  }, [open]);
  const go = (index: number) => {
    rootRef.current?.querySelector<HTMLElement>(`[data-md-h="${index}"]`)?.scrollIntoView({ block: 'start' });
    setOpen(false);
  };
  return (
    <div ref={box} className="relative shrink-0 flex items-center">
      <button type="button" className={`${btnClass} ${sync ? 'text-zinc-100! bg-nv-hover' : ''}`} aria-pressed={sync} onClick={() => { writeMdSync(!sync); onSync(!sync); }} title={t('sxSyncScroll')} aria-label={t('sxSyncScroll')}><Link2 size={14} /></button>
      <button type="button" className={`${btnClass} ${open ? 'text-zinc-100! bg-nv-hover' : ''}`} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)} title={t('sxToc')} aria-label={t('sxToc')}><List size={14} /></button>
      {open && (
        <div role="listbox" aria-label={t('sxToc')} className="aw-pop float-card absolute end-0 top-full mt-1.5 z-50 w-64 max-w-[80vw] max-h-72 overflow-y-auto rounded-[var(--r-lg)] border border-nv-border bg-nv-side py-1 text-[12.5px]">
          {heads.length === 0 ? (
            <div className="px-3 py-2 text-zinc-500">{t('sxTocEmpty')}</div>
          ) : heads.map((h, i) => (
            <button key={h.index} type="button" role="option" aria-selected={false} onClick={() => go(h.index)} style={{ paddingInlineStart: 12 + depths[i] * 12 }}
              className={`block w-full text-start pe-3 py-1 truncate hover:bg-nv-hover motion-press ${h.level <= 2 ? 'text-zinc-100' : 'text-zinc-400'}`} title={h.text}>{h.text}</button>
          ))}
        </div>
      )}
    </div>
  );
};

export { readMdSync };
