import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { SidebarSection } from './SidebarSection';
import { Activity, ChevronRight, CircleAlert, Eye, LogIn, Play, RotateCw, ScrollText, Settings, ShieldAlert, ShieldCheck, Square, Wrench } from 'lucide-react';
import { t, type TextKey } from '../i18n/uiText';
import '../i18n/uiTextMcp';
import '../i18n/uiTextMcpDetail'; // rozet etiketleri (salt okunur / geri alınamaz)
import '../i18n/uiTextMcpDx'; // hata nedeni ve bilgi etiketleri
import '../i18n/uiTextAi'; // "{n} araç"
import type { McpHostStatus, McpServerInfo } from '../types';
import { mcpDotState, quickAction, summarize, type McpQuick } from '../services/mcpSummary';
import { diagnoseMcp, safeTarget, toolStats, type McpDiagnosis } from '../services/mcpDiagnose';
import { McpBrandMark } from './McpBrandMark';
import { getMcpServers, refreshMcp, subscribeMcp } from '../services/mcpStore';

const tk = (key: string) => t(key as TextKey);
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_m, k: string) => String(v[k] ?? ''));

const ICON: Record<Exclude<McpQuick, 'none'>, React.ReactNode> = {
  trust: <ShieldCheck size={13} />, start: <Play size={12} />, stop: <Square size={11} />, login: <LogIn size={13} />
};
const LABEL: Record<Exclude<McpQuick, 'none'>, string> = { trust: 'mcpTrust', start: 'mcpStart', stop: 'mcpStop', login: 'mcpLogin' };

const KEY_STAGE: Record<string, string> = { input: 'mcpStageInput', connect: 'mcpStageConnect', tools: 'mcpStageTools' };
const LVL_TXT: Record<McpDiagnosis['level'], string> = { ok: 'text-zinc-500', info: 'text-zinc-500', warn: 'text-amber-300', error: 'text-rose-300' };

/** Satırın ikinci satırı: hazırsa araç sayısı, bağlanıyorsa aşama, sorun varsa kısa neden başlığı. */
function subline(s: McpServerInfo, dx: McpDiagnosis): string {
  if (dx.cause === 'none') return fill(tk('aiPickTools'), { n: s.tools.length });
  if (dx.cause === 'starting') return tk(KEY_STAGE[s.stage || ''] || 'mcpState_starting');
  if (dx.cause === 'disabled') return tk('mcpDisabled');
  if (dx.cause === 'untrusted') return tk('mcpUntrusted');
  return tk(s.disabled ? 'mcpDisabled' : `mcpState_${s.state === 'ready' ? 'auth' : s.state}`);
}

const Info: React.FC<{ k: string; children: React.ReactNode; mono?: boolean; title?: string }> = ({ k, children, mono, title }) => (
  <>
    <dt className="text-zinc-500 whitespace-nowrap">{tk(k)}</dt>
    <dd className={`min-w-0 text-zinc-300 break-words ${mono ? 'font-mono text-[10.5px]' : ''}`} title={title} dir={mono ? 'ltr' : undefined}>{children}</dd>
  </>
);

