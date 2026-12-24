import React, { useCallback, useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Braces, ChevronLeft, ChevronRight, Clipboard, Download, Filter, History, Play, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextDb';
import '../i18n/uiTextDataTools';
import '../i18n/uiTextViewers';
import '../i18n/uiTextViewExtra';
import { addHistory, clearHistory, getHistory } from '../services/dbHistory';
import { DB_DELIMITERS, DEFAULT_PAGE_SIZE, MAX_FILTER_CHARS, PAGE_SIZES, browseQuery, countQuery, nextSort, orderedQuery, pageCount, type BrowseState, type DbDelimiter } from '../services/dbBrowse';

// SQLite görüntüleyici (.db/.sqlite/.sqlite3/.db3): salt okunur. Sorgular ana süreçte ayrı süreçte koşar (electron/workspace/sqlite.cjs).
// Tablo gezinme: sayfalama (LIMIT/OFFSET) + sütun sıralama + şema (CREATE) görünümü; tanımlayıcılar alıntılanır, sütun adı tablonun gerçek sütunlarıyla sınanır.
type Tables = { name: string; type: string; sql?: string; columns: { name: string; type: string; pk: boolean }[] }[];
type Result = { columns: string[]; rows: unknown[][]; truncated: boolean };

const errText = (code: string, message?: string) => {
  const k = `dbErr_${code}`;
  const s = t(k as never);
  const base = s === k ? t('dbErr_sql') : s;
  return code === 'sql' && message ? `${base}: ${message}` : base;
};
const show = (v: unknown) => (v === null || v === undefined ? 'NULL' : String(v));
const delimName = (d: DbDelimiter) => (d === ',' ? t('vwDelComma') : d === ';' ? t('vwDelSemi') : d === '\t' ? t('vwDelTab') : t('vwDelPipe'));

export const DbView: React.FC<{ file: string }> = ({ file }) => {
  const api = window.electronAPI?.sqlite;
  const [tables, setTables] = useState<Tables>([]);
  const [sql, setSql] = useState('');
  const [res, setRes] = useState<Result | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [ran, setRan] = useState(''); // sonuç tablosunu üreten sorgu (dışa aktarma bunu yeniden çalıştırır)
  const [ranParams, setRanParams] = useState<string[]>([]); // o sorguya bağlanan parametreler (sütun süzgeci)
  const [ftext, setFtext] = useState(''); // süzgeç kutusundaki metin (Enter ile uygulanır)
  const [fsel, setFsel] = useState(''); // süzülecek sütun ('' = tablonun ilk sütunu)
  const [hist, setHist] = useState<string[]>(() => getHistory(file));
  const [showHist, setShowHist] = useState(false);
  const [note, setNote] = useState('');
  const [browse, setBrowse] = useState<BrowseState | null>(null); // null = özel sorgu kipi
  const [total, setTotal] = useState<number | null>(null);
  const [tab, setTab] = useState<'data' | 'schema'>('data');
  const [delim, setDelim] = useState<DbDelimiter>(',');

  const run = useCallback(async (q: string, keepBrowse = false, params: string[] = []) => {
    if (!api || !q.trim()) return;
    setBusy(true);
    setError('');
    setNote('');
    const r = await api.query(file, q, params.length ? params : undefined);
    setBusy(false);
    if (!keepBrowse) setBrowse(null);
    if (r.ok) { setRes({ columns: r.columns, rows: r.rows, truncated: r.truncated }); setRan(q); setRanParams(params); if (!params.length) setHist(addHistory(file, q)); } // parametreli (süzgeçli) sorgu geçmişe yazılmaz: `?` tek başına anlamsız
    else { setRes(null); setError(errText(r.error, r.message)); }
  }, [api, file]);

  // Gezinme kipinde bir sayfayı yükler (sayfa/sıralama/boyut değişince)
  const load = useCallback(async (b: BrowseState) => {
    const q = browseQuery(b);
    if (!q) return;
    setBrowse(b);
    setSql(q.sql);
    await run(q.sql, true, q.params);
  }, [run]);
  // Toplam satır (süzgeç varsa süzülmüş sayı): sayfa/sıralamadan bağımsız, süzgeç değişince yenilenir
  const loadTotal = useCallback(async (b: BrowseState) => {
    const c = countQuery(b);
    const r = c ? await api?.query(file, c.sql, c.params.length ? c.params : undefined) : null;
    if (r && r.ok) { const n = Number(r.rows[0]?.[0]); setTotal(Number.isFinite(n) ? n : null); } else setTotal(null);
  }, [api, file]);

  const openTable = useCallback(async (name: string, columns: string[]) => {
    setTab('data');
    setTotal(null);
    setFtext('');
    setFsel('');
    const b: BrowseState = { table: name, columns, sort: null, page: 0, size: DEFAULT_PAGE_SIZE, filter: null };
    await load(b);
    await loadTotal(b);
  }, [load, loadTotal]);

  useEffect(() => {
    let alive = true;
    void api?.tables(file).then((r) => {
      if (!alive) return;
      if (r.ok) {
        setTables(r.tables);
        if (r.tables[0]) void openTable(r.tables[0].name, r.tables[0].columns.map((c) => c.name));
      } else setError(errText(r.error, r.message));
    });
    return () => { alive = false; };
  }, [api, file, openTable]);

  // Gezinme kipinde dışa aktarma sayfayı değil tüm tabloyu (sıralı, ana süreç sınırıyla) alır
  const exportQ = (): { sql: string; params: string[] } => (browse ? orderedQuery(browse) : null) ?? { sql: ran, params: ranParams };
  const exportCsv = async (mode: 'file' | 'clipboard') => {
    if (!api || !ran) return;
    setBusy(true);
    const q = exportQ();
    const r = await api.exportCsv(file, q.sql, mode, delim, undefined, q.params.length ? q.params : undefined);
    setBusy(false);
    if (r.ok) setNote(`${t(mode === 'file' ? 'dtCsvSaved' : 'dtCsvCopied')}${r.truncated ? ` ${t('dtCsvTruncated')}` : ''}`);
    else if (r.error !== 'cancelled') setNote(t('dtErr_export'));
  };
  const copyJson = async () => {
    if (!api || !ran) return;
    setBusy(true);
    const q = exportQ();
    const r = await api.exportCsv(file, q.sql, 'clipboard', undefined, 'json', q.params.length ? q.params : undefined);
    setBusy(false);
    setNote(r.ok ? `${t('vwDbJsonCopied')}${r.truncated ? ` ${t('dtCsvTruncated')}` : ''}` : t('dtErr_export'));
  };

  const cur = browse ? tables.find((x) => x.name === browse.table) : undefined;
  const pages = browse && total !== null ? pageCount(total, browse.size) : null;
  const go = (page: number) => { if (browse && page >= 0 && (pages === null || page < pages)) void load({ ...browse, page }); };
  // Sütun süzgeci: sütun + metin; sayfa başa döner, sıralama korunur, toplam süzülmüş sayıya güncellenir
  const applyFilter = (col: string | null, text: string) => {
    if (!browse) return;
    const filter = col && text.trim() !== '' ? { col, text: text.trim().slice(0, MAX_FILTER_CHARS) } : null;
    const b = { ...browse, filter, page: 0 };
    void load(b).then(() => loadTotal(b));
  };
  const fcol = browse ? (browse.columns.includes(fsel) ? fsel : browse.columns[0] ?? '') : '';
  const sortBy = (col: string) => { if (browse) void load({ ...browse, sort: nextSort(browse.sort, col), page: 0 }); };
  const nothing = !res || res.rows.length === 0;

  return (
    <div className="h-full flex text-[12.5px]">
      <div className="w-56 shrink-0 border-r border-nv-border overflow-y-auto p-2">
        <div className="text-[10.5px] uppercase tracking-wide text-zinc-500 mb-1">{t('dbTables')}</div>
        {tables.map((tb) => (
          <div key={tb.name} className="mb-1">
            <button className={`w-full text-left px-1.5 py-1 rounded hover:bg-white/5 truncate ${browse?.table === tb.name ? 'text-zinc-50 bg-white/5' : 'text-zinc-200'}`} title={tb.columns.map((c) => `${c.name} ${c.type}${c.pk ? ' PK' : ''}`).join('\n')}
              aria-current={browse?.table === tb.name ? 'true' : undefined}
              onClick={() => void openTable(tb.name, tb.columns.map((c) => c.name))}>
              {tb.name}{tb.type === 'view' ? ' ·v' : ''}
            </button>
            <div className="pl-3 text-[11px] text-zinc-500">{tb.columns.slice(0, 8).map((c) => c.name + (c.pk ? '*' : '')).join(', ')}{tb.columns.length > 8 ? '…' : ''}</div>
          </div>
        ))}
      </div>
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="p-2 border-b border-nv-border">
          <textarea value={sql} onChange={(e) => setSql(e.target.value)} spellCheck={false} rows={3} placeholder={t('dbQueryHint')} aria-label={t('dbQueryLabel')}
            onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); void run(sql); } }}
            className="w-full resize-y bg-nv-editor border border-nv-border rounded p-2 font-mono text-[12px] text-zinc-100 outline-none focus:border-zinc-500" />
          <div className="flex flex-wrap items-center gap-3 mt-1">
            <button className="icon-btn" onClick={() => void run(sql)} disabled={busy} title={t('dbRun')} aria-label={t('dbRun')}><Play size={14} /></button>
            <button className="icon-btn" onClick={() => setShowHist((v) => !v)} aria-expanded={showHist} title={t('dtHistory')} aria-label={t('dtHistory')}><History size={14} /></button>
            <select value={delim} onChange={(e) => setDelim(e.target.value as DbDelimiter)} aria-label={t('vwDbDelimiter')} title={t('vwDbDelimiter')} className="h-6 rounded bg-nv-input px-1 text-[11.5px] text-zinc-200 outline-none">
              {DB_DELIMITERS.map((d) => <option key={d} value={d}>{delimName(d)}</option>)}
            </select>
            <button className="icon-btn" onClick={() => void exportCsv('file')} disabled={busy || nothing} title={`${t('dtCsvSave')} - ${t('dtCsvNote')}`} aria-label={t('dtCsvSave')}><Download size={14} /></button>
            <button className="icon-btn" onClick={() => void exportCsv('clipboard')} disabled={busy || nothing} title={t('dtCsvCopy')} aria-label={t('dtCsvCopy')}><Clipboard size={14} /></button>
            <button className="icon-btn" onClick={() => void copyJson()} disabled={busy || nothing} title={t('vwDbCopyJson')} aria-label={t('vwDbCopyJson')}><Braces size={14} /></button>
            <span className="text-[11px] text-zinc-500">{t('dbReadOnly')}</span>
          </div>
          {showHist && (
            <div className="mt-1 max-h-40 overflow-y-auto rounded border border-nv-border bg-nv-editor">
              {hist.length === 0 ? <div className="p-2 text-[11.5px] text-zinc-500">{t('dtHistoryEmpty')}</div> : (
                <ul>{hist.map((q, i) => (
                  <li key={i}><button className="w-full text-left px-2 py-1 font-mono text-[11.5px] text-zinc-300 hover:bg-white/5 truncate" title={q} onClick={() => { setSql(q); setShowHist(false); }}>{q.replace(/\s+/g, ' ')}</button></li>
                ))}</ul>
              )}
              <div className="flex items-center gap-3 px-2 py-1 border-t border-nv-border text-[11px] text-zinc-500">
                <span className="flex-1 min-w-0 truncate" title={t('dtHistoryNote')}>{t('dtHistoryNote')}</span>
                {hist.length > 0 && <button className="hover:text-zinc-200" onClick={() => { clearHistory(file); setHist([]); }}>{t('dtHistoryClear')}</button>}
              </div>
            </div>
          )}
          {note && <div className="mt-1 text-[11.5px] text-zinc-400" aria-live="polite">{note}</div>}
        </div>
        {browse && (
          <div className="flex items-center gap-2 px-2 py-1 border-b border-nv-border" role="tablist" aria-label={browse.table}>
            <button role="tab" aria-selected={tab === 'data'} onClick={() => setTab('data')} className={`px-2 h-6 rounded text-[12px] ${tab === 'data' ? 'bg-white/10 text-zinc-50' : 'text-zinc-400 hover:text-zinc-200'}`}>{t('vwDbData')}</button>
            <button role="tab" aria-selected={tab === 'schema'} onClick={() => setTab('schema')} className={`px-2 h-6 rounded text-[12px] ${tab === 'schema' ? 'bg-white/10 text-zinc-50' : 'text-zinc-400 hover:text-zinc-200'}`}>{t('vwDbSchema')}</button>
            {tab === 'data' && <span className="ms-auto text-[11px] text-zinc-500">{t('vwDbSortHint')}</span>}
          </div>
        )}
        {browse && tab === 'data' && (
          <div className="flex flex-wrap items-center gap-2 px-2 py-1 border-b border-nv-border" role="search" aria-label={t('vxDbFilterCol')}>
            <Filter size={13} className="text-zinc-500" aria-hidden="true" />
            <select value={fcol} onChange={(e) => { setFsel(e.target.value); if (ftext.trim()) applyFilter(e.target.value, ftext); }} aria-label={t('vxDbFilterCol')} className="h-6 max-w-44 rounded bg-nv-input px-1 text-[11.5px] text-zinc-200 outline-none">
              {browse.columns.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input value={ftext} onChange={(e) => setFtext(e.target.value.slice(0, MAX_FILTER_CHARS))} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyFilter(fcol || null, ftext); } }} disabled={browse.columns.length === 0} placeholder={t('vxDbFilterText')} aria-label={t('vxDbFilterText')} title={t('vxDbFilterNote')} spellCheck={false} maxLength={MAX_FILTER_CHARS} className="h-6 w-48 px-2 rounded bg-nv-input text-[11.5px] text-zinc-100 outline-none border border-transparent focus:border-indigo-500 placeholder:text-zinc-500" />
            {(browse.filter?.text || ftext) && <button type="button" className="icon-btn" onClick={() => { setFtext(''); applyFilter(null, ''); }} title={t('vxDbFilterClear')} aria-label={t('vxDbFilterClear')}><X size={13} /></button>}
            {browse.filter?.text && total !== null && <span className="text-[11px] text-zinc-500" aria-live="polite">{t('vxDbFilterRows').replace('{n}', String(total))}</span>}
          </div>
        )}
        {error && <div className="m-2 p-2 rounded border border-amber-500/40 bg-amber-500/10 text-amber-200" role="alert">{error}</div>}
        {tab === 'schema' && browse ? (
          <div className="flex-1 min-h-0 overflow-auto p-3">
            <div className="text-[11px] uppercase tracking-wide text-zinc-500 mb-1">{t('vwDbSchemaSql')}</div>
            {cur?.sql ? <pre className="p-2 rounded bg-nv-editor border border-nv-border font-mono text-[12px] text-zinc-200 whitespace-pre-wrap break-words" dir="ltr">{cur.sql}</pre> : <div className="text-zinc-500">{t('vwDbSchemaNone')}</div>}
            <div className="text-[11px] uppercase tracking-wide text-zinc-500 mt-3 mb-1">{t('vwDbColumns')}</div>
            <table className="text-[11.5px] font-mono border-collapse" aria-label={t('vwDbColumns')}>
              <tbody>{cur?.columns.map((c) => <tr key={c.name}><td className="pe-4 py-0.5 text-zinc-200">{c.name}</td><td className="pe-4 text-zinc-400">{c.type || '—'}</td><td className="text-amber-300">{c.pk ? 'PK' : ''}</td></tr>)}</tbody>
            </table>
          </div>
        ) : (
          <div className="flex-1 min-h-0 overflow-auto">
            {res && (res.rows.length === 0 ? <div className="p-3 text-zinc-500">{t('dbNoRows')}</div> : (
              <table aria-label={t('dbResults')} className="text-[11.5px] font-mono border-collapse">
                <thead className="sticky top-0 bg-nv-side"><tr>{res.columns.map((c, i) => {
                  const sorted = browse?.sort?.col === c ? browse.sort.dir : null;
                  return (
                    <th key={i} aria-sort={sorted ? (sorted === 'asc' ? 'ascending' : 'descending') : browse ? 'none' : undefined} className="text-left border-b border-nv-border text-zinc-300 font-semibold whitespace-nowrap p-0">
                      {browse ? (
                        <button type="button" onClick={() => sortBy(c)} title={`${c} — ${t('vwDbSortHint')}`} className="w-full px-2 py-1 flex items-center gap-1 text-left font-semibold hover:bg-white/5">
                          {c}{sorted === 'asc' && <ArrowUp size={11} />}{sorted === 'desc' && <ArrowDown size={11} />}
                        </button>
                      ) : <span className="block px-2 py-1">{c}</span>}
                    </th>
                  );
                })}</tr></thead>
                <tbody>{res.rows.map((r, i) => <tr key={i} className="hover:bg-white/5">{r.map((v, j) => <td key={j} className={`px-2 py-0.5 border-b border-nv-border/50 max-w-[28rem] truncate ${v === null ? 'text-zinc-600 italic' : 'text-zinc-200'}`} title={show(v)}>{show(v)}</td>)}</tr>)}</tbody>
              </table>
            ))}
          </div>
        )}
        {res && tab === 'data' && (
          <div className="flex items-center gap-2 px-2 py-1 border-t border-nv-border text-[11px] text-zinc-500">
            {browse ? (
              <>
                <button className="icon-btn" onClick={() => go(browse.page - 1)} disabled={busy || browse.page === 0} title={t('vwDbPrev')} aria-label={t('vwDbPrev')}><ChevronLeft size={14} /></button>
                <span aria-live="polite">{t('vwDbPage').replace('{p}', String(browse.page + 1)).replace('{n}', pages === null ? '?' : String(pages))}</span>
                <button className="icon-btn" onClick={() => go(browse.page + 1)} disabled={busy || (pages !== null && browse.page + 1 >= pages) || (pages === null && res.rows.length < browse.size)} title={t('vwDbNext')} aria-label={t('vwDbNext')}><ChevronRight size={14} /></button>
                <select value={browse.size} onChange={(e) => void load({ ...browse, size: Number(e.target.value), page: 0 })} aria-label={t('vwDbPageSize')} title={t('vwDbPageSize')} className="h-6 rounded bg-nv-input px-1 text-[11.5px] text-zinc-200 outline-none">
                  {PAGE_SIZES.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
                {total !== null && <span>{t('vwDbTotal').replace('{n}', String(total))}</span>}
              </>
            ) : <span>{res.rows.length} {t('dbRows')}{res.truncated ? ` · ${t('dbTruncated')}` : ''}</span>}
          </div>
        )}
      </div>
    </div>
  );
};
