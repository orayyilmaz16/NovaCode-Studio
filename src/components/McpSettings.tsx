import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, Copy, LogIn, LogOut, Play, RotateCw, ShieldCheck, ShieldOff, Square, Trash2 } from 'lucide-react';
import { t, type TextKey } from '../i18n/uiText';
import '../i18n/uiTextMcp';
import type { McpHostStatus, McpServerInfo } from '../types';
import { expandTemplate, templateVars } from '../services/mcpTemplate';
import { isNotConnected, isRemovable, removeMcpServers } from '../services/mcpRemove';

const tk = (key: string) => t(key as TextKey);
const SAMPLE = {
  servers: {
    'ornek-sunucu': { command: 'npx', args: ['-y', '@modelcontextprotocol/server-everything'] },
    'uzak-ornek': { url: 'https://example.com/mcp', headers: { Authorization: 'Bearer ${env:MCP_TOKEN}' } }
  }
};

type Log = { t: number; k: string; m: string };

// Kaynak şablonu: değişkenler doldurulur, somut adres okunur (abonelik destekleniyorsa önizlemede "Canlı izle" çıkar)
const TemplateRow: React.FC<{ tpl: string; name: string; onRead: (uri: string) => void }> = ({ tpl, name, onRead }) => {
  const names = templateVars(tpl);
  const [vals, setVals] = useState<Record<string, string>>({});
  const uri = expandTemplate(tpl, vals);
  return (
    <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
      <span className="text-[11px] text-zinc-400 font-mono truncate max-w-[220px]" title={tpl}>{name || tpl}</span>
      {names.map((n) => (
        <input key={n} aria-label={n} placeholder={n} value={vals[n] ?? ''} onChange={(e) => setVals((v) => ({ ...v, [n]: e.target.value }))} className="h-6 w-28 rounded-md border border-nv-border bg-nv-editor/70 px-1.5 text-[11px] text-zinc-200 outline-none focus:border-indigo-400" />
      ))}
      <button type="button" className="motion-press settings-chip text-[11px] px-2 py-0.5 rounded-full border border-nv-border text-zinc-300" onClick={() => onRead(uri)}>{tk('mcpTplRead')}</button>
    </div>
  );
};

