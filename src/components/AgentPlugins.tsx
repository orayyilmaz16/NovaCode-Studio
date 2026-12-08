import { useCallback, useEffect, useMemo, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import {
  BookOpen, ClipboardCheck, FlaskConical, FolderTree, GitBranch, GitCommitHorizontal, GraduationCap, Plug, Plus, Puzzle, RefreshCw, RotateCcw, Search, ShieldCheck, Sparkles, Trash2, Wand2, X,
  type LucideIcon,
} from 'lucide-react';
import { t, type TextKey } from '../i18n/uiText';
import { subscribeMcp, getMcpServers } from '../services/mcpStore';
import '../i18n/uiTextAgentWin';
import {
  BUILTIN_PLUGINS, CUSTOM_LIMIT, CUSTOM_MAX, PLUGIN_BUDGET, PLUGIN_ICONS, addCustomPlugin, allPlugins, cfgOf, composePluginInstructions, disableAllPlugins,
  editCustomPlugin, getPluginState, readLive, removeCustomPlugin, resetPluginCfg, setPluginCfg, subscribePlugins,
  type LiveKind, type LiveResult, type PluginDef, type PluginDepth, type PluginIconName, type PluginScope,
} from '../services/agentPlugins';

const ICONS: Record<PluginIconName, LucideIcon> = { review: ClipboardCheck, test: FlaskConical, docs: BookOpen, shield: ShieldCheck, wand: Wand2, git: GitCommitHorizontal, school: GraduationCap, spark: Sparkles, branch: GitBranch, plug: Plug, folder: FolderTree };
const HUE: Record<PluginIconName, string> = { review: '#8b7cff', test: '#34d399', docs: '#38bdf8', shield: '#fb7185', wand: '#fbbf24', git: '#fb923c', school: '#22d3ee', spark: '#a78bfa', branch: '#f97316', plug: '#2dd4bf', folder: '#facc15' };
const stagger = (i: number) => ({ '--i': Math.min(i, 12) } as CSSProperties);

const nameOf = (p: PluginDef) => (p.nameKey ? t(p.nameKey as TextKey) : p.name ?? '');
const descOf = (p: PluginDef) => (p.descKey ? t(p.descKey as TextKey) : p.desc ?? '');

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={(e) => { e.stopPropagation(); onChange(!on); }}
      className={`plg-switch relative h-[18px] w-8 shrink-0 rounded-full border transition-colors duration-(--dur-base) ${on ? 'bg-indigo-500 border-indigo-400' : 'bg-white/[0.08] border-white/[0.14]'}`}>
      <span className={`absolute top-[1px] size-[14px] rounded-full bg-white shadow-none transition-[inset-inline-start] duration-(--dur-base) ease-(--ease-spring) ${on ? 'start-[15px]' : 'start-[1px]'}`} />
    </button>
  );
}

function Seg<T extends string>({ value, options, onChange }: { value: T; options: { v: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" className="grid gap-0.5 p-0.5 rounded-lg bg-white/[0.05]" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map((o) => (
        <button key={o.v} type="button" role="radio" aria-checked={value === o.v} onClick={() => onChange(o.v)}
          className={`h-7 rounded-md text-[12px] truncate px-1.5 motion-press ${value === o.v ? 'bg-indigo-500/25 text-indigo-50' : 'text-zinc-400 hover:text-zinc-200'}`}>{o.label}</button>
      ))}
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="text-[12px] text-zinc-300">{label}</div>
      {children}
      {hint && <p className="text-[11.5px] leading-snug text-zinc-500">{hint}</p>}
    </div>
  );
}

function IconTile({ icon, size = 36 }: { icon: PluginIconName; size?: number }) {
  const I = ICONS[icon] ?? Puzzle;
  const c = HUE[icon] ?? HUE.spark;
  return <span className="shrink-0 flex items-center justify-center rounded-lg border" style={{ width: size, height: size, color: c, background: `color-mix(in srgb, ${c} 14%, transparent)`, borderColor: `color-mix(in srgb, ${c} 32%, transparent)` }}><I size={size * 0.5} /></span>;
}

type Filter = 'all' | 'on' | 'live' | 'builtin' | 'custom';

const LIVE_KINDS: LiveKind[] = ['git', 'mcp', 'workspace'];

