import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CaseSensitive, ChevronRight, History, Regex, Replace, Search as SearchIcon, WholeWord, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import { FileTypeIcon } from './FileTypeIcon';
import type { ReplaceHit, SearchHit } from '../types';
import '../i18n/uiTextAi'; // AI metinleri (gecikmeli yüklenen ek sözlük)
import '../i18n/uiTextTheme'; // taşınan metinler (gecikmeli sözlük)

interface Props {
  hasFolder: boolean;
  onOpenResult: (path: string, line: number) => void;
  /** Kaydedilmemiş değişikliği olan açık dosyaların yolları (değiştirme öncesi uyarı için). */
  dirtyPaths?: string[];
}

const norm = (p: string) => p.replace(/\\/g, '/').toLowerCase();
const hitKey = (h: { path: string; line: number }) => `${h.path}\u0000${h.line}`;
const btnBase = 'px-2 h-6 text-[11px] shrink-0 rounded-(--r-md) motion-press disabled:opacity-50';
const fieldCls = 'flex items-center gap-1.5 min-w-0 h-8 px-2 rounded-(--r-md) bg-nv-input border border-zinc-700 focus-within:border-indigo-500 transition-colors duration-(--dur-fast)';

// ---- Yerel arama geçmişi (yalnız bu cihazda, localStorage; dışarı gönderilmez) ----
const HIST_KEY = 'nova.search.history.v1';
const HIST_MAX = 8;
const loadQueries = (): string[] => {
  try {
    const v = JSON.parse(localStorage.getItem(HIST_KEY) || '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string' && x.length >= 2 && x.length <= 200).slice(0, HIST_MAX) : [];
  } catch { return []; }
};
const saveQueries = (q: string[]) => { try { localStorage.setItem(HIST_KEY, JSON.stringify(q)); } catch { /* kota/özel mod */ } };

// Eşleşme vurgusu: sorgudan (düz/regex/tam sözcük) aynı kuralla RegExp kurar; geçersizse vurgusuz kalır.
export function buildMatcher(query: string, regex: boolean, wholeWord: boolean, caseSensitive: boolean): RegExp | null {
  try {
    let src = regex ? query : query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (wholeWord) src = `\\b(?:${src})\\b`;
    return new RegExp(src, caseSensitive ? 'g' : 'gi');
  } catch { return null; }
}

/** Satırı kırpar (uzun satırda ilk eşleşmeye ortalar) ve eşleşmeleri <mark> ile işaretler. */
function renderHit(text: string, re: RegExp | null): React.ReactNode {
  let line = text.replace(/^\s+/, '');
  if (!re) return line;
  re.lastIndex = 0;
  const first = re.exec(line);
  let cut = 0;
  if (first && first.index > 28) { cut = first.index - 18; line = '…' + line.slice(cut); }
  const parts: React.ReactNode[] = [];
  let last = 0;
  let n = 0;
  re.lastIndex = 0;
  for (let m = re.exec(line); m && n < 20; m = re.exec(line), n++) {
    if (m[0].length === 0) { re.lastIndex++; continue; }
    if (m.index > last) parts.push(line.slice(last, m.index));
    parts.push(<mark key={m.index} className="bg-indigo-500/35 text-zinc-50 rounded-sm px-px">{m[0]}</mark>);
    last = m.index + m[0].length;
  }
  if (last < line.length) parts.push(line.slice(last));
  return parts.length ? <>{parts}</> : line;
}

// Yumuşak açılıp kapanan grup (grid satır geçişi)
const Collapse: React.FC<{ open: boolean; children: React.ReactNode }> = ({ open, children }) => (
  <div style={{ display: 'grid', gridTemplateRows: open ? '1fr' : '0fr', transition: 'grid-template-rows var(--dur-base) var(--ease-out-soft)' }}>
    <div className="overflow-hidden min-h-0">{children}</div>
  </div>
);

