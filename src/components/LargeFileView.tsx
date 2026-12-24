import React, { useCallback, useEffect, useRef, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextEdNav';
import { LARGE_CHUNK, endTarget, formatBytes, jumpTarget, percentAt, prevTarget } from '../services/largeFile';

interface Page { text: string; start: number; end: number; size: number }

/**
 * Büyük dosya (≥5 MB) için salt okunur, parça parça görünüm: Monaco ve tam yükleme yok (donmaz), her seferinde en çok ~128 KB okunur.
 * Yazma/kaydetme yoktur ve metinde açıkça belirtilir. Okuma `electronAPI.readChunk` (yol doğrulamalı ana süreç IPC'si).
 * Canlı bölge: yalnız konum satırı `aria-live=polite` (role=status DEĞİL; sayfada HelpLayer canlı bölgeleri vardır).
 */
export const LargeFileView: React.FC<{ file: string; name: string }> = ({ file, name }) => {
  const [page, setPage] = useState<Page | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(true);
  const [pct, setPct] = useState('');
  const stack = useRef<number[]>([]);
  const seq = useRef(0);
  const body = useRef<HTMLPreElement>(null);

  const load = useCallback(async (offset: number, skipPartial: boolean) => {
    const my = ++seq.current;
    setBusy(true);
    try {
      const r = await window.electronAPI?.readChunk?.(file, offset, LARGE_CHUNK, { skipPartial });
      if (my !== seq.current) return;
      if (!r) setErr(t('ednLfFail'));
      else if (!r.success) setErr(r.error === 'binary-file' ? t('ednLfBinary') : r.error === 'remote' ? t('ednLfRemote') : t('ednLfFail'));
      else { setErr(''); setPage({ text: r.text, start: r.start, end: r.end, size: r.size }); body.current?.scrollTo?.(0, 0); }
    } catch { if (my === seq.current) setErr(t('ednLfFail')); }
    if (my === seq.current) setBusy(false);
  }, [file]);

  useEffect(() => { stack.current = []; setPage(null); void load(0, false); return () => { seq.current++; }; }, [file, load]);

  const size = page?.size ?? 0;
  const atStart = !page || page.start <= 0;
  const atEnd = !page || page.end >= page.size;
  const next = () => { if (!page || atEnd) return; stack.current = [...stack.current, page.start]; void load(page.end, false); };
  const prev = () => { if (!page) return; const p = prevTarget(stack.current, page.start); if (!p) return; stack.current = p.stack; void load(p.offset, p.skipPartial); };
  const start = () => { stack.current = []; void load(0, false); };
  const end = () => { const e = endTarget(size); stack.current = []; void load(e.offset, e.skipPartial); };
  const go = (e: React.FormEvent) => { e.preventDefault(); if (!size) return; const j = jumpTarget(size, Number(pct)); stack.current = []; void load(j.offset, j.skipPartial); };
  const btn = 'h-7 rounded border border-nv-border px-2 text-[12px] text-zinc-200 hover:bg-nv-hover disabled:text-zinc-600 disabled:hover:bg-transparent motion-press';

  return (
    <div className="flex h-full min-h-0 flex-col bg-nv-editor text-zinc-300">
      <div className="shrink-0 border-b border-nv-border px-3 py-2">
        <h2 className="text-[13px] font-medium text-zinc-100">{t('ednLfTitle')} <span className="ms-1 font-normal text-zinc-500" dir="ltr">{name}</span></h2>
        <p className="mt-0.5 text-[12px] text-zinc-400">{t('ednLfInfo').replace('{s}', formatBytes(size))}</p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <button className={btn} onClick={start} disabled={busy || atStart}>{t('ednLfStart')}</button>
          <button className={btn} onClick={prev} disabled={busy || atStart}>{t('ednLfPrev')}</button>
          <button className={btn} onClick={next} disabled={busy || atEnd}>{t('ednLfNext')}</button>
          <button className={btn} onClick={end} disabled={busy || atEnd}>{t('ednLfEnd')}</button>
          <form className="ms-2 flex items-center gap-1" onSubmit={go}>
            <input type="number" min={0} max={100} step={1} value={pct} onChange={(e) => setPct(e.target.value)} aria-label={t('ednLfPercent')} placeholder="%"
              className="h-7 w-16 rounded border border-nv-border bg-nv-input px-1.5 text-[12px] text-zinc-100 outline-none focus:border-indigo-500" />
            <button type="submit" className={btn} disabled={busy || !size || pct === ''}>{t('ednLfGo')}</button>
          </form>
          <span className="ms-auto text-[12px] text-zinc-400" aria-live="polite" dir="ltr">
            {page ? t('ednLfRange').replace('{a}', formatBytes(page.start)).replace('{b}', formatBytes(page.end)).replace('{c}', formatBytes(page.size)).replace('{p}', String(percentAt(page.end, page.size))) : busy ? t('ednLfLoading') : ''}
          </span>
        </div>
        {err && <p className="mt-1 text-[12px] text-amber-300">{err}</p>}
      </div>
      <pre ref={body} tabIndex={0} dir="ltr" aria-readonly="true" aria-label={t('ednLfBody')} aria-busy={busy}
        className="min-h-0 flex-1 overflow-auto p-3 font-mono text-[12px] leading-relaxed text-zinc-200 outline-none">{page?.text ?? ''}</pre>
    </div>
  );
};

export default LargeFileView;
