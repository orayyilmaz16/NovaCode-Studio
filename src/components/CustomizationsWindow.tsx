import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Blocks, ChevronLeft, ChevronRight, ExternalLink, PlugZap, RefreshCw, Search, Timer, Webhook, Wrench, X } from 'lucide-react';
import { t, type TextKey } from '../i18n/uiText';
import '../i18n/uiTextMcp';
import '../i18n/uiTextAgentWin';
import '../i18n/uiTextCustom';
import { useFocusTrap } from '../services/useFocusTrap';
import { getMcpServers, mcpAvailable, subscribeMcp } from '../services/mcpStore';
import { isMcpLinked, mcpDotState } from '../services/mcpSummary';
import { McpBrandMark } from './McpBrandMark';
import { mcpDisplayName } from '../services/connectorCatalog';
import { getAutomations, patchAutomation, subscribeAutomations } from '../services/agentAutomations';
import { useExtensions } from '../services/extensionsService';
import { BUILTIN_TOOLS, type CustFile, type ScanResult } from '../services/customizations';
import { CATS, type Cat } from './customizationCats';

const McpDetail = lazy(() => import('./McpDetail').then((m) => ({ default: m.McpDetail })));

const DOT = { ready: 'bg-emerald-500', starting: 'bg-amber-400', auth: 'bg-amber-400', error: 'bg-rose-500', stopped: 'bg-zinc-600' } as const;
const DETAIL_CATS = new Set<Cat>(['agents', 'skills', 'commands', 'instructions', 'canvases']);

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={(e) => { e.stopPropagation(); onChange(!on); }}
      className={`relative h-[18px] w-8 shrink-0 rounded-full border transition-colors duration-(--dur-base) ${on ? 'bg-indigo-500 border-indigo-400' : 'bg-white/[0.08] border-white/[0.14]'}`}>
      <span className={`absolute top-[1px] size-[14px] rounded-full bg-white transition-[inset-inline-start] duration-(--dur-base) ease-(--ease-spring) ${on ? 'start-[15px]' : 'start-[1px]'}`} />
    </button>
  );
}

const Badge = ({ children, tone = 'zinc' }: { children: ReactNode; tone?: 'zinc' | 'amber' | 'rose' | 'emerald' }) => (
  <span className={`shrink-0 rounded px-1.5 h-[18px] inline-flex items-center text-[10.5px] ${tone === 'amber' ? 'bg-amber-500/15 text-amber-200' : tone === 'rose' ? 'bg-rose-500/15 text-rose-200' : tone === 'emerald' ? 'bg-emerald-500/15 text-emerald-200' : 'bg-white/[0.08] text-zinc-300'}`}>{children}</span>
);

const ROW = 'w-full min-w-0 flex items-start gap-2.5 px-3 py-2 rounded-lg text-start hover:bg-white/[0.05] motion-press';

interface Props {
  root: string;
  /** Canlı tarama sonucu (sahibi AgentWindow: sol şeritteki liste ile aynı veri). */
  scan: ScanResult;
  busy: boolean;
  refresh: () => void;
  counts: Record<Cat, number>;
  onClose: () => void;
  onOpenFile: (path: string) => void;
  onOpenMcp: () => void;
  onOpenSettings: () => void;
  /** Başlangıç sekmesi (varsayılan genel bakış). */
  initial?: Cat;
}

/**
 * Özelleştirmeler penceresi: ajanlar, beceriler, komutlar, yönergeler, kancalar, araçlar, MCP, eklentiler, tuvaller, otomasyonlar.
 * Her liste gerçek kaynaktan canlı okunur (klasördeki dosyalar, MCP/eklenti/otomasyon depoları); veri uydurulmaz.
 */