const ServerCard: React.FC<{ s: McpServerInfo; index: number; gaveUp: boolean; onRemoved: () => void }> = ({ s, index, gaveUp, onRemoved }) => {
  const api = window.electronAPI?.mcp;
  const [rmArm, setRmArm] = useState(false);
  const [open, setOpen] = useState(false);
  const [logs, setLogs] = useState<Log[]>([]);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<{ title: string; text: string; uri?: string } | null>(null);
  const [device, setDevice] = useState<{ userCode: string; verificationUri: string; verificationUriComplete?: string } | null>(null);
  const [codeCopied, setCodeCopied] = useState(false);
  // Cihaz koduyla giriş: kod olayı gelince panel açılır, bitince kapanır
  useEffect(() => api?.onEvent((ev) => {
    if (ev.type !== 'device-code' || ev.id !== s.id) return;
    setDevice(ev.ended || !ev.userCode ? null : { userCode: ev.userCode, verificationUri: ev.verificationUri ?? '', verificationUriComplete: ev.verificationUriComplete });
  }), [api, s.id]);
  const [promptSel, setPromptSel] = useState<string | null>(null);
  const [promptArgs, setPromptArgs] = useState('');
  const [watch, setWatch] = useState<string | null>(null);
  const showResource = useCallback(async (uri: string) => { const r = await api?.readResource(s.id, uri); setPreview({ title: uri, uri, text: r?.ok ? (r.text ?? '') : (r?.error ?? '') }); }, [api, s.id]);
  // Canlı izleme: sunucu kaynak değişti derse içerik yenilenir; kart kapanınca ya da başka kaynak seçilince abonelik bırakılır
  useEffect(() => {
    if (!watch || !api) return;
    const off = api.onEvent((ev) => { if (ev.type === 'resource-updated' && ev.id === s.id && ev.uri === watch) void showResource(watch); });
    return () => { off(); void api.subscribe(s.id, watch, false); };
  }, [watch, api, s.id, showResource]);
  const toggleWatch = async (uri: string) => {
    if (watch === uri) { setWatch(null); return; }
    const r = await api?.subscribe(s.id, uri, true);
    if (r?.ok) setWatch(uri);
  };
  const showPrompt = async (name: string) => {
    const args: Record<string, string> = {};
    for (const line of promptArgs.split('\n')) { const i = line.indexOf('='); if (i > 0) args[line.slice(0, i).trim()] = line.slice(i + 1).trim(); }
    const r = await api?.getPrompt(s.id, name, args);
    setPreview({ title: name, text: r?.ok ? (r.messages ?? []).map((m) => `[${m.role}] ${m.text}`).join('\n') : (r?.error ?? '') });
  };
  const loadLogs = useCallback(async () => { setLogs((await api?.logs(s.id)) ?? []); }, [api, s.id]);
  // Günlük açıkken durum değişince yenilenir
  useEffect(() => { if (open) void loadLogs(); }, [open, s.state, s.tools.length, loadLogs]);
  const run = async (fn: () => Promise<unknown>) => { setBusy(true); try { await fn(); } finally { setBusy(false); } };
  const running = s.state === 'ready' || s.state === 'starting';
  const btn = 'motion-press settings-chip h-7 px-2.5 rounded-md border border-nv-border text-[12px] text-zinc-300 inline-flex items-center gap-1.5 disabled:opacity-50';
  return (
    <div className="settings-group rounded-lg border border-nv-border bg-nv-side/40" style={{ ['--i' as string]: Math.min(index, 6) } as React.CSSProperties}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3">
        <span className="mcp-dot" data-state={s.disabled ? 'stopped' : s.state} aria-hidden />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[13px] text-zinc-100">
            <span className="truncate">{s.name}</span>
            <span className="text-[10px] px-1.5 rounded bg-zinc-800 text-zinc-400">{s.source === 'user' ? tk('mcpSrcUser') : tk('mcpSrcWs')}</span>
            <span className="text-[10px] px-1.5 rounded bg-zinc-800 text-zinc-400 uppercase">{s.transport}</span>
            {s.info?.version && <span className="text-[10.5px] text-zinc-500">{s.info.name} {s.info.version}</span>}
          </div>
          <div className="mt-0.5 text-[11.5px] text-zinc-500 truncate" title={s.target}>{s.target}</div>
          {s.state === 'error' && <div className="mt-1 text-[11.5px] text-rose-300 break-words">{s.error}{s.attempt > 0 && !gaveUp ? ` · ${tk('mcpRetry')} ${s.attempt}/5` : ''}</div>}
          {gaveUp && <div className="mt-1 text-[11.5px] text-amber-300">{tk('mcpGaveUp')}</div>}
          {!s.trusted && !s.disabled && <div className="mt-1 text-[11.5px] text-amber-300">{tk('mcpUntrusted')}</div>}
          {s.state === 'auth' && <div className="mt-1 text-[11.5px] text-amber-300">{tk('mcpAuthHint')}</div>}
          {device && (
            <div className="mt-2 rounded-md border border-nv-border bg-nv-editor/60 p-2.5">
              <div className="text-[11.5px] text-zinc-400">{tk('mcpDeviceHint')}</div>
              <div className="mt-1.5 select-text break-all text-[12px] text-zinc-300">{device.verificationUri}</div>
              <div className="mt-1 select-text font-mono text-[18px] tracking-widest text-zinc-100">{device.userCode}</div>
              <div className="mt-2 flex gap-1.5">
                <button className={btn} onClick={async () => { await navigator.clipboard.writeText(device.userCode); setCodeCopied(true); setTimeout(() => setCodeCopied(false), 2000); }}><Copy size={12} />{codeCopied ? tk('mcpCopied') : tk('mcpDeviceCopy')}</button>
                <button className={btn} onClick={() => void api?.cancelDevice(s.id)}>{tk('mcpDeviceCancel')}</button>
              </div>
            </div>
          )}
          {s.source === 'user' && (
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              <label className="inline-flex items-center gap-1.5 text-[11.5px] text-zinc-400 cursor-pointer" title={tk('mcpElicitationTip')}>
                <input type="checkbox" className="accent-indigo-500" checked={!!s.elicitation} disabled={busy} onChange={(e) => run(() => api!.setOption(s.id, 'elicitation', e.target.checked))} />{tk('mcpElicitation')}
              </label>
              <label className="inline-flex items-center gap-1.5 text-[11.5px] text-zinc-400 cursor-pointer" title={tk('mcpSamplingTip')}>
                <input type="checkbox" className="accent-indigo-500" checked={!!s.sampling} disabled={busy} onChange={(e) => run(() => api!.setOption(s.id, 'sampling', e.target.checked))} />{tk('mcpSampling')}
              </label>
              {s.transport !== 'stdio' && (
                <label className="inline-flex items-center gap-1.5 text-[11.5px] text-zinc-400 cursor-pointer" title={tk('mcpPrivNetTip')}>
                  <input type="checkbox" className="accent-indigo-500" checked={!!s.allowPrivate} disabled={busy} onChange={(e) => run(() => api!.setOption(s.id, 'allowPrivateNetwork', e.target.checked))} />{tk('mcpPrivNet')}
                </label>
              )}
            </div>
          )}
        </div>
        <span className="text-[11px] text-zinc-400 tabular-nums">{s.disabled ? tk('mcpDisabled') : tk(`mcpState_${s.state}`)}{s.state === 'ready' ? ` · ${s.tools.length} ${tk('mcpTools')}` : ''}</span>
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          {!s.trusted && !s.disabled && (
            <button className={btn} disabled={busy} onClick={() => run(async () => { await api?.trust(s.id, true); await api?.start(s.id); })}><ShieldCheck size={13} />{tk('mcpTrust')}</button>
          )}
          {s.state === 'auth' && s.trusted && <button className={btn} disabled={busy} onClick={() => run(() => api!.login(s.id))}><LogIn size={13} />{tk('mcpLogin')}</button>}
          {s.state === 'auth' && s.trusted && !device && <button className={btn} disabled={busy} onClick={() => run(() => api!.loginDevice(s.id))}><LogIn size={13} />{tk('mcpLoginDevice')}</button>}
          {s.oauth && s.signedIn && <button className={btn} disabled={busy} onClick={() => run(() => api!.logout(s.id))}><LogOut size={13} />{tk('mcpLogout')}</button>}
          {s.trusted && !s.disabled && !running && s.state !== 'auth' && <button className={btn} disabled={busy} onClick={() => run(() => api!.start(s.id))}><Play size={13} />{tk('mcpStart')}</button>}
          {running && <button className={btn} disabled={busy} onClick={() => run(() => api!.restart(s.id))}><RotateCw size={13} />{tk('mcpRestart')}</button>}
          {running && <button className={btn} disabled={busy} onClick={() => run(() => api!.stop(s.id))}><Square size={12} />{tk('mcpStop')}</button>}
          {s.source === 'workspace' && s.trusted && <button className={btn} disabled={busy} onClick={() => run(() => api!.trust(s.id, false))} title={tk('mcpRevoke')} aria-label={tk('mcpRevoke')}><ShieldOff size={13} /></button>}
          {isRemovable(s) && (
            <button
              className={`${btn} ${rmArm ? 'border-rose-400/60 text-rose-200' : ''}`}
              disabled={busy}
              aria-expanded={rmArm}
              title={tk('mcpRemove')}
              onClick={() => setRmArm((v) => !v)}
            ><Trash2 size={13} />{tk('mcpRemove')}</button>
          )}
          <button className="icon-btn w-7! h-7!" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label={tk('mcpLogs')} title={tk('mcpLogs')}>
            <ChevronDown size={14} className="transition-transform" style={{ transform: open ? 'rotate(180deg)' : undefined }} />
          </button>
        </div>
      </div>
      {rmArm && (
        <div role="alert" className="aw-in flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-rose-400/30 bg-rose-500/[0.07] px-4 py-2.5">
          <p className="min-w-0 flex-1 basis-56 text-[12px] leading-snug text-zinc-200 break-words">{tk('mcpRemoveAsk').replace('{name}', s.name)}</p>
          <div className="flex flex-wrap gap-1.5">
            <button className={`${btn} border-rose-400/50 text-rose-100`} disabled={busy} onClick={() => { setRmArm(false); void run(async () => { if (await removeMcpServers([s])) onRemoved(); }); }}>{tk('mcpRemoveYes')}</button>
            <button className={btn} onClick={() => setRmArm(false)}>{tk('mcpRemoveNo')}</button>
          </div>
        </div>
      )}
      {open && (
        <div className="settings-pane border-t border-nv-border px-4 py-3">
          {s.tools.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-1.5">
              {s.tools.map((x) => (
                <span key={x.name} title={x.description} className="text-[11px] px-2 py-0.5 rounded-full border border-nv-border text-zinc-300">
                  {x.title || x.name} <span className="text-zinc-500">{x.readOnly ? tk('mcpReadOnly') : tk('mcpAsk')}</span>
                </span>
              ))}
            </div>
          )}
          {s.resources.length > 0 && (
            <div className="mb-3">
              <div className="text-[11px] uppercase tracking-wider text-zinc-500 mb-1">{tk('mcpResources')} <span className="normal-case">{s.resources.length}</span></div>
              <div className="flex flex-wrap gap-1.5">
                {s.resources.slice(0, 40).map((r) => (
                  <button key={r.uri} type="button" title={r.description || r.uri} onClick={() => void showResource(r.uri)} className="motion-press settings-chip text-[11px] px-2 py-0.5 rounded-full border border-nv-border text-zinc-300">{r.name}</button>
                ))}
              </div>
              {s.templates.length > 0 && (
                <div className="mt-2">
                  <div className="text-[11px] uppercase tracking-wider text-zinc-500 mb-1">{tk('mcpTplTitle')}</div>
                  {s.templates.slice(0, 20).map((x) => <TemplateRow key={x.uriTemplate} tpl={x.uriTemplate} name={x.name} onRead={(uri) => void showResource(uri)} />)}
                </div>
              )}
            </div>
          )}
          {s.prompts.length > 0 && (
            <div className="mb-3">
              <div className="text-[11px] uppercase tracking-wider text-zinc-500 mb-1">{tk('mcpPrompts')} <span className="normal-case">{s.prompts.length}</span></div>
              <div className="flex flex-wrap gap-1.5">
                {s.prompts.map((p) => (
                  <button key={p.name} type="button" title={p.description} onClick={() => { setPromptSel(promptSel === p.name ? null : p.name); setPromptArgs(p.arguments.map((a) => `${a.name}=`).join('\n')); }} className="motion-press settings-chip text-[11px] px-2 py-0.5 rounded-full border border-nv-border text-zinc-300" data-on={promptSel === p.name ? '' : undefined}>{p.title || p.name}</button>
                ))}
              </div>
              {promptSel && (
                <div className="settings-pane mt-2">
                  {s.prompts.find((p) => p.name === promptSel)?.arguments.length ? (
                    <textarea value={promptArgs} onChange={(e) => setPromptArgs(e.target.value)} aria-label={tk('mcpArgHint')} placeholder={tk('mcpArgHint')} spellCheck={false} className="w-full h-16 rounded-md border border-nv-border bg-nv-editor/70 p-2 font-mono text-[11.5px] text-zinc-300 outline-none focus:border-indigo-400 select-text" />
                  ) : null}
                  <button type="button" className="motion-press settings-chip mt-1 h-6 px-2.5 rounded-md border border-nv-border text-[11.5px] text-zinc-300" onClick={() => void showPrompt(promptSel)}>{tk('mcpOpen')}</button>
                </div>
              )}
            </div>
          )}
          {preview && (
            <div className="settings-pane mb-3">
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <div className="min-w-0 flex-1 text-[11px] text-zinc-500 truncate" title={preview.title}>{preview.title}</div>
                {s.canSubscribe && preview.uri && (
                  <button type="button" className="motion-press settings-chip text-[11px] px-2 py-0.5 rounded-full border border-nv-border text-zinc-300" aria-pressed={watch === preview.uri} onClick={() => void toggleWatch(preview.uri!)}>{watch === preview.uri ? tk('mcpWatching') : tk('mcpWatch')}</button>
                )}
                <button type="button" className="motion-press settings-chip text-[11px] px-2 py-0.5 rounded-full border border-nv-border text-zinc-300" onClick={() => window.dispatchEvent(new CustomEvent('nova:open-text', { detail: { name: preview.title.split(/[\\/]/).filter(Boolean).pop() || 'resource.txt', text: preview.text } }))}>{tk('mcpOpenEditor')}</button>
              </div>
              <pre className="max-h-40 overflow-auto rounded-md bg-nv-editor/70 p-2 text-[11px] leading-relaxed text-zinc-300 select-text whitespace-pre-wrap break-words">{preview.text}</pre>
            </div>
          )}
          <div className="text-[11px] uppercase tracking-wider text-zinc-500 mb-1">{tk('mcpLogs')}</div>
          <pre className="max-h-44 overflow-auto rounded-md bg-nv-editor/70 p-2 text-[11px] leading-relaxed text-zinc-400 select-text whitespace-pre-wrap break-words">
            {logs.length ? logs.slice(-60).map((l) => `${new Date(l.t).toLocaleTimeString()} ${l.k}: ${l.m}`).join('\n') : tk('mcpNoLogs')}
          </pre>
        </div>
      )}
    </div>
  );
};

