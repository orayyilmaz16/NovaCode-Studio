import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, Clipboard, ClipboardCopy, FileText, ListChevronsDownUp } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextViewers';
import '../i18n/uiTextViewTools';
import '../i18n/uiTextViewExtra';
import { announce } from '../services/announcer';
import { windowRange } from '../services/csvGrid';
import { copyViewerText } from '../services/viewerClipboard';
import { childPath } from '../services/jsonTree';
import { STREAM_PAGE, findChild, isContainer, parseJumpPath, searchStream, sizeLabel, streamErrorKey, streamRows, type JumpStep, type Loaded, type SearchHit, type StreamNode, type StreamRow } from '../services/jsonStream';
import type { JsonChildrenResult, JsonKind } from '../types';

// Büyük JSON akışlı görüntüleyici (SALT OKUNUR): dosya ana süreçte parça parça dizinlenir (json:open/children); burada yalnız açılan düğümlerin çocukları istenir.
// Tüm dosya renderer'a gelmez. Arama/JSONPath bu kipte yok (yalnız yüklenmiş düğümler bellekte).
const ROW_H = 22;
const TONE: Record<JsonKind, string> = { object: 'text-zinc-400', array: 'text-zinc-400', string: 'text-emerald-300', number: 'text-amber-300', boolean: 'text-sky-300', null: 'text-zinc-500 italic' };

interface Indexed { sig: string; size: number; root: StreamNode }

