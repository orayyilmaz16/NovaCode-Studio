import React, { useEffect, useRef, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextDev';
import { useFocusTrap } from '../services/useFocusTrap';
import { HEX_PAGE, b64ToBytes, formatHexRows } from '../services/hexDump';

// Hex görünümü (GR7): etkin dosyanın ham baytları, salt okunur, sayfa sayfa. Dosya yalnız bu cihazda okunur; içerik ağa gitmez, düzenlenemez.
export const HexView: React.FC<{ filePath: string | null; onClose: () => void }> = ({ filePath, onClose }) => {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, true, onClose);
  const [start, setStart] = useState(0);
  const [rows, setRows] = useState<string[]>([]);
  const [size, setSize] = useState(0);
  const [err, setErr] = useState(false);
  useEffect(() => {
    const api = window.electronAPI?.readBytes;
    if (!filePath || !api) { setErr(true); return; }
    let alive = true;
    void api(filePath, start, HEX_PAGE).then((r) => {
      if (!alive) return;
      if (r.success) { setErr(false); setSize(r.size); setRows(formatHexRows(b64ToBytes(r.b64), r.start)); } else setErr(true);
    }).catch(() => { if (alive) setErr(true); });
    return () => { alive = false; };
  }, [filePath, start]);
  const name = filePath ? filePath.split(/[\\/]/).pop() : '';
  const last = Math.max(0, Math.floor((size - 1) / HEX_PAGE) * HEX_PAGE);
  const btn = 'h-7 px-2.5 rounded text-[12px] bg-zinc-800 hover:bg-zinc-700 text-zinc-200 disabled:opacity-40 disabled:hover:bg-zinc-800';
  return (
    <div className="app-no-drag fixed inset-0 z-[200] flex items-center justify-center bg-black/65 p-4 animate-editor-in">
      <div ref={ref} role="dialog" aria-modal="true" aria-label={t('hexTitle')} className="animate-dialog flex max-h-[85vh] w-[min(760px,100%)] flex-col rounded-xl border border-nv-border bg-nv-editor p-5 text-zinc-300">
        <h2 className="text-[15px] font-medium text-zinc-100">{t('hexTitle')}{name ? ` · ${name}` : ''}</h2>
        <p className="mb-3 mt-1 text-[12px] text-zinc-500">{t('hexNote')}</p>
        {err ? <p role="alert" className="text-[13px] text-amber-300">{t('hexFail')}</p> : (
          <pre dir="ltr" tabIndex={0} aria-label={t('hexTitle')} className="min-h-0 flex-1 overflow-auto rounded bg-black/30 p-3 font-mono text-[12px] leading-5 text-zinc-300 select-text">{rows.join('\n')}</pre>
        )}
        <div className="mt-3 flex items-center gap-2">
          <button type="button" className={btn} disabled={start <= 0} onClick={() => setStart(Math.max(0, start - HEX_PAGE))}>{t('hexPrev')}</button>
          <button type="button" className={btn} disabled={start >= last} onClick={() => setStart(Math.min(last, start + HEX_PAGE))}>{t('hexNext')}</button>
          <span className="text-[12px] text-zinc-500" dir="ltr">{size > 0 ? `${start.toString(16)} / ${size.toString(16)} (hex)` : ''}</span>
          <button type="button" className={`${btn} ms-auto`} onClick={onClose}>{t('hexClose')}</button>
        </div>
      </div>
    </div>
  );
};
