import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { t, type TextKey } from '../i18n/uiText';
import '../i18n/uiTextMcp';
import '../i18n/uiTextMcpDetail';
import type { McpServerInfo } from '../types';
import { expandTemplate, templateVars } from '../services/mcpTemplate';

const tk = (key: string) => t(key as TextKey);
type Log = { t: number; k: string; m: string };
type Tab = 'overview' | 'tools' | 'resources' | 'prompts' | 'security' | 'log';
const TABS: { id: Tab; key: string }[] = [
  { id: 'overview', key: 'mxTabOverview' },
  { id: 'tools', key: 'mxTabTools' },
  { id: 'resources', key: 'mxTabResources' },
  { id: 'prompts', key: 'mxTabPrompts' },
  { id: 'security', key: 'mxTabSecurity' },
  { id: 'log', key: 'mxTabLog' }
];
const chip = 'motion-press settings-chip text-[11px] px-2 py-0.5 rounded-full border border-nv-border text-zinc-300';
const idx = (i: number) => ({ ['--i' as string]: Math.min(i, 10) }) as React.CSSProperties;

// Kaynak şablonu: değişkenler doldurulur, somut adres okunur
const TemplateRow: React.FC<{ tpl: string; name: string; desc: string; onRead: (uri: string) => void }> = ({ tpl, name, desc, onRead }) => {
  const names = templateVars(tpl);
  const [vals, setVals] = useState<Record<string, string>>({});
  const uri = expandTemplate(tpl, vals);
  return (
    <div className="mb-1.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] text-zinc-400 font-mono truncate max-w-[220px]" title={tpl}>{name || tpl}</span>
        {names.map((n) => (
          <input key={n} aria-label={n} placeholder={n} value={vals[n] ?? ''} onChange={(e) => setVals((v) => ({ ...v, [n]: e.target.value }))} className="h-6 w-28 rounded-md border border-nv-border bg-nv-editor/70 px-1.5 text-[11px] text-zinc-200 outline-none focus:border-indigo-400" />
        ))}
        <button type="button" className={chip} onClick={() => onRead(uri)}>{tk('mcpTplRead')}</button>
      </div>
      {desc && <div className="mt-0.5 text-[11px] text-zinc-500">{desc}</div>}
    </div>
  );
};

// Bir ayrıntı satırı: başlık, değer ve altında açıklama
const Row: React.FC<{ i: number; label: string; value?: React.ReactNode; hint?: string; dot?: string }> = ({ i, label, value, hint, dot }) => (
  <div className="mx-row aw-in" style={idx(i)}>
    <div className="text-[11px] uppercase tracking-wider text-zinc-500">{label}</div>
    <div className="mt-0.5 flex items-center gap-2 text-[12.5px] text-zinc-100 break-words min-w-0">
      {dot && <span className="mcp-dot" data-state={dot} aria-hidden />}
      <span className="min-w-0 select-text break-words">{value ?? tk('mxNone')}</span>
    </div>
    {hint && <p className="mt-0.5 text-[11.5px] leading-relaxed text-zinc-500">{hint}</p>}
  </div>
);

const Intro: React.FC<{ text: string }> = ({ text }) => <p className="mb-3 max-w-[620px] text-[11.5px] leading-relaxed text-zinc-500">{text}</p>;

// Anahtar: açıklamalı güvenlik seçeneği
const Option: React.FC<{ i: number; label: string; on: boolean; hint: string; locked: boolean; disabled: boolean; onChange: (v: boolean) => void }> = ({ i, label, on, hint, locked, disabled, onChange }) => (
  <div className="mx-row aw-in flex items-start gap-3" style={idx(i)}>
    <button role="switch" aria-checked={on} aria-label={label} disabled={disabled || locked} onClick={() => onChange(!on)} className="mx-switch mt-0.5" data-on={on ? '' : undefined}><span className="mx-thumb" /></button>
    <div className="min-w-0 flex-1">
      <div className="text-[12.5px] text-zinc-100">{label} <span className="text-[11px] text-zinc-500">· {on ? tk('mxSecOn') : tk('mxSecOff')}</span></div>
      <p className="mt-0.5 text-[11.5px] leading-relaxed text-zinc-500">{locked ? tk('mxSecLocked') : hint}</p>
    </div>
  </div>
);