/** Canlı bağlantıların gerçek durumu: açılışta, pencereye dönünce, MCP durumu değişince ve elle yenilenir. */
function useLive(root: string) {
  const [live, setLive] = useState<Partial<Record<LiveKind, LiveResult>>>({});
  const [busy, setBusy] = useState(false);
  const mcp = useSyncExternalStore(subscribeMcp, getMcpServers, getMcpServers);
  const refresh = useCallback(async () => {
    setBusy(true);
    const res = await Promise.all(LIVE_KINDS.map((k) => readLive(k, root)));
    setLive(Object.fromEntries(LIVE_KINDS.map((k, i) => [k, res[i]])));
    setBusy(false);
  }, [root]);
  useEffect(() => { void refresh(); }, [refresh, mcp]);
  useEffect(() => {
    const h = () => void refresh();
    window.addEventListener('focus', h);
    return () => window.removeEventListener('focus', h);
  }, [refresh]);
  return { live, busy, refresh };
}

function liveText(kind: LiveKind, r?: LiveResult): string {
  if (!r) return '…';
  if (!r.ok) return t(r.reason === 'no-root' ? 'plgLiveNoRoot' : r.reason === 'no-repo' ? 'plgLiveNoRepo' : r.reason === 'no-mcp' ? 'plgLiveNoMcp' : 'plgLiveErr');
  const tpl = t(kind === 'git' ? 'plgLiveGitS' : kind === 'mcp' ? 'plgLiveMcpS' : 'plgLiveWsS');
  return tpl.replace('{a}', String(r.a ?? '')).replace('{b}', String(r.b ?? ''));
}
interface Draft { id: string | null; name: string; desc: string; instruction: string; icon: PluginIconName }
const EMPTY: Draft = { id: null, name: '', desc: '', instruction: '', icon: 'spark' };

