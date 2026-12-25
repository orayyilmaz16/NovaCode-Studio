import React, { useEffect, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextViewExtra';
import { PQ_MAX_ROWS, cellText, decodeDataUrl, schemaLines, type SchemaLine } from '../services/parquetInfo';
import { sizeLabel } from '../services/jsonStream';

// Parquet görüntüleyici (SALT OKUNUR): şema + ilk satırlar. Dosya fs:readDataUrl (çalışma klasörü kapsamı, 16 MB) ile yerelde okunur,
// hyparquet tembel yüklenir; hiçbir veri cihazdan çıkmaz. Sıkıştırma: yalnız hyparquet'in yerleşik kodekleri (snappy, gzip vb.), diğerlerinde şema gösterilir, satırlar için ileti.
type St = { phase: 'load' } | { phase: 'err'; msg: string } | { phase: 'ok'; rows: number; groups: number; size: number; schema: SchemaLine[]; cols: string[]; data: string[][]; codecErr: boolean };

export const ParquetView: React.FC<{ file: string; name: string }> = ({ file, name }) => {
  const [st, setSt] = useState<St>({ phase: 'load' });
  useEffect(() => {
    let live = true;
    const fail = (k: 'pqErrRead' | 'pqErrBig') => live && setSt({ phase: 'err', msg: t(k) });
    void (async () => {
      const r = await window.electronAPI?.readDataUrl(file, { viewer: true }).catch(() => null);
      if (!r || !r.success) return fail(r && r.error === 'size' ? 'pqErrBig' : 'pqErrRead');
      const buf = decodeDataUrl(r.dataUrl);
      if (!buf) return fail('pqErrRead');
      try {
        const pq = await import('hyparquet');
        const meta = pq.parquetMetadata(buf);
        let cols: string[] = [], data: string[][] = [], codecErr = false;
        try {
          const objs = await pq.parquetReadObjects({ file: buf, rowEnd: PQ_MAX_ROWS });
          cols = objs.length ? Object.keys(objs[0]) : meta.schema.slice(1).filter((e) => !e.num_children).map((e) => e.name);
          data = objs.map((o) => cols.map((c) => cellText((o as Record<string, unknown>)[c])));
        } catch { codecErr = true; }
        if (live) setSt({ phase: 'ok', rows: Number(meta.num_rows), groups: meta.row_groups.length, size: buf.byteLength, schema: schemaLines(meta.schema as never), cols, data, codecErr });
      } catch { fail('pqErrRead'); }
    })();
    return () => { live = false; };
  }, [file]);

  if (st.phase === 'load') return <div className="h-full flex items-center justify-center text-[12.5px] text-zinc-500" aria-busy="true">…</div>;
  if (st.phase === 'err') return <div className="h-full flex items-center justify-center p-6 text-[12.5px] text-zinc-400"><p role="alert">{st.msg}</p></div>;
  return (
    <div className="h-full flex flex-col text-[12.5px]" data-parquet-view>
      <div className="px-3 py-2 border-b border-nv-border text-[11px] text-zinc-500" dir="ltr">{name} · {t('pqInfo').replace('{rows}', String(st.rows)).replace('{groups}', String(st.groups)).replace('{size}', sizeLabel(st.size))}</div>
      <div className="flex-1 min-h-0 overflow-auto">
        <h3 className="px-3 pt-2 text-[11px] uppercase tracking-wide text-zinc-500">{t('pqSchema')}</h3>
        <ul className="px-3 py-1 font-mono text-[12px]" dir="ltr">{st.schema.map((s, i) => <li key={i} style={{ paddingInlineStart: s.depth * 14 }}><span className="text-zinc-200">{s.name}</span> <span className="text-amber-300">{s.type}</span> <span className="text-zinc-600">{s.repetition.toLowerCase()}</span></li>)}</ul>
        {st.codecErr ? <p className="px-3 py-2 text-amber-300" role="status">{t('pqErrCodec')}</p> : st.data.length > 0 && (
          <>
            <h3 className="px-3 pt-2 text-[11px] uppercase tracking-wide text-zinc-500">{t('pqFirstRows').replace('{n}', String(st.data.length))}</h3>
            <div className="px-3 pb-3 overflow-x-auto" dir="ltr">
              <table className="text-[12px] font-mono border-collapse">
                <thead><tr>{st.cols.map((c) => <th key={c} className="text-start px-2 py-1 border-b border-nv-border text-zinc-300 whitespace-nowrap">{c}</th>)}</tr></thead>
                <tbody>{st.data.map((row, i) => <tr key={i}>{row.map((v, j) => <td key={j} className={`px-2 py-0.5 border-b border-nv-border/50 whitespace-nowrap ${v === 'NULL' ? 'text-zinc-600' : 'text-zinc-300'}`}>{v}</td>)}</tr>)}</tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
