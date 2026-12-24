import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ChevronsLeftRight, ChevronsRightLeft, Copy, Download, FileText, PanelLeft, Rows3, Columns3 } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextViewers';
import '../i18n/uiTextViewTools';
import '../i18n/uiTextViewExtra';
import { buildExport, exportErrorKey, type ExportScope } from '../services/csvExport';
import { announce } from '../services/announcer';
import { copyViewerText } from '../services/viewerClipboard';
import { MIN_COL_W, MAX_COL_W, clampColW, columnText, rowsToDelimited } from '../services/viewerTools';
import { DELIMITERS, MAX_CSV_BYTES, detectDelimiter, filterOrder, parseDelimited, sortOrder, windowRange, type Delimiter } from '../services/csvGrid';

// CSV/TSV ızgara görüntüleyici (SALT OKUNUR): ayrıştırma ve sıralama/süzme bellekte, dosyaya hiçbir şey yazılmaz. Sanal kaydırma: yalnız görünen satırlar çizilir.
const ROW_H = 24;
const COL_W = 168;
const COL_STEP = 24;
const NUM_W = 56;
const delimName = (d: Delimiter) => (d === ',' ? t('vwDelComma') : d === ';' ? t('vwDelSemi') : d === '\t' ? t('vwDelTab') : t('vwDelPipe'));

