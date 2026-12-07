import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Bot, Maximize2, Minimize2, PanelLeft, PanelRight, Play, PlugZap, RotateCw, ShieldCheck, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAgentWin';
import { useSettingValue } from '../services/SettingsContext';
import { getMcpServers, refreshMcp, subscribeMcp, mcpAvailable } from '../services/mcpStore';

interface Props {
  /** Ajan sohbeti (AIAssistant); pencere yalnız çerçeve ve yan bilgi şeridini sağlar. */
  children: ReactNode;
  onClose: () => void;
  /** Yan panele al: pencere kapanır, sağ panelde açılır. */
  onDock: () => void;
  onOpenMcp: () => void;
}

const MAX_KEY = 'nova.agentWin.max';
const DOT = { ready: 'bg-emerald-500', starting: 'bg-amber-400', auth: 'bg-amber-400', error: 'bg-rose-500', stopped: 'bg-zinc-600' } as const;

/**
 * VS Code "Agents" penceresi gibi başlıktaki düğmeden açılan, yaylanarak beliren yüzen pencere.
 * Soldaki şerit model, otonomi ve MCP sunucularını gösterir; dar ekranda şerit çekmece olur, pencere tam ekran kâğıda dönüşür.
 * Sohbet motoru ve oturumlar AIAssistant'tadır (aynı depo): pencere yalnız çerçevedir.
 */