export const McpRow: React.FC<{ s: McpServerInfo; open: boolean; onToggle: () => void; onError: () => void; onOpenSettings: () => void }> = ({ s, open, onToggle, onError, onOpenSettings }) => {
  const api = window.electronAPI?.mcp;
  const [busy, setBusy] = useState(false);
  const [logs, setLogs] = useState<{ t: number; k: string; m: string }[] | null>(null);
  const [test, setTest] = useState<{ ok: boolean; ms?: number; tools?: number; error?: string } | 'run' | null>(null);
  const [allTools, setAllTools] = useState(false);
  const mounted = useRef(true);
  useEffect(() => () => { mounted.current = false; }, []);
  const act = quickAction(s);
  const dx = diagnoseMcp(s);
  const guard = async (fn: () => Promise<unknown>) => {
    if (!api || busy) return;
    setBusy(true);
    try { await fn(); } catch { onError(); } finally { if (mounted.current) setBusy(false); }
  };
  const run = () => guard(async () => {
    if (!api || act === 'none') return;
    if (act === 'trust') { await api.trust(s.id, true); await api.start(s.id); }
    else if (act === 'start') await api.start(s.id);
    else if (act === 'stop') await api.stop(s.id);
    else if (act === 'login') await api.login(s.id);
  });
  const fix = () => {
    if (dx.fix === 'settings') { onOpenSettings(); return; }
    if (dx.fix === 'trust') { void guard(async () => { await api!.trust(s.id, true); await api!.start(s.id); }); return; }
    if (dx.fix === 'login') { void guard(() => api!.login(s.id)); return; }
    if (dx.fix === 'retry') void guard(() => api!.restart(s.id));
  };
  const loadLogs = async () => {
    if (logs) { setLogs(null); return; }
    try { const l = await api?.logs(s.id); if (mounted.current) setLogs((l || []).slice(-40)); } catch { onError(); }
  };
  const runTest = async () => {
    if (!api) return;
    setTest('run');
    try { const r = await api.test(s.id); if (mounted.current) setTest(r); } catch { if (mounted.current) setTest({ ok: false }); }
  };
  const state = s.disabled ? 'stopped' : mcpDotState(s);
  const stats = toolStats(s.tools);
  const target = safeTarget(s.target, s.transport);
  const authLabel = !s.oauth ? (s.authHeader ? 'mdxAuthToken' : 'mdxAuthNone') : s.signedIn || s.authHeader ? (s.signedIn ? 'mdxAuthIn' : 'mdxAuthToken') : 'mdxAuthOut';
  const tools = allTools ? s.tools : s.tools.slice(0, 12);
  const fixLabel = dx.fix === 'trust' ? 'mcpTrust' : dx.fix === 'login' ? 'mcpLogin' : dx.fix === 'settings' ? 'mdxFixSettings' : 'mdxFixRetry';
  const chip = 'motion-press h-6 px-2 rounded-md border border-nv-border text-[11px] text-zinc-300 hover:bg-nv-hover disabled:opacity-50 inline-flex items-center gap-1';
  return (
    <li className="rounded-md hover:bg-nv-active/60 transition-colors" data-mcp-row={s.id} data-cause={dx.cause}>
      <div className="flex items-center gap-1.5 ps-1.5 pe-1 min-h-10 py-1">
        <button type="button" onClick={onToggle} aria-expanded={open} aria-label={s.name} className="flex flex-1 min-w-0 items-center gap-2 text-start">
          <ChevronRight size={12} className="shrink-0 text-zinc-500 transition-transform" style={{ transform: open ? 'rotate(90deg)' : undefined }} />
          <span className="relative shrink-0">
            <McpBrandMark name={s.name} target={s.target} transport={s.transport} size={20} fallback />
            <span className="mcp-dot absolute -bottom-0.5 -end-0.5 ring-2 ring-nv-side" data-state={state} aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5 min-w-0">
              <span className="truncate text-[12.5px] text-zinc-200">{s.name}</span>
              {s.source === 'workspace' && <span className="shrink-0 text-[9.5px] px-1 rounded bg-zinc-800 text-zinc-400">{tk('mdxSrcWs')}</span>}
            </span>
            <span className={`block truncate text-[10.5px] ${LVL_TXT[dx.level]}`}>{subline(s, dx)}</span>
          </span>
        </button>
        {act !== 'none' && (
          <button type="button" disabled={busy} onClick={() => void run()} title={tk(LABEL[act])} aria-label={`${tk(LABEL[act])}: ${s.name}`} className="icon-btn w-6! h-6! shrink-0 disabled:opacity-50">
            {ICON[act]}
          </button>
        )}
      </div>
      {open && (
        <div className="ps-3 @min-[240px]/sp:ps-4 pe-2 pb-2.5 text-[11px] leading-relaxed animate-fade-in min-w-0 space-y-2">
          {dx.cause !== 'none' && dx.cause !== 'starting' && (
            <div role={dx.level === 'error' ? 'alert' : 'status'} className={`rounded-md border px-2 py-1.5 ${dx.level === 'error' ? 'border-rose-500/30 bg-rose-500/5' : 'border-nv-border bg-nv-editor/40'}`}>
              <div className="flex items-center gap-1 text-zinc-300"><CircleAlert size={12} className={LVL_TXT[dx.level]} />{tk('mdxWhy')}</div>
              <p className="mt-0.5 text-zinc-400">{tk(`mdx_${dx.cause}`)}</p>
              {s.state === 'error' && s.error && (
                <p className="mt-1 font-mono text-[10.5px] text-rose-300/90 break-words" dir="ltr" title={tk('mdxErrorText')}>{s.error}</p>
              )}
              {dx.fix !== 'none' && api && (
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  <button type="button" disabled={busy} onClick={fix} className={chip} data-fix={dx.fix}>{tk(fixLabel)}</button>
                  {s.attempt > 0 && <span className="self-center text-zinc-500">{fill(tk('mdxAttempt'), { n: s.attempt })}</span>}
                </div>
              )}
            </div>
          )}
          <dl className="grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5">
            {s.info && <Info k="mdxServer">{s.info.name}{s.info.version ? ` ${s.info.version}` : ''}{s.info.protocol ? <span className="text-zinc-500"> · MCP {s.info.protocol}</span> : null}</Info>}
            <Info k="mdxTransport">{tk(s.transport === 'stdio' ? 'mdxLocal' : 'mdxRemote')}{s.sse ? ' (SSE)' : ''}</Info>
            <Info k="mdxTarget" mono title={target}><span className="line-clamp-2">{target}</span></Info>
            <Info k="mdxSource">{tk(s.source === 'workspace' ? 'mdxSrcWs' : 'mdxSrcUser')}</Info>
            {s.transport === 'http' && <Info k="mdxAuth">{tk(authLabel)}</Info>}
          </dl>
          {s.state === 'ready' && (
            <div>
              <div className="text-zinc-400">{fill(tk('mdxCaps'), { t: stats.total, r: s.resources.length, p: s.prompts.length })}</div>
              {stats.total > 0 && <div className="text-zinc-500">{fill(tk('mdxToolKinds'), { ro: stats.readOnly, d: stats.destructive })}</div>}
              {(s.sampling || s.elicitation) && (
                <div className="mt-0.5 flex flex-wrap gap-1">
                  {s.sampling && <span className="px-1.5 rounded bg-zinc-800 text-zinc-400">{tk('mdxSampling')}</span>}
                  {s.elicitation && <span className="px-1.5 rounded bg-zinc-800 text-zinc-400">{tk('mdxElicit')}</span>}
                </div>
              )}
              {s.tools.length ? (
                <ul className="mt-1 space-y-px" aria-label={tk('mcpTools')}>
                  {tools.map((x) => (
                    <li key={x.name} className="flex items-center gap-1 min-w-0" title={x.description || x.name}>
                      {x.destructive ? <ShieldAlert size={10} className="shrink-0 text-amber-400" aria-label={tk('mxBadgeDestructive')} /> : x.readOnly ? <Eye size={10} className="shrink-0 text-zinc-500" aria-label={tk('mxBadgeRead')} /> : <Wrench size={10} className="shrink-0 text-zinc-500" aria-hidden />}
                      <span className="font-mono text-zinc-300 truncate" dir="ltr">{x.name}</span>
                      {x.title && x.title !== x.name && <span className="text-zinc-500 truncate">{x.title}</span>}
                    </li>
                  ))}
                  {s.tools.length > 12 && (
                    <li><button type="button" className="text-indigo-300 hover:underline" onClick={() => setAllTools((v) => !v)}>{allTools ? tk('mxDetailClose') : fill(tk('mcpPanelMore'), { n: s.tools.length - 12 })}</button></li>
                  )}
                </ul>
              ) : <div className="text-zinc-500">{tk('mcpPanelNoTools')}</div>}
            </div>
          )}
          {api && (
            <div className="flex flex-wrap items-center gap-1.5">
              {!s.disabled && s.trusted && s.state !== 'stopped' && <button type="button" disabled={busy} onClick={() => void guard(() => api.restart(s.id))} className={chip}><RotateCw size={11} />{tk('mcpRestart')}</button>}
              {s.state === 'ready' && <button type="button" disabled={test === 'run'} onClick={() => void runTest()} className={chip}><Activity size={11} />{tk(test === 'run' ? 'mcpTesting' : 'mcpTest')}</button>}
              <button type="button" onClick={() => void loadLogs()} className={chip} aria-expanded={!!logs}><ScrollText size={11} />{tk(logs ? 'mdxLogHide' : 'mcpLogs')}</button>
            </div>
          )}
          {test && test !== 'run' && (
            <p role="status" className={test.ok ? 'text-emerald-300' : 'text-rose-300'}>
              {test.ok ? fill(tk('mcpTestOk'), { ms: test.ms ?? 0, n: test.tools ?? 0 }) : `${tk('mcpTestFail')}${test.error ? `: ${test.error}` : ''}`}
            </p>
          )}
          {logs && (
            <pre className="max-h-40 overflow-auto rounded-md bg-nv-editor/70 border border-nv-border p-1.5 font-mono text-[10px] leading-snug whitespace-pre-wrap break-words" dir="ltr">
              {logs.length === 0 ? <span className="text-zinc-500">{tk('mcpNoLogs')}</span> : logs.map((l, i) => (
                <div key={i} className={l.k === 'error' ? 'text-rose-300' : l.k === 'stderr' ? 'text-zinc-400' : 'text-zinc-300'}>
                  <span className="text-zinc-600">{new Date(l.t).toLocaleTimeString()} </span>{l.m}
                </div>
              ))}
            </pre>
          )}
        </div>
      )}
    </li>
  );
};