/** Ajan eklentileri: arama, süzgeç, kartlar ve seçilen eklentinin ayrıntılı ayarları. Hepsi yerel; model istemine yalnız etkin olanlar eklenir. */
export function AgentPlugins({ onClose, root }: { onClose?: () => void; root: string }) {
  const { live, busy: liveBusy, refresh: liveRefresh } = useLive(root);
  const state = useSyncExternalStore(subscribePlugins, getPluginState, getPluginState);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [sel, setSel] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [delArm, setDelArm] = useState(false);

  const list = useMemo(() => allPlugins(state), [state]);
  const onCount = list.filter((p) => cfgOf(state, p.id).enabled).length;
  const shown = list.filter((p) => {
    const c = cfgOf(state, p.id);
    if (filter === 'on' && !c.enabled) return false;
    if (filter === 'live' && !p.live) return false;
    if (filter === 'builtin' && !p.builtin) return false;
    if (filter === 'custom' && p.builtin) return false;
    const s = q.trim().toLowerCase();
    return !s || `${nameOf(p)} ${descOf(p)}`.toLowerCase().includes(s);
  });
  const selected = list.find((p) => p.id === sel) ?? null;
  const askPrev = composePluginInstructions({ mode: 'ask' }, state);
  const agentPrev = composePluginInstructions({ mode: 'agent' }, state);
  const used = Math.max(askPrev.text.length, agentPrev.text.length);
  const pct = Math.min(100, Math.round((used / (PLUGIN_BUDGET + 16)) * 100));
  const panelOpen = !!selected || !!draft;
  const close = () => { setSel(null); setDraft(null); setDelArm(false); };

  const chips: { k: Filter; label: string; n?: number }[] = [
    { k: 'all', label: t('plgAll'), n: list.length }, { k: 'on', label: t('plgOn'), n: onCount },
    { k: 'live', label: t('plgFilterLive'), n: list.filter((p) => p.live).length },
    { k: 'builtin', label: t('plgBuiltin'), n: BUILTIN_PLUGINS.length }, { k: 'custom', label: t('plgCustom'), n: state.custom.length },
  ];

  const cfg = selected ? cfgOf(state, selected.id) : null;
  const inp = 'w-full rounded-md border border-white/[0.12] bg-white/[0.04] px-2.5 text-[13px] text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-indigo-400';

  return (
    <div className="plg @container relative flex-1 min-h-0 min-w-0 flex">
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Başlık */}
        <div className="shrink-0 px-5 pt-4 pb-3 space-y-3 border-b border-white/[0.06]">
          <div className="flex items-start gap-3">
            <span className="aw-in size-10 rounded-xl flex items-center justify-center bg-indigo-500/15 border border-indigo-400/30 text-indigo-300" style={stagger(0)}><Puzzle size={20} /></span>
            <div className="min-w-0 flex-1 aw-in" style={stagger(1)}>
              <h2 className="text-[17px] font-semibold text-zinc-100">{t('plgTitle')}</h2>
              <p className="text-[12.5px] text-zinc-500 leading-snug">{t('plgSub')}</p>
            </div>
            {onClose && <button type="button" onClick={onClose} title={t('wcClose')} aria-label={t('wcClose')} className="size-8 flex items-center justify-center rounded-md text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press"><X size={16} /></button>}
          </div>
          <div className="flex flex-wrap items-center gap-2 aw-in" style={stagger(2)}>
            <label className="relative flex-1 min-w-[180px]">
              <Search size={14} className="absolute start-2.5 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('plgSearch')} aria-label={t('plgSearch')} className={`${inp} h-8 ps-8`} />
            </label>
            <button type="button" onClick={() => { setSel(null); setDraft({ ...EMPTY }); }} disabled={state.custom.length >= CUSTOM_LIMIT} title={state.custom.length >= CUSTOM_LIMIT ? t('plgLimit') : undefined}
              className="h-8 px-3 flex items-center gap-1.5 rounded-md bg-indigo-500 hover:bg-indigo-400 text-white text-[12.5px] disabled:opacity-40 motion-press"><Plus size={14} />{t('plgNew')}</button>
            <button type="button" onClick={disableAllPlugins} disabled={!onCount} className="h-8 px-3 rounded-md border border-white/[0.12] text-[12.5px] text-zinc-300 hover:bg-white/[0.06] disabled:opacity-40 motion-press">{t('plgDisableAll')}</button>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 aw-in" style={stagger(3)} role="tablist">
            {chips.map((c) => (
              <button key={c.k} type="button" role="tab" aria-selected={filter === c.k} onClick={() => setFilter(c.k)}
                className={`h-7 px-2.5 rounded-full text-[12px] border motion-press ${filter === c.k ? 'bg-indigo-500/20 border-indigo-400/50 text-indigo-100' : 'border-white/[0.1] text-zinc-400 hover:text-zinc-200'}`}>{c.label} <span className="text-zinc-500">{c.n}</span></button>
            ))}
            <span className="flex-1" />
            <div className="flex items-center gap-2 text-[11.5px] text-zinc-500" title={t('plgBudgetHint')}>
              <span>{t('plgBudget')}</span>
              <span className="relative h-1.5 w-24 rounded-full bg-white/[0.08] overflow-hidden"><span className={`absolute inset-y-0 start-0 rounded-full transition-[width] duration-(--dur-slow) ease-(--ease-out-soft) ${pct > 90 ? 'bg-amber-400' : 'bg-indigo-400'}`} style={{ width: `${pct}%` }} /></span>
              <span className="tabular-nums">{used} / {PLUGIN_BUDGET}</span>
            </div>
          </div>
          {(askPrev.truncated || agentPrev.truncated) && <p className="text-[11.5px] text-amber-300/90">{t('plgBudgetFull')}</p>}
        </div>

        {/* Kartlar */}
        <div className="flex-1 min-h-0 overflow-y-auto p-5">
          {shown.length === 0 ? (
            <div className="aw-in h-full flex flex-col items-center justify-center gap-2 text-center text-zinc-500 text-[13px]"><Puzzle size={28} className="text-zinc-600" />{t('plgEmpty')}</div>
          ) : (
            <ul className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))' }}>
              {shown.map((p, i) => {
                const c = cfgOf(state, p.id);
                return (
                  <li key={p.id} className="aw-in" style={stagger(i)}>
                    <div role="button" tabIndex={0} aria-pressed={sel === p.id} onClick={() => { setDraft(null); setSel(p.id); setDelArm(false); }}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setDraft(null); setSel(p.id); setDelArm(false); } }}
                      className={`plg-card h-full flex flex-col gap-2.5 p-3.5 rounded-xl border text-start cursor-default motion-press ${sel === p.id ? 'border-indigo-400/60 bg-indigo-500/[0.07]' : 'border-white/[0.09] bg-white/[0.02] hover:bg-white/[0.045] hover:border-white/[0.16]'}`}>
                      <div className="flex items-start gap-3">
                        <IconTile icon={p.icon} />
                        <div className="min-w-0 flex-1"><div className="truncate text-[13.5px] font-medium text-zinc-100">{nameOf(p)}</div><div className="text-[11px] text-zinc-500">{p.builtin ? t('plgBuiltin') : t('plgCustom')}</div></div>
                        <Switch on={c.enabled} onChange={(v) => setPluginCfg(p.id, { enabled: v })} label={`${nameOf(p)}: ${t('plgEnabled')}`} />
                      </div>
                      <p className="text-[12.5px] leading-snug text-zinc-400 line-clamp-3 flex-1">{descOf(p)}</p>
                      {p.live && (
                        <div className="flex items-center gap-1.5 text-[11.5px] min-w-0" title={t('plgLiveStatus')}>
                          <span className={`size-2 rounded-full shrink-0 ${live[p.live]?.ok ? 'bg-emerald-400' : 'bg-zinc-600'}`} aria-hidden />
                          <span className={`truncate ${live[p.live]?.ok ? 'text-zinc-300' : 'text-zinc-500'}`}>{liveText(p.live, live[p.live])}</span>
                        </div>
                      )}
                      <div className="flex flex-wrap gap-1.5 text-[11px] text-zinc-400">
                        <span className="px-1.5 py-0.5 rounded bg-white/[0.06]">{c.scope === 'both' ? t('plgScopeBoth') : c.scope === 'chat' ? t('plgScopeChat') : t('plgScopeAgent')}</span>
                        <span className="px-1.5 py-0.5 rounded bg-white/[0.06]">{c.depth === 'brief' ? t('plgDepthBrief') : c.depth === 'thorough' ? t('plgDepthThorough') : t('plgDepthNormal')}</span>
                        {c.filePattern && <span className="px-1.5 py-0.5 rounded bg-white/[0.06] font-mono truncate max-w-[120px]">{c.filePattern}</span>}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Ayrıntı / oluştur paneli */}
      {panelOpen && (
        <aside key={draft ? 'draft' : sel} className="aw-right absolute inset-0 z-30 @4xl:static @4xl:inset-auto w-full @4xl:w-[340px] shrink-0 border-s border-white/[0.08] flex flex-col min-h-0 min-w-0 bg-nv-side">
          <div className="h-10 shrink-0 flex items-center gap-2 px-3 border-b border-white/[0.08]">
            <span className="flex-1 truncate text-[13px] font-medium text-zinc-100">{draft ? (draft.id ? t('plgEdit') : t('plgNew')) : selected ? nameOf(selected) : ''}</span>
            <button type="button" onClick={close} title={t('wcClose')} aria-label={t('wcClose')} className="size-7 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press"><X size={15} /></button>
          </div>
          <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4">
            {draft ? (
              <>
                <Field label={t('plgIcon')}>
                  <div className="flex flex-wrap gap-1.5">
                    {PLUGIN_ICONS.map((ic) => <button key={ic} type="button" aria-pressed={draft.icon === ic} onClick={() => setDraft({ ...draft, icon: ic })} className={`rounded-lg p-0.5 border motion-press ${draft.icon === ic ? 'border-indigo-400' : 'border-transparent hover:border-white/20'}`}><IconTile icon={ic} size={32} /></button>)}
                  </div>
                </Field>
                <Field label={t('plgName')}><input value={draft.name} maxLength={40} onChange={(e) => setDraft({ ...draft, name: e.target.value })} className={`${inp} h-8`} /></Field>
                <Field label={t('plgDesc')}><input value={draft.desc} maxLength={120} onChange={(e) => setDraft({ ...draft, desc: e.target.value })} className={`${inp} h-8`} /></Field>
                <Field label={t('plgInstruction')} hint={t('plgInstructionHint')}>
                  <textarea value={draft.instruction} maxLength={CUSTOM_MAX} rows={6} onChange={(e) => setDraft({ ...draft, instruction: e.target.value })} className={`${inp} py-2 resize-none leading-snug`} />
                  <div className="text-end text-[11px] text-zinc-500 tabular-nums">{draft.instruction.length} / {CUSTOM_MAX}</div>
                </Field>
                <button type="button" disabled={!draft.name.trim() || !draft.instruction.trim()}
                  onClick={() => {
                    if (draft.id) { editCustomPlugin(draft.id, draft); setSel(draft.id); setDraft(null); return; }
                    const id = addCustomPlugin(draft);
                    if (id) { setSel(id); setDraft(null); }
                  }}
                  className="w-full h-9 rounded-md bg-indigo-500 hover:bg-indigo-400 text-white text-[13px] disabled:opacity-40 motion-press">{draft.id ? t('plgSave') : t('plgCreate')}</button>
              </>
            ) : selected && cfg ? (
              <>
                <div className="flex items-start gap-3"><IconTile icon={selected.icon} size={44} /><p className="text-[12.5px] leading-snug text-zinc-400">{descOf(selected)}</p></div>
                <div className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.09] px-3 h-10">
                  <span className="text-[13px] text-zinc-200">{t('plgEnabled')}</span>
                  <Switch on={cfg.enabled} onChange={(v) => setPluginCfg(selected.id, { enabled: v })} label={t('plgEnabled')} />
                </div>
                <Field label={t('plgScope')}>
                  <Seg<PluginScope> value={cfg.scope} onChange={(v) => setPluginCfg(selected.id, { scope: v })} options={[{ v: 'both', label: t('plgScopeBoth') }, { v: 'chat', label: t('plgScopeChat') }, { v: 'agent', label: t('plgScopeAgent') }]} />
                </Field>
                <Field label={t('plgDepth')}>
                  <Seg<PluginDepth> value={cfg.depth} onChange={(v) => setPluginCfg(selected.id, { depth: v })} options={[{ v: 'brief', label: t('plgDepthBrief') }, { v: 'normal', label: t('plgDepthNormal') }, { v: 'thorough', label: t('plgDepthThorough') }]} />
                </Field>
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1"><div className="text-[12px] text-zinc-300">{t('plgLang')}</div><p className="text-[11.5px] leading-snug text-zinc-500">{t('plgLangHint')}</p></div>
                  <Switch on={cfg.followLang} onChange={(v) => setPluginCfg(selected.id, { followLang: v })} label={t('plgLang')} />
                </div>
                <Field label={t('plgPattern')} hint={t('plgPatternHint')}>
                  <input value={cfg.filePattern} maxLength={80} placeholder={t('plgPatternPh')} onChange={(e) => setPluginCfg(selected.id, { filePattern: e.target.value })} className={`${inp} h-8 font-mono`} />
                </Field>
                {selected.live && (
                  <Field label={t('plgLiveStatus')} hint={t('plgLiveHint')}>
                    <div className="rounded-md border border-white/[0.09] bg-black/20 p-2.5 space-y-2">
                      <div className="flex items-center gap-2 text-[12.5px] min-w-0">
                        <span className={`size-2 rounded-full shrink-0 ${live[selected.live]?.ok ? 'bg-emerald-400' : 'bg-zinc-600'}`} aria-hidden />
                        <span className="truncate flex-1 text-zinc-200">{liveText(selected.live, live[selected.live])}</span>
                        <button type="button" onClick={() => void liveRefresh()} title={t('plgRefresh')} aria-label={t('plgRefresh')} className="size-7 shrink-0 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press"><RefreshCw size={13} className={liveBusy ? 'animate-spin' : ''} /></button>
                      </div>
                      {live[selected.live]?.ok && <pre className="max-h-32 overflow-auto text-[11.5px] leading-snug text-zinc-400 font-mono whitespace-pre-wrap wrap-anywhere">{live[selected.live]?.data}</pre>}
                    </div>
                  </Field>
                )}
                <Field label={t('plgPreview')} hint={t('plgInstructionHint')}>
                  <pre className="max-h-40 overflow-auto rounded-md border border-white/[0.09] bg-black/25 p-2.5 text-[11.5px] leading-snug text-zinc-400 font-mono whitespace-pre-wrap wrap-anywhere">{selected.instruction}</pre>
                </Field>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button type="button" onClick={() => resetPluginCfg(selected.id)} className="h-8 px-3 flex items-center gap-1.5 rounded-md border border-white/[0.12] text-[12.5px] text-zinc-300 hover:bg-white/[0.06] motion-press"><RotateCcw size={13} />{t('plgReset')}</button>
                  {!selected.builtin && (
                    <>
                      <button type="button" onClick={() => setDraft({ id: selected.id, name: selected.name ?? '', desc: selected.desc ?? '', instruction: selected.instruction, icon: selected.icon })} className="h-8 px-3 rounded-md border border-white/[0.12] text-[12.5px] text-zinc-300 hover:bg-white/[0.06] motion-press">{t('plgEdit')}</button>
                      <button type="button" onClick={() => { if (!delArm) { setDelArm(true); window.setTimeout(() => setDelArm(false), 3000); return; } removeCustomPlugin(selected.id); close(); }}
                        className={`h-8 px-3 flex items-center gap-1.5 rounded-md text-[12.5px] motion-press ${delArm ? 'bg-rose-500/20 text-rose-200 border border-rose-400/50' : 'border border-white/[0.12] text-zinc-300 hover:bg-white/[0.06]'}`}><Trash2 size={13} />{delArm ? t('plgDeleteSure') : t('plgDelete')}</button>
                    </>
                  )}
                </div>
              </>
            ) : null}
          </div>
        </aside>
      )}
    </div>
  );
}
