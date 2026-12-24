import React, { useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextGitHist';
import type { GitLogFilter, GitRefs } from '../types';

// Geçmiş süzgeci: dal/etiket seçimi + commit arama (mesaj, yazar, karma). Arama 350 ms sessizlikten sonra gider; sorgu ana süreçte
// doğrulanır (≤100 karakter, denetim karakteri yok) ve yalnız yerel git'e argüman olarak geçer. Hiçbir şey cihazdan çıkmaz.
interface Props {
  repo: string;
  value: GitLogFilter;
  onChange: (v: GitLogFilter) => void;
  /** Süzgeç etkinken gösterilen sonuç sayısı ve hata durumu (canlı bölgede duyurulur). */
  resultCount: number | null;
  error: boolean;
}

const field = 'min-w-0 bg-nv-editor border border-zinc-700/80 rounded px-1.5 py-1 text-[11.5px] text-zinc-200 outline-none focus:border-indigo-500';

export const GitHistoryFilter: React.FC<Props> = ({ repo, value, onChange, resultCount, error }) => {
  const [text, setText] = useState(value.query ?? '');
  const [refs, setRefs] = useState<GitRefs | null>(null);
  const valueRef = useRef(value);
  valueRef.current = value;
  const emit = useRef(onChange);
  emit.current = onChange;

  useEffect(() => {
    let live = true;
    void window.electronAPI?.gitRefs?.(repo).then((r) => { if (live && r.success) setRefs(r); });
    return () => { live = false; };
  }, [repo]);

  // Yazma durunca (350 ms) süzgeç güncellenir
  useEffect(() => {
    const q = text.trim();
    if (q === (valueRef.current.query ?? '')) return;
    const id = window.setTimeout(() => emit.current({ ...valueRef.current, query: q || undefined }), 350);
    return () => window.clearTimeout(id);
  }, [text]);

  const active = !!(value.ref || value.query);
  return (
    <div className="px-1 pb-1.5 space-y-1">
      <div className="flex items-center gap-1">
        <div className="relative flex-1 min-w-0">
          <Search size={12} aria-hidden className="pointer-events-none absolute start-1.5 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            role="searchbox"
            value={text}
            maxLength={100}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Escape') { setText(''); emit.current({ ...value, query: undefined }); } }}
            placeholder={t('ghxSearchPh')}
            aria-label={t('ghxSearchLabel')}
            className={`${field} w-full ps-6 pe-6`}
          />
          {text && (
            <button type="button" aria-label={t('ghxClearSearch')} title={t('ghxClearSearch')} onClick={() => { setText(''); emit.current({ ...value, query: undefined }); }}
              className="absolute end-1 top-1/2 -translate-y-1/2 p-0.5 rounded text-zinc-500 hover:text-zinc-100"><X size={11} /></button>
          )}
        </div>
        <select value={value.ref ?? ''} onChange={(e) => onChange({ ...value, ref: e.target.value || undefined })} aria-label={t('ghxRefLabel')} title={t('ghxRefLabel')} className={`${field} max-w-[42%]`}>
          <option value="">{t('ghxRefDefault')}</option>
          {refs && refs.local.length > 0 && <optgroup label={t('ghxRefBranches')}>{refs.local.map((r) => <option key={`l:${r.name}`} value={r.name}>{r.name}</option>)}</optgroup>}
          {refs && refs.remote.length > 0 && <optgroup label={t('ghxRefRemotes')}>{refs.remote.map((r) => <option key={`r:${r.name}`} value={r.name}>{r.name}</option>)}</optgroup>}
          {refs && refs.tags.length > 0 && <optgroup label={t('ghxRefTags')}>{refs.tags.map((r) => <option key={`t:${r.name}`} value={r.name}>{r.name}</option>)}</optgroup>}
        </select>
      </div>
      <div aria-live="polite" className="min-h-[14px] text-[10.5px] text-zinc-500">
        {error ? <span className="text-rose-300">{t('ghxFilterErr')}</span> : active && resultCount !== null ? (resultCount === 0 ? t('ghxNoMatch') : t('ghxResults').replace('{n}', String(resultCount))) : ''}
      </div>
    </div>
  );
};