export function CustomizationsWindow({ root, scan, busy, refresh, counts, onClose, onOpenFile, onOpenMcp, onOpenSettings, initial = 'overview' }: Props) {
  const [cat, setCat] = useState<Cat>(initial);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<string | null>(null);
  const [closing, setClosing] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const close = useCallback(() => { if (closing) return; setClosing(true); timer.current = window.setTimeout(onClose, 150); }, [closing, onClose]);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useFocusTrap(panel, true, close);

  const servers = useSyncExternalStore(subscribeMcp, getMcpServers, getMcpServers);
  const autos = useSyncExternalStore(subscribeAutomations, getAutomations, getAutomations);
  const { installed } = useExtensions();


  const pick = (k: Cat) => { setCat(k); setSel(null); setQ(''); };
  const needle = q.trim().toLowerCase();
  const has = (...s: (string | undefined)[]) => !needle || s.some((x) => (x ?? '').toLowerCase().includes(needle));
  const meta = CATS.find((c) => c.k === cat)!;
  const noFolder = !root;

  const empty = (where?: string) => <p className="px-3 py-6 text-[12.5px] text-zinc-500">{noFolder ? t('czNeedFolder') : t('czEmpty').replace('{p}', where ?? '')}</p>;

  // Dosya tabanlı listeler (liste + ayrıntı)
  const items: { id: string; title: string; sub: string; right?: ReactNode; file?: CustFile; path?: string; chips?: string[]; body?: string }[] = useMemo(() => {
    if (cat === 'canvases') {
      return scan.canvases.filter((c) => has(c.name, c.path)).map((c) => ({
        id: c.id, title: c.name, sub: c.path.replace(root, '').replace(/^[\\/]+/, ''), path: c.path,
        chips: [t('czNodes').replace('{n}', String(c.nodes)), t('czEdges').replace('{n}', String(c.edges))],
      }));
    }
    if (!DETAIL_CATS.has(cat)) return [];
    return scan.files.filter((f) => f.kind === cat && has(f.name, f.desc, f.where)).map((f) => ({
      id: f.id, title: f.name, sub: f.desc || f.where, file: f, path: f.path, body: f.preview,
      chips: Object.entries(f.meta).filter(([k, v]) => v && k !== 'name' && k !== 'description').slice(0, 6).map(([k, v]) => `${k}: ${v}`),
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cat, scan, needle, root]);
  const current = items.find((i) => i.id === sel) ?? null;

  const header = (
    <div className="flex items-center gap-2 h-11 ps-4 pe-2 shrink-0 border-b border-white/[0.08]">
      <meta.Icon size={16} className="text-indigo-300 shrink-0" />
      <h2 className="text-[13.5px] font-medium text-zinc-100 truncate">{meta.label()}</h2>
      {cat !== 'overview' && counts[cat] > 0 && <Badge>{counts[cat]}</Badge>}
      <span className="flex-1" />
      <span title={t('czLiveTip')} className="inline-flex items-center gap-1.5 h-6 px-2 rounded-full bg-emerald-500/10 text-[11px] text-emerald-200 shrink-0">
        <span className="relative flex size-1.5"><span className="absolute inline-flex size-full rounded-full bg-emerald-400 opacity-60 animate-ping motion-reduce:animate-none" /><span className="relative inline-flex size-1.5 rounded-full bg-emerald-400" /></span>{t('czLive')}
      </span>
      <button type="button" onClick={refresh} title={t('czRefresh')} aria-label={t('czRefresh')} className="size-7 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press"><RefreshCw size={14} className={busy ? 'animate-spin' : ''} /></button>
      <button type="button" onClick={close} title={t('wcClose')} aria-label={t('wcClose')} className="size-7 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press"><X size={16} /></button>
    </div>
  );

  const search = cat !== 'overview' && (
    <div className="px-3 pt-2 shrink-0">
      <label className="flex items-center gap-2 h-8 px-2.5 rounded-lg bg-white/[0.05] focus-within:bg-white/[0.08] text-zinc-400">
        <Search size={13} className="shrink-0" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('czSearch')} aria-label={t('czSearch')} maxLength={80} className="flex-1 min-w-0 bg-transparent outline-none text-[12.5px] text-zinc-100 placeholder:text-zinc-500" />
      </label>
    </div>
  );

  let body: ReactNode = null;
  if (cat === 'overview') {
    body = (
      <div className="flex-1 min-h-0 overflow-y-auto p-4">
        <p className="mb-3 text-[12.5px] text-zinc-500">{t('czOverviewHint')}</p>
        <div className="grid gap-2.5 grid-cols-[repeat(auto-fill,minmax(170px,1fr))]">
          {CATS.filter((c) => c.k !== 'overview').map(({ k, Icon, label }) => (
            <button key={k} type="button" onClick={() => pick(k)} className="group flex flex-col items-start gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3 text-start hover:bg-white/[0.06] hover:border-indigo-400/40 motion-press">
              <span className="flex w-full items-center justify-between"><Icon size={18} className="text-indigo-300" /><span className="text-[20px] leading-none font-medium text-zinc-100 tabular-nums">{counts[k]}</span></span>
              <span className="text-[12.5px] text-zinc-300 group-hover:text-zinc-100">{label()}</span>
            </button>
          ))}
        </div>
        {scan.failed.length > 0 && <p className="mt-4 text-[11.5px] text-amber-300/80">{t('czFailed').replace('{f}', scan.failed.slice(0, 4).join(', '))}</p>}
      </div>
    );
  } else if (DETAIL_CATS.has(cat)) {
    body = (
      <div className="flex-1 min-h-0 flex flex-col @3xl:flex-row">
        <div className="flex flex-col min-h-0 min-w-0 @3xl:w-[46%] @3xl:border-e border-white/[0.08] max-h-[45%] @3xl:max-h-none flex-1 @3xl:flex-none">
          {search}
          <ul className="flex-1 min-h-0 overflow-y-auto p-2 space-y-0.5">
            {items.length === 0 ? <li>{empty(meta.where)}</li> : items.map((it) => (
              <li key={it.id}>
                <button type="button" onClick={() => setSel(it.id)} aria-current={current?.id === it.id} className={`${ROW} ${current?.id === it.id ? 'bg-white/[0.08]' : ''}`}>
                  <meta.Icon size={15} className="mt-0.5 shrink-0 text-indigo-300" />
                  <span className="min-w-0 flex-1"><span className="block truncate text-[13px] text-zinc-100">{it.title}</span><span className="block truncate text-[12px] text-zinc-500">{it.sub}</span></span>
                  {it.chips && it.chips[0] && cat === 'canvases' && <Badge>{it.chips[0]}</Badge>}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex-1 min-h-0 min-w-0 flex flex-col">
          {!current ? <p className="px-4 py-6 text-[12.5px] text-zinc-500">{t('czNoSel')}</p> : (
            <div className="flex-1 min-h-0 flex flex-col p-4 gap-3">
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1"><h3 className="truncate text-[14px] font-medium text-zinc-100">{current.title}</h3><p className="truncate text-[11.5px] text-zinc-500" title={current.path}>{current.file?.where ?? current.sub}</p></div>
                {current.path && <button type="button" onClick={() => { onOpenFile(current.path as string); close(); }} className="shrink-0 h-7 px-2.5 inline-flex items-center gap-1.5 rounded-md bg-indigo-500/20 text-[12px] text-indigo-100 hover:bg-indigo-500/30 motion-press"><ExternalLink size={12} />{t('czOpenFile')}</button>}
              </div>
              {current.chips && current.chips.length > 0 && <div className="flex flex-wrap gap-1.5">{current.chips.map((c) => <Badge key={c}>{c}</Badge>)}</div>}
              {current.file?.desc && <p className="text-[12.5px] text-zinc-300">{current.file.desc}</p>}
              {current.body && <pre className="flex-1 min-h-0 overflow-auto rounded-lg bg-black/25 p-3 text-[11.5px] leading-relaxed text-zinc-300 whitespace-pre-wrap break-words">{current.body}</pre>}
            </div>
          )}
        </div>
      </div>
    );
  } else if (cat === 'mcp') {
    const list = mcpAvailable() ? servers.filter((s) => has(s.name, s.target, s.transport)) : [];
    const cur = servers.find((s) => s.id === sel) ?? null;
    const stateKey = cur ? (cur.disabled ? 'mcpDisabled' : `mcpState_${cur.state}`) : '';
    body = (
      <div className="flex-1 min-h-0 flex flex-col @3xl:flex-row">
        <div className={`flex-col min-h-0 min-w-0 @3xl:w-[40%] @3xl:border-e border-white/[0.08] flex-1 @3xl:flex-none ${cur ? 'hidden @3xl:flex' : 'flex'}`}>
          {search}
          <ul className="flex-1 min-h-0 overflow-y-auto p-2 space-y-0.5">
            {list.length === 0 ? <li><p className="px-3 py-6 text-[12.5px] text-zinc-500">{t('agentWinMcpNone')}</p></li> : list.map((s, i) => (
              <li key={s.id} style={{ '--i': Math.min(i, 10) } as React.CSSProperties} className="aw-in">
                <button type="button" onClick={() => setSel(s.id)} aria-current={cur?.id === s.id} className={`${ROW} items-center ${cur?.id === s.id ? 'bg-white/[0.08]' : ''}`}>
                  <span className={`size-2 rounded-full shrink-0 ${DOT[mcpDotState(s)] ?? DOT.stopped}`} aria-hidden />
                  <McpBrandMark name={s.name} size={20} />
                  <span className="min-w-0 flex-1"><span className="block truncate text-[13px] text-zinc-100" title={s.error || s.name}>{mcpDisplayName(s.name)}</span><span className="block truncate text-[11.5px] text-zinc-500">{s.transport} · {s.source}</span></span>
                  {isMcpLinked(s) && <Badge>{t('agentWinTools').replace('{n}', String(s.tools.length))}</Badge>}
                  <ChevronRight size={14} className="shrink-0 text-zinc-600 rtl:rotate-180" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
          <div className="shrink-0 border-t border-white/[0.08] p-2"><button type="button" onClick={() => { onOpenMcp(); close(); }} className="h-7 px-2.5 inline-flex items-center gap-1.5 rounded-md text-[12px] text-zinc-300 hover:bg-white/[0.08] motion-press"><PlugZap size={13} />{t('agentWinMcpManage')}</button></div>
        </div>
        <div className={`flex-1 min-h-0 min-w-0 flex-col ${cur ? 'flex' : 'hidden @3xl:flex'}`}>
          {!cur ? <p className="px-4 py-6 text-[12.5px] text-zinc-500">{t('czNoSel')}</p> : (
            <>
              <div key={cur.id} className="aw-in shrink-0 flex items-center gap-2.5 px-4 py-3 border-b border-white/[0.08]">
                <button type="button" onClick={() => setSel(null)} aria-label={t('wcClose')} className="@3xl:hidden size-7 shrink-0 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press"><ChevronLeft size={16} className="rtl:rotate-180" /></button>
                <McpBrandMark name={cur.name} size={28} />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-[14px] font-medium text-zinc-100">{mcpDisplayName(cur.name)}</h3>
                  <p className="flex items-center gap-1.5 truncate text-[11.5px] text-zinc-500"><span className={`size-1.5 rounded-full shrink-0 ${DOT[mcpDotState(cur)] ?? DOT.stopped}`} aria-hidden />{t(stateKey as TextKey)}{cur.info ? ` · ${cur.info.name} ${cur.info.version}` : ''}</p>
                </div>
                <button type="button" onClick={() => { onOpenMcp(); close(); }} className="shrink-0 h-7 px-2.5 inline-flex items-center gap-1.5 rounded-md bg-indigo-500/20 text-[12px] text-indigo-100 hover:bg-indigo-500/30 motion-press"><PlugZap size={12} />{t('agentWinMcpManage')}</button>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto p-4"><Suspense fallback={null}><McpDetail s={cur} /></Suspense></div>
            </>
          )}
        </div>
      </div>
    );
  } else {
    let rows: ReactNode;
    if (cat === 'hooks') {
      const list = scan.hooks.filter((h) => has(h.event, h.matcher, h.command, h.file));
      rows = list.length === 0 ? empty(meta.where) : list.map((h) => (
        <li key={h.id} className="rounded-lg px-3 py-2 hover:bg-white/[0.05]">
          <div className="flex items-center gap-2"><Webhook size={14} className="shrink-0 text-indigo-300" /><span className="text-[13px] text-zinc-100">{h.event}</span>{h.matcher && <Badge>{t('czMatcher')}: {h.matcher}</Badge>}<span className="flex-1" /><Badge>{h.file}</Badge></div>
          <code className="mt-1 block truncate ps-6 text-[11.5px] text-zinc-400" title={h.command}>{h.command}</code>
        </li>
      ));
    } else if (cat === 'tools') {
      const b = BUILTIN_TOOLS.filter((x) => has(x.name, t(x.key as TextKey)));
      const groups = servers.map((s) => ({ s, tools: s.tools.filter((x) => has(x.name, x.title, x.description, s.name)) })).filter((g) => g.tools.length > 0);
      rows = (
        <>
          {b.length > 0 && <li className="px-3 pt-1 pb-0.5 text-[11px] uppercase tracking-wide text-zinc-500">{t('czBuiltin')}</li>}
          {b.map((x) => (
            <li key={x.name} className="flex items-center gap-2.5 rounded-lg px-3 py-1.5 hover:bg-white/[0.05]"><Wrench size={14} className="shrink-0 text-indigo-300" /><code className="text-[12.5px] text-zinc-100">{x.name}</code><span className="min-w-0 flex-1 truncate text-[12px] text-zinc-500">{t(x.key as TextKey)}</span>{x.approval && <Badge tone="amber">{t('czApproval')}</Badge>}</li>
          ))}
          {groups.map(({ s, tools }) => (
            <li key={s.id}>
              <div className="px-3 pt-3 pb-0.5 flex items-center gap-2 text-[11px] uppercase tracking-wide text-zinc-500"><span className={`size-2 rounded-full ${DOT[s.state] ?? DOT.stopped}`} aria-hidden /><span className="truncate">{s.name}</span></div>
              <ul>{tools.map((x) => (
                <li key={x.name} className="flex items-start gap-2.5 rounded-lg px-3 py-1.5 hover:bg-white/[0.05]"><PlugZap size={14} className="mt-0.5 shrink-0 text-indigo-300" /><span className="min-w-0 flex-1"><code className="block truncate text-[12.5px] text-zinc-100">{x.title || x.name}</code><span className="line-clamp-2 text-[12px] text-zinc-500">{x.description}</span></span>{x.readOnly && <Badge tone="emerald">{t('czReadOnly')}</Badge>}{x.destructive && <Badge tone="rose">{t('czDestructive')}</Badge>}</li>
              ))}</ul>
            </li>
          ))}
          {needle && b.length === 0 && groups.length === 0 && <li className="px-3 py-6 text-[12.5px] text-zinc-500">—</li>}
        </>
      );
    } else if (cat === 'extensions') {
      const list = installed.filter((e) => has(e.displayName, e.name, e.description, e.id));
      rows = list.length === 0 ? <li><p className="px-3 py-6 text-[12.5px] text-zinc-500">{t('czExtNone')}</p></li> : list.map((e) => (
        <li key={e.id} className="flex items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-white/[0.05]">
          <Blocks size={14} className="shrink-0 text-indigo-300" />
          <span className="min-w-0 flex-1"><span className="block truncate text-[13px] text-zinc-100">{e.displayName || e.name}</span><span className="block truncate text-[12px] text-zinc-500">{e.description}</span></span>
          {e.themes.length > 0 && <Badge>{t('czThemes').replace('{n}', String(e.themes.length))}</Badge>}
          <Badge>v{e.version}</Badge>
        </li>
      ));
    } else {
      const list = autos.list.filter((a) => has(a.name, a.prompt));
      rows = list.length === 0 ? <li><p className="px-3 py-6 text-[12.5px] text-zinc-500">{t('czAutoNone')}</p></li> : list.map((a) => (
        <li key={a.id} className="flex items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-white/[0.05]">
          <Timer size={14} className={`shrink-0 ${a.enabled ? 'text-indigo-300' : 'text-zinc-500'}`} />
          <span className="min-w-0 flex-1"><span className="block truncate text-[13px] text-zinc-100">{a.name}</span><span className="block truncate text-[12px] text-zinc-500">{a.prompt}</span></span>
          <Switch on={a.enabled} onChange={(v) => patchAutomation(a.id, { enabled: v })} label={`${t('czEnabled')}: ${a.name}`} />
        </li>
      ));
    }
    body = (
      <div className="flex-1 min-h-0 flex flex-col">
        {search}
        <ul className="flex-1 min-h-0 overflow-y-auto p-2 space-y-0.5">{rows}</ul>
        {cat === 'extensions' && <div className="shrink-0 border-t border-white/[0.08] p-2"><button type="button" onClick={() => { onOpenSettings(); close(); }} className="h-7 px-2.5 inline-flex items-center gap-1.5 rounded-md text-[12px] text-zinc-300 hover:bg-white/[0.08] motion-press">{t('agentWinSettings')}</button></div>}
      </div>
    );
  }

  return (
    <div className="lm-backdrop fixed inset-0 z-[210] app-no-drag" data-closing={closing} onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div className="absolute inset-0 bg-black/40" aria-hidden />
      <div
        ref={panel} role="dialog" aria-modal="true" aria-label={t('agentWinCustom')}
        onMouseDown={(e) => e.stopPropagation()}
        className="lm-panel @container float-card absolute left-1/2 -translate-x-1/2 top-8 w-[min(980px,96vw)] h-[min(660px,calc(100vh-64px))] flex rounded-[var(--aw-r-outer)] border border-nv-border bg-[var(--aw-bg)] overflow-hidden text-[13px] text-zinc-200"
      >
        <nav aria-label={t('agentWinCustom')} className="w-[52px] @2xl:w-52 shrink-0 border-e border-white/[0.08] flex flex-col gap-0.5 overflow-y-auto p-1.5">
          <div className="hidden @2xl:block px-2 pt-1 pb-2 text-[11px] uppercase tracking-wide text-zinc-500">{t('agentWinCustom')}</div>
          {CATS.map(({ k, Icon, label }) => (
            <button key={k} type="button" onClick={() => pick(k)} aria-current={cat === k ? 'page' : undefined} title={label()}
              className={`h-8 flex items-center gap-2.5 px-2.5 rounded-md text-[13px] motion-press ${cat === k ? 'bg-white/[0.09] text-zinc-100' : 'text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200'}`}>
              <Icon size={15} className={`shrink-0 ${cat === k ? 'text-indigo-300' : ''}`} />
              <span className="hidden @2xl:block flex-1 truncate text-start">{label()}</span>
              {k !== 'overview' && counts[k] > 0 && <span className="hidden @2xl:inline rounded-full bg-indigo-500/20 px-1.5 text-[10.5px] text-indigo-100 tabular-nums">{counts[k]}</span>}
            </button>
          ))}
        </nav>
        <section className="flex-1 min-w-0 min-h-0 flex flex-col">
          {header}
          {body}
        </section>
      </div>
    </div>
  );
}
