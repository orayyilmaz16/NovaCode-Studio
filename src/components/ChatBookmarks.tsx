import React, { useEffect, useRef, useState } from 'react';
import { Bookmark } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAi';
import type { BookmarkItem } from '../services/chatBookmarks';

/** Başlıkta yer imi listesi (G47): sohbette işaretli iletiler; tıklayınca o iletiye kaydırır. İşaret yoksa görünmez. */
export const ChatBookmarks: React.FC<{ items: BookmarkItem[]; onGo: (id: string) => void; className?: string }> = ({ items, onGo, className = '' }) => {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', off); document.addEventListener('keydown', key);
    return () => { document.removeEventListener('mousedown', off); document.removeEventListener('keydown', key); };
  }, [open]);
  if (!items.length) return null;
  return (
    <div ref={box} className="relative" data-chat-bookmarks>
      <button type="button" className={className} onClick={() => setOpen((o) => !o)} title={t('aiBookmarks')} aria-label={`${t('aiBookmarks')} (${items.length})`} aria-expanded={open}><Bookmark size={14} className="text-indigo-300" /></button>
      {open && (
        <ul role="menu" className="absolute end-0 top-full mt-1 z-30 w-64 max-h-64 overflow-auto rounded-md border border-zinc-700 bg-zinc-900 py-1 text-[12px] shadow-(--float-shadow)">
          {items.map((b) => (
            <li key={b.id} role="none"><button type="button" role="menuitem" className="w-full text-start px-2.5 py-1 hover:bg-white/[0.06] truncate text-zinc-200" onClick={() => { setOpen(false); onGo(b.id); }}><span className="text-zinc-500">{b.role === 'user' ? '›' : '‹'} </span>{b.label}</button></li>
          ))}
        </ul>
      )}
    </div>
  );
};
