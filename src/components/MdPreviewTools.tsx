import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link2, List } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiTools';
import { onEditorScroll, scrollEditorToLine } from '../services/editorBridge';
import { extractHeadings, lineForScrollTop, mdScrollGuard, outlineDepths, readMdSync, scrollTopForLine, writeMdSync } from '../services/mdOutline';

// Markdown önizleme araçları: içindekiler (başlık listesi) ve editörle çift yönlü eşzamanlı kaydırma. Her şey cihaz içindedir.
// Başlık/satır işaretleri Markdown.tsx'ten gelir (data-md-h, data-md-line); mantık mdOutline.ts'te.

/**
 * Editör ile önizleme birlikte kayar (çift yönlü). Editör → önizleme: üstteki kaynak satırının bloğu görünür olur. Önizleme → editör:
 * önizlemede üstte görünen blokun kaynak satırı editörün en üstüne getirilir. Döngüyü `mdScrollGuard` keser: programatik kaydırılan
 * taraftaki olay yankı sayılıp karşıya geri yansıtılmaz (kullanıcı kaydırması etkilenmez).
 */
export function useMdScrollSync(rootRef: React.RefObject<HTMLElement | null>, on: boolean): void {
  useEffect(() => {
    if (!on) return;
    const root = rootRef.current;
    let raf = 0;
    let rafBack = 0;
    let last: { line: number; atEnd: boolean } | null = null;
    const marksOf = (el: HTMLElement) => {
      const base = el.getBoundingClientRect().top - el.scrollTop;
      return Array.from(el.querySelectorAll<HTMLElement>('[data-md-line]')).map((m) => ({ line: Number(m.dataset.mdLine), top: m.getBoundingClientRect().top - base }));
    };
    const apply = () => {
      raf = 0;
      const el = rootRef.current;
      if (!el || !last) return;
      mdScrollGuard.mark('preview', performance.now());
      if (last.atEnd && last.line > 1) { el.scrollTop = el.scrollHeight; return; }
      el.scrollTop = scrollTopForLine(marksOf(el), last.line);
    };
    const off = onEditorScroll((i) => {
      if (mdScrollGuard.isEcho('editor', performance.now())) return; // önizlemenin tetiklediği editör kaydırması: geri yansıtma
      last = i;
      if (!raf) raf = requestAnimationFrame(apply);
    });
    const back = () => {
      rafBack = 0;
      const el = rootRef.current;
      if (!el || mdScrollGuard.isEcho('preview', performance.now())) return; // editörün tetiklediği önizleme kaydırması: geri yansıtma
      const atEnd = el.scrollHeight - el.scrollTop - el.clientHeight < 2 && el.scrollTop > 0;
      const line = lineForScrollTop(marksOf(el), el.scrollTop);
      mdScrollGuard.mark('editor', performance.now());
      if (!scrollEditorToLine(line, atEnd)) mdScrollGuard.mark('editor', 0);
    };
    const onScroll = () => { if (!rafBack) rafBack = requestAnimationFrame(back); };
    root?.addEventListener('scroll', onScroll, { passive: true });
    return () => { off(); root?.removeEventListener('scroll', onScroll); if (raf) cancelAnimationFrame(raf); if (rafBack) cancelAnimationFrame(rafBack); };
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
