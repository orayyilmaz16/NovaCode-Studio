import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextBrain';
import type { FileItem } from '../types';
import { useFocusTrap } from '../services/useFocusTrap';
import { BODY_INDEX_LIMIT, buildIndex, extractHeadings, findBacklinks, notesForFile, parseWikilinks, pushRecent, relativeTo, resolveTarget, sanitizeStored, searchFullText, stripFrontmatter, togglePin, windowRows, wikiToText, type BrainNote } from '../services/brainNotes';
import { BrainMiniGraph } from './BrainMiniGraph';
import { Markdown } from './Markdown';

// Proje beyni not gezgini: docs/brain altındaki notları (kasa) uygulama içinde SALT OKUNUR gezer. Yalnız yerel dosya okur (readDirectory/readFile IPC, çalışma klasörü
// doğrulamasıyla); ağa, yapay zekâya ve analitiğe hiçbir şey gitmez. Notlar HTML basılmadan Markdown bileşeniyle çizilir. Kural: docs/brain/actions/obsidian.md
const DIRS = ['', 'actions', 'details', 'decisions', 'qa'] as const;
const MAX_BYTES = 256 * 1024;
const STORE_RECENT = 'nova.brain.recent';
const STORE_PINNED = 'nova.brain.pinned';
const BATCH = 12;
const ROW_H = 28; // E7: liste satır yüksekliği (sabit; sanallaştırma buna dayanır)