export const McpDetail: React.FC<{ s: McpServerInfo }> = ({ s }) => {
  const api = window.electronAPI?.mcp;
  const [tab, setTab] = useState<Tab>('overview');
  const [logs, setLogs] = useState<Log[]>([]);
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState('');
  const [openTool, setOpenTool] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ title: string; text: string; uri?: string } | null>(null);
  const [promptSel, setPromptSel] = useState<string | null>(null);
  const [promptArgs, setPromptArgs] = useState('');
  const [watch, setWatch] = useState<string | null>(null);

  const showResource = useCallback(async (uri: string) => { const r = await api?.readResource(s.id, uri); setPreview({ title: uri, uri, text: r?.ok ? (r.text ?? '') : (r?.error ?? '') }); }, [api, s.id]);
  // Canlı izleme: sunucu kaynak değişti derse içerik yenilenir; panel kapanınca abonelik bırakılır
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
  useEffect(() => { if (tab === 'log') void loadLogs(); }, [tab, s.state, s.tools.length, loadLogs]);
  const setOption = async (key: 'allowPrivateNetwork' | 'elicitation' | 'sampling', v: boolean) => { setBusy(true); try { await api?.setOption(s.id, key, v); } finally { setBusy(false); } };

  const tools = useMemo(() => {
    const n = q.trim().toLowerCase();
    return n ? s.tools.filter((x) => `${x.name} ${x.title} ${x.description}`.toLowerCase().includes(n)) : s.tools;
  }, [s.tools, q]);
  const counts: Record<Tab, number | null> = { overview: null, tools: s.tools.length, resources: s.resources.length + s.templates.length, prompts: s.prompts.length, security: null, log: null };
  const stateKey = s.disabled ? 'disabled' : s.state;
  const user = s.source === 'user';
  const authText = s.signedIn ? 'mxSecAuthIn' : s.state === 'auth' ? 'mxSecAuthNeeded' : s.authHeader ? 'mxSecAuthHeader' : s.oauth ? 'mxSecAuthNeeded' : 'mxSecAuthNone';
  const stats: { key: string; n: number; go: Tab }[] = [
    { key: 'mxStatTools', n: s.tools.length, go: 'tools' },
    { key: 'mxStatResources', n: s.resources.length, go: 'resources' },
    { key: 'mxStatTemplates', n: s.templates.length, go: 'resources' },
    { key: 'mxStatPrompts', n: s.prompts.length, go: 'prompts' }
  ];

  return (
    <div className="mx-detail">
      <div role="tablist" className="mx-tabs flex gap-0.5 overflow-x-auto border-b border-nv-border px-2">
        {TABS.map((x) => (
          <button key={x.id} role="tab" aria-selected={tab === x.id} data-active={tab === x.id} onClick={() => setTab(x.id)} className="cn-tab motion-press relative h-9 shrink-0 px-3 text-[12px] text-zinc-400 hover:text-zinc-100 whitespace-nowrap">
            {tk(x.key)}{counts[x.id] ? <span className="ms-1.5 text-[10.5px] tabular-nums text-zinc-500">{counts[x.id]}</span> : null}
          </button>
        ))}
      </div>

      <div key={tab} role="tabpanel" className="cn-pane px-4 py-3">
        {tab === 'overview' && (
          <>
            <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {stats.map((x, i) => (
                <button key={x.key} type="button" onClick={() => setTab(x.go)} className="mx-stat motion-press aw-in rounded-lg border border-nv-border bg-nv-editor/50 px-3 py-2 text-start" style={idx(i)}>
                  <div className="text-[20px] leading-none tabular-nums text-zinc-100">{x.n}</div>
                  <div className="mt-1 text-[11px] text-zinc-500">{tk(x.key)}</div>
                </button>
              ))}
            </div>
            <div className="grid gap-x-6 gap-y-3 md:grid-cols-2">
              <Row i={4} label={tk('mxLblStatus')} dot={stateKey === 'disabled' ? 'stopped' : s.state} value={s.disabled ? tk('mcpDisabled') : tk(`mcpState_${s.state}`)} hint={tk(`mxSt_${stateKey}`)} />
              <Row i={5} label={tk('mxLblTransport')} value={s.transport.toUpperCase()} hint={tk(`mxTr_${s.transport}`)} />
              <Row i={6} label={tk('mxLblSource')} value={user ? tk('mcpSrcUser') : tk('mcpSrcWs')} hint={tk(`mxSrc_${s.source}`)} />
              <Row i={7} label={tk('mxLblTarget')} value={<code className="break-all text-[12px]">{s.target}</code>} />
              <Row i={8} label={tk('mxLblServer')} value={s.info ? `${s.info.name} ${s.info.version}` : undefined} />
              <Row i={9} label={tk('mxLblProtocol')} value={s.info?.protocol || undefined} hint={s.info?.protocol ? tk('mxProtoHint') : undefined} />
              {(s.attempt > 0 || s.state === 'error') && <Row i={10} label={tk('mxLblRetry')} value={`${s.attempt}/5`} hint={tk('mxRetryHint')} />}
              {s.state === 'starting' && s.stage && <Row i={10} label={tk('mxLblStage')} value={tk(`mxStage_${s.stage}`)} />}
            </div>
            {s.state === 'error' && s.error && <p className="mt-3 break-words rounded-md border border-rose-400/30 bg-rose-500/[0.07] px-3 py-2 text-[11.5px] text-rose-200 select-text">{s.error}</p>}
            {s.info?.instructions && (
              <div className="mt-3">
                <Row i={11} label={tk('mxLblInstr')} hint={tk('mxInstrHint')} value={<span className="whitespace-pre-wrap text-[12px] text-zinc-300">{s.info.instructions}</span>} />
              </div>
            )}
          </>
        )}

        {tab === 'tools' && (
          <>
            <Intro text={tk('mxToolsIntro')} />
            {s.tools.length === 0 ? <p className="text-[12px] text-zinc-500">{tk('mxToolEmpty')}</p> : (
              <>
                <label className="settings-search relative mb-3 flex h-8 items-center gap-2 rounded-full border border-nv-border bg-nv-editor/50 px-3 focus-within:border-indigo-400">
                  <Search size={13} className="shrink-0 text-zinc-500" aria-hidden />
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={tk('mxToolSearch')} aria-label={tk('mxToolSearch')} className="min-w-0 flex-1 bg-transparent text-[12px] text-zinc-200 outline-none placeholder:text-zinc-600" />
                </label>
                {tools.length === 0 && <p className="text-[12px] text-zinc-500">{tk('mxToolNoMatch')}</p>}
                <div className="space-y-1.5">
                  {tools.map((x, i) => {
                    const open = openTool === x.name;
                    const kind = x.destructive ? 'destructive' : x.readOnly ? 'read' : 'ask';
                    return (
                      <div key={x.name} className="mx-tool aw-in rounded-lg border border-nv-border bg-nv-editor/40" style={idx(i)} data-open={open ? '' : undefined}>
                        <button type="button" aria-expanded={open} onClick={() => setOpenTool(open ? null : x.name)} className="motion-press flex w-full items-start gap-2 px-3 py-2 text-start">
                          <span className="mx-kind mt-1" data-kind={kind} aria-hidden />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[12.5px] text-zinc-100">{x.title || x.name}</span>
                            {!open && <span className="mt-0.5 block line-clamp-1 text-[11.5px] text-zinc-500">{x.description || tk('mxToolNoDesc')}</span>}
                          </span>
                          <span className="mx-badge" data-kind={x.blocked ? 'destructive' : kind}>{x.blocked ? tk('mxBadgeBlocked') : kind === 'destructive' ? tk('mxBadgeDestructive') : kind === 'read' ? tk('mxBadgeRead') : tk('mxBadgeAsk')}</span>
                          <ChevronDown size={13} className="mx-chev mt-0.5 shrink-0 text-zinc-500" aria-hidden />
                        </button>
                        <div className="rail-collapse" data-open={open} inert={!open}>
                          <div className="border-t border-nv-border px-3 py-2.5">
                            <p className="select-text whitespace-pre-wrap text-[12px] leading-relaxed text-zinc-300">{x.description || tk('mxToolNoDesc')}</p>
                            <p className="mt-2 text-[11.5px] leading-relaxed text-zinc-500">{kind === 'destructive' ? tk('mxToolDestructive') : kind === 'read' ? tk('mxToolRead') : tk('mxToolAsk')}</p>
                            {x.blocked && <p className="mt-2 text-[11.5px] leading-relaxed text-zinc-400">{tk('mxToolBlockedNote')}</p>}
                            <button type="button" className="mt-2 inline-flex h-7 items-center rounded-md border border-nv-border px-2.5 text-[11.5px] text-zinc-300 hover:bg-nv-hover" onClick={() => void api?.setToolBlocked(s.name, x.name, !x.blocked)}>{x.blocked ? tk('mxToolUnblock') : tk('mxToolBlock')}</button>
                            <p className="mt-2 text-[11px] text-zinc-500">{tk('mxToolId')}: <code className="select-text text-zinc-400">{x.name}</code></p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </>
        )}

        {tab === 'resources' && (
          <>
            <Intro text={tk('mxResIntro')} />
            {s.resources.length === 0 && s.templates.length === 0 && <p className="text-[12px] text-zinc-500">{tk('mxResEmpty')}</p>}
            {s.resources.length > 0 && (
              <div className="space-y-1.5">
                {s.resources.slice(0, 40).map((r, i) => (
                  <button key={r.uri} type="button" onClick={() => void showResource(r.uri)} className="mx-tool motion-press aw-in block w-full rounded-lg border border-nv-border bg-nv-editor/40 px-3 py-2 text-start" style={idx(i)} data-open={preview?.uri === r.uri ? '' : undefined}>
                    <span className="block truncate text-[12.5px] text-zinc-100">{r.name}</span>
                    <span className="mt-0.5 block truncate font-mono text-[11px] text-zinc-500" title={r.uri}>{r.uri}</span>
                    {r.description && <span className="mt-0.5 block line-clamp-2 text-[11.5px] text-zinc-500">{r.description}</span>}
                    {r.mimeType && <span className="mt-1 block text-[10.5px] text-zinc-600">{tk('mxResType')}: {r.mimeType}</span>}
                  </button>
                ))}
              </div>
            )}
            {s.templates.length > 0 && (
              <div className="mt-3">
                <div className="mb-1 text-[11px] uppercase tracking-wider text-zinc-500">{tk('mcpTplTitle')}</div>
                <p className="mb-2 text-[11.5px] text-zinc-500">{tk('mxResTplHint')}</p>
                {s.templates.slice(0, 20).map((x) => <TemplateRow key={x.uriTemplate} tpl={x.uriTemplate} name={x.name} desc={x.description} onRead={(uri) => void showResource(uri)} />)}
              </div>
            )}
          </>
        )}

        {tab === 'prompts' && (
          <>
            <Intro text={tk('mxPromptIntro')} />
            {s.prompts.length === 0 && <p className="text-[12px] text-zinc-500">{tk('mxPromptEmpty')}</p>}
            <div className="space-y-1.5">
              {s.prompts.map((p, i) => {
                const open = promptSel === p.name;
                return (
                  <div key={p.name} className="mx-tool aw-in rounded-lg border border-nv-border bg-nv-editor/40" style={idx(i)} data-open={open ? '' : undefined}>
                    <button type="button" aria-expanded={open} onClick={() => { setPromptSel(open ? null : p.name); setPromptArgs(p.arguments.map((a) => `${a.name}=`).join('\n')); }} className="motion-press flex w-full items-start gap-2 px-3 py-2 text-start">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12.5px] text-zinc-100">{p.title || p.name}</span>
                        {p.description && <span className="mt-0.5 block line-clamp-2 text-[11.5px] text-zinc-500">{p.description}</span>}
                      </span>
                      <ChevronDown size={13} className="mx-chev mt-0.5 shrink-0 text-zinc-500" aria-hidden />
                    </button>
                    <div className="rail-collapse" data-open={open} inert={!open}>
                      <div className="border-t border-nv-border px-3 py-2.5">
                        {p.arguments.length === 0 ? <p className="text-[11.5px] text-zinc-500">{tk('mxArgNone')}</p> : (
                          <>
                            <ul className="mb-2 space-y-1">
                              {p.arguments.map((a) => (
                                <li key={a.name} className="text-[11.5px] text-zinc-400"><code className="text-zinc-200">{a.name}</code> <span className="text-zinc-600">· {a.required ? tk('mxArgRequired') : tk('mxArgOptional')}</span>{a.description ? ` — ${a.description}` : ''}</li>
                              ))}
                            </ul>
                            <textarea value={promptArgs} onChange={(e) => setPromptArgs(e.target.value)} aria-label={tk('mcpArgHint')} placeholder={tk('mcpArgHint')} spellCheck={false} className="h-16 w-full select-text rounded-md border border-nv-border bg-nv-editor/70 p-2 font-mono text-[11.5px] text-zinc-300 outline-none focus:border-indigo-400" />
                          </>
                        )}
                        <button type="button" className={`${chip} mt-2`} onClick={() => void showPrompt(p.name)}>{tk('mcpOpen')}</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {tab === 'security' && (
          <>
            <Intro text={tk('mxSecIntro')} />
            <div className="space-y-3">
              <Row i={0} label={tk('mxSecTrust')} dot={s.trusted ? 'ready' : 'auth'} value={s.trusted ? tk('mxSecOn') : tk('mxSecOff')} hint={s.trusted ? tk('mxSecTrustOn') : tk('mxSecTrustOff')} />
              <Row i={1} label={tk('mxSecAuth')} dot={s.signedIn || s.authHeader ? 'ready' : s.oauth ? 'auth' : 'stopped'} value={s.oauth ? 'OAuth' : s.authHeader ? 'Authorization' : '—'} hint={tk(authText)} />
              <Option i={2} label={tk('mcpSampling')} on={!!s.sampling} hint={tk('mxSecSamplingHint')} locked={!user} disabled={busy} onChange={(v) => void setOption('sampling', v)} />
              <Option i={3} label={tk('mcpElicitation')} on={!!s.elicitation} hint={tk('mxSecElicHint')} locked={!user} disabled={busy} onChange={(v) => void setOption('elicitation', v)} />
              {s.transport !== 'stdio' && <Option i={4} label={tk('mcpPrivNet')} on={!!s.allowPrivate} hint={tk('mxSecPrivHint')} locked={!user} disabled={busy} onChange={(v) => void setOption('allowPrivateNetwork', v)} />}
              <Row i={5} label={tk('mxSecFlow')} value={s.transport === 'stdio' ? "stdio" : s.target} hint={s.transport === 'stdio' ? tk('mxSecFlowStdio') : tk('mxSecFlowHttp')} />
              {s.sse && <Row i={6} label="SSE" value="SSE" hint={tk('mxSecSse')} />}
              {s.canSubscribe && <Row i={7} label={tk('mcpWatch')} value={tk('mxSecOn')} hint={tk('mxSecLive')} />}
            </div>
          </>
        )}

        {tab === 'log' && (
          <>
            <div className="mb-2 flex items-start gap-2">
              <Intro text={tk('mxLogIntro')} />
              <button type="button" className={`${chip} ms-auto shrink-0`} onClick={() => void loadLogs()}>{tk('mxLogRefresh')}</button>
            </div>
            <pre className="max-h-56 overflow-auto whitespace-pre-wrap break-words rounded-md bg-nv-editor/70 p-2 text-[11px] leading-relaxed text-zinc-400 select-text">
              {logs.length ? logs.slice(-60).map((l) => `${new Date(l.t).toLocaleTimeString()} ${l.k}: ${l.m}`).join('\n') : tk('mcpNoLogs')}
            </pre>
          </>
        )}

        {preview && (tab === 'resources' || tab === 'prompts') && (
          <div className="settings-pane mt-3">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <div className="min-w-0 flex-1 truncate text-[11px] text-zinc-500" title={preview.title}>{preview.title}</div>
              {s.canSubscribe && preview.uri && (
                <button type="button" className={chip} aria-pressed={watch === preview.uri} onClick={() => void toggleWatch(preview.uri!)}>{watch === preview.uri ? tk('mcpWatching') : tk('mcpWatch')}</button>
              )}
              <button type="button" className={chip} onClick={() => window.dispatchEvent(new CustomEvent('nova:open-text', { detail: { name: preview.title.split(/[\\/]/).filter(Boolean).pop() || 'resource.txt', text: preview.text } }))}>{tk('mcpOpenEditor')}</button>
            </div>
            <pre className="max-h-40 overflow-auto whitespace-pre-wrap break-words rounded-md bg-nv-editor/70 p-2 text-[11px] leading-relaxed text-zinc-300 select-text">{preview.text}</pre>
          </div>
        )}
      </div>
    </div>
  );
};
