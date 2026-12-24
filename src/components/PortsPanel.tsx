import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, Network, PanelRight, RefreshCw, Search, ShieldAlert, Square } from 'lucide-react';
import type { PortInfo } from '../types';
import { t } from '../i18n/uiText';
import '../i18n/uiTextDev';
import { filterPorts, portUrl, requestPreviewUrl, samePorts } from '../services/ports';

// Bağlantı noktaları: bu bilgisayarda dinleyen TCP portları (yalnız yerelden okunur, saklanmaz). Panel açıkken 3 sn'de bir
// (pencere görünürken) yenilenir; liste değişmediyse yeniden çizilmez. Süreç sonlandırma satır içi onayla yapılır.
const POLL_MS = 3000;

export const PortsPanel: React.FC = () => {
  const api = window.electronAPI?.ports;
  const [rows, setRows] = useState<PortInfo[] | null>(null);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState<string | null>(null); // "port:pid"
  const [err, setErr] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const alive = useRef(true);
  const inflight = useRef(false);

  const load = useCallback(async () => {
    if (!api || inflight.current) return;
    inflight.current = true;
    setBusy(true);
    try {
      const r = await api.list();
      if (!alive.current) return;
      if (r.success) setRows((prev) => (prev && samePorts(prev, r.ports) ? prev : r.ports));
    } catch { /* bir sonraki yoklamada yeniden denenir */ } finally {
      inflight.current = false;
      if (alive.current) setBusy(false);
    }
  }, [api]);

  useEffect(() => {
    alive.current = true;
    void load();
    const id = window.setInterval(() => { if (!document.hidden) void load(); }, POLL_MS);
    return () => { alive.current = false; window.clearInterval(id); };
  }, [load]);

  const shown = useMemo(() => filterPorts(rows ?? [], q), [rows, q]);

  const kill = async (r: PortInfo) => {
    setConfirm(null);
    const res = await api?.kill(r.pid, r.port);
    setErr(!res?.success && res?.error !== 'gone');
    void load();
  };
  const copy = (r: PortInfo) => {
    const text = `localhost:${r.port}`;
    void navigator.clipboard?.writeText(text).then(() => { setCopied(`${r.port}:${r.pid}`); window.setTimeout(() => setCopied(null), 1200); }).catch(() => {});
  };
  const open = (r: PortInfo) => { void window.electronAPI?.github?.openExternal?.(portUrl(r.port)); };

  if (!api) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-zinc-500 font-sans text-[12px]">
        <Network size={20} className="opacity-60" />
        <span>{t('portsUnavailable')}</span>
      </div>
    );
  }

  const iconBtn = 'size-6 grid place-items-center rounded text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.08] transition-colors duration-(--dur-fast) focus-visible:outline focus-visible:outline-1 focus-visible:outline-indigo-400';

  return (
    <div className="absolute inset-0 flex flex-col font-sans text-[12px] text-zinc-300">
      <div className="flex items-center gap-2 px-3 h-9 shrink-0 border-b border-nv-border">
        <label className="relative flex-1 min-w-0 max-w-sm">
          <Search size={12} className="absolute start-2 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t('portsFilter')}
            aria-label={t('portsFilter')}
            spellCheck={false}
            className="w-full h-6 ps-7 pe-2 rounded bg-white/[0.05] border border-transparent focus:border-indigo-400/60 focus:outline-none placeholder:text-zinc-500 text-[12px]"
          />
        </label>
        <span className="text-[11px] text-zinc-500 tabular-nums">{rows ? shown.length : ''}</span>
        <button type="button" onClick={() => void load()} className={`${iconBtn} ms-auto`} title={t('portsRefresh')} aria-label={t('portsRefresh')}>
          <RefreshCw size={12} className={busy ? 'animate-spin' : ''} />
        </button>
      </div>
      {err && <div role="alert" className="px-3 py-1.5 text-[11.5px] text-amber-200/90 bg-amber-400/10 border-b border-nv-border">{t('portsKillFailed')}</div>}
      <div className="flex-1 min-h-0 overflow-y-auto">
        {rows === null ? null : shown.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center gap-1.5 text-zinc-500 animate-fade-in">
            <Network size={20} className="opacity-60" />
            <span>{rows.length === 0 ? t('portsEmpty') : t('portsNoMatch')}</span>
          </div>
        ) : (
          <table className="w-full text-start border-separate border-spacing-0">
            <thead className="sticky top-0 z-10 bg-nv-side text-[11px] text-zinc-500">
              <tr>
                <th className="font-medium text-start ps-3 py-1.5 w-20">{t('portsColPort')}</th>
                <th className="font-medium text-start py-1.5">{t('portsColProcess')}</th>
                <th className="font-medium text-start py-1.5 hidden @md:table-cell">{t('portsColAddr')}</th>
                <th className="w-32" />
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => {
                const key = `${r.port}:${r.pid}`;
                const asking = confirm === key;
                return (
                  <tr key={key} className="group animate-fade-in hover:bg-white/[0.04] transition-colors duration-(--dur-fast)">
                    <td className="ps-3 py-1 font-mono tabular-nums text-zinc-100">{r.port}</td>
                    <td className="py-1 min-w-0">
                      <span className="truncate inline-block max-w-[16rem] align-middle">{r.name || '—'}</span>
                      <span className="ms-1.5 text-[10.5px] text-zinc-500 tabular-nums">{r.pid || ''}</span>
                      {r.self && <span className="ms-1.5 px-1.5 rounded-full text-[10px] leading-4 bg-indigo-500/20 text-indigo-200">{t('portsSelf')}</span>}
                    </td>
                    <td className="py-1 hidden @md:table-cell">
                      {r.local
                        ? <span className="text-zinc-500">{t('portsLocal')}</span>
                        : <span className="inline-flex items-center gap-1 text-amber-200/90"><ShieldAlert size={11} />{t('portsExposed')}</span>}
                    </td>
                    <td className="py-1 pe-2">
                      <div className="flex items-center justify-end gap-0.5">
                        {asking ? (
                          <span className="inline-flex items-center gap-1 animate-fade-in">
                            <span className="text-[11px] text-zinc-400">{t('portsKillAsk')}</span>
                            <button type="button" onClick={() => void kill(r)} className="h-6 px-2 rounded text-[11px] bg-rose-500/20 text-rose-200 hover:bg-rose-500/30 transition-colors">{t('portsKill')}</button>
                            <button type="button" onClick={() => setConfirm(null)} className="h-6 px-2 rounded text-[11px] text-zinc-300 hover:bg-white/[0.08] transition-colors">{t('portsKillCancel')}</button>
                          </span>
                        ) : (
                          <>
                            <button type="button" onClick={() => requestPreviewUrl(r.port)} className={iconBtn} title={t('portsPreview')} aria-label={`${t('portsPreview')}: ${r.port}`} data-port-preview><PanelRight size={12} /></button>
                            <button type="button" onClick={() => open(r)} className={iconBtn} title={t('portsOpen')} aria-label={t('portsOpen')}><ExternalLink size={12} /></button>
                            <button type="button" onClick={() => copy(r)} className={iconBtn} title={copied === key ? t('portsCopied') : t('portsCopy')} aria-label={t('portsCopy')}>
                              {copied === key ? <Check size={12} className="text-emerald-300" /> : <Copy size={12} />}
                            </button>
                            {!r.self && r.pid > 4 && (
                              <button type="button" onClick={() => setConfirm(key)} className={`${iconBtn} hover:!text-rose-300`} title={t('portsKill')} aria-label={t('portsKill')}><Square size={11} /></button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
