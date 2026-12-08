import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import {
  Blocks, Bot, ExternalLink, LayoutGrid, Play, PlugZap, Puzzle, RefreshCw, RotateCw, ScrollText, Search, Shapes, Sparkles, TerminalSquare, Timer, Webhook, Wrench, X,
  type LucideIcon,
} from 'lucide-react';
import { t, type TextKey } from '../i18n/uiText';
import '../i18n/uiTextAgentWin';
import '../i18n/uiTextCustom';
import type { FileItem } from '../types';
import { useFocusTrap } from '../services/useFocusTrap';
import { getMcpServers, mcpAvailable, refreshMcp, subscribeMcp } from '../services/mcpStore';
import { allPlugins, cfgOf, getPluginState, setPluginCfg, subscribePlugins } from '../services/agentPlugins';
import { getAutomations, patchAutomation, subscribeAutomations } from '../services/agentAutomations';
import { useExtensions } from '../services/extensionsService';
import {
  BUILTIN_TOOLS, EMPTY_SCAN, collectCanvasPaths, scanWorkspace, touchesCustomizations,
  type CustFile, type CustFileKind, type ScanResult,
} from '../services/customizations';

type Cat = 'overview' | CustFileKind | 'hooks' | 'tools' | 'mcp' | 'plugins' | 'extensions' | 'canvases' | 'automations';

const CATS: { k: Cat; Icon: LucideIcon; label: () => string; where?: string }[] = [
  { k: 'overview', Icon: LayoutGrid, label: () => t('agentWinOverview') },
  { k: 'agents', Icon: Bot, label: () => t('czAgents'), where: '.claude/agents, .github/agents' },
  { k: 'skills', Icon: Sparkles, label: () => t('czSkills'), where: '.claude/skills/<ad>/SKILL.md' },
  { k: 'commands', Icon: TerminalSquare, label: () => t('czCommands'), where: '.claude/commands, .github/prompts' },
  { k: 'instructions', Icon: ScrollText, label: () => t('czInstr'), where: 'CLAUDE.md, AGENTS.md, .github/instructions' },
  { k: 'hooks', Icon: Webhook, label: () => t('czHooks'), where: '.claude/settings.json' },
  { k: 'tools', Icon: Wrench, label: () => t('czTools') },
  { k: 'mcp', Icon: PlugZap, label: () => t('czMcp') },
  { k: 'plugins', Icon: Puzzle, label: () => t('agentWinPlugins') },
  { k: 'extensions', Icon: Blocks, label: () => t('czExt') },
  { k: 'canvases', Icon: Shapes, label: () => t('czCanvas'), where: '*.canvas' },
  { k: 'automations', Icon: Timer, label: () => t('agentWinAutomations') },
];
const DOT = { ready: 'bg-emerald-500', starting: 'bg-amber-400', auth: 'bg-amber-400', error: 'bg-rose-500', stopped: 'bg-zinc-600' } as const;
const DETAIL_CATS = new Set<Cat>(['agents', 'skills', 'commands', 'instructions', 'canvases']);