export const JsonStreamView: React.FC<{ file: string; name: string; onClose: () => void }> = ({ file, name, onClose }) => {
  const api = window.electronAPI?.viewer;
  const [idx, setIdx] = useState<Indexed | null>(null);
  const [err, setErr] = useState('');
  const [kids, setKids] = useState<Map<string, Loaded>>(() => new Map());
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(['$']));
  const [busy, setBusy] = useState('');
  const [focus, setFocus] = useState('$');
  const [scrollTop, setScrollTop] = useState(0);
  const [vh, setVh] = useState(400);
  const [gen, setGen] = useState(0); // "yeniden aç" sayacı
  const box = useRef<HTMLDivElement>(null);
  const idxRef = useRef<Indexed | null>(null);
  idxRef.current = idx;

  // Açılış: ana süreç dosyayı baştan sona doğrular, kökün ilk sayfasını verir
  useEffect(() => {
    let alive = true;
    setIdx(null); setErr(''); setKids(new Map()); setExpanded(new Set(['$'])); setFocus('$');
    if (!api?.jsonOpen) { setErr(t('vxJsErrRead')); return; }
    void api.jsonOpen(file).then((r) => {
      if (!alive) return;
      if (!r.ok) { setErr(t(streamErrorKey(r.error))); return; }
      const root: StreamNode = { path: '$', start: r.root.start, end: r.root.end, kind: r.root.kind, count: r.root.count };
      setIdx({ sig: r.sig, size: r.size, root });
      if (isContainer(root.kind)) setKids(new Map([['$', { items: r.children, hasMore: r.hasMore, total: r.total }]]));
    }).catch(() => alive && setErr(t('vxJsErrRead')));
    return () => { alive = false; };
  }, [api, file, gen]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setVh(el.clientHeight));
    ro.observe(el); setVh(el.clientHeight);
    return () => ro.disconnect();
  }, [idx]);

  const view = useMemo(() => (idx ? streamRows(idx.root, kids, expanded) : { rows: [] as StreamRow[], truncated: false }), [idx, kids, expanded]);

  // Bir kapsayıcının bir sayfa çocuğunu ister (ilk sayfa ya da "daha fazla")
  const loadPage = useCallback(async (path: string, start: number, end: number, skip: number) => {
    const cur = idxRef.current;
    if (!cur || !api?.jsonChildren) return;
    setBusy(path);
    const r = await api.jsonChildren(file, { start, end, sig: cur.sig, skip, limit: STREAM_PAGE }).catch(() => null);
    setBusy('');
    if (!r || !r.ok) { setErr(t(streamErrorKey(r ? r.error : 'read'))); return; }
    setKids((m) => {
      const n = new Map(m);
      const prev = n.get(path);
      n.set(path, { items: skip > 0 && prev ? [...prev.items, ...r.children] : r.children, hasMore: r.hasMore, total: r.total ?? prev?.total ?? null });
      return n;
    });
  }, [api, file]);

  const toggle = (row: Extract<StreamRow, { type: 'node' }>) => {
    if (!isContainer(row.kind) || !row.count) return;
    const opening = !expanded.has(row.path);
    setExpanded((s) => { const n = new Set(s); if (opening) n.add(row.path); else n.delete(row.path); return n; });
    if (opening && !kids.has(row.path)) void loadPage(row.path, row.start, row.end, 0);
  };
  const more = (row: Extract<StreamRow, { type: 'more' }>) => {
    const parent = view.rows.find((r): r is Extract<StreamRow, { type: 'node' }> => r.type === 'node' && r.path === row.parent);
    const ld = kids.get(row.parent);
    if (parent && ld) void loadPage(row.parent, parent.start, parent.end, ld.items.length);
  };

  // Yola git: kök → hedef sırayla sayfa sayfa yüklenir (en çok 200 sayfa), yoldaki kapsayıcılar açılır, hedef odaklanır
  const [gq, setGq] = useState('');
  const [gmsg, setGmsg] = useState('');
  const [want, setWant] = useState<string | null>(null);
  const jump = async () => {
    const steps = parseJumpPath(gq);
    if (steps === 'empty') return;
    if (steps === 'unsupported') { setGmsg(t('vxJsGotoBad')); return; }
    await jumpSteps(steps, gq.trim());
  };
  const jumpSteps = async (steps: JumpStep[], label: string) => {
    const cur = idxRef.current;
    if (!cur || !api?.jsonChildren) return;
    setGmsg(''); setBusy('$');
    let node: StreamNode = cur.root, path = '$', items: Loaded | undefined = kids.get('$');
    const opened: string[] = ['$'];
    const fresh = new Map<string, Loaded>();
    let ok = true;
    for (const step of steps) {
      if (!isContainer(node.kind)) { ok = false; break; }
      let ld: Loaded | undefined = fresh.get(path) ?? (path === '$' ? items : kids.get(path));
      if (!ld) { const r: JsonChildrenResult | null = await api.jsonChildren(file, { start: node.start, end: node.end, sig: cur.sig, skip: 0, limit: STREAM_PAGE }).catch(() => null); if (!r || !r.ok) { ok = false; break; } ld = { items: r.children, hasMore: r.hasMore, total: r.total }; }
      let hit = findChild(ld.items, step), pages = 0;
      while (!hit && ld.hasMore && pages++ < 200) {
        const r: JsonChildrenResult | null = await api.jsonChildren(file, { start: node.start, end: node.end, sig: cur.sig, skip: ld.items.length, limit: STREAM_PAGE }).catch(() => null);
        if (!r || !r.ok) break;
        ld = { items: [...ld.items, ...r.children], hasMore: r.hasMore, total: r.total ?? ld.total };
        hit = findChild(ld.items, step);
      }
      fresh.set(path, ld);
      if (!hit) { ok = false; break; }
      path = childPath(path, step);
      node = { path, start: hit.start, end: hit.end, kind: hit.kind, count: hit.count };
      opened.push(path);
    }
    setBusy('');
    if (!ok) { setGmsg(t('vxJsGotoMiss').replace('{p}', label)); return; }
    setKids((m) => { const n = new Map(m); fresh.forEach((v, k) => n.set(k, v)); return n; });
    setExpanded((s) => { const n = new Set(s); opened.slice(0, -1).forEach((p) => n.add(p)); return n; });
    setFocus(path);
    setWant(path);
  };

  // Anahtar/değer araması: dosya sayfa sayfa gezilir (sınırlı), eşleşmeler listelenir, "sonraki/önceki" ile yola gidilir
  const [fq, setFq] = useState('');
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [hitI, setHitI] = useState(0);
  const [fmsg, setFmsg] = useState('');
  const [finding, setFinding] = useState(false);
  const cancelFind = useRef(0);
  const find = async () => {
    const cur = idxRef.current;
    if (!cur || !api?.jsonChildren || !fq.trim() || finding) return;
    const mine = ++cancelFind.current;
    setFinding(true); setFmsg(t('vxJsFindBusy')); setHits([]); setHitI(0);
    const r = await searchStream(cur.root, fq,
      async (n, skip) => { const x = await api.jsonChildren(file, { start: n.start, end: n.end, sig: cur.sig, skip, limit: STREAM_PAGE }).catch(() => null); return x && x.ok ? { children: x.children, hasMore: x.hasMore } : null; },
      () => cancelFind.current !== mine);
    if (cancelFind.current !== mine) return;
    setFinding(false);
    if (r.failed) { setFmsg(t('vxJsErrChanged')); return; }
    setHits(r.hits);
    setFmsg(r.hits.length ? (r.truncated ? t('vxJsFindPart') : '') : t('vxJsFindNone').replace('{n}', String(r.scanned)));
    if (r.hits.length) void jumpSteps(r.hits[0].steps, fq.trim());
  };
  const stepHit = (d: number) => {
    if (!hits.length) return;
    const n = (hitI + d + hits.length) % hits.length;
    setHitI(n);
    void jumpSteps(hits[n].steps, fq.trim());
  };
  useEffect(() => () => { cancelFind.current++; }, []);

  const copyPath = async (path: string) => {
    const m = window.electronAPI?.viewer?.copyPath;
    const done = () => announce(t('vwPathCopied').replace('{p}', path));
    if (m) { const r = await m(path).catch(() => ({ success: false })); if (r.success) { done(); return; } }
    void navigator.clipboard?.writeText(path).then(done).catch(() => undefined);
  };
  const copyValue = async (row: Extract<StreamRow, { type: 'node' }>) => {
    const cur = idxRef.current;
    if (!cur || !api?.jsonValue) return;
    const r = await api.jsonValue(file, { start: row.start, end: row.end, sig: cur.sig }).catch(() => null);
    if (!r || !r.ok) { announce(r && r.error === 'too-large' ? t('vxJsValueTooBig') : t('vtCopyFail')); return; }
    announce((await copyViewerText(r.text)) ? t('vtCopied') : t('vtCopyFail'));
  };

  const goto = (i: number) => {
    const r = view.rows[i];
    if (!r) return;
    setFocus(r.path);
    const el = box.current;
    if (el) { if (i * ROW_H < el.scrollTop) el.scrollTop = i * ROW_H; else if ((i + 1) * ROW_H > el.scrollTop + el.clientHeight) el.scrollTop = (i + 1) * ROW_H - el.clientHeight; }
  };
  useEffect(() => { // yola gitten sonra hedef satıra kaydır ve ağaca odaklan
    if (!want) return;
    const i = view.rows.findIndex((r) => r.path === want);
    if (i < 0) return;
    goto(i); setWant(null); box.current?.focus();
  }, [want, view]); // eslint-disable-line react-hooks/exhaustive-deps
  const onKey = (e: React.KeyboardEvent) => {
    const i = view.rows.findIndex((r) => r.path === focus);
    const cur = view.rows[i];
    if (!cur) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); goto(i + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); goto(i - 1); }
    else if (cur.type === 'more') { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); more(cur); } }
    else if (e.key === 'ArrowRight' && cur.count && !cur.open) { e.preventDefault(); toggle(cur); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); if (cur.open) toggle(cur); else { const p = [...view.rows.slice(0, i)].reverse().findIndex((r) => r.depth < cur.depth); if (p >= 0) goto(i - 1 - p); } }
    else if (e.key === 'Enter' && cur.count) { e.preventDefault(); toggle(cur); }
    else if (e.key.toLowerCase() === 'c' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); void copyPath(cur.path); }
    else if (e.key.toLowerCase() === 'v' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); void copyValue(cur); }
  };

  if (err) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-3 p-6 text-center text-[12.5px] text-zinc-400">
        <p role="alert">{err}</p>
        <div className="flex gap-2">
          <button type="button" onClick={() => setGen((g) => g + 1)} className="motion-press h-8 px-3 rounded-md bg-zinc-700/60 hover:bg-zinc-700 text-zinc-200">{t('vxJsReopen')}</button>
          <button type="button" onClick={onClose} className="motion-press h-8 px-3 rounded-md bg-zinc-700/60 hover:bg-zinc-700 text-zinc-200">{t('vwBackToText')}</button>
        </div>
      </div>
    );
  }
  if (!idx) return <div className="h-full flex items-center justify-center text-[12.5px] text-zinc-500" aria-live="polite">{t('vxJsOpening')}</div>;

  const { start, end } = windowRange(scrollTop, vh, ROW_H, view.rows.length);
  return (
    <div className="h-full flex flex-col text-[12.5px]">
      <div className="flex flex-wrap items-center gap-2 px-2 py-1.5 border-b border-nv-border">
        <button className="icon-btn" onClick={() => setExpanded(new Set(['$']))} title={t('vwCollapseAll')} aria-label={t('vwCollapseAll')}><ListChevronsDownUp size={14} /></button>
        <input value={gq} onChange={(e) => { setGq(e.target.value); setGmsg(''); }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void jump(); } }} placeholder={t('vxJsGoto')} aria-label={t('vxJsGoto')} spellCheck={false} dir="ltr" data-json-goto className="h-7 w-52 px-2 rounded bg-nv-input border border-zinc-700 focus:border-indigo-500 text-[12px] font-mono text-zinc-100 outline-none" />
        <input value={fq} onChange={(e) => { setFq(e.target.value); setHits([]); setFmsg(''); }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (hits.length) stepHit(e.shiftKey ? -1 : 1); else void find(); } }} placeholder={t('vxJsFind')} aria-label={t('vxJsFind')} spellCheck={false} data-json-find className="h-7 w-44 px-2 rounded bg-nv-input border border-zinc-700 focus:border-indigo-500 text-[12px] text-zinc-100 outline-none" />
        {hits.length > 0 && <>
          <button className="icon-btn" onClick={() => stepHit(-1)} title={t('vxJsFindPrev')} aria-label={t('vxJsFindPrev')}>↑</button>
          <button className="icon-btn" onClick={() => stepHit(1)} title={t('vxJsFindNext')} aria-label={t('vxJsFindNext')}>↓</button>
          <span role="status" className="text-[11px] text-zinc-400">{t('vxJsFindRes').replace('{a}', String(hitI + 1)).replace('{b}', String(hits.length))}</span>
        </>}
        {fmsg && <span role="status" className="text-[11px] text-amber-300">{fmsg}</span>}
        {gmsg && <span role="status" className="text-[11px] text-rose-300">{gmsg}</span>}
        <span className="text-[11px] text-zinc-500" dir="ltr">{t('vxJsInfo').replace('{s}', sizeLabel(idx.size)).replace('{n}', String(idx.root.count))}</span>
        <span className="ms-auto text-[11px] text-zinc-500">{t('vwReadOnly')}{view.truncated ? ` · ${t('vwJsonTruncated')}` : ''}</span>
        <button className="icon-btn" onClick={onClose} title={t('vwBackToText')} aria-label={t('vwBackToText')}><FileText size={14} /></button>
      </div>
      <p className="px-2 py-1 border-b border-nv-border text-[11px] text-zinc-500">{t('vxJsStream')}</p>
      <div ref={box} className="flex-1 min-h-0 overflow-auto font-mono text-[12px]" onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)} onKeyDown={onKey} role="tree" aria-label={name} tabIndex={0} aria-activedescendant={`js-${view.rows.findIndex((r) => r.path === focus)}`}>
        <div style={{ height: view.rows.length * ROW_H, position: 'relative', minWidth: 'max-content' }}>
          {view.rows.slice(start, end).map((r, k) => r.type === 'more' ? (
            <div key={r.path} id={`js-${start + k}`} role="treeitem" aria-level={r.depth + 1} aria-selected={focus === r.path} onClick={() => { setFocus(r.path); more(r); }}
              className={`absolute left-0 right-0 flex items-center cursor-pointer text-indigo-300 hover:bg-white/5 ${focus === r.path ? 'bg-indigo-500/15' : ''}`} style={{ top: (start + k) * ROW_H, height: ROW_H, paddingInlineStart: 8 + r.depth * 16 + 20 }}>
              {busy === r.parent ? t('vxJsLoading') : t('vxJsMore').replace('{a}', String(r.loaded)).replace('{b}', String(r.total ?? '?'))}
            </div>
          ) : (
            <div key={r.path} id={`js-${start + k}`} role="treeitem" aria-level={r.depth + 1} aria-expanded={r.count && isContainer(r.kind) ? r.open : undefined} aria-selected={focus === r.path}
              onClick={() => { setFocus(r.path); toggle(r); }}
              className={`group absolute left-0 right-0 flex items-center gap-1 pe-2 cursor-default hover:bg-white/5 ${focus === r.path ? 'bg-indigo-500/15' : ''}`}
              style={{ top: (start + k) * ROW_H, height: ROW_H, paddingInlineStart: 8 + r.depth * 16 }}>
              <span className="w-4 shrink-0 text-zinc-500">{r.count && isContainer(r.kind) ? (r.open ? <ChevronDown size={13} /> : <ChevronRight size={13} />) : null}</span>
              <span className="text-zinc-300 whitespace-nowrap">{r.key}</span>
              <span className="text-zinc-600">:</span>
              <span className={`${TONE[r.kind]} whitespace-nowrap`}>{r.preview}</span>
              {busy === r.path && <span className="text-[11px] text-zinc-500" aria-live="polite">{t('vxJsLoading')}</span>}
              <button type="button" tabIndex={-1} onClick={(e) => { e.stopPropagation(); void copyPath(r.path); }} title={`${t('vwCopyPath')}: ${r.path}`} aria-label={`${t('vwCopyPath')}: ${r.path}`} className="ms-1 shrink-0 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 text-zinc-500 hover:text-zinc-200"><Clipboard size={12} /></button>
              <button type="button" tabIndex={-1} onClick={(e) => { e.stopPropagation(); void copyValue(r); }} title={t('vtCopyValue')} aria-label={`${t('vtCopyValue')}: ${r.path}`} className="shrink-0 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 text-zinc-500 hover:text-zinc-200"><ClipboardCopy size={12} /></button>
            </div>
          ))}
        </div>
      </div>
      <div className="px-2 py-1 border-t border-nv-border text-[11px] text-zinc-500 truncate" dir="ltr">{focus.replace(/\u0000more$/, '')}</div>
    </div>
  );
};
