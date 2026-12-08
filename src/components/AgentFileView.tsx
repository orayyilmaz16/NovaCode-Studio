import { useEffect, useMemo, useRef, useState } from 'react';
import { Columns2, ExternalLink, Loader2, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAgentWin';
import { FileTypeIcon } from './FileTypeIcon';

// Agent Window sağ panelinin alt bölmesi: açılan dosyalar ve farklar editöre gitmeden, salt okunur sekmelerde görünür.
// Okuma ana süreçteki `fs:readFile` (çalışma klasörü doğrulaması) ve `git:diffFile` ile yapılır; içerik yalnız bu bilgisayarda kalır.

export interface ViewTab { path: string; mode: 'file' | 'diff'; staged: boolean; changed: boolean }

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

type Loaded = { kind: 'text'; text: string } | { kind: 'diff'; rows: DiffRow[] } | { kind: 'err'; msg: string };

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
        if (tab.changed && api?.gitDiffFile) {
          const r = await api.gitDiffFile(root, { path: relOf(root, tab.path), staged: tab.staged });
          if (!r.success) return done({ kind: 'err', msg: t('agentWinViewFail') });
          if (r.tooLarge) return done({ kind: 'err', msg: t('agentWinViewTooLarge') });
          const rows = lineDiff(r.original ?? '', r.modified ?? '');
          return rows ? done({ kind: 'diff', rows }) : done({ kind: 'err', msg: t('agentWinViewTooLarge') });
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

function Lines({ text }: { text: string }) {
  const lines = useMemo(() => text.split('\n'), [text]);
  const cut = lines.length > MAX_LINES;
  const shown = cut ? lines.slice(0, MAX_LINES) : lines;
  const wd = String(shown.length).length;
  return (
    <div className={`${mono} min-w-max py-1`} dir="ltr">
      {shown.map((l, i) => (
        <div key={i} className="flex">
          <span className="sticky start-0 shrink-0 select-none pe-3 ps-2 text-end text-zinc-600 bg-nv-side" style={{ minWidth: `${wd + 2}ch` }}>{i + 1}</span>
          <span className="whitespace-pre pe-4 text-zinc-300">{l || ' '}</span>
        </div>
      ))}
      {cut && <div className="px-3 py-1 text-zinc-500">{t('agentWinViewCut').replace('{n}', String(MAX_LINES))}</div>}
    </div>
  );
}

const EMPTY_ROWS: DiffRow[] = [];

/** Kodun tamamı (fold=false) ya da yalnız değişiklikler + 3 satır bağlam (fold=true). Eklenen satır yeşil, silinen kırmızı, sol kenarda renkli çubuk. */
function DiffLines({ rows, fold }: { rows: DiffRow[]; fold: boolean }) {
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
    const cls = r.k === '+' ? 'bg-emerald-500/15 text-emerald-100 border-emerald-400' : r.k === '-' ? 'bg-rose-500/15 text-rose-100 border-rose-400' : 'text-zinc-300 border-transparent';
    out.push(
      <div key={i} data-row={i} className={`flex border-s-2 ${cls}`}>
        <span className="shrink-0 w-10 select-none pe-1.5 text-end text-zinc-600">{r.a ?? ''}</span>
        <span className="shrink-0 w-10 select-none pe-1.5 text-end text-zinc-600">{r.b ?? ''}</span>
        <span className="shrink-0 w-4 select-none text-center">{r.k === ' ' ? '' : r.k}</span>
        <span className="whitespace-pre pe-4">{r.s || ' '}</span>
      </div>
    );
  });
  if (rows.length > lim.length) out.push(<div key="cut" className="px-3 py-1 text-zinc-500">{t('agentWinViewCut').replace('{n}', String(MAX_LINES * 2))}</div>);
  return <div className={`${mono} min-w-max py-1`} dir="ltr">{out}</div>;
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
  const scroller = useRef<HTMLDivElement>(null);
  const seg = (m: 'file' | 'diff', label: string) => (
    <button type="button" onClick={() => onMode(m)} aria-pressed={tab.mode === m}
      className={`h-6 px-2 rounded text-[11.5px] motion-press ${tab.mode === m ? 'bg-white/15 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'}`}>{label}</button>
  );
  const rows = data?.kind === 'diff' ? data.rows : EMPTY_ROWS;
  const adds = rows.filter((r) => r.k === '+').length;
  const dels = rows.filter((r) => r.k === '-').length;
  return (
    <div className={`flex-1 min-w-0 min-h-0 flex flex-col ${focused ? '' : 'opacity-90'}`} onMouseDown={onFocus}>
      <div className="flex items-center gap-1 shrink-0 h-8 ps-3 pe-1.5 border-b border-white/[0.08]">
        <span className="flex-1 min-w-0 truncate text-[11.5px] text-zinc-500" dir="ltr" title={tab.path}>{relOf(root, tab.path)}</span>
        {tab.changed && data?.kind === 'diff' && <span className="shrink-0 text-[11px] tabular-nums" dir="ltr"><span className="text-emerald-400">+{adds}</span> <span className="text-rose-400">−{dels}</span></span>}
        {tab.changed && <div className="flex items-center gap-0.5 rounded-md bg-white/[0.06] p-0.5 shrink-0">{seg('file', t('agentWinViewFile'))}{seg('diff', t('agentWinViewDiff'))}</div>}
        <button type="button" onClick={onOpenEditor} title={t('agentWinViewEditor')} aria-label={t('agentWinViewEditor')}
          className="size-6 shrink-0 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press"><ExternalLink size={13} /></button>
      </div>
      <div className="relative flex-1 min-h-0 bg-nv-side">
        <div ref={scroller} key={`${tab.path}|${tab.mode}`} className="aw-term-in absolute inset-0 overflow-auto">
          {data === null ? <div className="flex items-center gap-2 px-3 py-2 text-[12px] text-zinc-500"><Loader2 size={13} className="animate-spin" />{t('agentWinViewLoading')}</div>
            : data.kind === 'err' ? <div className="px-3 py-3 text-[12px] text-zinc-500">{data.msg}</div>
            : data.kind === 'diff' ? <DiffLines rows={data.rows} fold={tab.mode === 'diff'} /> : <Lines text={data.text} />}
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
    <div className="h-full min-h-0 flex flex-col">
      <div className="flex items-stretch shrink-0 border-b border-white/[0.08]">
        <div ref={stripRef} className="flex items-stretch flex-1 min-w-0 overflow-x-auto" role="tablist">
          {tabs.map((x) => {
            const on = x.path === cur.path; const on2 = second?.path === x.path;
            return (
              <div key={x.path} role="tab" aria-selected={on} title={x.path}
                className={`aw-tab-in group/vt flex items-center gap-1.5 h-9 ps-2.5 pe-1 shrink-0 max-w-[12rem] text-[12px] border-b-2 cursor-pointer motion-press ${on ? 'border-indigo-400 text-zinc-100 bg-white/[0.05]' : on2 ? 'border-zinc-500 text-zinc-200 bg-white/[0.03]' : 'border-transparent text-zinc-400 hover:bg-white/[0.04]'}`}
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
        <button type="button" onClick={toggleSplit} disabled={tabs.length < 2 && !split} aria-pressed={split} title={t('agentWinViewSplit')} aria-label={t('agentWinViewSplit')} className={`${btn} self-center ${split ? 'bg-white/10 text-zinc-100' : ''}`}><Columns2 size={14} /></button>
        <button type="button" onClick={onCloseAll} title={t('agentWinViewCloseAll')} aria-label={t('agentWinViewCloseAll')} className={`${btn} self-center me-1`}><X size={14} /></button>
      </div>
      <div className="flex-1 min-h-0 flex">
        <FilePane root={root} tab={cur} nonce={nonce} focused={focus === 0 || !second} onFocus={() => setFocus(0)} onMode={(m) => onMode(cur.path, m)} onOpenEditor={() => onOpenEditor(cur.path)} />
        {second && (
          <>
            <div className="w-px shrink-0 bg-white/[0.08]" aria-hidden />
            <div className="aw-split-in flex-1 min-w-0 min-h-0 flex">
              <FilePane root={root} tab={second} nonce={nonce} focused={focus === 1} onFocus={() => setFocus(1)} onMode={(m) => onMode(second.path, m)} onOpenEditor={() => onOpenEditor(second.path)} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