/** Klasördeki özelleştirme dosyalarını canlı tutar: açılışta, dosya izleyici olayında, pencereye dönünce ve elle yenilenince taranır. */
function useScan(root: string, tree: FileItem[]) {
  const [scan, setScan] = useState<ScanResult>(EMPTY_SCAN);
  const [busy, setBusy] = useState(false);
  const seq = useRef(0);
  const timer = useRef(0);
  const treeRef = useRef(tree);
  treeRef.current = tree;
  const run = useCallback(async () => {
    const n = ++seq.current;
    setBusy(true);
    try {
      const r = await scanWorkspace(root, treeRef.current);
      if (n === seq.current) setScan(r);
    } catch { /* tarama hatası arayüzü bozmaz: önceki liste kalır */ } finally {
      if (n === seq.current) setBusy(false);
    }
  }, [root]);
  const soon = useCallback((ms: number) => { window.clearTimeout(timer.current); timer.current = window.setTimeout(() => void run(), ms); }, [run]);
  const canvasKey = useMemo(() => collectCanvasPaths(tree).join('|'), [tree]);
  useEffect(() => { soon(0); }, [soon, canvasKey]);
  useEffect(() => {
    const off = window.electronAPI?.onFileChanged?.((d) => { if (touchesCustomizations(d.changed)) soon(200); });
    const onFocus = () => soon(100);
    const onVisible = () => { if (document.visibilityState === 'visible') soon(100); };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisible);
    return () => { off?.(); window.removeEventListener('focus', onFocus); document.removeEventListener('visibilitychange', onVisible); window.clearTimeout(timer.current); seq.current++; };
  }, [soon]);
  return { scan, busy, refresh: () => void run() };
}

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
  files: FileItem[];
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
export function CustomizationsWindow({ root, files, onClose, onOpenFile, onOpenMcp, onOpenSettings, initial = 'overview' }: Props) {
  const [cat, setCat] = useState<Cat>(initial);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<string | null>(null);
  const [closing, setClosing] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const close = useCallback(() => { if (closing) return; setClosing(true); timer.current = window.setTimeout(onClose, 150); }, [closing, onClose]);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useFocusTrap(panel, true, close);

  const { scan, busy, refresh } = useScan(root, files);
  const servers = useSyncExternalStore(subscribeMcp, getMcpServers, getMcpServers);
  const plugins = useSyncExternalStore(subscribePlugins, getPluginState, getPluginState);
  const autos = useSyncExternalStore(subscribeAutomations, getAutomations, getAutomations);
  const { installed } = useExtensions();

  const pluginList = allPlugins(plugins);
  const pluginOn = pluginList.filter((p) => cfgOf(plugins, p.id).enabled).length;
  const mcpTools = servers.reduce((n, s) => n + s.tools.length, 0);
  const ofKind = (k: CustFileKind) => scan.files.filter((f) => f.kind === k);
  const counts: Record<Cat, number> = {
    overview: 0, agents: ofKind('agents').length, skills: ofKind('skills').length, commands: ofKind('commands').length, instructions: ofKind('instructions').length,
    hooks: scan.hooks.length, tools: BUILTIN_TOOLS.length + mcpTools, mcp: servers.length, plugins: pluginOn, extensions: installed.length,
    canvases: scan.canvases.length, automations: autos.list.length,
  };

  const pick = (k: Cat) => { setCat(k); setSel(null); setQ(''); };
  const needle = q.trim().toLowerCase();
  const has = (...s: (string | undefined)[]) => !needle || s.some((x) => (x ?? '').toLowerCase().includes(needle));
  const meta = CATS.find((c) => c.k === cat)!;
  const noFolder = !root;

  const runServer = (id: string, state: string) => {
    const api = window.electronAPI?.mcp;
    if (!api) return;
    void (state === 'error' || state === 'ready' ? api.restart(id) : api.start(id)).then(() => refreshMcp()).catch(() => undefined);
  };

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
    } else if (cat === 'mcp') {
      const list = servers.filter((s) => has(s.name, s.target, s.transport));
      rows = list.length === 0 ? <li><p className="px-3 py-6 text-[12.5px] text-zinc-500">{t('agentWinMcpNone')}</p></li> : list.map((s) => (
        <li key={s.id} className="flex items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-white/[0.05]">
          <span className={`size-2 rounded-full shrink-0 ${DOT[s.state] ?? DOT.stopped}`} aria-hidden />
          <span className="min-w-0 flex-1"><span className="block truncate text-[13px] text-zinc-100" title={s.error || s.name}>{s.name}</span><span className="block truncate text-[11.5px] text-zinc-500">{s.transport} · {s.source}</span></span>
          {s.state === 'ready' && <Badge>{t('agentWinTools').replace('{n}', String(s.tools.length))}</Badge>}
          {!s.disabled && s.trusted && s.state !== 'starting' && (
            <button type="button" onClick={() => runServer(s.id, s.state)} title={s.state === 'stopped' ? t('agentWinStart') : t('agentWinRestart')} aria-label={s.state === 'stopped' ? t('agentWinStart') : t('agentWinRestart')} className="size-7 shrink-0 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press">{s.state === 'stopped' ? <Play size={13} /> : <RotateCw size={13} />}</button>
          )}
        </li>
      ));
      if (!mcpAvailable()) rows = <li><p className="px-3 py-6 text-[12.5px] text-zinc-500">{t('agentWinMcpNone')}</p></li>;
    } else if (cat === 'plugins') {
      const list = pluginList.filter((p) => has(p.nameKey ? t(p.nameKey as TextKey) : p.name, p.descKey ? t(p.descKey as TextKey) : p.desc));
      rows = list.map((p) => {
        const on = cfgOf(plugins, p.id).enabled;
        const name = p.nameKey ? t(p.nameKey as TextKey) : p.name ?? '';
        return (
          <li key={p.id} className="flex items-center gap-2.5 rounded-lg px-3 py-2 hover:bg-white/[0.05]">
            <Puzzle size={14} className={`shrink-0 ${on ? 'text-indigo-300' : 'text-zinc-500'}`} />
            <span className="min-w-0 flex-1"><span className="block truncate text-[13px] text-zinc-100">{name}</span><span className="block truncate text-[12px] text-zinc-500">{p.descKey ? t(p.descKey as TextKey) : p.desc}</span></span>
            <Switch on={on} onChange={(v) => setPluginCfg(p.id, { enabled: v })} label={`${t('czEnabled')}: ${name}`} />
          </li>
        );
      });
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
        {cat === 'mcp' && <div className="shrink-0 border-t border-white/[0.08] p-2"><button type="button" onClick={() => { onOpenMcp(); close(); }} className="h-7 px-2.5 inline-flex items-center gap-1.5 rounded-md text-[12px] text-zinc-300 hover:bg-white/[0.08] motion-press"><PlugZap size={13} />{t('agentWinMcpManage')}</button></div>}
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
        className="lm-panel @container float-card absolute left-1/2 -translate-x-1/2 top-8 w-[min(980px,96vw)] h-[min(660px,calc(100vh-64px))] flex rounded-[var(--r-lg)] border border-nv-border bg-nv-side overflow-hidden text-[13px] text-zinc-200"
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