export const CsvView: React.FC<{ text: string; name: string; onClose: () => void }> = ({ text, name, onClose }) => {
  const tooBig = text.length > MAX_CSV_BYTES;
  const [delim, setDelim] = useState<Delimiter>(() => (tooBig ? ',' : detectDelimiter(text, name)));
  const [hasHeader, setHasHeader] = useState(true);
  const [query, setQuery] = useState('');
  const [col, setCol] = useState<number | null>(null);
  const [sort, setSort] = useState<{ col: number; dir: 'asc' | 'desc' } | null>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [vh, setVh] = useState(400);
  const [colW, setColW] = useState(COL_W);
  const [freeze, setFreeze] = useState(false);
  const [sel, setSel] = useState<{ r: number; c: number } | null>(null);
  const [exp, setExp] = useState(false); // dışa aktarma paneli
  const [scope, setScope] = useState<ExportScope>('view');
  const [expBusy, setExpBusy] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  const parsed = useMemo(() => (tooBig ? { rows: [], truncated: false, cols: 0 } : parseDelimited(text, delim)), [text, delim, tooBig]);
  const header = hasHeader && parsed.rows.length ? parsed.rows[0] : null;
  const body = useMemo(() => (hasHeader ? parsed.rows.slice(1) : parsed.rows), [parsed, hasHeader]);
  const cols = parsed.cols;
  const names = useMemo(() => Array.from({ length: cols }, (_, i) => (header && header[i] !== undefined && header[i] !== '' ? header[i] : `${t('vwColumn')} ${i + 1}`)), [header, cols]);
  const order = useMemo(() => {
    const f = filterOrder(body, query, col !== null && col < cols ? col : null);
    return sort && sort.col < cols ? sortOrder(body, f, sort.col, sort.dir) : f;
  }, [body, query, col, cols, sort]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setVh(el.clientHeight));
    ro.observe(el);
    setVh(el.clientHeight);
    return () => ro.disconnect();
  }, []);
  useEffect(() => { setSel(null); }, [text, delim, hasHeader, query, col, sort]);
  useEffect(() => { setSort(null); setCol(null); box.current?.scrollTo({ top: 0 }); }, [delim, hasHeader]);
  useEffect(() => { box.current?.scrollTo({ top: 0 }); setScrollTop(0); }, [query, sort, col]);

  if (tooBig) return <Notice msg={t('vwCsvTooBig')} onClose={onClose} />;
  const { start, end } = windowRange(scrollTop, vh, ROW_H, order.length);
  const tpl = `${NUM_W}px repeat(${cols}, ${colW}px)`;
  const width = NUM_W + cols * colW;
  const stick = (c: number): React.CSSProperties | undefined => (freeze && c === 0 ? { position: 'sticky', left: NUM_W, zIndex: 1, background: 'var(--color-nv-side, #18181b)' } : undefined);
  const copy = async (text: string, okMsg: string) => announce((await copyViewerText(text)) ? okMsg : t('vtCopyFail'));
  const selCol = sel ? sel.c : col;
  // Dosyaya aktar: veri ana sürece gider (CSV metnini ve formül enjeksiyonu önlemini orası üretir); kayıt yolu yalnız kayıt diyaloğundan gelir
  const exportFile = async () => {
    const api = window.electronAPI?.viewer?.exportCsv;
    if (!api || expBusy) return;
    setExpBusy(true);
    const { columns, rows } = buildExport(body, order, names, scope);
    const r = await api(name, columns, rows, delim).catch(() => ({ ok: false as const, error: 'export' }));
    setExpBusy(false);
    if (r.ok) { setExp(false); announce(t('vxCsvSaved').replace('{n}', String(r.rows))); }
    else { const k = exportErrorKey(r.error); if (k) announce(t(k)); }
  };
  const cycle = (c: number) => setSort((s) => (!s || s.col !== c ? { col: c, dir: 'asc' } : s.dir === 'asc' ? { col: c, dir: 'desc' } : null));

  return (
    <div className="h-full flex flex-col text-[12.5px]">
      <div className="flex flex-wrap items-center gap-2 px-2 py-1.5 border-b border-nv-border">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('vwFilter')} aria-label={t('vwFilter')} spellCheck={false} className="h-7 w-48 px-2 rounded bg-nv-input text-[12px] text-zinc-100 outline-none border border-transparent focus:border-indigo-500 placeholder:text-zinc-500" />
        <select value={col === null ? '' : String(col)} onChange={(e) => setCol(e.target.value === '' ? null : Number(e.target.value))} aria-label={t('vwFilterCol')} className="h-7 max-w-40 rounded bg-nv-input px-1.5 text-[12px] text-zinc-200 outline-none">
          <option value="">{t('vwAllCols')}</option>
          {names.map((n, i) => <option key={i} value={i}>{n}</option>)}
        </select>
        <label className="flex items-center gap-1.5 text-[12px] text-zinc-400">{t('vwDelimiter')}
          <select value={delim} onChange={(e) => setDelim(e.target.value as Delimiter)} className="h-7 rounded bg-nv-input px-1.5 text-[12px] text-zinc-200 outline-none">{DELIMITERS.map((d) => <option key={d} value={d}>{delimName(d)}</option>)}</select>
        </label>
        <label className="flex items-center gap-1.5 text-[12px] text-zinc-400"><input type="checkbox" checked={hasHeader} onChange={(e) => setHasHeader(e.target.checked)} />{t('vwHeaderRow')}</label>
        <button className="icon-btn" onClick={() => setColW((w) => clampColW(w - COL_STEP))} disabled={colW <= MIN_COL_W} title={t('vtColNarrower')} aria-label={t('vtColNarrower')}><ChevronsRightLeft size={14} /></button>
        <button className="icon-btn" onClick={() => setColW((w) => clampColW(w + COL_STEP))} disabled={colW >= MAX_COL_W} title={t('vtColWider')} aria-label={t('vtColWider')}><ChevronsLeftRight size={14} /></button>
        <button className={`icon-btn ${freeze ? 'text-indigo-300' : ''}`} onClick={() => setFreeze((f) => !f)} aria-pressed={freeze} title={t('vtFreezeCol')} aria-label={t('vtFreezeCol')}><PanelLeft size={14} /></button>
        <button className="icon-btn" onClick={() => sel && void copy(body[order[sel.r]]?.[sel.c] ?? '', t('vtCopied'))} disabled={!sel} title={t('vtCopyCell')} aria-label={t('vtCopyCell')}><Copy size={14} /></button>
        <button className="icon-btn" onClick={() => selCol !== null && selCol < cols && void copy(columnText(body, order, selCol), t('vtCopied'))} disabled={selCol === null || selCol >= cols} title={t('vtCopyCol')} aria-label={t('vtCopyCol')}><Columns3 size={14} /></button>
        <button className="icon-btn" onClick={() => void copy(rowsToDelimited(order.map((r) => body[r]), header ? names : null, delim), t('vtCopiedRows').replace('{n}', String(order.length)))} disabled={!order.length} title={t('vtCopyRows')} aria-label={t('vtCopyRows')}><Rows3 size={14} /></button>
        <button className={`icon-btn ${exp ? 'text-indigo-300' : ''}`} onClick={() => setExp((v) => !v)} aria-pressed={exp} aria-expanded={exp} disabled={!cols} title={t('vxCsvExport')} aria-label={t('vxCsvExport')}><Download size={14} /></button>
        <span className="ms-auto text-[11px] text-zinc-500" aria-live="polite">{t('vwRowsOf').replace('{n}', String(order.length)).replace('{m}', String(body.length))}{parsed.truncated ? ` · ${t('vwCsvTruncated')}` : ''}</span>
        <span className="text-[11px] text-zinc-500">{t('vwReadOnly')}</span>
        <button className="icon-btn" onClick={onClose} title={t('vwBackToText')} aria-label={t('vwBackToText')}><FileText size={14} /></button>
      </div>
      {exp && (
        <div className="px-3 py-2 border-b border-nv-border text-[12px] text-zinc-300" role="group" aria-label={t('vxCsvExport')}>
          <div role="radiogroup" aria-label={t('vxCsvScopeLabel')} className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-1.5"><input type="radio" name="csv-scope" checked={scope === 'view'} onChange={() => setScope('view')} />{t('vxCsvScopeView').replace('{n}', String(order.length))}</label>
            <label className="flex items-center gap-1.5"><input type="radio" name="csv-scope" checked={scope === 'all'} onChange={() => setScope('all')} />{t('vxCsvScopeAll').replace('{n}', String(body.length))}</label>
            <button type="button" onClick={() => void exportFile()} disabled={expBusy} className="motion-press h-7 px-3 rounded-md text-[12px] bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-50">{t('vxCsvExport')}</button>
          </div>
          <p className="mt-1 text-[11px] text-zinc-500">{t('vxCsvNote')}</p>
        </div>
      )}
      {cols === 0 ? <div className="p-4 text-zinc-500">{t('vwEmpty')}</div> : (
        <div ref={box} className="flex-1 min-h-0 overflow-auto" onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)} role="grid" aria-label={name} aria-rowcount={order.length + 1} aria-colcount={cols} tabIndex={0}>
          <div style={{ width, minWidth: '100%' }}>
            <div role="row" className="sticky top-0 z-10 grid bg-nv-side border-b border-nv-border" style={{ gridTemplateColumns: tpl, height: ROW_H }}>
              <div role="columnheader" className="px-2 flex items-center text-[11px] text-zinc-500">#</div>
              {names.map((n, i) => (
                <div key={i} role="columnheader" style={stick(i)} aria-sort={sort?.col === i ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'} className="min-w-0">
                  <button type="button" onClick={() => cycle(i)} title={`${n} — ${t('vwSort')}`} className="w-full h-full px-2 flex items-center gap-1 text-left font-semibold text-zinc-300 hover:bg-white/5 min-w-0">
                    <span className="truncate">{n}</span>
                    {sort?.col === i && (sort.dir === 'asc' ? <ArrowUp size={11} className="shrink-0" /> : <ArrowDown size={11} className="shrink-0" />)}
                  </button>
                </div>
              ))}
            </div>
            <div style={{ height: order.length * ROW_H, position: 'relative' }}>
              {order.slice(start, end).map((r, k) => (
                <div key={r} role="row" aria-rowindex={start + k + 2} className="grid absolute left-0 right-0 hover:bg-white/5 border-b border-nv-border/40 font-mono text-[11.5px]" style={{ gridTemplateColumns: tpl, height: ROW_H, top: (start + k) * ROW_H }}>
                  <div role="rowheader" className="px-2 flex items-center text-zinc-600" style={freeze ? { position: 'sticky', left: 0, zIndex: 1, background: 'var(--color-nv-side, #18181b)' } : undefined}>{r + 1}</div>
                  {Array.from({ length: cols }, (_, c) => <div key={c} role="gridcell" aria-selected={sel?.r === start + k && sel.c === c} style={stick(c)} onClick={() => setSel({ r: start + k, c })} title={body[r][c] ?? ''} className={`px-2 flex items-center text-zinc-200 min-w-0 ${sel?.r === start + k && sel.c === c ? 'bg-indigo-500/20' : ''}`}><span className="truncate">{body[r][c] ?? ''}</span></div>)}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const Notice: React.FC<{ msg: string; onClose: () => void }> = ({ msg, onClose }) => (
  <div className="h-full flex flex-col items-center justify-center gap-3 p-6 text-center text-[12.5px] text-zinc-400">
    <p>{msg}</p>
    <button type="button" onClick={onClose} className="motion-press h-8 px-3 rounded-md bg-zinc-700/60 hover:bg-zinc-700 text-zinc-200">{t('vwBackToText')}</button>
  </div>
);