export const BrainExplorer: React.FC<{ rootPath: string | null; activePath?: string | null; onOpenFile: (path: string) => void; onClose: () => void }> = ({ rootPath, activePath, onOpenFile, onClose }) => {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, true, onClose);
  const [index, setIndex] = useState<BrainNote[] | null>(null);
  const [query, setQuery] = useState('');
  const [stack, setStack] = useState<BrainNote[]>([]);
  const [body, setBody] = useState<{ text: string; links: { target: string; label: string }[] } | 'fail' | 'loading' | null>(null);
  const current = stack[stack.length - 1] ?? null;
  // E1/E2: ham not metinleri (en çok 256 KB/not) yalnız bellekte, ilk aramada ya da ilk geri bağlantı isteğinde tembel okunur; hiçbir yere yazılmaz/gönderilmez
  const [raw, setRaw] = useState<Map<string, string> | null>(null);
  const [reading, setReading] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);
  const [pinned, setPinned] = useState<string[]>([]);
  const [scroll, setScroll] = useState({ top: 0, h: 400 });

  useEffect(() => {
    let live = true;
    const api = window.electronAPI;
    if (!rootPath || !api?.readDirectory) { setIndex([]); return; }
    void (async () => {
      const entries = await Promise.all(DIRS.map(async (d) => {
        const dir = `${rootPath}/docs/brain${d ? `/${d}` : ''}`;
        const items: FileItem[] = await api.readDirectory(dir, { shallow: true }).catch(() => [] as FileItem[]);
        return { dir: d, files: items.filter((i) => i.type === 'file' && i.path).map((i) => ({ name: i.name, path: i.path as string })) };
      }));
      if (live) {
        const idx = buildIndex(entries);
        setIndex(idx);
        try { setRecent(sanitizeStored(localStorage.getItem(STORE_RECENT), idx)); setPinned(sanitizeStored(localStorage.getItem(STORE_PINNED), idx)); } catch { /* yerel ayar yok */ }
      }
    })();
    return () => { live = false; };
  }, [rootPath]);

  const open = useCallback((n: BrainNote, replace = false) => setStack((s) => (replace ? [n] : [...s, n])), []);
  const save = (key: string, v: string[]) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* yerel ayar yok */ } };
  useEffect(() => {
    if (!current) return;
    setRecent((r) => { const v = pushRecent(r, current.path); save(STORE_RECENT, v); return v; });
  }, [current]);
  const loadAll = useCallback(async () => {
    if (raw || reading || !index?.length) return;
    setReading(true);
    const map = new Map<string, string>();
    for (let i = 0; i < index.length; i += BATCH) {
      await Promise.all(index.slice(i, i + BATCH).map(async (n) => {
        const r = await window.electronAPI?.readFile(n.path, { maxBytes: BODY_INDEX_LIMIT, optional: true }).catch(() => null);
        if (typeof r === 'string') map.set(n.path, r.replace(/\r\n/g, '\n'));
      }));
    }
    setRaw(map);
    setReading(false);
  }, [raw, reading, index]);
  const activeRel = useMemo(() => relativeTo(rootPath, activePath), [rootPath, activePath]);
  useEffect(() => { if (query.trim().length >= 3 || current || activeRel) void loadAll(); }, [query, current, activeRel, loadAll]);
  useEffect(() => {
    if (index && index.length && !stack.length) { const home = resolveTarget('BRAIN', index); if (home) open(home, true); }
  }, [index, stack.length, open]);

  useEffect(() => {
    if (!current) { setBody(null); return; }
    let live = true;
    setBody('loading');
    void (async () => {
      const r = await window.electronAPI?.readFile(current.path, { maxBytes: MAX_BYTES, optional: true }).catch(() => null);
      if (!live) return;
      if (typeof r !== 'string') { setBody('fail'); return; }
      const text = stripFrontmatter(r);
      setBody({ text: wikiToText(text), links: parseWikilinks(text) });
    })();
    return () => { live = false; };
  }, [current]);

  // küçük harfli gövde dizini notlar okununca bir kez kurulur; her tuşta yeniden hesaplanmaz
  const lowered = useMemo(() => new Map([...(raw ?? new Map<string, string>())].map(([k, v]) => [k, stripFrontmatter(v).toLowerCase()])), [raw]);
  const shown = useMemo(() => (index ? searchFullText(index, lowered, query) : []), [index, lowered, query]);
  const backlinks = useMemo(() => (current && index && raw ? findBacklinks(current, index, raw).slice(0, 30) : []), [current, index, raw]);
  const toc = useMemo(() => (body && typeof body === 'object' ? extractHeadings(body.text) : []), [body]);
  const byPath = useMemo(() => new Map((index ?? []).map((n) => [n.path, n])), [index]);
  // E5: açık editör dosyasını izleyen aksiyon notları (aksiyon ön yazısındaki `watches`)
  const fileNotes = useMemo(() => (activeRel && index && raw ? notesForFile(activeRel, index, raw).slice(0, 6) : []), [activeRel, index, raw]);
  const isPinned = !!current && pinned.includes(current.path);
  const quick = (paths: string[]) => paths.map((p) => byPath.get(p)).filter((n): n is BrainNote => !!n);
  const links = useMemo(() => (body && typeof body === 'object' && index ? body.links.map((l) => ({ ...l, note: resolveTarget(l.target, index) })).filter((l) => l.note).slice(0, 40) : []), [body, index]);

  return (
    <div className="app-no-drag fixed inset-0 z-[200] flex items-center justify-center bg-black/65 p-4 animate-editor-in">
      <div ref={ref} role="dialog" aria-modal="true" aria-label={t('brTitle')} className="animate-dialog flex h-[80vh] w-[min(980px,100%)] flex-col rounded-xl border border-nv-border bg-nv-editor p-4">
        <div className="mb-1 flex items-center gap-2">
          <h2 className="flex-1 text-[15px] font-medium text-zinc-100">{t('brTitle')}{current ? ` · ${current.rel}` : ''}</h2>
          {stack.length > 1 && <button className="btn-ghost" onClick={() => setStack((s) => s.slice(0, -1))}>{t('brBack')}</button>}
          {current && <button className="btn-ghost" aria-pressed={isPinned} onClick={() => setPinned((p) => { const v = togglePin(p, current.path); save(STORE_PINNED, v); return v; })}>{isPinned ? t('brUnpin') : t('brPin')}</button>}
          {current && <button className="btn-ghost" onClick={() => { onOpenFile(current.path); onClose(); }}>{t('brOpenEditor')}</button>}
          <button data-autofocus className="btn-primary" onClick={onClose}>{t('brClose')}</button>
        </div>
        <p className="mb-3 text-[12px] text-zinc-500">{t('brLocalNote')}</p>
        {index && index.length === 0 ? <p className="text-[13px] text-zinc-400">{t('brNoBrain')}</p> : (
          <div className="flex min-h-0 flex-1 gap-3">
            <div className="flex w-[260px] shrink-0 flex-col">
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('brSearch')} aria-label={t('brFullText')} className="mb-2 h-8 rounded border border-nv-border bg-zinc-900 px-2 text-[13px] text-zinc-100 outline-none" />
              {reading && query.trim().length >= 3 && <p role="status" className="mb-1 px-1 text-[11.5px] text-zinc-500">{t('brIndexing')}</p>}
              {!query.trim() && fileNotes.length > 0 && (
                <div className="mb-2 border-b border-nv-border pb-2">
                  <h3 className="px-2 text-[11px] font-medium uppercase text-zinc-500">{t('brFileNotes')}</h3>
                  {fileNotes.map((n) => <button key={n.path} className="motion-fade block w-full truncate rounded px-2 py-0.5 text-left text-[12px] text-zinc-300 hover:bg-zinc-800/50" title={n.rel} onClick={() => open(n)}>{n.name}</button>)}
                </div>
              )}
              {!query.trim() && (pinned.length > 0 || recent.length > 0) && (
                <div className="mb-2 border-b border-nv-border pb-2">
                  {[['brPinned', quick(pinned)], ['brRecent', quick(recent).filter((n) => !pinned.includes(n.path)).slice(0, 5)]].map(([k, list]) => (list as BrainNote[]).length > 0 && (
                    <div key={k as string} className="mb-1">
                      <h3 className="px-2 text-[11px] font-medium uppercase text-zinc-500">{t(k as 'brPinned' | 'brRecent')}</h3>
                      {(list as BrainNote[]).map((n) => <button key={n.path} className="motion-fade block w-full truncate rounded px-2 py-0.5 text-left text-[12px] text-zinc-300 hover:bg-zinc-800/50" title={n.rel} onClick={() => open(n)}>{n.name}</button>)}
                    </div>
                  ))}
                  <p className="px-2 text-[10.5px] text-zinc-600">{t('brLocalLists')}</p>
                </div>
              )}
              <ul className="min-h-0 flex-1 overflow-y-auto" onScroll={(e) => setScroll({ top: e.currentTarget.scrollTop, h: e.currentTarget.clientHeight })} ref={(el) => { if (el && el.clientHeight && el.clientHeight !== scroll.h) setScroll((s) => ({ ...s, h: el.clientHeight })); }}>
                {shown.length === 0 && index && <li className="px-2 py-1.5 text-[12px] text-zinc-500">{t('brNone')}</li>}
                {(() => {
                  // E7: yalnız görünen satırlar çizilir (sabit yükseklik, üst/alt boşluk öğeleri); 400 not sınırı kalktı
                  const w = windowRows(shown.length, scroll.top, scroll.h, ROW_H);
                  return (
                    <>
                      {w.start > 0 && <li aria-hidden style={{ height: w.start * ROW_H }} />}
                      {shown.slice(w.start, w.end).map((n) => (
                        <li key={n.path} style={{ height: ROW_H }}>
                          <button aria-current={current?.path === n.path ? 'true' : undefined} className={`motion-fade h-full w-full truncate rounded px-2 text-left text-[12.5px] ${current?.path === n.path ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-300 hover:bg-zinc-800/50'}`} title={n.rel} onClick={() => setStack([n])}>{n.rel}</button>
                        </li>
                      ))}
                      {w.end < shown.length && <li aria-hidden style={{ height: (shown.length - w.end) * ROW_H }} />}
                    </>
                  );
                })()}
              </ul>
            </div>
            <div className="min-w-0 flex-1 overflow-y-auto pr-1">
              {body === 'loading' && <p className="text-[13px] text-zinc-400">{t('brLoading')}</p>}
              {body === 'fail' && <p className="text-[13px] text-zinc-400">{t('brReadFail')}</p>}
              {body && typeof body === 'object' && (
                <>
                  {toc.length > 2 && (
                    <nav aria-label={t('brContents')} className="mb-3 rounded border border-nv-border p-2">
                      <h3 className="mb-1 text-[12px] font-medium text-zinc-400">{t('brContents')}</h3>
                      <ul className="text-[12px] text-zinc-300">
                        {toc.slice(0, 40).map((h, i) => <li key={`${h.slug}-${i}`} style={{ paddingInlineStart: (h.level - 1) * 12 }} className="truncate">{h.text}</li>)}
                      </ul>
                    </nav>
                  )}
                  <Markdown source={body.text} />
                  {current && index && raw && <BrainMiniGraph center={current} index={index} raw={raw} byPath={byPath} onOpen={(n) => open(n)} />}
                  {backlinks.length > 0 && (
                    <div className="mt-4 border-t border-nv-border pt-3">
                      <h3 className="mb-1 text-[12px] font-medium text-zinc-400">{t('brBacklinks')} ({backlinks.length})</h3>
                      <div className="flex flex-wrap gap-1.5">
                        {backlinks.map((n) => <button key={n.path} className="btn-ghost" title={n.rel} onClick={() => open(n)}>{n.name}</button>)}
                      </div>
                    </div>
                  )}
                  {links.length > 0 && (
                    <div className="mt-4 border-t border-nv-border pt-3">
                      <h3 className="mb-1 text-[12px] font-medium text-zinc-400">{t('brLinks')}</h3>
                      <div className="flex flex-wrap gap-1.5">
                        {links.map((l) => <button key={l.note!.path} className="btn-ghost" title={l.note!.rel} onClick={() => open(l.note!)}>{l.label}</button>)}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
