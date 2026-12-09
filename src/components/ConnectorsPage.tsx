import { useCallback, useMemo, useState, useSyncExternalStore, type CSSProperties } from 'react';
import { Check, Loader2, Plug, Plus, Puzzle, RotateCw, Search, Unplug, X } from 'lucide-react';
import { t, getUiLang, type TextKey } from '../i18n/uiText';
import '../i18n/uiTextAgentWin';
import '../i18n/uiTextConnectors';
import { getMcpServers, refreshMcp, subscribeMcp } from '../services/mcpStore';
import { CONNECTORS, CONN_CATS, type ConnCat } from '../services/connectorCatalog';
import { addMany, addServer, removeServer, NAME_RE } from '../services/connectorConfig';
import type { McpPluginScan, McpServerInfo } from '../types';

type Tab = 'conn' | 'plg';
type CatFilter = 'all' | 'on' | ConnCat | 'custom';
interface Card { key: string; name: string; cat: ConnCat | 'custom'; desc: string; url: string; token?: { input: string }; server?: McpServerInfo }

const CAT_KEY: Record<ConnCat | 'custom', TextKey> = { dev: 'cnCatDev', work: 'cnCatWork', data: 'cnCatData', design: 'cnCatDesign', finance: 'cnCatFinance', ai: 'cnCatAi', custom: 'cnCatCustom' };
const stagger = (i: number) => ({ '--i': Math.min(i, 14) }) as CSSProperties;
const hue = (s: string) => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 360; return h; };
const errText = (code: string) => t(code === 'json' ? 'cnErrJson' : code === 'exists' ? 'cnErrExists' : code === 'url' ? 'cnErrUrl' : code === 'name' ? 'cnErrName' : 'cnErrFail');

function Tile({ name }: { name: string }) {
  const c = `hsl(${hue(name)} 70% 68%)`;
  return <span aria-hidden className="shrink-0 size-10 flex items-center justify-center rounded-lg border text-[15px] font-semibold" style={{ color: c, background: `color-mix(in srgb, ${c} 14%, transparent)`, borderColor: `color-mix(in srgb, ${c} 32%, transparent)` }}>{name.slice(0, 1).toUpperCase()}</span>;
}

/**
 * Bağlayıcılar sayfası (Agent Window): ajanı gerçek uygulamalara canlı bağlar. Altyapı mevcut MCP istemcisidir (OAuth 2.1, güven, araç onayı):
 * "Bağlan" kullanıcı yapılandırmasına uzak sunucuyu yazar, başlatır, gerekirse tarayıcıda girişi açar. Plugin sekmesi Claude uyumlu klasörü tarar.
 * KVKK: araç çağrıları/yanıtları bağlanılan hizmete gider (yurt dışı olabilir); hukuki sebep açık bağlama eylemi, saklama hizmette; uygulama veri tutmaz.
 */
