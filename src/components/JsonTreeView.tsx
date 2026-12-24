import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, Clipboard, ClipboardCopy, FileText, ListChevronsDownUp, ListChevronsUpDown } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextViewers';
import '../i18n/uiTextViewTools';
import { copyViewerText } from '../services/viewerClipboard';
import { jsonPathQuery, valueToText } from '../services/viewerTools';
import { Notice } from './CsvView';
import { announce } from '../services/announcer';
import { windowRange } from '../services/csvGrid';
import { expandToDepth, flatten, parseJson, searchTree, type JKind } from '../services/jsonTree';

// JSON ağaç görüntüleyici (SALT OKUNUR): katla/aç, yol kopyalama ($.a.b[0]), arama. Yalnız görünür satırlar çizilir (sanal kaydırma).
const ROW_H = 22;
const TONE: Record<JKind, string> = { object: 'text-zinc-400', array: 'text-zinc-400', string: 'text-emerald-300', number: 'text-amber-300', boolean: 'text-sky-300', null: 'text-zinc-500 italic' };

export const JsonTreeView: React.FC<{ text: string; name: string; onClose: () => void }> = ({ text, name, onClose }) => {
  const parsed = useMemo(() => parseJson(text), [text]);
  const root = parsed.ok ? parsed.value : null;
  const [expanded, setExpanded] = useState<Set<string>>(() => (parsed.ok ? expandToDepth(parsed.value, 0) : new Set()));
  const [query, setQuery] = useState('');
  const [hit, setHit] = useState(0);
  const [focus, setFocus] = useState('$');
  const [scrollTop, setScrollTop] = useState(0);
  const [vh, setVh] = useState(400);
  const box = useRef<HTMLDivElement>(null);
  const [pq, setPq] = useState('');

  const search = useMemo(() => (parsed.ok ? searchTree(root, query) : { matches: [], expand: new Set<string>(), truncated: false }), [parsed.ok, root, query]);
  const shown = useMemo(() => { if (!search.matches.length) return expanded; const s = new Set(expanded); search.expand.forEach((p) => s.add(p)); return s; }, [expanded, search]);
  const flat = useMemo(() => (parsed.ok ? flatten(root, shown) : { rows: [], truncated: false }), [parsed.ok, root, shown]);
  const pathRes = useMemo(() => (parsed.ok && pq.trim() ? jsonPathQuery(root, pq) : null), [parsed.ok, root, pq]);
  const matchSet = useMemo(() => new Set(search.matches), [search]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setVh(el.clientHeight));
    ro.observe(el); setVh(el.clientHeight);
    return () => ro.disconnect();
  }, [parsed.ok]);

  const goto = (path: string) => {
    const i = flat.rows.findIndex((r) => r.path === path);
    if (i < 0) return;
    setFocus(path);
    const el = box.current;
    if (el) { if (i * ROW_H < el.scrollTop) el.scrollTop = i * ROW_H; else if ((i + 1) * ROW_H > el.scrollTop + el.clientHeight) el.scrollTop = (i + 1) * ROW_H - el.clientHeight; }
  };
  useEffect(() => { setHit(0); if (search.matches[0]) goto(search.matches[0]); }, [search.matches[0], query]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!parsed.ok) return <Notice msg={parsed.error === 'too-large' ? t('vwJsonTooBig') : parsed.error === 'empty' ? t('vwEmpty') : t('vwJsonInvalid')} onClose={onClose} />;

  const toggle = (path: string) => setExpanded((s) => { const n = new Set(s); if (n.has(path)) n.delete(path); else n.add(path); return n; });
  // Pano: önce ana süreç (renderer panosu izinle kapalı; yalnız sıkı $-yol biçimi kabul edilir), olmazsa navigator.clipboard
  const copyPath = (path: string) => {
    const done = () => announce(t('vwPathCopied').replace('{p}', path));
    const viaRenderer = () => { void navigator.clipboard?.writeText(path).then(done).catch(() => undefined); };
    const main = window.electronAPI?.viewer?.copyPath;
    if (!main) { viaRenderer(); return; }
    void main(path).then((r) => (r.success ? done() : viaRenderer())).catch(viaRenderer);
  };
  // Değer kopyala: yoldan değeri bulur (nesne/dizi girintili JSON, metin olduğu gibi)
  const copyValue = (path: string) => {
    const r = jsonPathQuery(root, path);
    const v = r.ok && r.hits[0] ? valueToText(r.hits[0].value) : '';
    void copyViewerText(v).then((okc) => announce(okc ? t('vtCopied') : t('vtCopyFail')));
  };
  const nextHit = (d: 1 | -1) => { if (!search.matches.length) return; const n = (hit + d + search.matches.length) % search.matches.length; setHit(n); goto(search.matches[n]); };
  const onKey = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).tagName === 'INPUT') return;
    const i = flat.rows.findIndex((r) => r.path === focus);
    const cur = flat.rows[i];
    if (!cur) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); const n = flat.rows[i + 1]; if (n) goto(n.path); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); const n = flat.rows[i - 1]; if (n) goto(n.path); }
    else if (e.key === 'ArrowRight' && cur.count && !cur.open) { e.preventDefault(); toggle(cur.path); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); if (cur.open) toggle(cur.path); else { const p = [...flat.rows.slice(0, i)].reverse().find((r) => r.depth < cur.depth); if (p) goto(p.path); } }
    else if (e.key === 'Enter' && cur.count) { e.preventDefault(); toggle(cur.path); }
    else if (e.key.toLowerCase() === 'c' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); copyPath(cur.path); }
    else if (e.key.toLowerCase() === 'v' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); copyValue(cur.path); }
  };
  const { start, end } = windowRange(scrollTop, vh, ROW_H, flat.rows.length);

  return (
    <div className="h-full flex flex-col text-[12.5px]">
      <div className="flex flex-wrap items-center gap-2 px-2 py-1.5 border-b border-nv-border">
        <input value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); nextHit(e.shiftKey ? -1 : 1); } }} placeholder={t('vwSearch')} aria-label={t('vwSearch')} spellCheck={false} className="h-7 w-52 px-2 rounded bg-nv-input text-[12px] text-zinc-100 outline-none border border-transparent focus:border-indigo-500 placeholder:text-zinc-500" />
        {query.trim() && <span className="text-[11px] text-zinc-500" aria-live="polite">{search.matches.length ? t('vwMatchOf').replace('{i}', String(hit + 1)).replace('{n}', String(search.matches.length)) : t('vwNoMatch')}{search.truncated ? '+' : ''}</span>}
        <input value={pq} onChange={(e) => setPq(e.target.value)} placeholder={t('vtPathFilter')} aria-label={t('vtPathFilter')} spellCheck={false} dir="ltr" className="h-7 w-56 px-2 rounded bg-nv-input text-[12px] font-mono text-zinc-100 outline-none border border-transparent focus:border-indigo-500 placeholder:text-zinc-500" />
        {pathRes && <span className="text-[11px] text-zinc-500" aria-live="polite">{pathRes.ok ? (pathRes.hits.length ? t('vtPathHits').replace('{n}', String(pathRes.hits.length)) + (pathRes.truncated ? '+' : '') : t('vtPathNone')) : t('vtPathBad')}</span>}
        <button className="icon-btn" onClick={() => setExpanded(expandToDepth(root, 99))} title={t('vwExpandAll')} aria-label={t('vwExpandAll')}><ListChevronsUpDown size={14} /></button>
        <button className="icon-btn" onClick={() => setExpanded(new Set())} title={t('vwCollapseAll')} aria-label={t('vwCollapseAll')}><ListChevronsDownUp size={14} /></button>
        <span className="ms-auto text-[11px] text-zinc-500">{t('vwReadOnly')}{flat.truncated ? ` · ${t('vwJsonTruncated')}` : ''}</span>
        <button className="icon-btn" onClick={onClose} title={t('vwBackToText')} aria-label={t('vwBackToText')}><FileText size={14} /></button>
      </div>
      {pathRes && pathRes.ok && pathRes.hits.length > 0 && (
        <ul aria-label={t('vtPathResults')} className="max-h-32 overflow-auto border-b border-nv-border font-mono text-[11.5px]" dir="ltr">
          {pathRes.hits.slice(0, 200).map((h) => (
            <li key={h.path} className="flex items-center gap-2 px-2 h-6 hover:bg-white/5">
              <button type="button" className="text-zinc-400 hover:text-zinc-100 truncate text-left" onClick={() => { copyPath(h.path); }} title={`${t('vwCopyPath')}: ${h.path}`}>{h.path}</button>
              <span className="text-zinc-300 truncate">{valueToText(h.value).replace(/\s+/g, ' ').slice(0, 120)}</span>
              <button type="button" className="ms-auto shrink-0 text-zinc-500 hover:text-zinc-200" onClick={() => copyValue(h.path)} title={t('vtCopyValue')} aria-label={`${t('vtCopyValue')}: ${h.path}`}><ClipboardCopy size={12} /></button>
            </li>
          ))}
        </ul>
      )}
      <div ref={box} className="flex-1 min-h-0 overflow-auto font-mono text-[12px]" onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)} onKeyDown={onKey} role="tree" aria-label={name} tabIndex={0} aria-activedescendant={`jt-${flat.rows.findIndex((r) => r.path === focus)}`}>
        <div style={{ height: flat.rows.length * ROW_H, position: 'relative', minWidth: 'max-content' }}>
          {flat.rows.slice(start, end).map((r, k) => (
            <div key={r.path} id={`jt-${start + k}`} role="treeitem" aria-level={r.depth + 1} aria-expanded={r.count ? r.open : undefined} aria-selected={focus === r.path}
              onClick={() => { setFocus(r.path); if (r.count) toggle(r.path); }}
              className={`group absolute left-0 right-0 flex items-center gap-1 pe-2 cursor-default hover:bg-white/5 ${focus === r.path ? 'bg-indigo-500/15' : ''} ${matchSet.has(r.path) ? 'shadow-[inset_2px_0_0_var(--color-indigo-400)]' : ''}`}
              style={{ top: (start + k) * ROW_H, height: ROW_H, paddingInlineStart: 8 + r.depth * 16 }}>
              <span className="w-4 shrink-0 text-zinc-500">{r.count ? (r.open ? <ChevronDown size={13} /> : <ChevronRight size={13} />) : null}</span>
              <span className="text-zinc-300 whitespace-nowrap">{r.depth === 0 ? '$' : r.key}</span>
              <span className="text-zinc-600">:</span>
              <span className={`${TONE[r.kind]} whitespace-nowrap`}>{r.preview}</span>
              <button type="button" tabIndex={-1} onClick={(e) => { e.stopPropagation(); copyPath(r.path); }} title={`${t('vwCopyPath')}: ${r.path}`} aria-label={`${t('vwCopyPath')}: ${r.path}`} className="ms-1 shrink-0 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 text-zinc-500 hover:text-zinc-200"><Clipboard size={12} /></button>
              <button type="button" tabIndex={-1} onClick={(e) => { e.stopPropagation(); copyValue(r.path); }} title={t('vtCopyValue')} aria-label={`${t('vtCopyValue')}: ${r.path}`} className="shrink-0 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 text-zinc-500 hover:text-zinc-200"><ClipboardCopy size={12} /></button>
            </div>
          ))}
        </div>
      </div>
      <div className="px-2 py-1 border-t border-nv-border text-[11px] text-zinc-500 truncate" dir="ltr">{focus}</div>
    </div>
  );
};
