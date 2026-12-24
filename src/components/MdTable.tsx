import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiPreview';
import { nextSort, plainCell, sortRows, type MdTable as Tbl, type SortDir } from '../services/mdBlocks';
import { getUiLang } from '../i18n/uiText';

// Markdown önizleme tablosu: başlık hücresine tıklayınca sütuna göre sıralar (artan → azalan → özgün sıra). Yalnız ekrandaki görünümü
// değiştirir; kaynak dosya aynı kalır. Başlık düğmesi `data-md-sort` taşır: HTML dışa aktarmada düğme atılır, başlık metni kalır.
interface Props { tb: Tbl; line: number; keyBase: string; render: (text: string, key: string) => React.ReactNode[] }

export function MdTable({ tb, line, keyBase, render }: Props) {
  const [sort, setSort] = useState<{ col: number; dir: SortDir } | null>(null);
  const rows = useMemo(() => (sort ? sortRows(tb.rows, sort.col, sort.dir, getUiLang()) : tb.rows), [tb, sort]);
  const al = (k: number) => tb.align[k] ?? undefined;
  const st = (k: number) => (al(k) ? { textAlign: al(k) } : undefined); // ekranda stil, dışa aktarmada `align` özniteliği kalır
  return (
    <div className="my-2 overflow-x-auto max-w-full">
      <table data-md-line={line} className="border-collapse text-[0.96em]">
        <thead>
          <tr>
            {tb.header.map((h, k) => {
              const on = sort?.col === k ? sort.dir : null;
              const name = plainCell(h) || String(k + 1);
              const label = `${t('aipMdSortBy').replace('{col}', name)}${on ? ` (${t(on === 'asc' ? 'aipMdSortAsc' : 'aipMdSortDesc')})` : ''}`;
              return (
                <th key={k} align={al(k)} style={st(k)} aria-sort={on === 'asc' ? 'ascending' : on === 'desc' ? 'descending' : undefined} className="border border-zinc-700 bg-zinc-800/60 px-2 py-1 font-semibold text-zinc-100 text-start">
                  <button type="button" data-md-sort onClick={() => setSort((s) => nextSort(s, k))} title={label} aria-label={label} className="inline-flex items-center gap-1 font-semibold text-start hover:text-white motion-press">
                    <span>{render(h, `${keyBase}-${k}`)}</span>
                    {on === 'asc' && <ArrowUp size={11} aria-hidden="true" />}
                    {on === 'desc' && <ArrowDown size={11} aria-hidden="true" />}
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>{rows.map((r, ri) => <tr key={ri}>{r.map((c, k) => <td key={k} align={al(k)} style={st(k)} className="border border-zinc-800 px-2 py-1 align-top">{render(c, `${keyBase}-${ri}-${k}`)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
