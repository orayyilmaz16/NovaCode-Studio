import React from 'react';
import { MermaidBlock } from './MermaidBlock';
import { MdCodeBlock } from './MdCodeBlock';
import { parseTable, taskItem } from '../services/mdBlocks';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAiChat';

// Güvenli mini markdown çizici: HTML basmaz (yalnız React öğeleri), görselleri çizmez, bağlantıyı yalnız https'e izin vererek açar.
// Desteklenen: başlıklar, kod çiti (kopyala düğmesiyle), satır içi kod, kalın/italik, bağlantı, madde/numaralı liste, görev listesi (salt okunur
// onay kutusu), tablo (GFM, hizalı), alıntı, yatay çizgi.
function openLink(url: string) {
  if (/^https:\/\//i.test(url)) void window.electronAPI?.openLink(url);
}

function inline(text: string, keyBase: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  // sıra: `kod`, **kalın**, [metin](url), *italik*
  const re = /`([^`]+)`|\*\*([^*]+)\*\*|!?\[([^\]]*)\]\(([^)\s]+)[^)]*\)|(?<![\w*])\*([^*\s][^*]*)\*(?![\w*])/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = `${keyBase}-${i++}`;
    if (m[1] !== undefined) out.push(<code key={k} className="px-1 rounded bg-zinc-800 text-[0.92em] font-mono break-all">{m[1]}</code>);
    else if (m[2] !== undefined) out.push(<strong key={k} className="text-zinc-100">{m[2]}</strong>);
    else if (m[4] !== undefined) {
      const isImage = m[0].startsWith('!');
      if (isImage) out.push(<span key={k} className="text-zinc-500">[{m[3] || 'image'}]</span>);
      else out.push(<button key={k} type="button" title={m[4]} onClick={() => openLink(m![4])} className="text-indigo-300 hover:underline text-left wrap-break-word">{m[3] || m[4]}</button>);
    } else if (m[5] !== undefined) out.push(<em key={k}>{m[5]}</em>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export const Markdown: React.FC<{ source: string; compact?: boolean }> = ({ source, compact }) => {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let key = 0;
  let head = 0;
  while (i < lines.length) {
    const line = lines[i];
    const L = { 'data-md-line': i + 1 }; // kaynak satırı: önizleme-editör eşzamanlı kaydırma (mdOutline.ts)
    if (/^```/.test(line)) {
      const lang = line.replace(/^```\s*/, '').trim().toLowerCase();
      const code: string[] = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) code.push(lines[i++]);
      i++;
      if (lang === 'mermaid') { blocks.push(<MermaidBlock key={key++} code={code.join('\n')} />); continue; }
      blocks.push(<MdCodeBlock key={key++} line={L['data-md-line']} code={code.join('\n')} />);
    } else if (/^#{1,6}\s/.test(line)) {
      const level = line.match(/^#+/)![0].length;
      // Anlamsal başlık (h1-h6): ekran okuyucu gezinmesi ve dışa aktarılan HTML'in h1-h3 stilleri için; görünüm sınıflarla aynı kalır
      const Heading = `h${level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
      blocks.push(<Heading key={key++} {...L} data-md-h={head++} className={`mt-3 mb-1 font-semibold text-zinc-100 ${level <= 2 ? 'text-[14px]' : 'text-[12.5px]'}`}>{inline(line.replace(/^#+\s*/, ''), `h${key}`)}</Heading>);
      i++;
    } else if (/^\s*([-*+]|\d+\.)\s+/.test(line)) {
      const items: React.ReactNode[] = [];
      const ordered = /^\s*\d+\./.test(line);
      let tasks = 0;
      while (i < lines.length && /^\s*([-*+]|\d+\.)\s+/.test(lines[i])) {
        const body = lines[i].replace(/^\s*([-*+]|\d+\.)\s+/, '');
        const task = ordered ? null : taskItem(body);
        if (task) {
          tasks++;
          items.push(
            <li key={items.length} data-md-task={task.checked ? 'done' : 'open'} className="wrap-break-word flex items-start gap-1.5">
              <input type="checkbox" checked={task.checked} disabled readOnly aria-label={task.checked ? t('mdTaskDone') : t('mdTaskOpen')} className="mt-[0.28em] shrink-0 accent-indigo-500" />
              <span className={`min-w-0 ${task.checked ? 'text-zinc-500 line-through' : ''}`}>{inline(task.rest, `l${key}-${items.length}`)}</span>
            </li>
          );
        } else items.push(<li key={items.length} className="wrap-break-word">{inline(body, `l${key}-${items.length}`)}</li>);
        i++;
      }
      blocks.push(ordered ? <ol key={key++} {...L} className="my-1 ml-5 list-decimal space-y-0.5">{items}</ol> : <ul key={key++} {...L} className={`my-1 space-y-0.5 ${tasks ? 'ml-1 list-none' : 'ml-5 list-disc'}`}>{items}</ul>);
    } else if (/^>\s?/.test(line)) {
      const q: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, ''));
      blocks.push(<blockquote key={key++} {...L} className="my-1 pl-2 border-l-2 border-zinc-600 text-zinc-400">{inline(q.join(' '), `q${key}`)}</blockquote>);
    } else if (/^\s*([-*_])\s*\1\s*\1[\s\-*_]*$/.test(line)) {
      blocks.push(<hr key={key++} {...L} className="my-2 border-zinc-800" />);
      i++;
    } else if (!line.trim()) {
      i++;
    } else if (parseTable(lines, i)) {
      const tb = parseTable(lines, i)!;
      const al = (k: number) => tb.align[k] ?? undefined;
      const st = (k: number) => (al(k) ? { textAlign: al(k) } : undefined); // ekranda stil, dışa aktarmada `align` özniteliği kalır
      blocks.push(
        <div key={key++} className="my-2 overflow-x-auto max-w-full">
          <table {...L} className="border-collapse text-[0.96em]">
            <thead><tr>{tb.header.map((h, k) => <th key={k} align={al(k)} style={st(k)} className="border border-zinc-700 bg-zinc-800/60 px-2 py-1 font-semibold text-zinc-100 text-start">{inline(h, `th${key}-${k}`)}</th>)}</tr></thead>
            <tbody>{tb.rows.map((r, ri) => <tr key={ri}>{r.map((c, k) => <td key={k} align={al(k)} style={st(k)} className="border border-zinc-800 px-2 py-1 align-top">{inline(c, `td${key}-${ri}-${k}`)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      );
      i = tb.next;
    } else {
      const p: string[] = [];
      while (i < lines.length && lines[i].trim() && !/^(```|#{1,6}\s|>\s?|\s*([-*+]|\d+\.)\s+)/.test(lines[i]) && !(p.length && parseTable(lines, i))) p.push(lines[i++]);
      blocks.push(<p key={key++} {...L} className="my-1 wrap-anywhere">{inline(p.join(' '), `p${key}`)}</p>);
    }
  }
  return <div className={`min-w-0 leading-relaxed ${compact ? 'text-[11.5px]' : 'text-[12.5px]'} text-zinc-300`}>{blocks}</div>;
};