export function ConnectorsPage({ onClose }: { onClose?: () => void }) {
  const api = typeof window !== 'undefined' ? window.electronAPI?.mcp : undefined;
  const servers = useSyncExternalStore(subscribeMcp, getMcpServers, getMcpServers);
  const [tab, setTab] = useState<Tab>('conn');
  const [cat, setCat] = useState<CatFilter>('all');
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState<Record<string, boolean>>({});
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [custom, setCustom] = useState<{ name: string; url: string } | null>(null);
  const [scan, setScan] = useState<McpPluginScan | null>(null);
  const [scanBusy, setScanBusy] = useState(false);
  const [added, setAdded] = useState<number | null>(null);

  const lang = getUiLang();
  const user = useMemo(() => servers.filter((s) => s.source === 'user'), [servers]);

  const cards: Card[] = useMemo(() => {
    const known = new Set(CONNECTORS.map((c) => c.id));
    const cat1: Card[] = CONNECTORS.map((c) => ({ key: c.id, name: c.name, cat: c.cat, desc: c.desc[lang] ?? c.desc.en, url: c.url, token: c.token, server: user.find((s) => s.name === c.id) }));
    const cat2: Card[] = user.filter((s) => !known.has(s.name)).map((s) => ({ key: s.name, name: s.name, cat: 'custom', desc: s.target, url: s.target, server: s }));
    return [...cat1, ...cat2];
  }, [user, lang]);

  const needle = q.trim().toLowerCase();
  const shown = cards.filter((c) => (cat === 'all' || (cat === 'on' ? !!c.server : c.cat === cat)) && (!needle || `${c.name} ${c.desc}`.toLowerCase().includes(needle)));
  const onCount = cards.filter((c) => c.server).length;
  const chips: { k: CatFilter; label: string; n?: number }[] = [
    { k: 'all', label: t('cnCatAll') }, { k: 'on', label: t('cnCatOn'), n: onCount },
    ...CONN_CATS.map((k) => ({ k: k as CatFilter, label: t(CAT_KEY[k]) })),
    ...(cards.some((c) => c.cat === 'custom') ? [{ k: 'custom' as CatFilter, label: t('cnCatCustom') }] : []),
  ];

  const setB = (k: string, v: boolean) => setBusy((b) => ({ ...b, [k]: v }));
  const setE = (k: string, v: string) => setErrs((e) => { const n = { ...e }; if (v) n[k] = v; else delete n[k]; return n; });

  /** Yapılandırmaya ekler (varsa dokunmaz), başlatır; giriş gerekiyorsa tarayıcıda açar (kullanıcının "Bağlan" eylemi). */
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
      if (getMcpServers().find((s) => s.id === id)?.state === 'auth') { await api.login(id); await refreshMcp(); }
      else if (!st.ok && !getMcpServers().find((s) => s.id === id && s.state === 'ready')) { setE(name, t('cnErrFail')); return false; }
      return true;
    } catch { setE(name, t('cnErrFail')); return false; } finally { setB(name, false); }
  }, [api, busy]);

  const disconnect = async (s: McpServerInfo) => {
    if (!api || busy[s.name]) return;
    setB(s.name, true); setE(s.name, '');
    try {
      if (s.signedIn) await api.logout(s.id).catch(() => undefined);
      await api.stop(s.id).catch(() => undefined);
      const cfg = await api.getConfig();
      const r = removeServer(cfg.text, s.name);
      if (r.ok) await api.saveConfig(r.text);
      await refreshMcp();
    } finally { setB(s.name, false); }
  };

  const retry = async (s: McpServerInfo) => { setB(s.name, true); setE(s.name, ''); try { await api?.restart(s.id); await refreshMcp(); } finally { setB(s.name, false); } };
  const signIn = async (s: McpServerInfo) => { setB(s.name, true); try { await api?.login(s.id); await refreshMcp(); } finally { setB(s.name, false); } };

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

  const doScan = async () => {
    if (!api || scanBusy) return;
    setScanBusy(true); setAdded(null);
    try { const r = await api.pluginScan(); if (!(r.ok === false && r.error === 'canceled')) setScan(r); } catch { setScan({ ok: false, error: 'failed' }); } finally { setScanBusy(false); }
  };
  const addPlugin = async () => {
    if (!api || !scan || !scan.ok || scan.servers.length === 0) return;
    const cfg = await api.getConfig();
    const r = addMany(cfg.text, scan.servers);
    if (!r.ok) { setScan({ ok: false, error: 'json' }); return; }
    const s = await api.saveConfig(r.text);
    if (!s.ok) { setScan({ ok: false, error: 'failed' }); return; }
    await refreshMcp(); setAdded(r.added);
  };

  const action = (c: Card) => {
    const s = c.server; const b = !!busy[c.key];
    const base = 'h-8 shrink-0 inline-flex items-center justify-center gap-1.5 rounded-md px-3 text-[12px] motion-press disabled:opacity-60';
    if (b || s?.state === 'starting') return <button type="button" disabled className={`${base} bg-white/[0.06] text-zinc-300`}><Loader2 size={12} className="animate-spin" />{t('cnConnecting')}</button>;
    if (!s) return <button type="button" onClick={() => void connect(c.key, c.url, c.token)} className={`${base} bg-indigo-500/25 text-indigo-100 hover:bg-indigo-500/35`}><Plug size={12} />{t('cnConnect')}</button>;
    if (s.state === 'auth') return <button type="button" onClick={() => void signIn(s)} className={`${base} bg-indigo-500/25 text-indigo-100 hover:bg-indigo-500/35`}>{t('cnSignIn')}</button>;
    if (s.state === 'error' || s.state === 'stopped') return <button type="button" onClick={() => void retry(s)} className={`${base} bg-white/[0.08] text-zinc-200 hover:bg-white/[0.14]`}><RotateCw size={12} />{t('cnRetry')}</button>;
    return <span className="inline-flex items-center gap-1 text-[12px] text-emerald-300"><Check size={13} />{t('cnConnected')}</span>;
  };

  const TABBTN = 'cn-tab relative h-9 px-3 text-[13px] text-zinc-400 hover:text-zinc-100 motion-press';

  return (
    <div className="@container flex flex-col min-h-0 flex-1">
      <div className="shrink-0 flex items-start gap-3 px-4 pt-4 pb-2">
        <div className="min-w-0 flex-1">
          <h2 className="text-[16px] font-medium text-zinc-100 flex items-center gap-2"><Plug size={16} className="text-indigo-300" />{t('cnTitle')}</h2>
          <p className="mt-0.5 text-[12px] text-zinc-500">{t('cnSub')}</p>
        </div>
        {onClose && <button type="button" onClick={onClose} aria-label={t('wcClose')} title={t('wcClose')} className="size-8 shrink-0 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press"><X size={15} /></button>}
      </div>

      <div role="tablist" className="shrink-0 flex gap-1 px-3 border-b border-white/[0.08]">
        <button type="button" role="tab" aria-selected={tab === 'conn'} data-active={tab === 'conn'} onClick={() => setTab('conn')} className={TABBTN}>{t('cnTabConn')}</button>
        <button type="button" role="tab" aria-selected={tab === 'plg'} data-active={tab === 'plg'} onClick={() => setTab('plg')} className={TABBTN}>{t('cnTabPlg')}</button>
      </div>

      {!api ? <p className="px-4 py-6 text-[12.5px] text-zinc-500">{t('cnDesktopOnly')}</p> : tab === 'conn' ? (
        <div key="conn" className="cn-pane flex flex-col min-h-0 flex-1">
          <div className="shrink-0 px-4 pt-3 space-y-2.5">
            <label className="flex items-center gap-2 h-9 px-3 rounded-lg bg-white/[0.06] focus-within:bg-white/[0.1] text-zinc-400 transition-colors duration-(--dur-fast)">
              <Search size={14} className="shrink-0" />
              <input value={q} onChange={(e) => setQ(e.target.value)} maxLength={80} placeholder={t('cnSearch')} aria-label={t('cnSearch')} className="flex-1 min-w-0 bg-transparent outline-none text-[13px] text-zinc-100 placeholder:text-zinc-500" />
              {q && <button type="button" onClick={() => setQ('')} aria-label={t('lpClear')} title={t('lpClear')} className="size-5 flex items-center justify-center rounded hover:text-zinc-100 motion-press"><X size={12} /></button>}
            </label>
            <div role="tablist" aria-label={t('cnCats')} className="cn-chips flex gap-1.5 overflow-x-auto pb-1">
              {chips.map((c) => (
                <button key={c.k} type="button" role="tab" aria-selected={cat === c.k} data-active={cat === c.k} onClick={() => setCat(c.k)} className="cn-chip shrink-0 h-7 px-2.5 inline-flex items-center gap-1.5 rounded-full text-[12px] motion-press">
                  {c.label}{c.n !== undefined && c.n > 0 && <span className="tabular-nums opacity-70">{c.n}</span>}
                </button>
              ))}
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4 pt-2">
            <div key={`${cat}`} className="grid grid-cols-1 @xl:grid-cols-2 @4xl:grid-cols-3 gap-2.5">
              {shown.map((c, i) => (
                <article key={c.key} style={stagger(i)} className="cn-card motion-card flex flex-col gap-2.5 min-w-0 rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <Tile name={c.name} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 min-w-0"><h3 className="truncate text-[13.5px] font-medium text-zinc-100" dir="ltr">{c.name}</h3>
                        {c.server?.state === 'ready' && <span className="shrink-0 text-[11px] text-zinc-500 tabular-nums">{t('agentWinTools').replace('{n}', String(c.server.tools.length))}</span>}</div>
                      <div className="text-[11px] text-zinc-500">{t(CAT_KEY[c.cat])}</div>
                    </div>
                  </div>
                  <p className="text-[12px] leading-snug text-zinc-400 line-clamp-2 min-h-[2.4em] break-words" dir={c.cat === 'custom' ? 'ltr' : undefined}>{c.desc}</p>
                  {(errs[c.key] || c.server?.state === 'error') && <p role="alert" className="text-[11.5px] text-rose-300 break-words">{errs[c.key] || c.server?.error || t('cnErrFail')}</p>}
                  <div className="mt-auto flex items-center gap-2">
                    {action(c)}
                    <span className="flex-1" />
                    {c.server && !busy[c.key] && <button type="button" onClick={() => void disconnect(c.server!)} title={t('cnDisconnect')} aria-label={t('cnDisconnect')} className="size-8 shrink-0 flex items-center justify-center rounded-md text-zinc-500 hover:bg-white/10 hover:text-rose-300 motion-press"><Unplug size={14} /></button>}
                  </div>
                </article>
              ))}
              {cat !== 'on' && !needle && (
                <button type="button" onClick={() => setCustom({ name: '', url: '' })} style={stagger(shown.length)} className="cn-card motion-card flex min-h-28 items-center justify-center gap-2 rounded-xl border border-dashed border-white/[0.16] text-[12.5px] text-zinc-400 hover:text-zinc-100">
                  <Plus size={14} />{t('cnAddCustom')}
                </button>
              )}
            </div>
            {shown.length === 0 && <p className="cn-card py-8 text-center text-[12.5px] text-zinc-500">{t('cnNone')}</p>}
            <p className="mt-4 text-[11.5px] leading-snug text-zinc-500">{t('cnPrivacy')}</p>
          </div>

          {custom && (
            <div className="fixed inset-0 z-[220] flex items-center justify-center bg-black/50 p-3" onMouseDown={(e) => { if (e.target === e.currentTarget) setCustom(null); }}>
              <form onSubmit={(e) => { e.preventDefault(); void addCustom(); }} role="dialog" aria-modal="true" aria-label={t('cnAddCustom')} className="animate-dialog w-[min(420px,100%)] rounded-xl border border-nv-border bg-nv-editor p-4 space-y-3">
                <h3 className="text-[14px] font-medium text-zinc-100">{t('cnAddCustom')}</h3>
                <label className="grid gap-1 text-[11px] text-zinc-500">{t('cnName')}
                  <input autoFocus value={custom.name} onChange={(e) => setCustom({ ...custom, name: e.target.value })} maxLength={40} dir="ltr" spellCheck={false} className="h-8 rounded-md bg-zinc-800 px-2 text-[12px] text-zinc-100 outline-none focus:bg-zinc-700" />
                </label>
                <label className="grid gap-1 text-[11px] text-zinc-500">{t('cnUrl')}
                  <input value={custom.url} onChange={(e) => setCustom({ ...custom, url: e.target.value })} maxLength={500} dir="ltr" placeholder="https://" spellCheck={false} className="h-8 rounded-md bg-zinc-800 px-2 text-[12px] text-zinc-100 outline-none focus:bg-zinc-700" />
                </label>
                {errs._custom && <p role="alert" className="text-[11.5px] text-rose-300">{errs._custom}</p>}
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setCustom(null)} className="h-8 px-3 rounded-md text-[12px] text-zinc-300 hover:bg-white/10 motion-press">{t('wcClose')}</button>
                  <button type="submit" disabled={!custom.name || !custom.url} className="h-8 px-3 rounded-md bg-indigo-500/25 text-[12px] text-indigo-100 hover:bg-indigo-500/35 disabled:opacity-50 motion-press">{t('cnAdd')}</button>
                </div>
              </form>
            </div>
          )}
        </div>
      ) : (
        <div key="plg" className="cn-pane min-h-0 flex-1 overflow-y-auto px-4 py-4 space-y-3">
          <div className="cn-card rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 space-y-3">
            <div className="flex items-center gap-2"><Puzzle size={15} className="text-indigo-300" /><h3 className="text-[13.5px] font-medium text-zinc-100">{t('cnPlgTitle')}</h3></div>
            <p className="text-[12px] leading-snug text-zinc-400">{t('cnPlgHint')}</p>
            <button type="button" onClick={() => void doScan()} disabled={scanBusy} className="h-8 inline-flex items-center gap-1.5 rounded-md bg-indigo-500/25 px-3 text-[12px] text-indigo-100 hover:bg-indigo-500/35 disabled:opacity-60 motion-press">
              {scanBusy && <Loader2 size={12} className="animate-spin" />}{t('cnPlgPick')}
            </button>
          </div>
          {scan && !scan.ok && <p role="alert" className="cn-card text-[12px] text-rose-300">{t(scan.error === 'no-plugin' ? 'cnPlgNo' : 'cnPlgErr')}</p>}
          {scan && scan.ok && (
            <div className="cn-card rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 space-y-3">
              <div className="min-w-0"><div className="truncate text-[13.5px] font-medium text-zinc-100" dir="ltr">{scan.plugin.name}{scan.plugin.version && <span className="ms-2 text-[11px] text-zinc-500">v{scan.plugin.version}</span>}</div>
                {scan.plugin.description && <p className="text-[12px] text-zinc-400 break-words">{scan.plugin.description}</p>}</div>
              {scan.servers.length === 0 ? <p className="text-[12px] text-zinc-500">{t('cnPlgEmpty')}</p> : (
                <ul className="space-y-1">{scan.servers.map((s, i) => <li key={s.name} style={stagger(i)} className="cn-card flex items-center gap-2 min-w-0 text-[12px]" dir="ltr"><Plug size={12} className="shrink-0 text-zinc-500" /><span className="truncate text-zinc-200">{s.name}</span><span className="truncate text-zinc-500">{s.url}</span></li>)}</ul>
              )}
              {scan.skipped.length > 0 && (
                <ul className="space-y-1 border-t border-white/[0.06] pt-2">{scan.skipped.map((s) => <li key={s.name} className="flex gap-2 text-[11.5px] text-zinc-500"><span className="truncate" dir="ltr">{s.name}</span><span className="shrink-0">· {t(s.reason === 'command' ? 'cnSkipCommand' : s.reason === 'secrets' ? 'cnSkipSecrets' : s.reason === 'url' ? 'cnSkipUrl' : 'cnSkipShape')}</span></li>)}</ul>
              )}
              {added !== null ? <p className="text-[12px] text-emerald-300 inline-flex items-center gap-1"><Check size={13} />{t('cnPlgAdded').replace('{n}', String(added))}</p>
                : scan.servers.length > 0 && <button type="button" onClick={() => void addPlugin()} className="h-8 px-3 rounded-md bg-indigo-500/25 text-[12px] text-indigo-100 hover:bg-indigo-500/35 motion-press">{t('cnPlgAdd').replace('{n}', String(scan.servers.length))}</button>}
            </div>
          )}
          <p className="text-[11.5px] leading-snug text-zinc-500">{t('cnPrivacy')}</p>
        </div>
      )}
    </div>
  );
}
