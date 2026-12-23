import React, { useCallback, useEffect, useState } from 'react';
import { Clipboard, Download, History, Play } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextDb';
import '../i18n/uiTextDataTools';
import { addHistory, clearHistory, getHistory } from '../services/dbHistory';

// SQLite görüntüleyici (.db/.sqlite/.sqlite3/.db3): salt okunur. Sorgular ana süreçte ayrı süreçte koşar (electron/workspace/sqlite.cjs).
type Tables = { name: string; type: string; columns: { name: string; type: string; pk: boolean }[] }[];
type Result = { columns: string[]; rows: unknown[][]; truncated: boolean };

const errText = (code: string, message?: string) => {
  const k = `dbErr_${code}`;
  const s = t(k as never);
  const base = s === k ? t('dbErr_sql') : s;
  return code === 'sql' && message ? `${base}: ${message}` : base;
};
const quote = (n: string) => `"${n.replace(/"/g, '""')}"`;
const show = (v: unknown) => (v === null || v === undefined ? 'NULL' : String(v));

export const DbView: React.FC<{ file: string }> = ({ file }) => {
  const api = window.electronAPI?.sqlite;
  const [tables, setTables] = useState<Tables>([]);
  const [sql, setSql] = useState('');
  const [res, setRes] = useState<Result | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [ran, setRan] = useState(''); // sonuç tablosunu üreten sorgu (dışa aktarma bunu yeniden çalıştırır)
  const [hist, setHist] = useState<string[]>(() => getHistory(file));
  const [showHist, setShowHist] = useState(false);
  const [note, setNote] = useState('');

  const run = useCallback(async (q: string) => {
    if (!api || !q.trim()) return;
    setBusy(true);
    setError('');
    setNote('');
    const r = await api.query(file, q);
    setBusy(false);
    if (r.ok) { setRes({ columns: r.columns, rows: r.rows, truncated: r.truncated }); setRan(q); setHist(addHistory(file, q)); }
    else { setRes(null); setError(errText(r.error, r.message)); }
  }, [api, file]);

  const exportCsv = async (mode: 'file' | 'clipboard') => {
    if (!api || !ran) return;
    setBusy(true);
    const r = await api.exportCsv(file, ran, mode);
    setBusy(false);
    if (r.ok) setNote(`${t(mode === 'file' ? 'dtCsvSaved' : 'dtCsvCopied')}${r.truncated ? ` ${t('dtCsvTruncated')}` : ''}`);
    else if (r.error !== 'cancelled') setNote(t('dtErr_export'));
  };

  useEffect(() => {
    let alive = true;
    void api?.tables(file).then((r) => {
      if (!alive) return;
      if (r.ok) {
        setTables(r.tables);
        if (r.tables[0]) { const q = `SELECT * FROM ${quote(r.tables[0].name)} LIMIT 100`; setSql(q); void run(q); }
      } else setError(errText(r.error, r.message));
    });
    return () => { alive = false; };
  }, [api, file, run]);

  return (
    <div className="h-full flex text-[12.5px]">
      <div className="w-56 shrink-0 border-r border-nv-border overflow-y-auto p-2">
        <div className="text-[10.5px] uppercase tracking-wide text-zinc-500 mb-1">{t('dbTables')}</div>
        {tables.map((tb) => (
          <div key={tb.name} className="mb-1">
            <button className="w-full text-left px-1.5 py-1 rounded hover:bg-white/5 text-zinc-200 truncate" title={tb.columns.map((c) => `${c.name} ${c.type}${c.pk ? ' PK' : ''}`).join('\n')}
              onClick={() => { const q = `SELECT * FROM ${quote(tb.name)} LIMIT 100`; setSql(q); void run(q); }}>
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
          <div className="flex items-center gap-3 mt-1">
            <button className="icon-btn" onClick={() => void run(sql)} disabled={busy} title={t('dbRun')} aria-label={t('dbRun')}><Play size={14} /></button>
            <button className="icon-btn" onClick={() => setShowHist((v) => !v)} aria-expanded={showHist} title={t('dtHistory')} aria-label={t('dtHistory')}><History size={14} /></button>
            <button className="icon-btn" onClick={() => void exportCsv('file')} disabled={busy || !res || res.rows.length === 0} title={`${t('dtCsvSave')} - ${t('dtCsvNote')}`} aria-label={t('dtCsvSave')}><Download size={14} /></button>
            <button className="icon-btn" onClick={() => void exportCsv('clipboard')} disabled={busy || !res || res.rows.length === 0} title={t('dtCsvCopy')} aria-label={t('dtCsvCopy')}><Clipboard size={14} /></button>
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
        {error && <div className="m-2 p-2 rounded border border-amber-500/40 bg-amber-500/10 text-amber-200" role="alert">{error}</div>}
        <div className="flex-1 min-h-0 overflow-auto">
          {res && (res.rows.length === 0 ? <div className="p-3 text-zinc-500">{t('dbNoRows')}</div> : (
            <table aria-label={t('dbResults')} className="text-[11.5px] font-mono border-collapse">
              <thead className="sticky top-0 bg-nv-side"><tr>{res.columns.map((c, i) => <th key={i} className="text-left px-2 py-1 border-b border-nv-border text-zinc-300 font-semibold whitespace-nowrap">{c}</th>)}</tr></thead>
              <tbody>{res.rows.map((r, i) => <tr key={i} className="hover:bg-white/5">{r.map((v, j) => <td key={j} className={`px-2 py-0.5 border-b border-nv-border/50 max-w-[28rem] truncate ${v === null ? 'text-zinc-600 italic' : 'text-zinc-200'}`} title={show(v)}>{show(v)}</td>)}</tr>)}</tbody>
            </table>
          ))}
        </div>
        {res && <div className="px-2 py-1 border-t border-nv-border text-[11px] text-zinc-500">{res.rows.length} {t('dbRows')}{res.truncated ? ` · ${t('dbTruncated')}` : ''}</div>}
      </div>
    </div>
  );
};
