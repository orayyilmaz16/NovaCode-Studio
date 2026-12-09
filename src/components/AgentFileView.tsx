import { useEffect, useMemo, useRef, useState } from 'react';
import { Columns2, ExternalLink, Loader2, WrapText, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAgentWin';
import { loader } from '@monaco-editor/react';
import { FileTypeIcon } from './FileTypeIcon';
import { languageFromName, languageLabel } from '../services/lang';

// Agent Window sağ panelinin alt bölmesi: açılan dosyalar ve farklar editöre gitmeden, salt okunur sekmelerde görünür.
// Okuma ana süreçteki `fs:readFile` (çalışma klasörü doğrulaması) ve `git:diffFile` ile yapılır; içerik yalnız bu bilgisayarda kalır.

export interface ViewTab { path: string; mode: 'file' | 'diff'; staged: boolean; changed: boolean; /** GitHub deposundan (klonlamadan) salt okunur dosya: `path` yalnız benzersiz anahtar, içerik ana süreçten gelir. */ remote?: { fullName: string; path: string } }

const baseName = (p: string) => p.split(/[\\/]/).filter(Boolean).pop() ?? p;
export const absOf = (root: string, p: string) => (/^([a-zA-Z]:|[\\/])/.test(p) ? p : `${root.replace(/[\\/]+$/, '')}/${p}`);
const relOf = (root: string, p: string) => {
  const r = root.replace(/\\/g, '/').replace(/\/+$/, '');
  const n = p.replace(/\\/g, '/');
  return n.toLowerCase().startsWith(r.toLowerCase() + '/') ? n.slice(r.length + 1) : n;
};

type DiffRow = { k: ' ' | '+' | '-'; s: string; a?: number; b?: number };
const MAX_LINES = 4000;

/** Satır farkı (LCS). Çok büyükse ortak baş/son kırpılır; yine büyükse tümü değişmiş sayılır. */
function lineDiff(a: string, b: string): DiffRow[] | null {
  const x = a.split('\n'); const y = b.split('\n');
  let s = 0; while (s < x.length && s < y.length && x[s] === y[s]) s++;
  let e = 0; while (e < x.length - s && e < y.length - s && x[x.length - 1 - e] === y[y.length - 1 - e]) e++;
  const mx = x.slice(s, x.length - e); const my = y.slice(s, y.length - e);
  if (mx.length * my.length > 4_000_000) return null;
  const w = my.length + 1;
  const dp = new Uint32Array((mx.length + 1) * w);
  for (let i = mx.length - 1; i >= 0; i--) for (let j = my.length - 1; j >= 0; j--) dp[i * w + j] = mx[i] === my[j] ? dp[(i + 1) * w + j + 1] + 1 : Math.max(dp[(i + 1) * w + j], dp[i * w + j + 1]);
  const out: DiffRow[] = [];
  for (let i = 0; i < s; i++) out.push({ k: ' ', s: x[i], a: i + 1, b: i + 1 });
  let i = 0; let j = 0;
  while (i < mx.length || j < my.length) {
    if (i < mx.length && j < my.length && mx[i] === my[j]) { out.push({ k: ' ', s: mx[i], a: s + i + 1, b: s + j + 1 }); i++; j++; }
    else if (j < my.length && (i >= mx.length || dp[i * w + j + 1] >= dp[(i + 1) * w + j])) { out.push({ k: '+', s: my[j], b: s + j + 1 }); j++; }
    else { out.push({ k: '-', s: mx[i], a: s + i + 1 }); i++; }
  }
  for (let q = 0; q < e; q++) out.push({ k: ' ', s: x[x.length - e + q], a: x.length - e + q + 1, b: y.length - e + q + 1 });
  return out;
}

// ---------------------------------------------------------------- Sözdizimi
// Renklendirme Monaco'nun kendi tokenizer'ıyla (yerel ./vs dosyaları, ek paket yok); renkler uygulamanın --ansi-N değişkenlerinden gelir,
// bu yüzden koyu/açık temayla birlikte değişir. Monaco yüklenemezse düz metin gösterilir.
type Tok = { s: string; c: string };
const kindOf = (type: string) => {
  const t = type.toLowerCase();
  if (t.includes('comment')) return 'cm';
  if (t.includes('regexp')) return 're';
  if (t.includes('string') || t.includes('attribute.value')) return 'st';
  if (t.includes('number') || t.includes('constant') || t.includes('hex') || t.includes('float')) return 'nu';
  if (t.includes('keyword') || t.includes('storage') || t.includes('directive')) return 'kw';
  if (t.includes('type') || t.includes('class') || t.includes('interface') || t.includes('namespace') || t.includes('struct') || t.includes('enum')) return 'ty';
  if (t.includes('function') || t.includes('predefined') || t.includes('method')) return 'fn';
  if (t.includes('tag') || t.includes('metatag')) return 'tg';
  if (t.includes('attribute')) return 'at';
  if (t.includes('operator') || t.includes('delimiter') || t.includes('bracket')) return 'op';
  return '';
};

async function tokenizeText(text: string, lang: string): Promise<Tok[][] | null> {
  if (!lang || lang === 'plaintext' || text.length > 600_000) return null;
  try {
    const m = (await loader.init()) as typeof import('monaco-editor');
    await m.editor.colorize('', lang, {}); // dilin kaynağını yükletir (tembel yüklenir)
    const lines = text.split('\n');
    const raw = m.editor.tokenize(text, lang);
    return raw.map((toks, i) => {
      const line = lines[i] ?? '';
      const out: Tok[] = [];
      toks.forEach((tk, k) => {
        const end = k + 1 < toks.length ? toks[k + 1].offset : line.length;
        if (end > tk.offset) out.push({ s: line.slice(tk.offset, end), c: kindOf(tk.type) });
      });
      return out;
    });
  } catch { return null; }
}

function useTokens(text: string | undefined, lang: string): Tok[][] | null {
  const [res, setRes] = useState<{ k: string; v: Tok[][] | null } | null>(null);
  const k = `${lang}|${text?.length ?? -1}|${text?.slice(0, 64) ?? ''}|${text?.slice(-64) ?? ''}`;
  useEffect(() => {
    if (text === undefined) return;
    let live = true;
    void tokenizeText(text, lang).then((v) => { if (live) setRes({ k, v }); });
    return () => { live = false; };
  }, [k]); // eslint-disable-line react-hooks/exhaustive-deps
  return res && res.k === k ? res.v : null;
}

/** Girinti birimi: dosyada en sık görülen girinti adımı (2/4); sekme için 4. Girinti kılavuzları buna göre çizilir. */
function indentUnit(lines: string[]): number {
  const cnt = new Map<number, number>();
  let prev = 0;
  for (const l of lines.slice(0, 600)) {
    const m = /^ +/.exec(l);
    const n = m ? m[0].length : 0;
    if (l.trim() && n > prev && n - prev <= 8) cnt.set(n - prev, (cnt.get(n - prev) ?? 0) + 1);
    if (l.trim()) prev = n;
  }
  let best = 4; let bc = 0;
  for (const [u, c] of cnt) if (c > bc && u >= 2) { best = u; bc = c; }
  return best;
}

function Code({ text, toks, unit }: { text: string; toks?: Tok[]; unit: number }) {
  const lead = /^[ \t]*/.exec(text)?.[0].length ?? 0;
  const rest: React.ReactNode[] = [];
  if (toks && toks.length) {
    let pos = 0;
    toks.forEach((tk, i) => {
      const a = Math.max(pos, lead); const b = pos + tk.s.length;
      if (b > a) { const seg = tk.s.slice(a - pos); rest.push(tk.c ? <span key={i} className={`tk-${tk.c}`}>{seg}</span> : seg); }
      pos = b;
    });
  } else rest.push(text.slice(lead));
  return (
    <>
      {lead > 0 && <span className="tk-ind" style={{ ['--u' as string]: `${unit}ch` }}>{text.slice(0, lead)}</span>}
      {rest}{text.length === 0 && ' '}
    </>
  );
}

type Loaded = { kind: 'text'; text: string } | { kind: 'diff'; rows: DiffRow[]; orig: string; mod: string } | { kind: 'err'; msg: string };

function useContent(root: string, tab: ViewTab | undefined, nonce: number): Loaded | null {
  const [res, setRes] = useState<{ key: string; v: Loaded } | null>(null);
  const key = tab ? `${tab.path}|${tab.changed}|${tab.staged}|${nonce}` : '';
  useEffect(() => {
    if (!tab) return;
    let live = true;
    const api = window.electronAPI;
    const done = (v: Loaded) => { if (live) setRes({ key, v }); };
    void (async () => {
      try {
        if (tab.remote) {
          const r = await api?.github?.repoFile(tab.remote.fullName, tab.remote.path);
          if (r?.ok) return done({ kind: 'text', text: r.text });
          return done({ kind: 'err', msg: r?.error === 'binary-file' ? t('agentWinViewBinary') : r?.error === 'file-too-large' ? t('agentWinViewTooLarge') : t('agentWinViewFail') });
        }
        if (tab.changed && api?.gitDiffFile) {
          const r = await api.gitDiffFile(root, { path: relOf(root, tab.path), staged: tab.staged });
          if (!r.success) return done({ kind: 'err', msg: t('agentWinViewFail') });
          if (r.tooLarge) return done({ kind: 'err', msg: t('agentWinViewTooLarge') });
          const rows = lineDiff(r.original ?? '', r.modified ?? '');
          return rows ? done({ kind: 'diff', rows, orig: r.original ?? '', mod: r.modified ?? '' }) : done({ kind: 'err', msg: t('agentWinViewTooLarge') });
        }
        const r = await api?.readFile?.(absOf(root, tab.path));
        if (typeof r === 'string') return done({ kind: 'text', text: r });
        const code = (r as { error?: string } | undefined)?.error;
        done({ kind: 'err', msg: code === 'binary-file' ? t('agentWinViewBinary') : code === 'file-too-large' ? t('agentWinViewTooLarge') : t('agentWinViewFail') });
      } catch { done({ kind: 'err', msg: t('agentWinViewFail') }); }
    })();
    return () => { live = false; };
  }, [key, root]); // eslint-disable-line react-hooks/exhaustive-deps
  return res && res.key === key ? res.v : null;
}

const mono = 'font-mono text-[12px] leading-[1.55]';

function Lines({ text, lang, wrap }: { text: string; lang: string; wrap: boolean }) {
  const lines = useMemo(() => text.split('\n'), [text]);
  const cut = lines.length > MAX_LINES;
  const shown = cut ? lines.slice(0, MAX_LINES) : lines;
  const toks = useTokens(cut ? shown.join('\n') : text, lang);
  const unit = useMemo(() => indentUnit(shown), [shown]);
  const wd = String(shown.length).length;
  return (
    <div className={`${mono} ${wrap ? '' : 'min-w-max'} py-1`} dir="ltr">
      {shown.map((l, i) => (
        <div key={i} className="flex">
          <span className="sticky start-0 shrink-0 select-none pe-3 ps-2 text-end text-zinc-600 bg-nv-side" style={{ minWidth: `${wd + 2}ch` }}>{i + 1}</span>
          <span className={`${wrap ? 'whitespace-pre-wrap break-all min-w-0' : 'whitespace-pre'} pe-4 text-zinc-300 tk-line`}><Code text={l} toks={toks?.[i]} unit={unit} /></span>
        </div>
      ))}
      {cut && <div className="px-3 py-1 text-zinc-500">{t('agentWinViewCut').replace('{n}', String(MAX_LINES))}</div>}
    </div>
  );
}

const EMPTY_ROWS: DiffRow[] = [];

/** Kodun tamamı (fold=false) ya da yalnız değişiklikler + 3 satır bağlam (fold=true). Eklenen satır yeşil, silinen kırmızı, sol kenarda renkli çubuk. */
function DiffLines({ rows, fold, orig, mod, lang, wrap }: { rows: DiffRow[]; fold: boolean; orig: string; mod: string; lang: string; wrap: boolean }) {
  const tm = useTokens(mod, lang);
  const to = useTokens(rows.some((r) => r.k === '-') ? orig : undefined, lang);
  const unit = useMemo(() => indentUnit(mod.split('\n')), [mod]);
  const changedAny = rows.some((r) => r.k !== ' ');
  const keep = useMemo(() => {
    const k = new Set<number>();
    if (fold) rows.forEach((r, i) => { if (r.k !== ' ') for (let d = -3; d <= 3; d++) k.add(i + d); });
    return k;
  }, [rows, fold]);
  if (fold && !changedAny) return <div className="px-3 py-3 text-[12px] text-zinc-500">{t('agentWinViewNoDiff')}</div>;
  const out: React.ReactNode[] = [];
  let gap = false;
  const lim = rows.slice(0, MAX_LINES * 2);
  lim.forEach((r, i) => {
    if (fold && !keep.has(i)) { if (!gap) { out.push(<div key={`g${i}`} className="px-3 text-zinc-600 select-none">⋯</div>); gap = true; } return; }
    gap = false;
    const cls = r.k === '+' ? 'bg-emerald-500/15 border-emerald-400' : r.k === '-' ? 'bg-rose-500/15 border-rose-400' : 'text-zinc-300 border-transparent';
    out.push(
      <div key={i} data-row={i} className={`flex border-s-2 ${cls}`}>
        <span className="shrink-0 w-10 select-none pe-1.5 text-end text-zinc-600">{r.a ?? ''}</span>
        <span className="shrink-0 w-10 select-none pe-1.5 text-end text-zinc-600">{r.b ?? ''}</span>
        <span className="shrink-0 w-4 select-none text-center">{r.k === ' ' ? '' : r.k}</span>
        <span className={`${wrap ? 'whitespace-pre-wrap break-all min-w-0' : 'whitespace-pre'} pe-4 tk-line`}><Code text={r.s} toks={r.k === '-' ? to?.[(r.a ?? 1) - 1] : tm?.[(r.b ?? 1) - 1]} unit={unit} /></span>
      </div>
    );
  });
  if (rows.length > lim.length) out.push(<div key="cut" className="px-3 py-1 text-zinc-500">{t('agentWinViewCut').replace('{n}', String(MAX_LINES * 2))}</div>);
  return <div className={`${mono} ${wrap ? '' : 'min-w-max'} py-1`} dir="ltr">{out}</div>;
}

/** Sağ kenarda değişiklik işaretleri (VS Code taşma cetveli gibi): tıklayınca o konuma kayar. */
function Ruler({ rows, scroller }: { rows: DiffRow[]; scroller: React.RefObject<HTMLDivElement | null> }) {
  const marks = useMemo(() => {
    const m: { at: number; k: '+' | '-' }[] = [];
    const n = Math.max(1, rows.length);
    let last = -10;
    rows.forEach((r, i) => { if (r.k !== ' ' && (i - last > n / 200 || m.length === 0)) { m.push({ at: i / n, k: r.k }); last = i; } });
    return m;
  }, [rows]);
  if (!marks.length) return null;
  return (
    <div className="absolute inset-y-0 end-0 w-2.5 z-10 cursor-pointer bg-black/10" aria-hidden
      onClick={(e) => { const el = scroller.current; if (!el) return; const r = e.currentTarget.getBoundingClientRect(); el.scrollTo({ top: ((e.clientY - r.top) / r.height) * el.scrollHeight - el.clientHeight / 2, behavior: 'smooth' }); }}>
      {marks.map((m, i) => <span key={i} className={`absolute inset-x-0.5 h-[3px] rounded-full ${m.k === '+' ? 'bg-emerald-400' : 'bg-rose-400'}`} style={{ top: `${m.at * 100}%` }} />)}
    </div>
  );
}

interface PaneProps { root: string; tab: ViewTab; nonce: number; focused: boolean; onFocus: () => void; onMode: (m: 'file' | 'diff') => void; onOpenEditor: () => void }

function FilePane({ root, tab, nonce, focused, onFocus, onMode, onOpenEditor }: PaneProps) {
  const data = useContent(root, tab, nonce);
  const lang = languageFromName(baseName(tab.path));
  const [wrap, setWrap] = useState(() => { try { return localStorage.getItem('nova.aw.view.wrap') === '1'; } catch { return false; } });
  const toggleWrap = () => setWrap((v) => { try { localStorage.setItem('nova.aw.view.wrap', v ? '0' : '1'); } catch { /* depolama kapalı */ } return !v; });
  const scroller = useRef<HTMLDivElement>(null);
  const seg = (m: 'file' | 'diff', label: string) => (
    <button type="button" onClick={() => onMode(m)} aria-pressed={tab.mode === m}
      className={`h-6 px-2 @max-[340px]:px-1.5 rounded text-[11.5px] motion-press ${tab.mode === m ? 'bg-white/15 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'}`}>{label}</button>
  );
  const rows = data?.kind === 'diff' ? data.rows : EMPTY_ROWS;
  const adds = rows.filter((r) => r.k === '+').length;
  const dels = rows.filter((r) => r.k === '-').length;
  return (
    <div className={`@container flex-1 min-w-0 min-h-0 flex flex-col ${focused ? '' : 'opacity-90'}`} onMouseDown={onFocus}>
      <div className="flex items-center gap-1 shrink-0 h-8 ps-3 pe-1.5 @max-[300px]:ps-2 border-b border-white/[0.08]">
        <span className="flex-1 min-w-0 truncate text-[11.5px] text-zinc-500" dir="ltr" title={tab.path}>{tab.remote ? `${tab.remote.fullName}/${tab.remote.path}` : relOf(root, tab.path)}</span>
        {lang !== 'plaintext' && <span className="shrink-0 text-[11px] text-zinc-500 @max-[380px]:hidden" dir="ltr">{languageLabel(lang)}</span>}
        {tab.changed && data?.kind === 'diff' && <span className="shrink-0 text-[11px] tabular-nums @max-[340px]:hidden" dir="ltr"><span className="text-emerald-400">+{adds}</span> <span className="text-rose-400">−{dels}</span></span>}
        {tab.changed && <div className="flex items-center gap-0.5 rounded-md bg-white/[0.06] p-0.5 shrink-0">{seg('file', t('agentWinViewFile'))}{seg('diff', t('agentWinViewDiff'))}</div>}
        <button type="button" onClick={toggleWrap} aria-pressed={wrap} title={t('agentWinViewWrap')} aria-label={t('agentWinViewWrap')}
          className={`size-6 shrink-0 flex items-center justify-center rounded hover:bg-white/10 hover:text-zinc-100 motion-press ${wrap ? 'bg-white/10 text-zinc-100' : 'text-zinc-400'}`}><WrapText size={13} /></button>
        {!tab.remote && <button type="button" onClick={onOpenEditor} title={t('agentWinViewEditor')} aria-label={t('agentWinViewEditor')}
          className="size-6 shrink-0 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press"><ExternalLink size={13} /></button>}
      </div>
      <div className="relative flex-1 min-h-0 bg-nv-side">
        <div ref={scroller} key={`${tab.path}|${tab.mode}`} className="aw-term-in absolute inset-0 overflow-auto">
          {data === null ? <div className="flex items-center gap-2 px-3 py-2 text-[12px] text-zinc-500"><Loader2 size={13} className="animate-spin" />{t('agentWinViewLoading')}</div>
            : data.kind === 'err' ? <div className="px-3 py-3 text-[12px] text-zinc-500">{data.msg}</div>
            : data.kind === 'diff' ? <DiffLines rows={data.rows} fold={tab.mode === 'diff'} orig={data.orig} mod={data.mod} lang={lang} wrap={wrap} /> : <Lines text={data.text} lang={lang} wrap={wrap} />}
        </div>
        {data?.kind === 'diff' && tab.mode !== 'diff' && <Ruler rows={data.rows} scroller={scroller} />}
      </div>
    </div>
  );
}

interface Props {
  root: string;
  tabs: ViewTab[];
  active: string;
  onSelect: (path: string) => void;
  onClose: (path: string) => void;
  onCloseAll: () => void;
  onMode: (path: string, mode: 'file' | 'diff') => void;
  onOpenEditor: (path: string) => void;
  nonce: number;
}

/** Editör benzeri bölme: sekme şeridi (animasyonlu açılış), ikiye bölünebilen dosya panelleri. */
export function AgentFileView({ root, tabs, active, onSelect, onClose, onCloseAll, onMode, onOpenEditor, nonce }: Props) {
  const [split, setSplit] = useState(false);
  const [sec, setSec] = useState('');
  const [focus, setFocus] = useState<0 | 1>(0);
  const stripRef = useRef<HTMLDivElement>(null);
  const cur = tabs.find((x) => x.path === active) ?? tabs[tabs.length - 1];
  const second = split && tabs.length > 1 ? (tabs.find((x) => x.path === sec && x.path !== cur?.path) ?? tabs.find((x) => x.path !== cur?.path)) : undefined;
  useEffect(() => { if (split && tabs.length < 2) setSplit(false); }, [split, tabs.length]);
  // Etkin sekme görünür kalsın
  useEffect(() => { stripRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' }); }, [cur?.path, tabs.length]);
  if (!cur) return null;
  const pick = (p: string) => { if (second && focus === 1) setSec(p); else onSelect(p); };
  const toggleSplit = () => { if (split) { setSplit(false); setFocus(0); return; } const o = tabs.find((x) => x.path !== cur.path); if (o) { setSec(o.path); setSplit(true); setFocus(1); } };
  const btn = 'size-7 shrink-0 flex items-center justify-center rounded-md text-zinc-400 hover:bg-white/10 hover:text-zinc-100 disabled:opacity-35 disabled:pointer-events-none motion-press';
  return (
    <div className="@container h-full min-h-0 min-w-0 flex flex-col">
      <div className="flex items-stretch shrink-0 border-b border-white/[0.08]">
        <div ref={stripRef} className="flex items-stretch flex-1 min-w-0 overflow-x-auto" role="tablist">
          {tabs.map((x) => {
            const on = x.path === cur.path; const on2 = second?.path === x.path;
            return (
              <div key={x.path} role="tab" aria-selected={on} title={x.path}
                className={`aw-tab-in group/vt flex items-center gap-1.5 h-9 ps-2.5 pe-1 shrink-0 max-w-[12rem] @max-[420px]:max-w-[8rem] text-[12px] border-b-2 cursor-pointer motion-press ${on ? 'border-indigo-400 text-zinc-100 bg-white/[0.05]' : on2 ? 'border-zinc-500 text-zinc-200 bg-white/[0.03]' : 'border-transparent text-zinc-400 hover:bg-white/[0.04]'}`}
                onClick={() => pick(x.path)} onAuxClick={(e) => { if (e.button === 1) onClose(x.path); }}>
                <FileTypeIcon name={baseName(x.path)} size={13} />
                <span className="truncate" dir="ltr">{baseName(x.path)}</span>
                {x.changed && <span className="size-1.5 shrink-0 rounded-full bg-amber-400" aria-hidden />}
                <button type="button" onClick={(e) => { e.stopPropagation(); onClose(x.path); }} title={t('wcClose')} aria-label={t('wcClose')}
                  className="size-5 shrink-0 flex items-center justify-center rounded text-zinc-500 opacity-60 group-hover/vt:opacity-100 hover:bg-white/10 hover:text-zinc-100"><X size={11} /></button>
              </div>
            );
          })}
        </div>
        <button type="button" onClick={toggleSplit} disabled={tabs.length < 2 && !split} aria-pressed={split} title={t('agentWinViewSplit')} aria-label={t('agentWinViewSplit')} className={`${btn} self-center ${split ? 'bg-white/10 text-zinc-100' : '@max-[559px]:hidden'}`}><Columns2 size={14} /></button>
        <button type="button" onClick={onCloseAll} title={t('agentWinViewCloseAll')} aria-label={t('agentWinViewCloseAll')} className={`${btn} self-center me-1`}><X size={14} /></button>
      </div>
      <div className="flex-1 min-h-0 min-w-0 flex flex-col @[560px]:flex-row">
        <FilePane root={root} tab={cur} nonce={nonce} focused={focus === 0 || !second} onFocus={() => setFocus(0)} onMode={(m) => onMode(cur.path, m)} onOpenEditor={() => onOpenEditor(cur.path)} />
        {second && (
          <>
            <div className="h-px @[560px]:h-auto @[560px]:w-px shrink-0 bg-white/[0.08]" aria-hidden />
            <div className="aw-split-in flex-1 min-w-0 min-h-0 flex">
              <FilePane root={root} tab={second} nonce={nonce} focused={focus === 1} onFocus={() => setFocus(1)} onMode={(m) => onMode(second.path, m)} onOpenEditor={() => onOpenEditor(second.path)} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
