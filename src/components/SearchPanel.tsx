import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RecipePicker } from './RecipePicker';
import { StructuralSearch } from './StructuralSearch';
import { SavedSearchMenu } from './SavedSearchMenu';
import { CaseSensitive, ChevronRight, Crosshair, History, ListFilter, Regex, Replace, Search as SearchIcon, Sparkles, WholeWord, X, Zap } from 'lucide-react';
import { t } from '../i18n/uiText';
import { FileTypeIcon } from './FileTypeIcon';
import { SidebarSection } from './SidebarSection';
import type { GitStatus, ReplaceHit, SearchHit, SmartSearchResult } from '../types';
import { NO_MATCH_INCLUDE, changedAvailability, presetInclude, presetSource, type PresetId } from '../services/searchPresets';
import { changedRelPaths } from '../services/changedNav';
import { analyzeQuery, buildMatcher, buildTermMatcher, expandTerms, rankResults, suggestRecent, type HintId, type RankedGroup } from '../services/searchSmart';
import { frecency, loadHistory as loadOpenHistory } from '../services/explorerSmart';
import { TODO_QUERY, TODO_TAGS, buildTodoPrompt, filterTodos, parseTodo, type SearchSeed, type TodoTag } from '../services/todoSearch';
import { askAssistant } from '../services/aiBridge';
import '../i18n/uiTextAi'; // AI metinleri (gecikmeli yüklenen ek sözlük)
import '../i18n/uiTextTheme'; // taşınan metinler (gecikmeli sözlük)
import '../i18n/uiTextExplorerNav'; // dosya kapsamı metinleri (gecikmeli sözlük)
import '../i18n/uiTextEdExplorer'; // kapsam önayarı metinleri
import '../i18n/uiTextEdNav'; // "son değişenler" önayarı metinleri
import { askConfirm } from '../services/confirmBridge';
import { RECENT_MINUTES, DEFAULT_RECENT_MIN, clampMinutes, findRecent } from '../services/recentChanged';

interface Props {
  hasFolder: boolean;
  onOpenResult: (path: string, line: number) => void;
  /** Kaydedilmemiş değişikliği olan açık dosyaların yolları (değiştirme öncesi uyarı için). */
  dirtyPaths?: string[];
  /** Açık çalışma klasörü (sık açılan dosyalara göre sıralama için; yalnız yerel). */
  rootPath?: string | null;
  /** Dışarıdan hazır sorgu (ör. "TODO ve FIXME ara"): `n` değişince uygulanır. */
  seed?: SearchSeed | null;
  /** Açık dosya sekmelerinin yolları ("yalnız açık sekmeler" önayarı). */
  openPaths?: string[];
  /** Yerel Git durumu ("Git ile değişenler" önayarı; yeni IPC yok, GitHub oturumu yoksa önayar kapalı kalır). */
  gitStatus?: GitStatus;
}

type Mode = 'exact' | 'smart' | 'ai';
const MODE_KEY = 'nova.search.mode.v1';
const MODES: Mode[] = ['exact', 'smart', 'ai'];
const loadMode = (): Mode => { try { const v = localStorage.getItem(MODE_KEY); return v === 'smart' || v === 'ai' ? v : 'exact'; } catch { return 'exact'; } };
const SHOW_HITS = 5; // akıllı modda dosya başına ilk gösterilen satır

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

