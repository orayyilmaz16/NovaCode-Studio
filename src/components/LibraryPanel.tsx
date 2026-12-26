import React, { useCallback, useEffect, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiPreview';

// Referans kitaplık (G25): Ayarlar > Yapay zekâ. Klasör yalnız sistem diyaloğuyla seçilir; dizin bellekte, yalnız yol saklanır. Ağ yok.
type Status = { folder: string; files: number; chunks: number; truncated: boolean };
const btn = 'h-8 px-3 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[12px] motion-press disabled:opacity-40';

export const LibraryPanel: React.FC = () => {
  const api = window.electronAPI?.ai;
  const [st, setSt] = useState<Status | null>(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => { try { setSt((await api?.libraryStatus?.()) ?? null); } catch { setSt(null); } }, [api]);
  useEffect(() => { void load(); }, [load]);
  if (!api?.libraryChoose) return null;
  const choose = async () => { setBusy(true); try { setSt(await api.libraryChoose!()); } finally { setBusy(false); } };
  const clear = async () => { setBusy(true); try { setSt((await api.libraryClear?.()) ?? null); } finally { setBusy(false); } };
  return (
    <section className="mt-6 rounded-lg border border-nv-border bg-nv-side/40 px-4 py-3" aria-labelledby="lib-title" data-library-panel>
      <h3 id="lib-title" className="text-[13px] text-zinc-100">{t('libTitle')}</h3>
      <p className="mt-1 text-[12px] text-zinc-500 leading-relaxed max-w-[560px]">{t('libDesc')}</p>
      <p className="mt-2 text-[12px] text-zinc-300 break-all" dir="ltr">{st?.folder || t('libNone')}</p>
      {st?.folder && <p className="text-[11.5px] text-zinc-500">{t('libStatus').replace('{files}', String(st.files)).replace('{chunks}', String(st.chunks))}{st.truncated ? ` ${t('libTruncated')}` : ''}</p>}
      <div className="mt-2 flex gap-2">
        <button type="button" className={btn} disabled={busy} onClick={() => void choose()}>{t('libChoose')}</button>
        {st?.folder && <button type="button" className={btn} disabled={busy} onClick={() => void clear()}>{t('libClear')}</button>}
      </div>
      <p className="mt-2 text-[11px] text-zinc-500 max-w-[560px]">{t('libPrivacy')}</p>
    </section>
  );
};