// MCP kenar çubuğu paneli: sunucu durumu, tek tıkla başlat/durdur/güven/giriş, ayrıntı ve ayarlara kısayol.
export const McpPanel: React.FC<{ onOpenSettings: () => void }> = ({ onOpenSettings }) => {
  const api = window.electronAPI?.mcp;
  const host = window.electronAPI?.mcpHost;
  const servers = useSyncExternalStore(subscribeMcp, getMcpServers, getMcpServers);
  const [openId, setOpenId] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [hostSt, setHostSt] = useState<McpHostStatus | null>(null);
  const [spin, setSpin] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { void host?.status().then(setHostSt).catch(() => {}); }, [host]);
  const flash = useCallback(() => { setFailed(true); clearTimeout(timer.current); timer.current = setTimeout(() => setFailed(false), 3000); }, []);
  const refresh = async () => { setSpin(true); await refreshMcp(); setTimeout(() => setSpin(false), 400); };
  const sum = summarize(servers);

  return (
    <div className="h-full flex flex-col">
      <div className="h-9 flex items-center ps-3 @min-[240px]/sp:ps-4 pe-2 shrink-0 min-w-0">
        <span className="flex-1 min-w-0 truncate text-[11px] uppercase tracking-wide text-zinc-400">{t('actMcp')}</span>
        {api && <button type="button" className="icon-btn w-6! h-6!" onClick={() => void refresh()} title={tk('mcpPanelRefresh')} aria-label={tk('mcpPanelRefresh')}><RotateCw size={13} className={spin ? 'animate-spin' : ''} /></button>}
        <button type="button" className="icon-btn w-6! h-6!" onClick={onOpenSettings} title={tk('mcpPanelSettings')} aria-label={tk('mcpPanelSettings')}><Settings size={13} /></button>
      </div>
      {!api ? (
        <p className="px-3 @min-[240px]/sp:px-4 text-[12px] text-zinc-500 break-words">{tk('mcpWebOnly')}</p>
      ) : (
        <div className="flex-1 min-h-0 overflow-y-auto px-2 pb-3">
          {servers.length === 0 ? (
            <div className="mx-2 mt-1 rounded-lg border border-dashed border-nv-border px-3 py-4 text-center">
              <p className="text-[12px] text-zinc-500">{tk('mcpNone')}</p>
              <button type="button" className="motion-press mt-2 h-7 px-3 rounded-md border border-nv-border text-[12px] text-zinc-300" onClick={onOpenSettings}>{tk('mcpPanelAdd')}</button>
            </div>
          ) : (
            <>
              <SidebarSection id="mcp.servers" title={tk('mcpSectionServers')} count={servers.length}>
                <div className="px-2 pb-1 text-[11px] text-zinc-500 break-words" role="status">
                  {fill(tk('mcpPanelSummary'), { r: sum.running, n: sum.total, t: sum.tools })}
                  {sum.attention > 0 && <span className={`block ${sum.level === 'error' ? 'text-rose-300' : 'text-amber-300'}`}>{fill(tk('mcpPanelAttention'), { n: sum.attention })}</span>}
                </div>
                <ul className="space-y-0.5">
                  {servers.map((s) => <McpRow key={s.id} s={s} open={openId === s.id} onToggle={() => setOpenId((v) => (v === s.id ? null : s.id))} onError={flash} onOpenSettings={onOpenSettings} />)}
                </ul>
              </SidebarSection>
            </>
          )}
          {failed && <p role="alert" className="mt-2 px-2 text-[11.5px] text-rose-300">{tk('mcpPanelFailed')}</p>}
          {host && hostSt && (
            <div className="mt-3 mx-1 pt-2 border-t border-nv-border">
              <label className="flex items-center gap-2 px-1 text-[12px] text-zinc-300 cursor-pointer">
                <button
                  type="button"
                  role="switch"
                  aria-checked={hostSt.enabled}
                  aria-label={tk('mcpHostOn')}
                  onClick={async () => { try { setHostSt(await host.enable(!hostSt.enabled)); } catch { flash(); } }}
                  className={`flex items-center box-border w-8 h-[18px] p-0.5 rounded-full shrink-0 transition-colors ${hostSt.enabled ? 'justify-end bg-indigo-500' : 'justify-start bg-zinc-600'}`}
                >
                  <span className="block size-3.5 rounded-full bg-white shadow shrink-0" />
                </button>
                <span className="truncate">{tk('mcpHostOn')}</span>
                <span className="mcp-dot ms-auto" data-state={hostSt.running ? 'ready' : 'stopped'} aria-hidden />
              </label>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