const HostPanel: React.FC = () => {
  const api = window.electronAPI?.mcpHost;
  const [st, setSt] = useState<McpHostStatus | null>(null);
  const [show, setShow] = useState(false);
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => { void api?.status().then(setSt); }, [api]);
  // Açıkken etkinlik listesi yavaşça yenilenir
  useEffect(() => {
    if (!api || !st?.running) return;
    const id = setInterval(() => void api.status().then(setSt), 4000);
    return () => clearInterval(id);
  }, [api, st?.running]);
  useEffect(() => () => clearTimeout(timer.current), []);
  if (!api || !st) return null;
  const snippet = JSON.stringify({ servers: { novacode: { type: 'http', url: st.url || 'http://127.0.0.1:39517/mcp', headers: { Authorization: `Bearer ${st.token}` } } } }, null, 2);
  const btn = 'motion-press settings-chip h-7 px-3 rounded-md border border-nv-border text-[12px] text-zinc-300 inline-flex items-center gap-1.5';
  return (
    <section>
      <h3 className="mb-1 text-[12px] font-semibold uppercase tracking-wider text-indigo-300/80">{tk('mcpHostTitle')}</h3>
      <p className="mb-2 text-[11.5px] text-zinc-500 leading-relaxed max-w-[620px]">{tk('mcpHostDesc')}</p>
      <div className="rounded-lg border border-nv-border bg-nv-side/40 px-4 py-3">
        <label className="flex items-center gap-2 text-[13px] text-zinc-100 cursor-pointer">
          <button
            role="switch"
            aria-checked={st.enabled}
            aria-label={tk('mcpHostOn')}
            onClick={async () => setSt(await api.enable(!st.enabled))}
            className={`flex items-center box-border w-9 h-5 p-0.5 rounded-full shrink-0 transition-colors ${st.enabled ? 'justify-end bg-indigo-500' : 'justify-start bg-zinc-600'}`}
          >
            <span className="block size-4 rounded-full bg-white shadow shrink-0" />
          </button>
          {tk('mcpHostOn')}
          <span className="mcp-dot" data-state={st.running ? 'ready' : 'stopped'} aria-hidden />
        </label>
        {st.enabled && (
          <label className="mt-2 flex items-start gap-1.5 text-[11.5px] text-zinc-400 cursor-pointer" title={tk('mcpHostWritesTip')}>
            <input type="checkbox" className="accent-indigo-500 mt-0.5" checked={!!st.writeTools} onChange={async () => setSt(await api.writes(!st.writeTools))} />
            <span>{tk('mcpHostWrites')}<span className="block text-zinc-500">{tk('mcpHostWritesTip')}</span></span>
          </label>
        )}
        {st.enabled && st.running && (
          <div className="settings-pane mt-3 space-y-2">
            <div className="text-[11.5px] text-zinc-400">{tk('mcpHostUrl')}: <code className="select-text text-zinc-300">{st.url}</code></div>
            <div className="text-[11.5px] text-zinc-400">{tk('mcpHostToken')}: <code className="select-text text-zinc-300">{show ? st.token : '•'.repeat(24)}</code></div>
            <div className="flex flex-wrap gap-2">
              <button className={btn} onClick={() => setShow((v) => !v)}>{show ? tk('mcpHostHide') : tk('mcpHostShow')}</button>
              <button className={btn} onClick={async () => { await navigator.clipboard.writeText(snippet); setCopied(true); clearTimeout(timer.current); timer.current = setTimeout(() => setCopied(false), 2000); }}><Copy size={12} />{copied ? tk('mcpCopied') : tk('mcpHostCopySnippet')}</button>
              <button className={btn} onClick={async () => setSt(await api.rotate())}><RotateCw size={12} />{tk('mcpHostRotate')}</button>
            </div>
            <div className="text-[11px] uppercase tracking-wider text-zinc-500 pt-1">{tk('mcpHostActivity')}</div>
            <pre className="max-h-32 overflow-auto rounded-md bg-nv-editor/70 p-2 text-[11px] leading-relaxed text-zinc-400 select-text whitespace-pre-wrap break-words">
              {st.activity.length ? st.activity.map((l) => `${new Date(l.t).toLocaleTimeString()} ${l.k}: ${l.m}`).join('\n') : tk('mcpHostNone')}
            </pre>
          </div>
        )}
      </div>
    </section>
  );
};

