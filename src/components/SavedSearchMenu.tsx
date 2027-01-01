import React, { useState } from 'react';
import { Bookmark, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextDev';
import { loadSaved, removeByName, sanitizeSaved, storeSaved, upsert, type SavedSearch } from '../services/savedSearches';

// Arama panelinde kayıtlı aramalar (GZ6): mevcut sorgu + bayrak + kapsamı adla kaydet, listeden uygula/sil. Yalnız yerelde.
const tog = 'h-6 min-w-6 px-1 flex items-center justify-center rounded text-zinc-500 hover:text-zinc-100 hover:bg-nv-hover motion-press';

export const SavedSearchMenu: React.FC<{ current: Omit<SavedSearch, 'name'>; onApply: (s: SavedSearch) => void }> = ({ current, onApply }) => {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [list, setList] = useState<SavedSearch[]>(() => loadSaved());
  const commit = (next: SavedSearch[]) => { setList(next); storeSaved(next); };
  const canSave = !!sanitizeSaved({ ...current, name: name.trim() || 'x' }) && name.trim().length > 0;
  const save = () => { if (!canSave) return; commit(upsert(list, { ...current, name: name.trim() })); setName(''); };
  return (
    <div className="relative">
      <button type="button" className={tog} onClick={() => setOpen((v) => !v)} title={t('savedSrTitle')} aria-label={t('savedSrTitle')} aria-expanded={open} aria-pressed={open}><Bookmark size={14} /></button>
      {open && (
        <div className="absolute z-30 mt-1 w-64 max-w-[80vw] rounded border border-nv-border bg-nv-side float-card p-2 text-[12px]" role="dialog" aria-label={t('savedSrTitle')}>
          <div className="flex gap-1">
            <input value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') save(); else if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } }} maxLength={40} placeholder={t('savedSrName')} aria-label={t('savedSrName')} className="flex-1 min-w-0 h-7 px-2 rounded bg-nv-input border border-nv-border text-zinc-100 outline-none focus:border-indigo-400/60" />
            <button type="button" onClick={save} disabled={!canSave} className="h-7 px-2 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 disabled:opacity-40 motion-press">{t('savedSrSave')}</button>
          </div>
          {list.length === 0
            ? <p className="mt-2 text-zinc-500 leading-snug">{t('savedSrEmpty')}</p>
            : (
              <ul className="mt-2 max-h-48 overflow-y-auto">
                {list.map((s) => (
                  <li key={s.name} className="group flex items-center gap-1 hover:bg-nv-hover rounded">
                    <button type="button" className="flex-1 min-w-0 text-start px-1.5 py-1" onClick={() => { onApply(s); setOpen(false); }} title={s.query}>
                      <span className="block truncate text-zinc-200">{s.name}</span>
                      <span className="block truncate font-mono text-[11px] text-zinc-500">{s.query}</span>
                    </button>
                    <button type="button" className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 p-1 text-zinc-500 hover:text-rose-300" onClick={() => commit(removeByName(list, s.name))} aria-label={t('savedSrDelete')} title={t('savedSrDelete')}><X size={12} /></button>
                  </li>
                ))}
              </ul>
            )}
        </div>
      )}
    </div>
  );
};