export const SearchPanel: React.FC<Props> = ({ hasFolder, onOpenResult, dirtyPaths = [] }) => {
  const [query, setQuery] = useState('');
  const [caseSensitive, setCase] = useState(false);
  const [regex, setRegex] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [showReplace, setShowReplace] = useState(false);
  const [replacement, setReplacement] = useState('');
  // Önizleme: null = normal arama görünümü
  const [preview, setPreview] = useState<{ hits: ReplaceHit[]; truncated: boolean } | null>(null);
  const [off, setOff] = useState<Set<string>>(new Set()); // hariç tutulan "yol\0satır" anahtarları
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [rerun, setRerun] = useState(0);
  const [results, setResults] = useState<SearchHit[]>([]);
  const [truncated, setTruncated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [bad, setBad] = useState(false);
  const [closed, setClosed] = useState<Set<string>>(new Set()); // daraltılmış dosya grupları
  const [recent, setRecent] = useState<string[]>(() => loadQueries());
  const seq = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => { input.current?.focus(); }, []);

  useEffect(() => {
    const api = window.electronAPI?.search;
    if (!api || !hasFolder || query.trim().length < 2 || preview) {
      setResults([]); setTruncated(false); setBad(false); setLoading(false);
      return;
    }
    const my = ++seq.current;
    setLoading(true);
    const reqId = `s${my}`;
    const id = setTimeout(() => {
      void api.text({ query, regex, caseSensitive, wholeWord, id: reqId }).then((r) => {
        if (seq.current !== my || r.cancelled) return;
        setResults(r.results); setTruncated(r.truncated); setBad(r.error === 'regex'); setLoading(false); setClosed(new Set());
      }).catch(() => { if (seq.current === my) setLoading(false); });
    }, 300);
    return () => { clearTimeout(id); void api.cancel?.(reqId); };
  }, [query, regex, caseSensitive, wholeWord, hasFolder, preview, rerun]);

  const groups = useMemo(() => {
    const m = new Map<string, SearchHit[]>();
    for (const r of results) m.set(r.rel, [...(m.get(r.rel) ?? []), r]);
    return [...m.entries()];
  }, [results]);
  const matcher = useMemo(() => buildMatcher(query, regex, wholeWord, caseSensitive), [query, regex, wholeWord, caseSensitive]);

  const pvGroups = useMemo(() => {
    const m = new Map<string, ReplaceHit[]>();
    for (const r of preview?.hits ?? []) m.set(r.rel, [...(m.get(r.rel) ?? []), r]);
    return [...m.entries()];
  }, [preview]);
  const chosen = useMemo(() => (preview?.hits ?? []).filter((h) => !off.has(hitKey(h))), [preview, off]);

  // Son aramalar: yalnız anlamlı (sonuç veren) aramalar, en yenisi başta, yinelenmez
  const remember = (q: string) => {
    const v = q.trim();
    if (v.length < 2 || v.length > 200) return;
    setRecent((p) => { const n = [v, ...p.filter((x) => x !== v)].slice(0, HIST_MAX); saveQueries(n); return n; });
  };
  const clearRecent = () => { setRecent([]); saveQueries([]); };
  const open = (path: string, line: number) => { remember(query); onOpenResult(path, line); };

  const startPreview = async () => {
    const api = window.electronAPI?.search;
    if (!api?.replace || busy || query.length < 1) return;
    setBusy(true); setNote(null);
    try {
      const r = await api.replace({ mode: 'preview', query, replacement, regex, caseSensitive, wholeWord, id: 'rp' });
      if (r.cancelled) return;
      if (r.error === 'empty-match') setNote({ ok: false, text: t('srEmptyMatch') });
      else if (r.error === 'regex') setBad(true);
      else if (!r.results?.length) setNote({ ok: false, text: t('srNoChange') });
      else { setBad(false); setOff(new Set()); setPreview({ hits: r.results, truncated: !!r.truncated }); }
    } catch { setNote({ ok: false, text: t('srNoChange') }); } finally { setBusy(false); }
  };

  const applyChosen = async () => {
    const api = window.electronAPI?.search;
    if (!api?.replace || busy || !chosen.length) return;
    const paths = new Set(chosen.map((h) => norm(h.path)));
    const dirty = dirtyPaths.filter((p) => paths.has(norm(p))).length;
    const msg = (dirty ? `${t('srDirtyWarn').replace('{n}', String(dirty))}\n\n` : '') + t('srConfirm').replace('{n}', String(chosen.length));
    if (!window.confirm(msg)) return;
    const byFile = new Map<string, number[]>();
    for (const h of chosen) byFile.set(h.path, [...(byFile.get(h.path) ?? []), h.line]);
    setBusy(true);
    try {
      const r = await api.replace({ mode: 'apply', query, replacement, regex, caseSensitive, wholeWord, selection: [...byFile].map(([path, lines]) => ({ path, lines })) });
      if (!r.success) { setNote({ ok: false, text: t('srFailed').replace('{n}', String(byFile.size)) }); return; }
      const parts = [t('srDone').replace('{n}', String(r.lines ?? 0)).replace('{f}', String(r.files ?? 0))];
      if (r.skipped) parts.push(t('srSkipped').replace('{n}', String(r.skipped)));
      if (r.failed?.length) parts.push(t('srFailed').replace('{n}', String(r.failed.length)));
      setNote({ ok: !r.failed?.length, text: parts.join(' — ') });
      setPreview(null); setRerun((n) => n + 1);
    } catch { setNote({ ok: false, text: t('srFailed').replace('{n}', String(byFile.size)) }); } finally { setBusy(false); }
  };

  const toggleHit = (h: ReplaceHit) => setOff((p) => { const n = new Set(p); const k = hitKey(h); if (n.has(k)) n.delete(k); else n.add(k); return n; });
  const toggleFile = (hits: ReplaceHit[]) => setOff((p) => {
    const n = new Set(p);
    const allOn = hits.every((h) => !n.has(hitKey(h)));
    for (const h of hits) { if (allOn) n.add(hitKey(h)); else n.delete(hitKey(h)); }
    return n;
  });
  const toggleGroup = (rel: string) => setClosed((p) => { const n = new Set(p); if (n.has(rel)) n.delete(rel); else n.add(rel); return n; });

  // Klavye: girişte ↓ ilk sonuca; sonuçlarda ↑/↓ satır satır, ↑ ilk satırda girişe döner
  const hitEls = () => Array.from(list.current?.querySelectorAll<HTMLElement>('[data-hit]') ?? []);
  const focusHit = (i: number) => { const els = hitEls(); const el = els[i]; if (el) { el.focus(); el.scrollIntoView({ block: 'nearest' }); } };
  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const els = hitEls();
    const i = els.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    e.preventDefault();
    if (e.key === 'ArrowUp' && i === 0) input.current?.focus();
    else focusHit(Math.max(0, Math.min(els.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1))));
  };

  const tog = (on: boolean) => `h-6 w-6 shrink-0 inline-flex items-center justify-center rounded-(--r-md) motion-press ${on ? 'bg-indigo-500/25 text-indigo-200' : 'text-zinc-400 hover:bg-nv-hover hover:text-zinc-100'}`;
  const hasQuery = query.trim().length >= 2;

  return (
    <div className="flex flex-col h-full min-w-0 overflow-hidden text-[12px]">
      <div className="h-9 flex items-center ps-4 pe-3 gap-2 text-[11px] uppercase tracking-wide text-zinc-400 shrink-0 min-w-0">
        <span className="truncate">{t('actSearch')}</span>
        <span className="flex-1" />
        {loading && <span className="size-1.5 rounded-full bg-indigo-400 animate-pulse shrink-0" role="status" aria-label={t('srSearching')} title={t('srSearching')} />}
      </div>
      <div className="px-3 pb-2 shrink-0 min-w-0">
        <div className="flex items-stretch gap-1 min-w-0">
          <button
            className={`${tog(showReplace)} h-8! w-5! self-stretch`}
            onClick={() => { setShowReplace((v) => !v); setPreview(null); setNote(null); }}
            title={t('srReplaceToggle')}
            aria-label={t('srReplaceToggle')}
            aria-expanded={showReplace}
          >
            <ChevronRight size={13} className={`transition-transform duration-(--dur-base) ease-(--ease-out-soft) ${showReplace ? 'rotate-90' : ''}`} />
          </button>
          <div className={`${fieldCls} flex-1`}>
            <SearchIcon size={13} className="text-zinc-500 shrink-0" />
            <input
              ref={input}
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPreview(null); setNote(null); }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown' && hitEls().length) { e.preventDefault(); focusHit(0); }
                else if (e.key === 'Enter') remember(query);
                else if (e.key === 'Escape' && query) { e.stopPropagation(); setQuery(''); setPreview(null); }
              }}
              placeholder={t('searchPlaceholder')}
              aria-label={t('actSearch')}
              spellCheck={false}
              className="flex-1 min-w-0 bg-transparent outline-none text-[12px] text-zinc-100 placeholder:text-zinc-500"
            />
            {query && (
              <button onClick={() => { setQuery(''); setPreview(null); setNote(null); input.current?.focus(); }} title={t('srClear')} aria-label={t('srClear')} className="shrink-0 text-zinc-500 hover:text-zinc-100 motion-press rounded-sm"><X size={13} /></button>
            )}
          </div>
        </div>
        {/* Seçenekler: girişin altında ayrı satır; dar kenar çubuğunda da taşmaz */}
        <div className="mt-1.5 flex items-center gap-0.5 ps-6 min-w-0">
          <button className={tog(caseSensitive)} onClick={() => { setCase((v) => !v); setPreview(null); }} title={t('searchCase')} aria-label={t('searchCase')} aria-pressed={caseSensitive}><CaseSensitive size={14} /></button>
          <button className={tog(wholeWord)} onClick={() => { setWholeWord((v) => !v); setPreview(null); }} title={t('srWord')} aria-label={t('srWord')} aria-pressed={wholeWord}><WholeWord size={14} /></button>
          <button className={tog(regex)} onClick={() => { setRegex((v) => !v); setPreview(null); }} title={t('searchRegex')} aria-label={t('searchRegex')} aria-pressed={regex}><Regex size={14} /></button>
          <span className="flex-1 min-w-0" />
          {!preview && results.length > 0 && (
            <span className="text-[10.5px] text-zinc-500 truncate min-w-0 animate-fade-in" title={`${t('searchCount').replace('{n}', String(results.length)).replace('{f}', String(groups.length))}${truncated ? ` — ${t('searchTruncated')}` : ''}`}>
              {t('searchCount').replace('{n}', String(results.length)).replace('{f}', String(groups.length))}
            </span>
          )}
        </div>
        {showReplace && (
          <div className="mt-1.5 ps-6 flex flex-col gap-1 min-w-0 animate-fade-in">
            <div className={fieldCls}>
              <Replace size={13} className="text-zinc-500 shrink-0" />
              <input
                value={replacement}
                onChange={(e) => { setReplacement(e.target.value); setPreview(null); }}
                placeholder={t('srReplacePlaceholder')}
                aria-label={t('srReplacePlaceholder')}
                maxLength={2000}
                spellCheck={false}
                className="flex-1 min-w-0 bg-transparent outline-none text-[12px] text-zinc-100 placeholder:text-zinc-500"
              />
            </div>
            <button className={`${btnBase} w-full bg-nv-hover text-zinc-200 hover:text-white truncate`} disabled={busy || !!preview || query.length < 1} onClick={() => void startPreview()}>{t('srReplaceAll')}</button>
          </div>
        )}
        {bad && <p className="mt-1.5 text-rose-400 animate-fade-in">{t('searchBadRegex')}</p>}
        {note && <p className={`mt-1.5 break-words animate-fade-in ${note.ok ? 'text-zinc-400' : 'text-rose-400'}`} role="status">{note.text}</p>}
      </div>
      <div ref={list} onKeyDown={onListKey} className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-1.5 pb-2">
        {preview ? (
          <>
            <div className="px-1.5 pb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-zinc-500">
              <span className="flex-1 min-w-[8rem] truncate">
                {t('srPreviewCount').replace('{n}', String(chosen.length)).replace('{f}', String(new Set(chosen.map((h) => h.path)).size))}
                {preview.truncated ? ` — ${t('searchTruncated')}` : ''}
              </span>
              <button className={`${btnBase} bg-nv-hover text-zinc-200`} onClick={() => setPreview(null)}>{t('srBack')}</button>
              <button className={`${btnBase} bg-indigo-600 text-white hover:bg-indigo-500`} disabled={busy || !chosen.length} onClick={() => void applyChosen()}>{t('srApply').replace('{n}', String(chosen.length))}</button>
            </div>
            {pvGroups.map(([rel, hits], gi) => (
              <div key={rel} className="mb-1 rounded-(--r-md) motion-rise" style={{ '--i': Math.min(gi, 8) } as React.CSSProperties}>
                <label className="px-1.5 py-0.5 text-zinc-300 flex items-center gap-1.5 cursor-pointer min-w-0 rounded-(--r-md) hover:bg-nv-hover/60 transition-colors duration-(--dur-fast)" title={`${rel} — ${t('srExclude')}`}>
                  <input type="checkbox" className="shrink-0" checked={hits.every((h) => !off.has(hitKey(h)))} onChange={() => toggleFile(hits)} aria-label={`${t('srExclude')}: ${rel}`} />
                  <FileTypeIcon name={rel.split('/').pop() ?? rel} size={13} />
                  <span className="truncate min-w-0">{rel}</span>
                </label>
                {hits.map((h) => (
                  <div key={hitKey(h)} className="ps-5 pe-1.5 py-0.5 flex gap-2 items-start rounded-(--r-md) hover:bg-nv-hover transition-colors duration-(--dur-fast)">
                    <input type="checkbox" className="mt-1 shrink-0" checked={!off.has(hitKey(h))} onChange={() => toggleHit(h)} aria-label={`${t('srExclude')}: ${rel}:${h.line}`} />
                    <button className="min-w-0 flex-1 text-start font-mono" onClick={() => open(h.path, h.line)} title={`${rel}:${h.line}`}>
                      <span className="block truncate text-rose-300/80 line-through">{h.line}: {h.before}</span>
                      <span className="block truncate text-emerald-300/90">{h.line}: {h.after}</span>
                    </button>
                  </div>
                ))}
              </div>
            ))}
          </>
        ) : !hasFolder ? (
          <p className="px-2 text-zinc-500">{t('searchNoFolder')}</p>
        ) : hasQuery && !loading && results.length === 0 && !bad ? (
          <div className="px-2 py-6 flex flex-col items-center gap-2 text-zinc-500 text-center animate-fade-in">
            <SearchIcon size={20} className="opacity-60" />
            <p>{t('cpNoResults')}</p>
          </div>
        ) : hasQuery ? (
          <>
            {groups.map(([rel, hits], gi) => {
              const shut = closed.has(rel);
              const slash = rel.lastIndexOf('/');
              const name = slash < 0 ? rel : rel.slice(slash + 1);
              const dir = slash < 0 ? '' : rel.slice(0, slash);
              return (
                <div key={rel} className="mb-0.5 motion-rise" style={{ '--i': Math.min(gi, 8) } as React.CSSProperties}>
                  <button
                    className="w-full flex items-center gap-1.5 h-6 px-1.5 min-w-0 text-start text-zinc-200 rounded-(--r-md) motion-press hover:bg-nv-hover/70"
                    onClick={() => toggleGroup(rel)}
                    aria-expanded={!shut}
                    title={rel}
                  >
                    <ChevronRight size={12} className={`shrink-0 text-zinc-500 transition-transform duration-(--dur-base) ease-(--ease-out-soft) ${shut ? '' : 'rotate-90'}`} />
                    <FileTypeIcon name={name} size={13} />
                    <span className="shrink-0 max-w-[60%] truncate">{name}</span>
                    {dir && <span className="truncate min-w-0 text-[11px] text-zinc-500">{dir}</span>}
                    <span className="flex-1" />
                    <span className="text-[10px] px-1.5 rounded-full bg-indigo-500/25 text-indigo-300 font-medium shrink-0">{hits.length}</span>
                  </button>
                  <Collapse open={!shut}>
                    {!shut && hits.map((h) => (
                      <button
                        key={`${h.line}-${h.text}`}
                        data-hit
                        className="w-full flex items-center gap-2 ps-6 pe-1.5 h-6 min-w-0 text-start rounded-(--r-md) motion-press hover:bg-nv-hover focus-visible:bg-nv-active focus-visible:outline-none focus-visible:shadow-[inset_2px_0_0_var(--color-indigo-500)]"
                        onClick={() => open(h.path, h.line)}
                        title={`${rel}:${h.line}`}
                      >
                        <span className="text-zinc-500 shrink-0 w-7 text-end tabular-nums">{h.line}</span>
                        <span className="truncate min-w-0 text-zinc-400 font-mono">{renderHit(h.text, matcher)}</span>
                      </button>
                    ))}
                  </Collapse>
                </div>
              );
            })}
            {truncated && <p className="px-2 pt-1 text-[11px] text-zinc-500">{t('searchTruncated')}</p>}
          </>
        ) : recent.length > 0 ? (
          <div className="px-1.5 animate-fade-in">
            <div className="flex items-center gap-1.5 h-6 text-[11px] uppercase tracking-wide text-zinc-500">
              <History size={12} className="shrink-0" />
              <span className="truncate flex-1 min-w-0">{t('srRecent')}</span>
              <button onClick={clearRecent} className="text-[10.5px] normal-case tracking-normal text-zinc-500 hover:text-zinc-200 motion-press rounded-sm px-1 shrink-0">{t('srClearHistory')}</button>
            </div>
            <div className="flex flex-col">
              {recent.map((q, i) => (
                <button
                  key={q}
                  onClick={() => { setQuery(q); input.current?.focus(); }}
                  className="motion-rise w-full h-6 px-1.5 flex items-center gap-1.5 min-w-0 text-start rounded-(--r-md) text-zinc-300 motion-press hover:bg-nv-hover"
                  style={{ '--i': Math.min(i, 8) } as React.CSSProperties}
                  title={q}
                >
                  <SearchIcon size={11} className="text-zinc-600 shrink-0" />
                  <span className="truncate min-w-0 font-mono">{q}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <p className="px-2 pt-1 text-zinc-600 text-[11px]">{t('srHint')}</p>
        )}
      </div>
    </div>
  );
};