export const McpSettings: React.FC = () => {
  const api = window.electronAPI?.mcp;
  const [servers, setServers] = useState<McpServerInfo[]>([]);
  const [cfgErrors, setCfgErrors] = useState<{ source: string; name: string; error: string }[]>([]);
  const [gaveUp, setGaveUp] = useState<Record<string, boolean>>({});
  const [text, setText] = useState('');
  const [cfgPath, setCfgPath] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [rmAll, setRmAll] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const load = useCallback(async () => {
    if (!api) return;
    const r = await api.list();
    setServers(r.servers);
    setCfgErrors(r.errors);
    const c = await api.getConfig();
    setText(c.text);
    setCfgPath(c.path);
  }, [api]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => api?.onEvent((ev) => {
    if (ev.type === 'state') { setServers(ev.servers); setGaveUp((g) => { const n = { ...g }; for (const s of ev.servers) if (s.state === 'ready' || s.state === 'starting') delete n[s.id]; return n; }); }
    else setGaveUp((g) => ({ ...g, [ev.id]: true }));
  }), [api]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const flash = (ok: boolean, m: string) => { setMsg({ ok, text: m }); clearTimeout(timer.current); timer.current = setTimeout(() => setMsg(null), 2600); };

  if (!api) return <p className="text-[12px] text-zinc-500">{tk('mcpWebOnly')}</p>;

  const save = async () => {
    const r = await api.saveConfig(text);
    if (r.ok) { flash(true, tk('mcpSaved')); await load(); } else flash(false, `${tk('mcpInvalid')}: ${r.errors.map((e) => `${e.name || '-'} (${e.error})`).join(', ')}`);
  };
  const offList = servers.filter((s) => isRemovable(s) && isNotConnected(s));
  const removeOff = async () => {
    setRmAll(false);
    if (offList.length === 0) { flash(false, tk('mcpRemoveNone')); return; }
    const n = await removeMcpServers(offList);
    await load();
    flash(n > 0, n > 0 ? `${tk('mcpRemoved')} (${n})` : tk('mcpRemoveFail'));
  };
  const copyReport = async () => { await navigator.clipboard.writeText(await api.report()); flash(true, tk('mcpCopied')); };
  const btn = 'motion-press settings-chip h-7 px-3 rounded-md border border-nv-border text-[12px] text-zinc-300 inline-flex items-center gap-1.5';

  return (
    <div className="space-y-6">
      <p className="text-[12px] text-zinc-500 leading-relaxed max-w-[620px]">{tk('mcpIntro')}</p>

      <section>
        <h3 className="mb-1.5 text-[12px] font-semibold uppercase tracking-wider text-indigo-300/80">{tk('mcpServers')} <span className="text-[10.5px] font-normal text-zinc-600">{servers.length}</span></h3>
        {servers.length === 0 ? (
          <p className="text-[12.5px] text-zinc-500 rounded-lg border border-dashed border-nv-border px-4 py-5">{tk('mcpNone')}</p>
        ) : (
          <div className="space-y-2">{servers.map((s, i) => <ServerCard key={s.id} s={s} index={i} gaveUp={!!gaveUp[s.id]} onRemoved={() => { flash(true, tk('mcpRemoved')); void load(); }} />)}</div>
        )}
        {offList.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {rmAll ? (
              <div role="alert" className="aw-in flex w-full flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-rose-400/30 bg-rose-500/[0.07] px-3 py-2.5">
                <p className="min-w-0 flex-1 basis-56 text-[12px] leading-snug text-zinc-200 break-words">{tk('mcpRemoveAskMany').replace('{n}', String(offList.length))}</p>
                <div className="flex flex-wrap gap-1.5">
                  <button className={`${btn} border-rose-400/50 text-rose-100`} onClick={() => void removeOff()}>{tk('mcpRemoveYes')}</button>
                  <button className={btn} onClick={() => setRmAll(false)}>{tk('mcpRemoveNo')}</button>
                </div>
              </div>
            ) : (
              <button className={`${btn} max-w-full h-auto min-h-7 py-1 text-start`} onClick={() => setRmAll(true)}><Trash2 size={12} className="shrink-0" />{tk('mcpRemoveOff')} ({offList.length})</button>
            )}
            {msg && <span className={`settings-count text-[12px] ${msg.ok ? 'text-emerald-300' : 'text-rose-300'}`}>{msg.text}</span>}
          </div>
        )}
        {cfgErrors.length > 0 && (
          <p className="mt-2 text-[11.5px] text-rose-300">{tk('mcpInvalid')}: {cfgErrors.map((e) => `${e.name || e.source} (${e.error})`).join(', ')}</p>
        )}
      </section>

      <HostPanel />

      <section>
        <h3 className="mb-1 text-[12px] font-semibold uppercase tracking-wider text-indigo-300/80">{tk('mcpConfig')}</h3>
        <p className="mb-2 text-[11.5px] text-zinc-500 leading-relaxed max-w-[620px]">{tk('mcpConfigHint')}</p>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          aria-label={tk('mcpConfig')}
          className="w-full h-44 rounded-lg border border-nv-border bg-nv-editor/70 p-3 font-mono text-[12px] text-zinc-300 outline-none focus:border-indigo-400 transition-colors select-text resize-y"
        />
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button className={btn} onClick={() => void save()}>{tk('mcpSave')}</button>
          <button className={btn} onClick={() => setText(JSON.stringify(SAMPLE, null, 2))}>{tk('mcpSample')}</button>
          <button className={btn} onClick={() => void load()}><RotateCw size={12} />{tk('mcpReload')}</button>
          <button className={btn} onClick={() => void copyReport()}><Copy size={12} />{tk('mcpReport')}</button>
          {msg && <span className={`settings-count text-[12px] ${msg.ok ? 'text-emerald-300' : 'text-rose-300'}`}>{msg.text}</span>}
        </div>
        <p className="mt-2 text-[11px] text-zinc-600 break-all">{cfgPath}</p>
        <p className="mt-1 text-[11px] text-zinc-600 max-w-[620px]">{tk('mcpReportNote')}</p>
      </section>
    </div>
  );
};
