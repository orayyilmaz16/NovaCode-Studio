import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Loader2, X } from 'lucide-react';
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
  const key = tab ? `${tab.path}|${tab.mode}|${tab.staged}|${nonce}` : '';
  useEffect(() => {
    if (!tab) return;
    let live = true;
    const api = window.electronAPI;
    const done = (v: Loaded) => { if (live) setRes({ key, v }); };
    void (async () => {
      try {
        if (tab.mode === 'diff' && api?.gitDiffFile) {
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

function DiffLines({ rows }: { rows: DiffRow[] }) {
  if (!rows.some((r) => r.k !== ' ')) return <div className="px-3 py-3 text-[12px] text-zinc-500">{t('agentWinViewNoDiff')}</div>;
  // Değişmeyen uzun bloklar katlanır: değişiklik çevresinde 3 satır bağlam kalır
  const keep = new Set<number>();
  rows.forEach((r, i) => { if (r.k !== ' ') for (let d = -3; d <= 3; d++) keep.add(i + d); });
  const out: React.ReactNode[] = [];
  let gap = false;
  rows.slice(0, MAX_LINES * 2).forEach((r, i) => {
    if (!keep.has(i)) { if (!gap) { out.push(<div key={`g${i}`} className="px-3 text-zinc-600 select-none">⋯</div>); gap = true; } return; }
    gap = false;
    const cls = r.k === '+' ? 'bg-emerald-500/15 text-emerald-100' : r.k === '-' ? 'bg-rose-500/15 text-rose-100' : 'text-zinc-400';
    out.push(
      <div key={i} className={`flex ${cls}`}>
        <span className="shrink-0 w-9 select-none pe-1 text-end text-zinc-600">{r.a ?? ''}</span>
        <span className="shrink-0 w-9 select-none pe-1 text-end text-zinc-600">{r.b ?? ''}</span>
        <span className="shrink-0 w-4 select-none text-center">{r.k === ' ' ? '' : r.k}</span>
        <span className="whitespace-pre pe-4">{r.s || ' '}</span>
      </div>
    );
  });
  return <div className={`${mono} min-w-max py-1`} dir="ltr">{out}</div>;
}

interface Props {
  root: string;
  tabs: ViewTab[];
  active: string;
  onSelect: (path: string) => void;
  onClose: (path: string) => void;
  onMode: (path: string, mode: 'file' | 'diff') => void;
  onOpenEditor: (path: string) => void;
  nonce: number;
}

export function AgentFileView({ root, tabs, active, onSelect, onClose, onMode, onOpenEditor, nonce }: Props) {
  const cur = tabs.find((x) => x.path === active) ?? tabs[tabs.length - 1];
  const data = useContent(root, cur, nonce);
  if (!cur) return null;
  const seg = (m: 'file' | 'diff', label: string) => (
    <button type="button" onClick={() => onMode(cur.path, m)} aria-pressed={cur.mode === m}
      className={`h-6 px-2 rounded text-[11.5px] motion-press ${cur.mode === m ? 'bg-white/15 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'}`}>{label}</button>
  );
  return (
    <div className="h-full min-h-0 flex flex-col">
      <div className="flex items-stretch shrink-0 overflow-x-auto border-b border-white/[0.08]" role="tablist">
        {tabs.map((x) => (
          <div key={x.path} role="tab" aria-selected={x.path === cur.path} title={x.path}
            className={`group/vt flex items-center gap-1.5 h-8 ps-2.5 pe-1 shrink-0 max-w-[11rem] text-[12px] border-b-2 cursor-pointer motion-press ${x.path === cur.path ? 'border-indigo-400 text-zinc-100 bg-white/[0.05]' : 'border-transparent text-zinc-400 hover:bg-white/[0.04]'}`}
            onClick={() => onSelect(x.path)} onAuxClick={(e) => { if (e.button === 1) onClose(x.path); }}>
            <FileTypeIcon name={baseName(x.path)} size={13} />
            <span className="truncate" dir="ltr">{baseName(x.path)}</span>
            <button type="button" onClick={(e) => { e.stopPropagation(); onClose(x.path); }} title={t('wcClose')} aria-label={t('wcClose')}
              className="size-5 shrink-0 flex items-center justify-center rounded text-zinc-500 opacity-60 group-hover/vt:opacity-100 hover:bg-white/10 hover:text-zinc-100"><X size={11} /></button>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-1 shrink-0 h-8 ps-3 pe-1.5 border-b border-white/[0.08]">
        <span className="flex-1 min-w-0 truncate text-[11.5px] text-zinc-500" dir="ltr" title={cur.path}>{relOf(root, cur.path)}</span>
        {cur.changed && <div className="flex items-center gap-0.5 rounded-md bg-white/[0.06] p-0.5 shrink-0">{seg('file', t('agentWinViewFile'))}{seg('diff', t('agentWinViewDiff'))}</div>}
        <button type="button" onClick={() => onOpenEditor(cur.path)} title={t('agentWinViewEditor')} aria-label={t('agentWinViewEditor')}
          className="size-6 shrink-0 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press"><ExternalLink size={13} /></button>
      </div>
      <div key={`${cur.path}|${cur.mode}`} className="aw-term-in flex-1 min-h-0 overflow-auto bg-nv-side">
        {data === null ? <div className="flex items-center gap-2 px-3 py-2 text-[12px] text-zinc-500"><Loader2 size={13} className="animate-spin" />{t('agentWinViewLoading')}</div>
          : data.kind === 'err' ? <div className="px-3 py-3 text-[12px] text-zinc-500">{data.msg}</div>
          : data.kind === 'diff' ? <DiffLines rows={data.rows} /> : <Lines text={data.text} />}
      </div>
    </div>
  );
}