export function AgentWindow({ children, onClose: onCloseNow, onDock, onOpenMcp }: Props) {
  const [closing, setClosing] = useState(false);
  const timer = useRef<number>(0);
  const close = (after?: () => void) => {
    if (closing) return;
    setClosing(true);
    timer.current = window.setTimeout(() => { onCloseNow(); after?.(); }, 150);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);
  // Başlığın sürükleme bölgesi işletim sistemi düzeyindedir; pencere açıkken kapatılır (bkz. palet)
  useEffect(() => {
    document.documentElement.setAttribute('data-overlay-open', '');
    return () => document.documentElement.removeAttribute('data-overlay-open');
  }, []);

  const [max, setMax] = useState(() => { try { return localStorage.getItem(MAX_KEY) === '1'; } catch { return false; } });
  const toggleMax = () => setMax((m) => { const v = !m; try { localStorage.setItem(MAX_KEY, v ? '1' : '0'); } catch { /* depolama kapalı */ } return v; });
  const [rail, setRail] = useState(() => typeof window === 'undefined' || window.innerWidth >= 900);

  const servers = useSyncExternalStore(subscribeMcp, getMcpServers, getMcpServers);
  const model = String(useSettingValue('aiAgentModel') || '');
  const autonomy = String(useSettingValue('aiAgentAutonomy') || 'ask');
  const autoLabel = autonomy === 'auto' ? t('agentWinAutoAuto') : autonomy === 'edits' ? t('agentWinAutoEdits') : t('agentWinAutoAsk');

  const runServer = (id: string, state: string) => {
    const api = window.electronAPI?.mcp;
    if (!api) return;
    void (state === 'error' || state === 'ready' ? api.restart(id) : api.start(id)).then(() => refreshMcp()).catch(() => undefined);
  };

  const iconBtn = 'size-7 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press';

  return (
    <div className="aw-backdrop fixed inset-0 z-[205] app-no-drag pointer-events-none" data-closing={closing}>
      <div
        role="dialog"
        aria-modal="false"
        aria-label={t('agentWinTitle')}
        data-max={max}
        onMouseDown={(e) => e.stopPropagation()}
        onKeyDown={(e) => { if (e.key === 'Escape' && !e.defaultPrevented && (e.target as HTMLElement).tagName !== 'TEXTAREA') { e.stopPropagation(); close(); } }}
        className="aw-panel @container float-card pointer-events-auto absolute flex flex-col rounded-[var(--r-lg)] border border-nv-border bg-nv-side overflow-hidden text-[13px] text-zinc-200"
      >
        <div className="flex items-center gap-1 h-10 px-1.5 shrink-0 border-b border-white/[0.08]">
          <button type="button" onClick={() => setRail((r) => !r)} title={t('agentWinRail')} aria-label={t('agentWinRail')} aria-pressed={rail} className={iconBtn}><PanelLeft size={15} /></button>
          <Bot size={15} className="text-indigo-300 ms-1 shrink-0" />
          <span className="font-medium text-zinc-100 truncate min-w-0 ms-1">{t('agentWinTitle')}</span>
          <span className="flex-1" />
          <button type="button" onClick={() => close(onDock)} title={t('agentWinDock')} aria-label={t('agentWinDock')} className={iconBtn}><PanelRight size={15} /></button>
          <button type="button" onClick={toggleMax} title={max ? t('agentWinRestore') : t('agentWinMaximize')} aria-label={max ? t('agentWinRestore') : t('agentWinMaximize')} className={`${iconBtn} aw-max-btn`}>{max ? <Minimize2 size={14} /> : <Maximize2 size={14} />}</button>
          <button type="button" onClick={() => close()} title={t('layoutClose')} aria-label={t('layoutClose')} className={iconBtn}><X size={16} /></button>
        </div>

        <div className="relative flex flex-1 min-h-0">
          {rail && <div className="aw-scrim @3xl:hidden absolute inset-0 z-10 bg-black/30 animate-fade-in" onClick={() => setRail(false)} aria-hidden />}
          <aside
            aria-label={t('agentWinAgent')}
            data-open={rail}
            className="aw-rail absolute inset-y-0 start-0 z-20 @3xl:static @3xl:z-auto w-[min(260px,85%)] @3xl:w-60 shrink-0 flex flex-col gap-3 overflow-y-auto p-3 border-e border-white/[0.08] bg-nv-side"
          >
            <section className="aw-in" style={{ '--i': 0 } as React.CSSProperties}>
              <div className="text-[11px] uppercase tracking-wide text-zinc-500 mb-1.5">{t('agentWinAgent')}</div>
              <dl className="space-y-1.5 text-[12px]">
                <div><dt className="text-zinc-500">{t('agentWinModel')}</dt><dd className="truncate text-zinc-200" title={model}>{model || '—'}</dd></div>
                <div><dt className="text-zinc-500">{t('agentWinAutonomy')}</dt><dd className="text-zinc-200">{autoLabel}</dd></div>
              </dl>
              <p className="mt-2 flex items-start gap-1.5 text-[11px] text-zinc-500"><ShieldCheck size={12} className="mt-0.5 shrink-0 text-emerald-400" />{t('agentWinLocal')}</p>
            </section>

            <section className="aw-in" style={{ '--i': 1 } as React.CSSProperties}>
              <div className="text-[11px] uppercase tracking-wide text-zinc-500 mb-1.5 flex items-center gap-1.5"><PlugZap size={12} />{t('agentWinMcp')}</div>
              {(!mcpAvailable() || servers.length === 0) && <div className="text-[12px] text-zinc-500">{t('agentWinMcpNone')}</div>}
              <ul className="space-y-0.5">
                {servers.map((s, i) => (
                  <li key={s.id} className="aw-in flex items-center gap-2 h-8 px-1.5 rounded-md hover:bg-white/[0.06]" style={{ '--i': i + 2 } as React.CSSProperties}>
                    <span className={`size-2 rounded-full shrink-0 ${DOT[s.state] ?? DOT.stopped}`} aria-hidden />
                    <span className="truncate min-w-0 flex-1" title={s.error || s.name}>{s.name}</span>
                    {s.state === 'ready' && <span className="text-[11px] text-zinc-500 shrink-0">{t('agentWinTools').replace('{n}', String(s.tools.length))}</span>}
                    {!s.disabled && s.trusted && s.state !== 'starting' && (
                      <button type="button" onClick={() => runServer(s.id, s.state)} title={s.state === 'stopped' ? t('agentWinStart') : t('agentWinRestart')} aria-label={s.state === 'stopped' ? t('agentWinStart') : t('agentWinRestart')} className="size-6 shrink-0 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press">
                        {s.state === 'stopped' ? <Play size={12} /> : <RotateCw size={12} />}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
              <button type="button" onClick={() => { close(onOpenMcp); }} className="mt-2 w-full h-8 rounded-md border border-white/[0.1] text-[12px] text-zinc-300 hover:bg-white/[0.06] motion-press">{t('agentWinMcpManage')}</button>
            </section>
          </aside>

          <div className="aw-main flex-1 min-w-0 min-h-0 flex flex-col">{children}</div>
        </div>
      </div>
    </div>
  );
}