export const SearchPanel: React.FC<Props> = ({ hasFolder, onOpenResult, dirtyPaths = [], rootPath = null, seed = null, openPaths = [], gitStatus }) => {
  const [query, setQuery] = useState('');
  const [caseSensitive, setCase] = useState(false);
  const [regex, setRegex] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [showReplace, setShowReplace] = useState(false);
  const [scopeOpen, setScopeOpen] = useState(false); // dosya kapsamı alanları (dahil/hariç glob)
  const [incRaw, setInc] = useState('');
  const [exc, setExc] = useState('');
  const [preset, setPreset] = useState<PresetId | null>(null); // hızlı kapsam: açık sekmeler / Git ile değişenler (yazılan "dahil" alanının yerine geçer)
  const [recentMin, setRecentMin] = useState(DEFAULT_RECENT_MIN); // "son değişenler" süresi (dk)
  const [recentScan, setRecentScan] = useState<{ rel: string[]; capped: boolean; scanned: number } | 'busy' | 'fail' | null>(null);
  const changedState = changedAvailability(gitStatus);
  const openKey = openPaths.join('\0');
  const changedKey = gitStatus?.isRepo ? (gitStatus.files ?? []).map((f) => `${f.index}${f.worktree}${f.path}`).join('\0') : '';
  const presetPlan = useMemo(() => {
    if (!preset) return null;
    const changedRel = preset === 'changed' ? changedRelPaths(gitStatus, true) : [];
    return presetInclude(presetSource(preset, { openPaths, root: rootPath, changedRel, recentRel: typeof recentScan === 'object' && recentScan ? recentScan.rel : [] }));
  }, [preset, openKey, changedKey, rootPath, recentScan]); // eslint-disable-line react-hooks/exhaustive-deps
  // "Son değişenler": önayar açılınca ve süre değişince bir kez taranır (tek fs:readDir + tek fs:statMany, yerel); eski yanıt yenisini ezmez
  const recentSeq = useRef(0);
  useEffect(() => {
    if (preset !== 'recent') { recentSeq.current++; setRecentScan(null); return; }
    const api = window.electronAPI;
    const my = ++recentSeq.current;
    if (!rootPath || !api?.readDirectory || !api.statMany) { setRecentScan('fail'); return; }
    setRecentScan('busy');
    void findRecent(rootPath, recentMin, { readDir: (d) => api.readDirectory(d), statMany: (p) => api.statMany(p) }).then((r) => {
      if (my === recentSeq.current) setRecentScan(r.ok ? { rel: r.rel, capped: r.capped, scanned: r.scanned } : 'fail');
    });
  }, [preset, recentMin, rootPath]);
  const inc = presetPlan ? (presetPlan.count ? presetPlan.include : NO_MATCH_INCLUDE) : incRaw;
  const scopeOn = !!(inc.trim() || exc.trim());
  const [replacement, setReplacement] = useState('');
  // Önizleme: null = normal arama görünümü
  const [preview, setPreview] = useState<{ hits: ReplaceHit[]; truncated: boolean } | null>(null);
  const [off, setOff] = useState<Set<string>>(new Set()); // hariç tutulan "yol\0satır" anahtarları
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [remoteNote, setRemoteNote] = useState(false); // uzak arama: kısmi sonuç ya da regex desteklenmiyor
  const [rerun, setRerun] = useState(0);
  const [results, setResults] = useState<SearchHit[]>([]);
  const [truncated, setTruncated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [bad, setBad] = useState(false);
  const [closed, setClosed] = useState<Set<string>>(new Set()); // daraltılmış dosya grupları
  const [recent, setRecent] = useState<string[]>(() => loadQueries());
  const [structSeed, setStructSeed] = useState<{ pattern: string; replacement: string; n: number } | null>(null);
  const [mode, setModeRaw] = useState<Mode>(() => loadMode());
  const [smart, setSmart] = useState<SmartSearchResult | null>(null);
  const [off2, setOffTerms] = useState<Set<string>>(new Set()); // kullanıcının kapattığı terimler (küçük harf)
  const [aiTerms, setAiTerms] = useState<{ q: string; terms: string[] } | null>(null);
  const [ai, setAi] = useState<{ state: 'idle' | 'busy' | 'done' | 'fail'; msg?: string }>({ state: 'idle' });
  const [openGroups, setOpenGroups] = useState<Set<string>>(new Set()); // "+n daha" ile genişletilen gruplar
  const aiCache = useRef(new Map<string, string[]>());
  const aiBusyRef = useRef(false);
  const seq = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!seed) return;
    setModeRaw('exact'); setPreview(null); setNote(null); setSmart(null); setAi({ state: 'idle' });
    setQuery(seed.query); setRegex(seed.regex); setWholeWord(false); setCase(true);
  }, [seed?.n]); // eslint-disable-line react-hooks/exhaustive-deps
  const setMode = (m: Mode) => {
    setModeRaw(m); setPreview(null); setNote(null); setSmart(null); setAi({ state: 'idle' });
    try { localStorage.setItem(MODE_KEY, m); } catch { /* kota/özel mod */ }
    if (m === 'exact') setShowReplace(false);
  };
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => { input.current?.focus(); }, []);

  useEffect(() => {
    const api = window.electronAPI?.search;
    if (!api || !hasFolder || query.trim().length < 2 || preview || mode !== 'exact') {
      setResults([]); setTruncated(false); setBad(false); setRemoteNote(false);
      if (mode === 'exact') setLoading(false);
      return;
    }
    const my = ++seq.current;
    setLoading(true);
    const reqId = `s${my}`;
    const id = setTimeout(() => {
      void api.text({ query, regex, caseSensitive, wholeWord, include: inc, exclude: exc, id: reqId }).then((r) => {
        if (seq.current !== my || r.cancelled) return;
        setResults(r.results); setTruncated(r.truncated); setRemoteNote(!!r.partial || r.error === 'remote-regex'); setBad(r.error === 'regex'); setLoading(false); setClosed(new Set());
      }).catch(() => { if (seq.current === my) setLoading(false); });
    }, 300);
    return () => { clearTimeout(id); void api.cancel?.(reqId); };
  }, [query, regex, caseSensitive, wholeWord, inc, exc, hasFolder, preview, rerun, mode]);

  // ---- Akıllı / AI modu: terimler → tek geçişli çok terimli arama → yerelde ilgi sırası ----
  const analysis = useMemo(() => analyzeQuery(query), [query]);
  const baseTerms = useMemo(() => (mode === 'exact' ? [] : expandTerms(query)), [mode, query]);
  // AI terimleri (yalnız bu sorgu için geçerli) önce, yerel terimler arkadan tamamlar; en çok 8
  const allTerms = useMemo(() => {
    const seen = new Set<string>();
    const out: string[] = [];
    for (const x of [...(mode === 'ai' && aiTerms && aiTerms.q === query ? aiTerms.terms : []), ...baseTerms]) {
      const k = x.toLowerCase();
      if (!seen.has(k)) { seen.add(k); out.push(x); }
    }
    return out.slice(0, 8);
  }, [mode, aiTerms, baseTerms, query]);
  const aiSet = useMemo(() => new Set((mode === 'ai' && aiTerms && aiTerms.q === query ? aiTerms.terms : []).map((x) => x.toLowerCase())), [mode, aiTerms, query]);
  const activeTerms = useMemo(() => allTerms.filter((x) => !off2.has(x.toLowerCase())), [allTerms, off2]);
  const termKey = activeTerms.join('\u0001');
  const openHist = useMemo(() => loadOpenHistory(rootPath), [rootPath, smart]);

  useEffect(() => {
    const api = window.electronAPI?.search;
    if (mode === 'exact' || !api?.smart || !hasFolder || query.trim().length < 2 || activeTerms.length === 0) {
      setSmart(null);
      if (mode !== 'exact') setLoading(false);
      return;
    }
    const my = ++seq.current;
    setLoading(true);
    const id = setTimeout(() => {
      void api.smart({ terms: activeTerms, caseSensitive, include: inc, exclude: exc, id: `m${my}` }).then((r) => {
        if (seq.current !== my || r.cancelled) return;
        setSmart(r); setLoading(false); setOpenGroups(new Set());
      }).catch(() => { if (seq.current === my) setLoading(false); });
    }, 300);
    return () => { clearTimeout(id); void api.cancel?.(`m${my}`); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, termKey, caseSensitive, inc, exc, hasFolder, rerun]);

  const ranked: RankedGroup[] = useMemo(() => {
    if (!smart) return [];
    const now = Date.now();
    return rankResults({
      hits: smart.results,
      names: smart.names,
      termCount: smart.terms.length,
      boost: (p) => (rootPath ? frecency(openHist.files[p.split('\\').join('/').toLowerCase()], now) : 0)
    });
  }, [smart, rootPath, openHist]);
  const smartNames = useMemo(() => {
    const have = new Set(ranked.map((g) => g.rel));
    return (smart?.names ?? []).filter((n) => !have.has(n.rel)).slice(0, 5);
  }, [smart, ranked]);
  const termMatcher = useMemo(() => (smart ? buildTermMatcher(smart.terms, caseSensitive) : null), [smart, caseSensitive]);
  const smartHitCount = useMemo(() => ranked.reduce((n, g) => n + g.hits.length, 0), [ranked]);

  // AI: yalnız Enter / düğme ile çalışır (yerel model saniyeler sürebilir). Önce anlık yerel sonuçlar görünür, AI terimleri gelince zenginleşir.
  const runAi = async () => {
    const api = window.electronAPI?.ai;
    const q = query.trim();
    if (!api?.searchExpand || q.length < 3 || mode !== 'ai') return;
    const cached = aiCache.current.get(q);
    if (cached) { setAiTerms({ q: query, terms: cached }); setAi({ state: 'done' }); return; }
    setAi({ state: 'busy' });
    aiBusyRef.current = true;
    const r = await api.searchExpand(q).catch(() => ({ success: false, error: 'failed' } as { success: boolean; terms?: string[]; error?: string }));
    aiBusyRef.current = false;
    if (r.error === 'aborted') return;
    if (r.success && r.terms?.length) {
      aiCache.current.set(q, r.terms);
      if (aiCache.current.size > 30) aiCache.current.delete(aiCache.current.keys().next().value as string);
      setAiTerms({ q: query, terms: r.terms }); setOffTerms(new Set()); setAi({ state: 'done' });
    } else {
      const msg = r.error === 'ollama-down' ? t('srAiDown') : r.error === 'no-model' ? t('srAiNoModel') : t('srAiFailed');
      setAi({ state: 'fail', msg });
    }
  };
  useEffect(() => {
    setAi((p) => (p.state === 'idle' ? p : { state: 'idle' }));
    // Yalnız uçuşta bir AI isteği varsa iptal et (her tuş vuruşunda IPC çağrısı yok); eski ana süreçte işleyici yoksa hata yutulur
    if (aiBusyRef.current) { aiBusyRef.current = false; void Promise.resolve(window.electronAPI?.ai?.searchExpandCancel?.()).catch(() => undefined); }
  }, [query]);
  const toggleTerm = (x: string) => setOffTerms((p) => { const n = new Set(p); const k = x.toLowerCase(); if (n.has(k)) n.delete(k); else n.add(k); return n; });

  // İpuçları (yalnız Tam modda): sorgunun türüne göre tek dokunuşla uygun moda geç
  const applyHint = (h: HintId) => {
    if (h === 'regex') { setRegex(true); setPreview(null); }
    else if (h === 'word') { setWholeWord(true); setPreview(null); }
    else if (h === 'files' || h === 'smart') setMode('smart');
    else if (h === 'ai') { setMode('ai'); setTimeout(() => void runAiRef.current(), 0); }
  };
  const runAiRef = useRef(runAi);
  runAiRef.current = runAi;
  const hintLabel: Record<HintId, string> = { regex: t('srHintRegex'), word: t('srHintWord'), files: t('srHintFiles'), smart: t('srHintSmart'), ai: t('srHintAi') };
  const hints = mode === 'exact' && !regex && !wholeWord ? analysis.hints.filter((h) => !(h === 'regex' && regex) && !(h === 'word' && wholeWord)).slice(0, 2) : [];
  const suggestions = useMemo(() => suggestRecent(query, recent, 3), [query, recent]);

  // TODO panosu (G66): sorgu TODO araması ise etiket/sahip süzgeci ve "ajanla çöz" eylemi açılır
  const isTodo = regex && query === TODO_QUERY;
  const [todoTags, setTodoTags] = useState<Set<TodoTag>>(new Set());
  const [todoOwner, setTodoOwner] = useState('');
  const shown = useMemo(() => (isTodo ? filterTodos(results, todoTags, todoOwner) : results), [isTodo, results, todoTags, todoOwner]);
  const groups = useMemo(() => {
    const m = new Map<string, SearchHit[]>();
    for (const r of shown) m.set(r.rel, [...(m.get(r.rel) ?? []), r]);
    return [...m.entries()];
  }, [shown]);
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
      const r = await api.replace({ mode: 'preview', query, replacement, regex, caseSensitive, wholeWord, include: inc, exclude: exc, id: 'rp' });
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
    if (!(await askConfirm(msg, { danger: true }))) return;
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
    <div className="@container/sp flex flex-col h-full min-w-0 overflow-hidden text-[12px]">
      <div className="h-9 flex items-center ps-3 @min-[240px]/sp:ps-4 pe-2 @min-[240px]/sp:pe-3 gap-2 text-[11px] uppercase tracking-wide text-zinc-400 shrink-0 min-w-0">
        <span className="truncate">{t('actSearch')}</span>
        <span className="flex-1" />
        {loading && <span className="size-1.5 rounded-full bg-indigo-400 animate-pulse shrink-0" role="status" aria-label={t('srSearching')} title={t('srSearching')} />}
      </div>
      <div className="px-2 @min-[240px]/sp:px-3 @min-[420px]/sp:px-4 pb-2 shrink-0 min-w-0">
        {/* Mod seçici: Tam / Akıllı / AI; kayan gösterge (RTL'de ters yönde) */}
        <div className="relative flex p-0.5 mb-2 rounded-(--r-md) bg-nv-input border border-zinc-800" role="group" aria-label={t('actSearch')}>
          <span
            aria-hidden
            className="absolute top-0.5 bottom-0.5 start-0.5 rounded-[5px] bg-nv-hover border border-zinc-700/60"
            style={{ width: 'calc((100% - 4px) / 3)', transform: `translateX(${MODES.indexOf(mode) * 100 * (typeof document !== 'undefined' && document.documentElement.dir === 'rtl' ? -1 : 1)}%)`, transition: 'transform var(--dur-base) var(--ease-out-soft)' }}
          />
          {MODES.map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              aria-pressed={mode === m}
              aria-label={t(m === 'exact' ? 'srModeExact' : m === 'smart' ? 'srModeSmart' : 'srModeAi')}
              title={t(m === 'exact' ? 'srModeExactTip' : m === 'smart' ? 'srModeSmartTip' : 'srModeAiTip')}
              className={`relative z-[1] flex-1 min-w-0 h-6 px-1 inline-flex items-center justify-center gap-1 text-[11px] rounded-[5px] motion-press ${mode === m ? 'text-zinc-50' : 'text-zinc-400 hover:text-zinc-200'}`}
            >
              {m === 'ai' ? <Sparkles size={12} className={`shrink-0 ${mode === m ? 'text-indigo-300' : ''} ${ai.state === 'busy' ? 'animate-pulse' : ''}`} /> : m === 'smart' ? <Zap size={12} className="shrink-0" /> : <Crosshair size={12} className="shrink-0" />}
              <span className="truncate hidden @min-[236px]/sp:inline">{t(m === 'exact' ? 'srModeExact' : m === 'smart' ? 'srModeSmart' : 'srModeAi')}</span>
            </button>
          ))}
        </div>
        <div className="flex items-stretch gap-1 min-w-0">
          {mode === 'exact' && <button
            className={`${tog(showReplace)} h-8! w-5! self-stretch`}
            onClick={() => { setShowReplace((v) => !v); setPreview(null); setNote(null); }}
            title={t('srReplaceToggle')}
            aria-label={t('srReplaceToggle')}
            aria-expanded={showReplace}
          >
            <ChevronRight size={13} className={`transition-transform duration-(--dur-base) ease-(--ease-out-soft) ${showReplace ? 'rotate-90' : ''}`} />
          </button>}
          <div className={`${fieldCls} flex-1`}>
            {mode === 'ai' ? <Sparkles size={13} className={`shrink-0 ${ai.state === 'busy' ? 'text-indigo-300 animate-pulse' : 'text-indigo-400'}`} /> : <SearchIcon size={13} className="text-zinc-500 shrink-0" />}
            <input
              ref={input}
              value={query}
              onChange={(e) => { setQuery(e.target.value); setPreview(null); setNote(null); }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown' && hitEls().length) { e.preventDefault(); focusHit(0); }
                else if (e.key === 'Enter') { remember(query); if (mode === 'ai') void runAi(); }
                else if (e.key === 'Escape' && query) { e.stopPropagation(); setQuery(''); setPreview(null); }
              }}
              placeholder={mode === 'ai' ? t('srAiPlaceholder') : t('searchPlaceholder')}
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
        <div className={`mt-1.5 flex items-center gap-0.5 min-w-0 ${mode === 'exact' ? 'ps-6' : ''}`}>
          <button className={tog(caseSensitive)} onClick={() => { setCase((v) => !v); setPreview(null); }} title={t('searchCase')} aria-label={t('searchCase')} aria-pressed={caseSensitive}><CaseSensitive size={14} /></button>
          {mode === 'exact' && <button className={tog(wholeWord)} onClick={() => { setWholeWord((v) => !v); setPreview(null); }} title={t('srWord')} aria-label={t('srWord')} aria-pressed={wholeWord}><WholeWord size={14} /></button>}
          {mode === 'exact' && <button className={tog(regex)} onClick={() => { setRegex((v) => !v); setPreview(null); }} title={t('searchRegex')} aria-label={t('searchRegex')} aria-pressed={regex}><Regex size={14} /></button>}
          {mode === 'exact' && <SavedSearchMenu current={{ query, caseSensitive, regex, wholeWord, include: incRaw, exclude: exc }} onApply={(sv) => { setQuery(sv.query); setCase(sv.caseSensitive); setRegex(sv.regex); setWholeWord(sv.wholeWord); setPreset(null); setInc(sv.include); setExc(sv.exclude); setScopeOpen(!!(sv.include || sv.exclude)); setPreview(null); setNote(null); }} />}
          <button className={tog(scopeOpen || scopeOn)} onClick={() => setScopeOpen((v) => !v)} title={scopeOn ? t('srScopeOn') : t('srScopeToggle')} aria-label={t('srScopeToggle')} aria-pressed={scopeOpen} aria-expanded={scopeOpen}><ListFilter size={14} /></button>
          {mode === 'ai' && (
            <button
              className={`${tog(false)} w-auto! px-1.5 gap-1 text-[10.5px] ${ai.state === 'done' ? 'text-indigo-300' : ''}`}
              onClick={() => void runAi()}
              disabled={query.trim().length < 3 || ai.state === 'busy'}
              title={t('srHintAi')}
              aria-label={t('srHintAi')}
            ><Sparkles size={12} className={ai.state === 'busy' ? 'animate-pulse' : ''} /><kbd className="font-sans opacity-70 hidden @min-[220px]/sp:inline">↵</kbd></button>
          )}
          <span className="flex-1 min-w-0" />
          {mode !== 'exact' && smart && ranked.length > 0 && (
            <span className="text-[10.5px] text-zinc-500 truncate min-w-0 animate-fade-in" title={`${t('searchCount').replace('{n}', String(smartHitCount)).replace('{f}', String(ranked.length))}${smart.truncated ? ` — ${t('searchTruncated')}` : ''}`}>
              <span className="@min-[260px]/sp:hidden tabular-nums">{smartHitCount}·{ranked.length}</span>
              <span className="hidden @min-[260px]/sp:inline">{t('searchCount').replace('{n}', String(smartHitCount)).replace('{f}', String(ranked.length))}</span>
            </span>
          )}
          {mode === 'exact' && !preview && results.length > 0 && (
            <span className="text-[10.5px] text-zinc-500 truncate min-w-0 animate-fade-in" title={`${t('searchCount').replace('{n}', String(results.length)).replace('{f}', String(groups.length))}${truncated ? ` — ${t('searchTruncated')}` : ''}`}>
              <span className="@min-[260px]/sp:hidden tabular-nums">{results.length}·{groups.length}</span>
              <span className="hidden @min-[260px]/sp:inline">{t('searchCount').replace('{n}', String(results.length)).replace('{f}', String(groups.length))}</span>
            </span>
          )}
        </div>
        {/* Dinamik öneriler: sorgu türüne göre ipucu, son aramalardan bulanık öneri */}
        {(hints.length > 0 || (mode === 'exact' && suggestions.length > 0)) && (
          <div className={`mt-1.5 flex flex-wrap gap-1 min-w-0 ${mode === 'exact' ? 'ps-6' : ''}`}>
            {hints.map((h, i) => (
              <button key={h} onClick={() => applyHint(h)} className="motion-rise inline-flex items-center gap-1 h-5 px-2 max-w-full rounded-full text-[10.5px] bg-indigo-500/15 text-indigo-200 border border-indigo-500/30 hover:bg-indigo-500/25 motion-press" style={{ '--i': i } as React.CSSProperties}>
                {h === 'ai' && <Sparkles size={10} className="shrink-0" />}<span className="truncate">{hintLabel[h]}</span>
              </button>
            ))}
            {mode === 'exact' && suggestions.map((q, i) => (
              <button key={q} onClick={() => { setQuery(q); input.current?.focus(); }} title={q} className="motion-rise inline-flex items-center gap-1 h-5 px-2 max-w-full rounded-full text-[10.5px] text-zinc-300 border border-zinc-700 hover:bg-nv-hover motion-press" style={{ '--i': hints.length + i } as React.CSSProperties}>
                <History size={10} className="shrink-0 text-zinc-500" /><span className="truncate font-mono">{q}</span>
              </button>
            ))}
          </div>
        )}
        {mode !== 'exact' && allTerms.length > 0 && hasQuery && (
          <div className="mt-1.5 min-w-0 animate-fade-in">
            <div className="flex flex-wrap items-center gap-1">
              {allTerms.map((x, i) => {
                const on = !off2.has(x.toLowerCase());
                const fromAi = aiSet.has(x.toLowerCase());
                return (
                  <button
                    key={x}
                    onClick={() => toggleTerm(x)}
                    aria-pressed={on}
                    title={`${t('srTermToggle')}: ${x}`}
                    className={`motion-rise inline-flex items-center gap-1 h-5 px-2 max-w-full rounded-full text-[10.5px] border motion-press ${on ? 'bg-indigo-500/15 text-indigo-200 border-indigo-500/35 hover:bg-indigo-500/25' : 'text-zinc-500 border-zinc-700 line-through hover:text-zinc-300'}`}
                    style={{ '--i': Math.min(i, 8) } as React.CSSProperties}
                  >
                    {fromAi && <Sparkles size={9} className="shrink-0" />}<span className="truncate">{x}</span>
                  </button>
                );
              })}
            </div>
            {mode === 'ai' && (
              <p className="mt-1 text-[10.5px] flex flex-wrap items-center gap-x-1 animate-fade-in break-words min-w-0" role="status">
                {ai.state === 'busy' && <><Sparkles size={10} className="animate-pulse text-indigo-300 shrink-0" /><span className="text-indigo-300">{t('srAiThinking')}</span></>}
                {ai.state === 'done' && <><Sparkles size={10} className="text-indigo-300 shrink-0" /><span className="text-zinc-400">{t('srAiDone')}</span></>}
                {ai.state === 'fail' && <span className="text-amber-300 break-words">{ai.msg}</span>}
                {ai.state === 'idle' && query.trim().length >= 3 && <span className="text-zinc-500">{t('srAiEnter')}</span>}
              </p>
            )}
          </div>
        )}
        {scopeOpen && (
          <div className={`mt-1.5 flex flex-col gap-1 min-w-0 animate-fade-in ${mode === 'exact' ? 'ps-6' : ''}`}>
            <div className="flex flex-wrap items-center gap-1 min-w-0" role="group" aria-label={t('eeSrPresets')}>
              {([['open', 'eeSrOpenTabs', openPaths.length === 0], ['changed', 'eeSrChanged', changedState !== 'ok'], ['recent', 'ednSrRecent', !rootPath]] as const).map(([id, label, off]) => (
                <button key={id} className={`${btnBase} border ${preset === id ? 'border-indigo-500 bg-indigo-500/20 text-indigo-100' : 'border-zinc-700 text-zinc-300 hover:bg-nv-hover'} disabled:text-zinc-600`}
                  aria-pressed={preset === id} disabled={off && preset !== id}
                  onClick={() => { setPreset((v) => (v === id ? null : id)); setPreview(null); }}>{t(label)}</button>
              ))}
            </div>
            {preset === 'recent' && (
              <select value={recentMin} onChange={(e) => { setRecentMin(clampMinutes(Number(e.target.value))); setPreview(null); }} aria-label={t('ednSrRecentLabel')}
                className="h-6 self-start rounded border border-zinc-700 bg-transparent px-1 text-[11.5px] text-zinc-300 outline-none focus:border-indigo-500">
                {RECENT_MINUTES.map((m) => <option key={m} value={m} className="bg-nv-side">{t('ednSrRecentMin').replace('{m}', String(m))}</option>)}
              </select>
            )}
            {preset === 'recent' && recentScan === 'busy' && <p className="text-[11px] text-zinc-500">{t('ednSrRecentBusy')}</p>}
            {preset === 'recent' && recentScan === 'fail' && <p className="text-[11px] text-amber-300">{t('ednSrRecentFail')}</p>}
            {preset === 'recent' && typeof recentScan === 'object' && recentScan && recentScan.rel.length === 0 && <p className="text-[11px] text-zinc-500">{t('ednSrRecentNone')}</p>}
            {preset === 'recent' && typeof recentScan === 'object' && recentScan?.capped && <p className="text-[11px] text-zinc-500">{t('ednSrRecentCapped').replace('{c}', String(recentScan.scanned))}</p>}
            {openPaths.length === 0 && <p className="text-[11px] text-zinc-500">{t('eeSrNoTabs')}</p>}
            {changedState !== 'ok' && <p className="text-[11px] text-zinc-500">{t(changedState === 'locked' ? 'eeChangedLocked' : changedState === 'norepo' ? 'eeChangedNoRepo' : 'eeChangedNone')}</p>}
            {presetPlan && (
              <p className="text-[11px] text-zinc-400 break-words">
                {t('eeSrActive').replace('{p}', t(preset === 'changed' ? 'eeSrChanged' : preset === 'recent' ? 'ednSrRecent' : 'eeSrOpenTabs')).replace('{c}', String(presetPlan.count))}
                {presetPlan.capped && <> {t('eeSrCapped').replace('{c}', String(presetPlan.count))}</>}
                {presetPlan.skipped > 0 && <> {t('eeSrSkipped').replace('{c}', String(presetPlan.skipped))}</>}
              </p>
            )}
            {([['srScopeInclude', 'srScopeIncludeHint', incRaw, setInc], ['srScopeExclude', 'srScopeExcludeHint', exc, setExc]] as const).map(([label, hint, val, set]) => (
              <div key={label} className={fieldCls}>
                <input
                  value={val}
                  disabled={!!presetPlan && set === setInc}
                  onChange={(e) => { set(e.target.value); setPreview(null); }}
                  onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); if (val) set(''); else { setScopeOpen(false); input.current?.focus(); } } }}
                  placeholder={presetPlan && set === setInc ? t('eeSrFieldOn') : `${t(label)} (${t(hint)})`}
                  aria-label={t(label)}
                  title={`${t(label)}: ${t('srScopeHelp')}`}
                  maxLength={400}
                  spellCheck={false}
                  className="flex-1 min-w-0 bg-transparent outline-none text-[12px] text-zinc-100 placeholder:text-zinc-500 font-mono"
                />
              </div>
            ))}
            {scopeOn && <button className={`${btnBase} self-start text-zinc-400 hover:text-zinc-100`} onClick={() => { setInc(''); setExc(''); setPreset(null); setPreview(null); }}>{t('srScopeClear')}</button>}
          </div>
        )}
        {mode === 'exact' && <StructuralSearch onOpen={open} seed={structSeed} />}
        {showReplace && mode === 'exact' && (
          <div className="mt-1.5 ps-6 flex flex-col gap-1 min-w-0 animate-fade-in">
            <RecipePicker onStructural={(s) => { setMode('exact'); setStructSeed({ ...s, n: Date.now() }); }} onFill={(s) => { setQuery(s.query); setReplacement(s.replacement); setRegex(s.regex); setCase(s.caseSensitive); setWholeWord(s.wholeWord); setInc(s.include); setExc(s.exclude); setPreset(null); setScopeOpen(!!(s.include || s.exclude)); setPreview(null); setNote(null); }} />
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
      <div ref={list} onKeyDown={onListKey} className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-1 @min-[240px]/sp:px-1.5 @min-[420px]/sp:px-3 pb-2">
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
        ) : mode !== 'exact' && hasQuery ? (
          <>
            {loading && !smart && [0, 1, 2].map((i) => <div key={i} className="h-5 mb-1 mx-1.5 rounded-(--r-md) bg-nv-hover/50 animate-pulse" style={{ width: `${88 - i * 18}%` }} />)}
            {smartNames.length > 0 && (
              <SidebarSection id="search.files" title={t('srFiles')} count={smartNames.length} className="mb-1 motion-rise">
                {smartNames.map((n) => {
                  const slash = n.rel.lastIndexOf('/');
                  return (
                    <button key={n.rel} data-hit className="w-full flex items-center gap-1.5 h-6 px-1.5 min-w-0 text-start rounded-(--r-md) motion-press hover:bg-nv-hover focus-visible:bg-nv-active focus-visible:outline-none focus-visible:shadow-[inset_2px_0_0_var(--color-indigo-500)]" onClick={() => open(n.path, 1)} title={n.rel}>
                      <FileTypeIcon name={n.rel.slice(slash + 1)} size={13} />
                      <span className="min-w-0 truncate text-zinc-200">{n.rel.slice(slash + 1)}</span>
                      {slash > 0 && <span className="hidden @min-[300px]/sp:block flex-1 min-w-0 truncate text-[11px] text-zinc-500">{n.rel.slice(0, slash)}</span>}
                    </button>
                  );
                })}
              </SidebarSection>
            )}
            {ranked.map((g, gi) => {
              const shut = closed.has(g.rel);
              const more = openGroups.has(g.rel);
              const shown = more ? g.hits : g.hits.slice(0, SHOW_HITS);
              const hidden = g.hits.length - shown.length;
              const slash = g.rel.lastIndexOf('/');
              const name = slash < 0 ? g.rel : g.rel.slice(slash + 1);
              const dir = slash < 0 ? '' : g.rel.slice(0, slash);
              const level = g.rank > 0.66 ? 3 : g.rank > 0.33 ? 2 : 1;
              const why = g.terms.map((i) => smart?.terms[i]).filter(Boolean).join(', ');
              return (
                <div key={g.rel} className="mb-0.5 motion-rise" style={{ '--i': Math.min(gi, 8) } as React.CSSProperties}>
                  <button className="w-full flex items-center gap-1.5 h-6 px-1.5 min-w-0 text-start text-zinc-200 rounded-(--r-md) motion-press hover:bg-nv-hover/70" onClick={() => toggleGroup(g.rel)} aria-expanded={!shut} title={`${g.rel}${why ? ` — ${why}` : ''}`}>
                    <ChevronRight size={12} className={`shrink-0 text-zinc-500 transition-transform duration-(--dur-base) ease-(--ease-out-soft) ${shut ? '' : 'rotate-90'}`} />
                    <FileTypeIcon name={name} size={13} />
                    <span className="min-w-0 truncate">{name}</span>
                    <span className="hidden @min-[300px]/sp:block flex-1 min-w-0 truncate text-[11px] text-zinc-500">{dir}</span>
                    <span className="flex-1 @min-[300px]/sp:hidden" />
                    <span className="hidden @min-[210px]/sp:flex items-center gap-0.5 shrink-0" title={`${t('srRelevance')}: ${Math.round(g.rank * 100)}%`} aria-label={`${t('srRelevance')}: ${Math.round(g.rank * 100)}%`}>
                      {[1, 2, 3].map((d) => <span key={d} className={`size-1 rounded-full transition-colors duration-(--dur-base) ${d <= level ? 'bg-indigo-400' : 'bg-zinc-700'}`} />)}
                    </span>
                    <span className="text-[10px] px-1.5 rounded-full bg-indigo-500/25 text-indigo-300 font-medium shrink-0">{g.hits.length}</span>
                  </button>
                  <Collapse open={!shut}>
                    {!shut && shown.map((h) => (
                      <button key={`${h.line}-${h.text}`} data-hit className="w-full flex items-center gap-1.5 @min-[240px]/sp:gap-2 ps-4 @min-[240px]/sp:ps-6 pe-1.5 h-6 @min-[420px]/sp:h-auto @min-[420px]/sp:min-h-6 @min-[420px]/sp:py-0.5 min-w-0 text-start rounded-(--r-md) motion-press hover:bg-nv-hover focus-visible:bg-nv-active focus-visible:outline-none focus-visible:shadow-[inset_2px_0_0_var(--color-indigo-500)]" onClick={() => open(h.path, h.line)} title={`${g.rel}:${h.line}`}>
                        <span className="text-zinc-500 shrink-0 w-6 @min-[240px]/sp:w-7 text-end tabular-nums">{h.line}</span>
                        <span className="truncate @min-[420px]/sp:whitespace-normal @min-[420px]/sp:[text-overflow:clip] @min-[420px]/sp:line-clamp-2 @min-[420px]/sp:break-all min-w-0 text-zinc-400 font-mono">{renderHit(h.text, termMatcher)}</span>
                      </button>
                    ))}
                    {!shut && hidden > 0 && (
                      <button className="w-full h-5 ps-6 text-start text-[10.5px] text-zinc-500 hover:text-zinc-200 motion-press rounded-(--r-md)" onClick={() => setOpenGroups((p) => new Set(p).add(g.rel))}>{t('srMore').replace('{n}', String(hidden))}</button>
                    )}
                  </Collapse>
                </div>
              );
            })}
            {smart?.truncated && <p className="px-2 pt-1 text-[11px] text-zinc-500">{t('searchTruncated')}</p>}
            {!loading && smart && ranked.length === 0 && smartNames.length === 0 && (
              <div className="px-2 py-6 flex flex-col items-center gap-2 text-zinc-500 text-center animate-fade-in">
                <SearchIcon size={20} className="opacity-60" />
                <p>{scopeOn ? t('srScopeNoMatch') : t('srNoSmart')}</p>
                {mode === 'smart' && analysis.hints.includes('ai') && <button onClick={() => applyHint('ai')} className="inline-flex items-center gap-1 h-6 px-2 rounded-full text-[11px] bg-indigo-500/15 text-indigo-200 border border-indigo-500/30 hover:bg-indigo-500/25 motion-press"><Sparkles size={11} />{t('srHintAi')}</button>}
              </div>
            )}
          </>
        ) : hasQuery && !loading && results.length === 0 && !bad ? (
          <div className="px-2 py-6 flex flex-col items-center gap-2 text-zinc-500 text-center animate-fade-in">
            <SearchIcon size={20} className="opacity-60" />
            <p>{scopeOn ? t('srScopeNoMatch') : t('cpNoResults')}</p>
          </div>
        ) : hasQuery ? (
          <>
            {isTodo && (
              <div className="flex flex-wrap items-center gap-1 px-1.5 pb-1" data-todo-filter>
                {TODO_TAGS.map((tag) => (
                  <button key={tag} type="button" aria-pressed={todoTags.has(tag)} onClick={() => setTodoTags((s) => { const n = new Set(s); if (n.has(tag)) n.delete(tag); else n.add(tag); return n; })} className={`h-5 px-1.5 rounded-full text-[10.5px] motion-press ${todoTags.has(tag) ? 'bg-indigo-500/30 text-indigo-200' : 'bg-zinc-800 text-zinc-400 hover:text-zinc-200'}`}>{tag}</button>
                ))}
                <input value={todoOwner} onChange={(e) => setTodoOwner(e.target.value)} placeholder={t('srTodoOwner')} aria-label={t('srTodoOwner')} maxLength={40} className="h-5 min-w-0 flex-1 rounded bg-black/30 px-1.5 text-[10.5px] text-zinc-200 outline-none" />
              </div>
            )}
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
                    <span className="min-w-0 truncate">{name}</span>
                    <span className="hidden @min-[300px]/sp:block flex-1 min-w-0 truncate text-[11px] text-zinc-500">{dir}</span>
                    <span className="flex-1 @min-[300px]/sp:hidden" />
                    <span className="flex-1" />
                    <span className="text-[10px] px-1.5 rounded-full bg-indigo-500/25 text-indigo-300 font-medium shrink-0">{hits.length}</span>
                  </button>
                  <Collapse open={!shut}>
                    {!shut && hits.map((h) => (
                      <div key={`${h.line}-${h.text}`} className="group flex items-center">
                      <button
                        data-hit
                        className="min-w-0 flex-1 flex items-center gap-1.5 @min-[240px]/sp:gap-2 ps-4 @min-[240px]/sp:ps-6 pe-1.5 h-6 @min-[420px]/sp:h-auto @min-[420px]/sp:min-h-6 @min-[420px]/sp:py-0.5 min-w-0 text-start rounded-(--r-md) motion-press hover:bg-nv-hover focus-visible:bg-nv-active focus-visible:outline-none focus-visible:shadow-[inset_2px_0_0_var(--color-indigo-500)]"
                        onClick={() => open(h.path, h.line)}
                        title={`${rel}:${h.line}`}
                      >
                        <span className="text-zinc-500 shrink-0 w-6 @min-[240px]/sp:w-7 text-end tabular-nums">{h.line}</span>
                        <span className="truncate @min-[420px]/sp:whitespace-normal @min-[420px]/sp:[text-overflow:clip] @min-[420px]/sp:line-clamp-2 @min-[420px]/sp:break-all min-w-0 text-zinc-400 font-mono">{renderHit(h.text, matcher)}</span>
                      </button>
                      {isTodo && (() => { const p = parseTodo(h.text); return p ? <button type="button" data-todo-solve className="shrink-0 px-1.5 h-5 mx-1 rounded text-[10.5px] bg-zinc-800 text-indigo-300 hover:bg-zinc-700 opacity-0 group-hover:opacity-100 focus:opacity-100" onClick={() => askAssistant(buildTodoPrompt(t('srTodoPrompt'), rel, h.line, p), 'agent')}>{t('srTodoSolve')}</button> : null; })()}
                      </div>
                    ))}
                  </Collapse>
                </div>
              );
            })}
            {truncated && <p className="px-2 pt-1 text-[11px] text-zinc-500">{t('searchTruncated')}</p>}
            {remoteNote && <p className="px-2 pt-1 text-[11px] text-zinc-500">{t('searchRemoteLimit')}</p>}
          </>
        ) : recent.length > 0 ? (
          <SidebarSection
            id="search.recent"
            title={t('srRecent')}
            count={recent.length}
            className="animate-fade-in"
            actions={<button onClick={clearRecent} className="text-[10.5px] text-zinc-500 hover:text-zinc-200 motion-press rounded-sm px-1">{t('srClearHistory')}</button>}
          >
            <div className="flex flex-col px-0.5">
              {recent.map((q, i) => (
                <button
                  key={q}
                  onClick={() => { setQuery(q); input.current?.focus(); }}
                  className="motion-rise w-full h-6 px-1.5 flex items-center gap-1.5 min-w-0 text-start rounded-(--r-md) text-zinc-300 motion-press hover:bg-nv-hover"
                  style={{ '--i': Math.min(i, 8) } as React.CSSProperties}
                  title={q}
                >
                  <History size={11} className="text-zinc-600 shrink-0" />
                  <span className="truncate min-w-0 font-mono">{q}</span>
                </button>
              ))}
            </div>
          </SidebarSection>
        ) : (
          <p className="px-2 pt-1 text-zinc-600 text-[11px]">{mode === 'ai' ? t('srAiPlaceholder') : t('srHint')}</p>
        )}
      </div>
    </div>
  );
};
