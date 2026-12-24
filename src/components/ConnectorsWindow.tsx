import { useCallback, useEffect, useMemo, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { signInErrorKey } from '../services/mcpSignInError';
import { Activity, Check, ExternalLink, KeyRound, Loader2, Plug, Plus, RotateCw, Search, Unplug, X } from 'lucide-react';
import { t, getUiLang, type TextKey } from '../i18n/uiText';
import '../i18n/uiTextAgentWin';
import '../i18n/uiTextConnectors';
import '../i18n/uiTextMcp';
import { TokenGuideBody } from './TokenGuideBody';
import { getMcpServers, refreshMcp, subscribeMcp } from '../services/mcpStore';
import { CONNECTORS, CONN_CATS, type ConnCat } from '../services/connectorCatalog';
import { addMany, addServer, NAME_RE } from '../services/connectorConfig';
import { removeMcpServers } from '../services/mcpRemove';
import { BRANDS, githubAvatar } from '../services/brandIcons';
import { ConnectorsIcon } from './ConnectorsIcon';
import type { McpMarketPlugin, McpPluginScan, McpServerInfo } from '../types';

type Tab = 'conn' | 'plg';
type CatFilter = 'all' | 'on' | ConnCat | 'custom';
interface Card { key: string; name: string; cat: ConnCat | 'custom'; desc: string; about: string; url: string; site?: string; brand?: string; token?: { input: string }; server?: McpServerInfo }

const DEFAULT_MARKET = 'anthropics/claude-plugins-official';
const LS_MARKETS = 'nova.market.repos';
const REPO_RE = /^(?!\.+\/)(?!.*\/\.+$)[A-Za-z0-9_.-]{1,100}\/[A-Za-z0-9_.-]{1,100}$/;
const CAT_KEY: Record<ConnCat | 'custom', TextKey> = { dev: 'cnCatDev', work: 'cnCatWork', data: 'cnCatData', design: 'cnCatDesign', finance: 'cnCatFinance', ai: 'cnCatAi', custom: 'cnCatCustom' };
const PC_KEY: Record<string, TextKey> = { security: 'cnPcSecurity', design: 'cnPcDesign', development: 'cnPcDevelopment', productivity: 'cnPcProductivity', database: 'cnPcDatabase', location: 'cnPcLocation', monitoring: 'cnPcMonitoring', migration: 'cnPcMigration', deployment: 'cnPcDeployment', automation: 'cnPcAutomation', learning: 'cnPcLearning', testing: 'cnPcTesting', math: 'cnPcMath', other: 'cnPcOther' };
const stagger = (i: number) => ({ '--i': Math.min(i, 14) }) as CSSProperties;
const hue = (s: string) => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
const errText = (code: string) => t(code === 'json' ? 'cnErrJson' : code === 'exists' ? 'cnErrExists' : code === 'url' ? 'cnErrUrl' : code === 'name' ? 'cnErrName' : 'cnErrFail');
const planErr = (code: string) => t(code === 'rate-limit' ? 'cnPlgRate' : code === 'unsupported-source' ? 'cnPlgUnsupported' : 'cnMarketErr');
const pcLabel = (c: string) => (PC_KEY[c] ? t(PC_KEY[c]) : c.slice(0, 1).toUpperCase() + c.slice(1));

/** Gerçekten bağlı: sunucu hazır VE (OAuth gerekmiyor ya da giriş yapılmış ya da belirteç girdisiyle çalışıyor). Girişsiz "hazır" bağlı sayılmaz. */
const needsLogin = (s: McpServerInfo, token?: unknown) => s.state === 'auth' || (s.state === 'ready' && s.oauth && !s.signedIn && !token);
const isLinked = (s: McpServerInfo | undefined, token?: unknown) => !!s && s.state === 'ready' && !needsLogin(s, token);

function loadMarkets(): string[] {
  try { const v = JSON.parse(localStorage.getItem(LS_MARKETS) || '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string' && REPO_RE.test(x)).slice(0, 10) : []; } catch { return []; }
}

/** Resmi marka işareti (yerel SVG, resmi renk) ya da eklentinin GitHub sahibi avatarı; yoksa/yüklenemezse harf karosu. */
function Logo({ name, brand, src, size = 40 }: { name: string; brand?: string; src?: string | null; size?: number }) {
  const [bad, setBad] = useState(false);
  const url = (brand ? BRANDS[brand]?.src : undefined) ?? src ?? undefined;
  const box = { width: size, height: size } as CSSProperties;
  if (url && !bad) {
    const pad = brand ? Math.round(size * 0.2) : 0;
    return <span aria-hidden className="shrink-0 flex items-center justify-center overflow-hidden rounded-xl bg-white" style={{ ...box, padding: pad }}><img src={url} alt="" draggable={false} referrerPolicy="no-referrer" onError={() => setBad(true)} className="size-full object-contain" /></span>;
  }
  const c = `hsl(${hue(name)} 70% 68%)`;
  return <span aria-hidden className="shrink-0 flex items-center justify-center rounded-xl border text-[15px] font-semibold" style={{ ...box, color: c, background: `color-mix(in srgb, ${c} 14%, transparent)`, borderColor: `color-mix(in srgb, ${c} 32%, transparent)` }}>{name.slice(0, 1).toUpperCase()}</span>;
}

/**
 * Bağlayıcılar ve eklentiler penceresi (Agent Window'dan bağımsız, arka planı bulanık modal). Bağlayıcı = uzak MCP sunucusu (OAuth 2.1, güven, araç onayı).
 * Eklentiler: GitHub'daki Claude uyumlu pazaryerlerinden CANLI okunur (yerel dosya yok); yalnız uzak https MCP sunucuları, kullanıcı "Ekle" deyince yapılandırmaya yazılır.
 * KVKK: pazaryeri okuması anonimdir (token/kullanıcı verisi gitmez; yurt dışı: GitHub). Bağlanınca araç çağrıları/yanıtları o hizmete gider; hukuki sebep açık bağlama eylemi, saklama hizmette.
 */
export default function ConnectorsWindow({ onClose }: { onClose: () => void }) {
  const api = typeof window !== 'undefined' ? window.electronAPI?.mcp : undefined;
  const servers = useSyncExternalStore(subscribeMcp, getMcpServers, getMcpServers);
  const [tab, setTab] = useState<Tab>('conn');
  const [cat, setCat] = useState<CatFilter>('all');
  const [pcat, setPcat] = useState('all');
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<string | null>(null);
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [custom, setCustom] = useState<{ name: string; url: string } | null>(null);
  const [markets, setMarkets] = useState<string[]>(loadMarkets);
  const [repo, setRepo] = useState(DEFAULT_MARKET);
  const [mkInput, setMkInput] = useState('');
  const [list, setList] = useState<McpMarketPlugin[] | null>(null);
  const [listErr, setListErr] = useState('');
  const [limit, setLimit] = useState(36);
  const [scan, setScan] = useState<Record<string, McpPluginScan | 'loading'>>({});

  const lang = getUiLang();
  const user = useMemo(() => servers.filter((s) => s.source === 'user'), [servers]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { if (custom) setCustom(null); else if (sel) setSel(null); else onClose(); } };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [custom, sel, onClose]);

  useEffect(() => {
    if (tab !== 'plg' || !api) return;
    let live = true;
    setList(null); setListErr(''); setLimit(36); setPcat('all');
    api.marketList(repo).then((r) => { if (!live) return; if (r.ok) setList(r.plugins); else setListErr(planErr(r.error)); }).catch(() => { if (live) setListErr(t('cnMarketErr')); });
    return () => { live = false; };
  }, [tab, repo, api]);

  const cards: Card[] = useMemo(() => {
    const known = new Set(CONNECTORS.map((c) => c.id));
    const a: Card[] = CONNECTORS.map((c) => ({ key: c.id, name: c.name, cat: c.cat, desc: c.desc[lang] ?? c.desc.en, about: c.about[lang] ?? c.about.en, url: c.url, site: c.site, brand: c.brand, token: c.token, server: user.find((s) => s.name === c.id) }));
    const b: Card[] = user.filter((s) => !known.has(s.name)).map((s) => ({ key: s.name, name: s.name, cat: 'custom', desc: s.target, about: s.target, url: s.target, server: s }));
    return [...a, ...b];
  }, [user, lang]);

  const needle = q.trim().toLowerCase();
  const shown = cards.filter((c) => (cat === 'all' || (cat === 'on' ? isLinked(c.server, c.token) : c.cat === cat)) && (!needle || `${c.name} ${c.desc}`.toLowerCase().includes(needle)));
  const onCount = cards.filter((c) => isLinked(c.server, c.token)).length;
  const sideCats: { k: CatFilter; label: string; n?: number }[] = [
    { k: 'all', label: t('cnCatAll'), n: cards.length }, { k: 'on', label: t('cnCatOn'), n: onCount },
    ...CONN_CATS.map((k) => ({ k: k as CatFilter, label: t(CAT_KEY[k]), n: cards.filter((c) => c.cat === k).length })),
    ...(cards.some((c) => c.cat === 'custom') ? [{ k: 'custom' as CatFilter, label: t('cnCatCustom'), n: cards.filter((c) => c.cat === 'custom').length }] : []),
  ];

  const pcats = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of list ?? []) m.set(p.category, (m.get(p.category) ?? 0) + 1);
    return [...m.entries()].sort((x, y) => y[1] - x[1]);
  }, [list]);
  const pshown = (list ?? []).filter((p) => (pcat === 'all' || p.category === pcat) && (!needle || `${p.name} ${p.description}`.toLowerCase().includes(needle)));

  const [unArm, setUnArm] = useState<string | null>(null);
  const [testRes, setTestRes] = useState<Record<string, 'loading' | { ok: boolean; ms?: number; tools?: number }>>({});
  const runTest = async (sv: McpServerInfo) => {
    if (!api || testRes[sv.id] === 'loading') return;
    setTestRes((m) => ({ ...m, [sv.id]: 'loading' }));
    const r = await api.test(sv.id).catch(() => ({ ok: false } as { ok: boolean; ms?: number; tools?: number }));
    setTestRes((m) => ({ ...m, [sv.id]: r }));
  };
  const setB = (k: string, v: boolean) => setBusy((b) => ({ ...b, [k]: v }));
  const setE = (k: string, v: string) => setErrs((e) => { const n = { ...e }; if (v) n[k] = v; else delete n[k]; return n; });

  const connect = useCallback(async (name: string, url: string, token?: { input: string }): Promise<boolean> => {
    if (!api || busy[name]) return false;
    setB(name, true); setE(name, '');
    try {
      const cfg = await api.getConfig();
      const r = addServer(cfg.text, name, url, token);
      if (!r.ok && r.error !== 'exists') { setE(name, errText(r.error)); return false; }
      if (r.ok) { const s = await api.saveConfig(r.text); if (!s.ok) { setE(name, t('cnErrFail')); return false; } }
      const id = `user:${name}`;
      const st = await api.start(id);
      await refreshMcp();
      const cur = getMcpServers().find((s) => s.id === id);
      if (cur && needsLogin(cur, token)) { const lr = await api.login(id); await refreshMcp(); if (!lr.ok) { setE(name, t('cnSignInFail')); return false; } }
      else if (!st.ok && !getMcpServers().find((s) => s.id === id && s.state === 'ready')) { setE(name, t('cnErrFail')); return false; }
      return true;
    } catch { setE(name, t('cnErrFail')); return false; } finally { setB(name, false); }
  }, [api, busy]);

  const disconnect = async (s: McpServerInfo) => {
    if (!api || busy[s.name]) return;
    setB(s.name, true); setE(s.name, '');
    try { await removeMcpServers([s]); } finally { setB(s.name, false); } // çıkış + durdur + yapılandırmadan sil; 8 sn "Geri al" teklifi açılır
  };
  const retry = async (s: McpServerInfo) => { setB(s.name, true); setE(s.name, ''); try { await api?.restart(s.id); await refreshMcp(); } finally { setB(s.name, false); } };
  const signIn = async (s: McpServerInfo) => { setB(s.name, true); setE(s.name, ''); try { const r = await api?.login(s.id); if (r && !r.ok) setE(s.name, t(signInErrorKey(r.error))); await refreshMcp(); } catch { setE(s.name, t('cnSignInFail')); } finally { setB(s.name, false); } };

  const addCustom = async () => {
    if (!custom) return;
    const name = custom.name.trim();
    if (!NAME_RE.test(name)) { setE('_custom', t('cnErrName')); return; }
    setE('_custom', '');
    const url = custom.url.trim();
    const r = addServer('', name, url);
    if (!r.ok && r.error !== 'exists') { setE('_custom', errText(r.error)); return; }
    setCustom(null);
    void connect(name, url, undefined);
  };

  const saveMarkets = (next: string[]) => { setMarkets(next); try { localStorage.setItem(LS_MARKETS, JSON.stringify(next)); } catch { /* depolama kapalı */ } };
  const addMarket = () => {
    const v = mkInput.trim().replace(/^https:\/\/github\.com\//, '').replace(/\/$/, '');
    if (!REPO_RE.test(v)) { setE('_mk', t('cnMarketBad')); return; }
    setE('_mk', '');
    if (v !== DEFAULT_MARKET && !markets.includes(v)) saveMarkets([...markets, v].slice(0, 10));
    setRepo(v); setMkInput('');
  };
  const removeMarket = (r: string) => { saveMarkets(markets.filter((x) => x !== r)); if (repo === r) setRepo(DEFAULT_MARKET); };

  const installed = (name: string) => user.some((s) => s.name.startsWith(`${name}-`));
  const addPlugin = async (p: McpMarketPlugin) => {
    if (!api || scan[p.name] === 'loading') return;
    setScan((s) => ({ ...s, [p.name]: 'loading' }));
    try {
      const r = await api.marketResolve(repo, p.name);
      if (r.ok && r.servers.length > 0) {
        const cfg = await api.getConfig();
        const m = addMany(cfg.text, r.servers);
        if (!m.ok || !(await api.saveConfig(m.text)).ok) { setScan((s) => ({ ...s, [p.name]: { ok: false, error: 'failed' } })); return; }
        await refreshMcp();
        for (const sv of r.servers) {
          const id = `user:${sv.name}`;
          await api.start(id).catch(() => undefined);
          await refreshMcp();
          const cur = getMcpServers().find((x) => x.id === id);
          if (cur && needsLogin(cur)) { await api.login(id).catch(() => undefined); await refreshMcp(); }
        }
      }
      setScan((s) => ({ ...s, [p.name]: r }));
    } catch { setScan((s) => ({ ...s, [p.name]: { ok: false, error: 'failed' } })); }
  };

  const action = (c: Card) => {
    const s = c.server; const b = !!busy[c.key];
    const base = 'h-8 shrink-0 inline-flex items-center justify-center gap-1.5 rounded-md px-3 text-[12px] motion-press disabled:opacity-60';
    if (b || s?.state === 'starting') {
      const stageKey = s?.stage === 'input' ? 'mcpStageInput' : s?.stage === 'tools' ? 'mcpStageTools' : s?.stage === 'connect' ? 'mcpStageConnect' : 'cnConnecting';
      return (
        <>
          <button type="button" disabled className={`${base} min-w-0 max-w-full bg-white/[0.06] text-zinc-300`}><Loader2 size={12} className="shrink-0 animate-spin" /><span className="min-w-0 truncate">{t(stageKey as TextKey)}</span></button>
          {s && <button type="button" onClick={() => void api?.cancel(s.id)} className={`${base} bg-white/[0.08] text-zinc-200 hover:bg-white/[0.14]`}>{t('mcpCancelConnect' as TextKey)}</button>}
        </>
      );
    }
    if (!s) return <button type="button" onClick={() => void connect(c.key, c.url, c.token)} aria-label={`${t('cnConnect')}: ${c.name}`} className={`${base} bg-indigo-500/25 text-indigo-100 hover:bg-indigo-500/35`}><Plug size={12} />{t('cnConnect')}</button>;
    if (needsLogin(s, c.token)) return <button type="button" onClick={() => void signIn(s)} aria-label={`${t('cnSignIn')}: ${c.name}`} className={`${base} bg-indigo-500/25 text-indigo-100 hover:bg-indigo-500/35`}>{t('cnSignIn')}</button>;
    if (s.state === 'error' || s.state === 'stopped') return <button type="button" onClick={() => void retry(s)} aria-label={`${t('cnRetry')}: ${c.name}`} className={`${base} bg-white/[0.08] text-zinc-200 hover:bg-white/[0.14]`}><RotateCw size={12} />{t('cnRetry')}</button>;
    return <span className="inline-flex items-center gap-1 text-[12px] text-emerald-300"><Check size={13} />{t('cnConnected')}</span>;
  };
  const unplug = (c: Card) => c.server && !busy[c.key] ? <button type="button" aria-expanded={unArm === c.key} onClick={() => setUnArm((a) => (a === c.key ? null : c.key))} title={t('cnDisconnect')} aria-label={t('cnDisconnect')} className="size-8 shrink-0 flex items-center justify-center rounded-md text-zinc-500 hover:bg-white/10 hover:text-rose-300 motion-press"><Unplug size={14} /></button> : null;
  const unConfirm = (c: Card) => unArm === c.key && c.server ? (
    <div role="alert" className="aw-in flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-rose-400/30 bg-rose-500/[0.07] p-2.5">
      <p className="min-w-0 flex-1 basis-48 text-[12px] leading-snug text-zinc-200 break-words">{t('mcpRemoveAsk' as TextKey).replace('{name}', c.name)}</p>
      <div className="flex flex-wrap gap-1.5">
        <button type="button" onClick={() => { setUnArm(null); void disconnect(c.server!); }} className="min-h-8 rounded-md bg-rose-500/30 px-3 text-[12px] text-rose-50 hover:bg-rose-500/45 motion-press">{t('mcpRemoveYes' as TextKey)}</button>
        <button type="button" onClick={() => setUnArm(null)} className="min-h-8 rounded-md bg-white/[0.08] px-3 text-[12px] text-zinc-200 hover:bg-white/[0.14] motion-press">{t('mcpRemoveNo' as TextKey)}</button>
      </div>
    </div>
  ) : null;
  const cardErr = (c: Card) => (errs[c.key] || c.server?.state === 'error') ? <p role="alert" className="text-[11.5px] text-rose-300 break-words">{errs[c.key] || (c.server?.error?.startsWith('belirteç reddedildi') ? t('mcpTokenRejected' as TextKey) : c.server?.error) || t('cnErrFail')}</p> : null;

  const selCard = sel ? cards.find((c) => c.key === sel) : undefined;
  const side = 'cn-chip w-full h-8 px-2.5 flex items-center gap-2 rounded-lg text-[12.5px] text-start motion-press';
  const seg = 'cn-tab relative h-9 flex-1 px-2 text-[12.5px] text-zinc-400 hover:text-zinc-100 motion-press';

  return createPortal(
    <div className="fixed inset-0 z-[230] flex items-center justify-center p-3 bg-black/55 backdrop-blur-md" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-label={t('cnWinTitle')} className="animate-dialog @container relative flex w-[min(1100px,100%)] h-[min(740px,100%)] overflow-hidden rounded-2xl border border-white/[0.12] bg-nv-editor shadow-[var(--float-shadow)]">
        <aside className="hidden @2xl:flex w-60 shrink-0 flex-col gap-3 border-e border-white/[0.08] p-3 min-h-0">
          <h2 className="flex items-center gap-2.5 px-1 pt-1 text-[14px] font-medium text-zinc-100"><span aria-hidden className="size-7 shrink-0 flex items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-200"><ConnectorsIcon size={16} /></span>{t('cnWinTitle')}</h2>
          <div role="tablist" className="flex border-b border-white/[0.08]">
            <button type="button" role="tab" aria-selected={tab === 'conn'} data-active={tab === 'conn'} onClick={() => { setTab('conn'); setSel(null); }} className={seg}>{t('cnTabConn')}</button>
            <button type="button" role="tab" aria-selected={tab === 'plg'} data-active={tab === 'plg'} onClick={() => { setTab('plg'); setSel(null); }} className={seg}>{t('cnTabPlg')}</button>
          </div>
          <nav aria-label={t('cnCats')} className="min-h-0 flex-1 overflow-y-auto space-y-0.5">
            {tab === 'conn' ? sideCats.map((c) => (
              <button key={c.k} type="button" data-active={cat === c.k} onClick={() => { setCat(c.k); setSel(null); }} className={side}><span className="flex-1 truncate">{c.label}</span>{c.n ? <span className="tabular-nums text-[11px]">{c.n}</span> : null}</button>
            )) : (
              <>
                <button type="button" data-active={pcat === 'all'} onClick={() => setPcat('all')} className={side}><span className="flex-1 truncate">{t('cnCatAll')}</span>{list && <span className="tabular-nums text-[11px]">{list.length}</span>}</button>
                {pcats.map(([k, n]) => <button key={k} type="button" data-active={pcat === k} onClick={() => setPcat(k)} className={side}><span className="flex-1 truncate">{pcLabel(k)}</span><span className="tabular-nums text-[11px]">{n}</span></button>)}
              </>
            )}
          </nav>
          {tab === 'plg' && (
            <div className="space-y-1.5 border-t border-white/[0.08] pt-2">
              <div className="px-1 text-[11px] text-zinc-500">{t('cnMarket')}</div>
              {[DEFAULT_MARKET, ...markets].map((r) => (
                <div key={r} className="flex items-center gap-1">
                  <button type="button" onClick={() => setRepo(r)} data-active={repo === r} className="cn-chip h-7 min-w-0 flex-1 truncate px-2 text-start text-[11.5px] motion-press" dir="ltr" title={r}>{r}</button>
                  {r !== DEFAULT_MARKET && <button type="button" onClick={() => removeMarket(r)} aria-label={t('cnMarketRemove')} title={t('cnMarketRemove')} className="size-6 shrink-0 flex items-center justify-center rounded text-zinc-500 hover:text-rose-300 motion-press"><X size={12} /></button>}
                </div>
              ))}
              <form onSubmit={(e) => { e.preventDefault(); addMarket(); }} className="flex gap-1">
                <input value={mkInput} onChange={(e) => setMkInput(e.target.value)} maxLength={120} dir="ltr" spellCheck={false} placeholder={t('cnMarketAdd')} aria-label={t('cnMarketAdd')} className="h-7 min-w-0 flex-1 rounded-md bg-white/[0.06] px-2 text-[11.5px] text-zinc-100 outline-none placeholder:text-zinc-500 focus:bg-white/[0.1]" />
                <button type="submit" disabled={!mkInput.trim()} aria-label={t('cnAdd')} title={t('cnAdd')} className="size-7 shrink-0 flex items-center justify-center rounded-md bg-white/[0.08] text-zinc-200 hover:bg-white/[0.14] disabled:opacity-40 motion-press"><Plus size={13} /></button>
              </form>
              {errs._mk && <p role="alert" className="text-[11px] text-rose-300">{errs._mk}</p>}
            </div>
          )}
        </aside>

        <section className="flex min-w-0 flex-1 flex-col min-h-0">
          <div className="shrink-0 flex items-center gap-2 p-3 border-b border-white/[0.08]">
            <label className="flex flex-1 items-center gap-2 h-9 px-3 rounded-lg bg-white/[0.06] focus-within:bg-white/[0.1] text-zinc-400 transition-colors duration-(--dur-fast)">
              <Search size={14} className="shrink-0" />
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} maxLength={80} placeholder={t(tab === 'conn' ? 'cnSearch' : 'cnSearchPlg')} aria-label={t(tab === 'conn' ? 'cnSearch' : 'cnSearchPlg')} className="flex-1 min-w-0 bg-transparent outline-none text-[13px] text-zinc-100 placeholder:text-zinc-500" />
              {q && <button type="button" onClick={() => setQ('')} aria-label={t('lpClear')} title={t('lpClear')} className="size-5 flex items-center justify-center rounded hover:text-zinc-100 motion-press"><X size={12} /></button>}
            </label>
            <div role="tablist" className="@2xl:hidden flex">
              <button type="button" role="tab" aria-selected={tab === 'conn'} data-active={tab === 'conn'} onClick={() => setTab('conn')} className={`${seg} px-3`}>{t('cnTabConn')}</button>
              <button type="button" role="tab" aria-selected={tab === 'plg'} data-active={tab === 'plg'} onClick={() => setTab('plg')} className={`${seg} px-3`}>{t('cnTabPlg')}</button>
            </div>
            <button type="button" onClick={onClose} aria-label={t('wcClose')} title={t('wcClose')} className="size-8 shrink-0 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press"><X size={15} /></button>
          </div>

          {!api ? <p className="px-4 py-6 text-[12.5px] text-zinc-500">{t('cnDesktopOnly')}</p> : tab === 'conn' ? (
            selCard ? (
              <div key={`d-${selCard.key}`} className="cn-pane min-h-0 flex-1 overflow-y-auto p-5 space-y-4">
                <button type="button" onClick={() => setSel(null)} className="text-[12px] text-zinc-400 hover:text-zinc-100 motion-press">← {t('cnTabConn')}</button>
                <div className="flex items-center gap-4"><Logo name={selCard.name} brand={selCard.brand} size={56} />
                  <div className="min-w-0"><h3 className="truncate text-[18px] font-medium text-zinc-100" dir="ltr">{selCard.name}</h3><div className="text-[12px] text-zinc-500">{t(CAT_KEY[selCard.cat])}</div></div></div>
                <div><div className="mb-1 text-[11px] uppercase tracking-wide text-zinc-500">{t('cnAbout')}</div><p className="break-words text-[13px] leading-relaxed text-zinc-300" dir={selCard.cat === 'custom' ? 'ltr' : undefined}>{selCard.about}</p></div>
                <div><div className="mb-1 text-[11px] uppercase tracking-wide text-zinc-500">{t('cnServer')}</div><p className="break-all text-[12px] text-zinc-400" dir="ltr">{selCard.url}</p></div>
                {isLinked(selCard.server, selCard.token) && selCard.server && (
                  <div className="space-y-1.5">
                    {selCard.server.info?.name && <p className="break-words text-[11.5px] text-zinc-500" dir="ltr">{t('mcpServerReports' as TextKey)}: {selCard.server.info.name} {selCard.server.info.version}</p>}
                    <div className="flex flex-wrap items-center gap-2">
                      <button type="button" disabled={testRes[selCard.server.id] === 'loading'} onClick={() => void runTest(selCard.server!)} className="min-h-8 inline-flex items-center gap-1.5 rounded-md bg-white/[0.08] px-3 text-[12px] text-zinc-200 hover:bg-white/[0.14] disabled:opacity-60 motion-press">{testRes[selCard.server.id] === 'loading' ? <Loader2 size={12} className="animate-spin" /> : <Activity size={12} />}{t((testRes[selCard.server.id] === 'loading' ? 'mcpTesting' : 'mcpTest') as TextKey)}</button>
                      {(() => { const r = testRes[selCard.server!.id]; if (!r || r === 'loading') return null; return r.ok ? <span role="status" className="text-[12px] text-emerald-300">{t('mcpTestOk' as TextKey).replace('{ms}', String(r.ms ?? 0)).replace('{n}', String(r.tools ?? 0))}{(r.ms ?? 0) > 2000 ? <span className="block text-amber-300">{t('mcpTestSlow' as TextKey)}</span> : null}</span> : <span role="alert" className="text-[12px] text-rose-300">{t('mcpTestFail' as TextKey)}</span>; })()}
                    </div>
                  </div>
                )}
                <p className="break-words text-[11.5px] leading-snug text-zinc-500">{t('mcpDataNote' as TextKey).replace('{name}', selCard.name)}</p>
                {selCard.key === 'supabase' && <p className="break-words rounded-lg border border-amber-400/25 bg-amber-500/[0.07] p-2.5 text-[11.5px] leading-snug text-amber-200">{t('mcpSelfHostSupabase' as TextKey)}</p>}
                <div><div className="mb-1.5 text-[11px] uppercase tracking-wide text-zinc-500">{t('cnToolsTitle')}</div>
                  {isLinked(selCard.server, selCard.token) && selCard.server && selCard.server.tools.length > 0
                    ? <ul className="flex flex-wrap gap-1.5">{selCard.server.tools.map((tl) => <li key={tl.name} className="rounded-md bg-white/[0.06] px-2 py-1 text-[11.5px] text-zinc-300" dir="ltr">{tl.name}</li>)}</ul>
                    : <p className="text-[12px] text-zinc-500">{t('cnToolsHint')}</p>}</div>
                {cardErr(selCard)}
                {selCard.token && !isLinked(selCard.server, selCard.token) && (
                  <div><div className="mb-1.5 flex items-center gap-1.5 text-[11px] uppercase tracking-wide text-zinc-500"><KeyRound size={12} />{t('mcpGuideTitle' as TextKey)}</div><div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3"><TokenGuideBody server={selCard.key} /></div></div>
                )}
                <div className="flex flex-wrap items-center gap-2">{action(selCard)}
                  {selCard.site && <a href={selCard.site} target="_blank" rel="noopener noreferrer" className="h-8 inline-flex items-center gap-1.5 rounded-md px-3 text-[12px] text-zinc-300 hover:bg-white/10 motion-press"><ExternalLink size={12} />{t('cnSite')}</a>}
                  <span className="flex-1" />{unplug(selCard)}</div>
                {unConfirm(selCard)}
              </div>
            ) : (
              <div key={`c-${cat}`} className="cn-pane min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
                <div className="grid grid-cols-1 @3xl:grid-cols-2 gap-2.5">
                  {shown.map((c, i) => (
                    <article key={c.key} style={stagger(i)} className="cn-card motion-card flex min-w-0 flex-col gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
                      <button type="button" onClick={() => setSel(c.key)} className="flex min-w-0 items-start gap-3 text-start">
                        <Logo name={c.name} brand={c.brand} />
                        <span className="min-w-0 flex-1"><span className="flex min-w-0 items-center gap-2"><span className="truncate text-[13.5px] font-medium text-zinc-100" dir="ltr">{c.name}</span>
                          {isLinked(c.server, c.token) && c.server && <span className="shrink-0 text-[11px] tabular-nums text-zinc-500">{t('agentWinTools').replace('{n}', String(c.server.tools.length))}</span>}</span>
                          <span className="block text-[11px] text-zinc-400">{t(CAT_KEY[c.cat])}</span></span>
                      </button>
                      <p className="min-h-[3.6em] break-words text-[12px] leading-snug text-zinc-400 line-clamp-3" dir={c.cat === 'custom' ? 'ltr' : undefined}>{c.desc}</p>
                      {cardErr(c)}
                      <div className="mt-auto flex flex-wrap items-center gap-2">{action(c)}<span className="flex-1" />{unplug(c)}</div>
                      {unConfirm(c)}
                    </article>
                  ))}
                  {cat !== 'on' && !needle && (
                    <button type="button" onClick={() => setCustom({ name: '', url: '' })} style={stagger(shown.length)} className="cn-card motion-card flex min-h-28 items-center justify-center gap-2 rounded-xl border border-dashed border-white/[0.16] text-[12.5px] text-zinc-400 hover:text-zinc-100"><Plus size={14} />{t('cnAddCustom')}</button>
                  )}
                </div>
                {shown.length === 0 && <p className="cn-card py-8 text-center text-[12.5px] text-zinc-500">{t('cnNone')}</p>}
                <p className="mt-4 text-[11.5px] leading-snug text-zinc-500">{t('cnPrivacy')}</p>
              </div>
            )
          ) : (
            <div key={`p-${repo}-${pcat}`} className="cn-pane min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
              <p className="mb-3 text-[12px] text-zinc-500">{t('cnSubPlg')}</p>
              {listErr ? <p role="alert" className="text-[12.5px] text-rose-300">{listErr}</p> : !list ? <p className="flex items-center gap-2 text-[12.5px] text-zinc-500"><Loader2 size={13} className="animate-spin" />{t('cnLoading')}</p> : (
                <>
                  <div className="grid grid-cols-1 @3xl:grid-cols-2 gap-2.5">
                    {pshown.slice(0, limit).map((p, i) => {
                      const r = scan[p.name];
                      const done = installed(p.name) || (r && r !== 'loading' && r.ok && r.servers.length > 0);
                      return (
                        <article key={p.name} style={stagger(i)} className="cn-card motion-card flex min-w-0 flex-col gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
                          <div className="flex min-w-0 items-start gap-3"><Logo name={p.name} src={githubAvatar(p.homepage)} />
                            <div className="min-w-0 flex-1"><div className="truncate text-[13.5px] font-medium text-zinc-100" dir="ltr">{p.name}{p.version && <span className="ms-2 text-[11px] text-zinc-500">v{p.version}</span>}</div>
                              <div className="truncate text-[11px] text-zinc-500">{pcLabel(p.category)}{p.author && <> · {t('cnAuthor')}: <span dir="ltr">{p.author}</span></>}</div></div></div>
                          <p className="min-h-[3.6em] break-words text-[12px] leading-snug text-zinc-400 line-clamp-3" dir="ltr">{p.description}</p>
                          {r && r !== 'loading' && !r.ok && <p role="alert" className="text-[11.5px] text-rose-300">{planErr(r.error)}</p>}
                          {r && r !== 'loading' && r.ok && r.servers.length === 0 && <p className="text-[11.5px] text-zinc-500">{t('cnPlgNoServers')}</p>}
                          {r && r !== 'loading' && r.ok && r.skipped.length > 0 && <p className="text-[11.5px] text-zinc-500">{r.skipped.map((s) => `${s.name}: ${t(s.reason === 'command' ? 'cnSkipCommand' : s.reason === 'secrets' ? 'cnSkipSecrets' : s.reason === 'url' ? 'cnSkipUrl' : 'cnSkipShape')}`).join(' · ')}</p>}
                          <div className="mt-auto flex items-center gap-2">
                            {done ? <span className="inline-flex items-center gap-1 text-[12px] text-emerald-300"><Check size={13} />{t('cnAdded')}</span>
                              : <button type="button" disabled={r === 'loading'} onClick={() => void addPlugin(p)} className="h-8 inline-flex items-center gap-1.5 rounded-md bg-indigo-500/25 px-3 text-[12px] text-indigo-100 hover:bg-indigo-500/35 disabled:opacity-60 motion-press">{r === 'loading' ? <><Loader2 size={12} className="animate-spin" />{t('cnResolving')}</> : <><Plus size={12} />{t('cnAddPlg')}</>}</button>}
                            <span className="flex-1" />
                            {p.homepage && <a href={p.homepage} target="_blank" rel="noopener noreferrer" aria-label={t('cnSite')} title={t('cnSite')} className="size-8 flex items-center justify-center rounded-md text-zinc-500 hover:bg-white/10 hover:text-zinc-100 motion-press"><ExternalLink size={13} /></a>}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                  {pshown.length === 0 && <p className="cn-card py-8 text-center text-[12.5px] text-zinc-500">{t('cnNone')}</p>}
                  {pshown.length > limit && <div className="mt-3 flex justify-center"><button type="button" onClick={() => setLimit((n) => n + 36)} className="h-8 rounded-md bg-white/[0.08] px-4 text-[12px] text-zinc-200 hover:bg-white/[0.14] motion-press">{t('cnMore')}</button></div>}
                  <p className="mt-4 text-[11.5px] leading-snug text-zinc-500">{t('cnPrivacy')}</p>
                </>
              )}
            </div>
          )}
        </section>

        {custom && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/50 p-3" onMouseDown={(e) => { if (e.target === e.currentTarget) setCustom(null); }}>
            <form onSubmit={(e) => { e.preventDefault(); void addCustom(); }} role="dialog" aria-modal="true" aria-label={t('cnAddCustom')} className="animate-dialog w-[min(420px,100%)] space-y-3 rounded-xl border border-nv-border bg-nv-editor p-4">
              <h3 className="text-[14px] font-medium text-zinc-100">{t('cnAddCustom')}</h3>
              <label className="grid gap-1 text-[11px] text-zinc-500">{t('cnName')}<input autoFocus value={custom.name} onChange={(e) => setCustom({ ...custom, name: e.target.value })} maxLength={40} dir="ltr" spellCheck={false} className="h-8 rounded-md bg-zinc-800 px-2 text-[12px] text-zinc-100 outline-none focus:bg-zinc-700" /></label>
              <label className="grid gap-1 text-[11px] text-zinc-500">{t('cnUrl')}<input value={custom.url} onChange={(e) => setCustom({ ...custom, url: e.target.value })} maxLength={500} dir="ltr" placeholder="https://" spellCheck={false} className="h-8 rounded-md bg-zinc-800 px-2 text-[12px] text-zinc-100 outline-none focus:bg-zinc-700" /></label>
              {errs._custom && <p role="alert" className="text-[11.5px] text-rose-300">{errs._custom}</p>}
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setCustom(null)} className="h-8 rounded-md px-3 text-[12px] text-zinc-300 hover:bg-white/10 motion-press">{t('wcClose')}</button>
                <button type="submit" disabled={!custom.name || !custom.url} className="h-8 rounded-md bg-indigo-500/25 px-3 text-[12px] text-indigo-100 hover:bg-indigo-500/35 disabled:opacity-50 motion-press">{t('cnAdd')}</button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
