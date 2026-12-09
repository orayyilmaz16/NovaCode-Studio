import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, Loader2, Waypoints, X } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextDev';
import type { SshTunnel } from '../types';

interface Host { id: string; name: string; connected: boolean }
interface Props {
  onClose: () => void;
  /** SSH bağlantı penceresini açar (bağlı sunucu yokken "SSH…" düğmesi). Verilmezse düğme çıkmaz. */
  onOpenSsh?: () => void;
}

const errText = (code?: string) => (code === 'bad-tunnel' ? t('tnErrBad') : code === 'port-in-use' ? t('tnErrBusy') : code === 'too-many' ? t('tnErrMany') : code === 'not-connected' ? t('tnNeedConn') : t('tnErrFail'));
const num = (v: string) => (v.trim() === '' ? undefined : Number(v));

/**
 * SSH port tüneli penceresi: bağlı bir SSH sunucusundaki portu bu bilgisayarda 127.0.0.1'e açar (yerel yönlendirme).
 * Tünel ana süreçte yaşar (ssh-tunnel.cjs); burada yalnız yönetilir. Veri saklanmaz, yurt dışına/3. partiye gitmez.
 */
export function TunnelDialog({ onClose, onOpenSsh }: Props) {
  const ssh = window.electronAPI?.ssh;
  const [hosts, setHosts] = useState<Host[]>([]);
  const [tunnels, setTunnels] = useState<SshTunnel[]>([]);
  const [hostId, setHostId] = useState('');
  const [remoteHost, setRemoteHost] = useState('127.0.0.1');
  const [remotePort, setRemotePort] = useState('');
  const [localPort, setLocalPort] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [copied, setCopied] = useState('');
  const first = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    if (!ssh?.tunnelList) return;
    const r = await ssh.tunnelList().catch(() => null);
    if (!r?.success) return;
    const connected = (r.hosts ?? []).filter((h) => h.connected);
    setHosts(connected);
    setTunnels(r.tunnels ?? []);
    setHostId((cur) => (connected.some((h) => h.id === cur) ? cur : connected[0]?.id ?? ''));
  }, [ssh]);

  useEffect(() => {
    void load();
    const off = ssh?.onEvent?.((ev) => { if (ev.type === 'disconnected') void load(); });
    return () => { off?.(); };
  }, [ssh, load]);

  useEffect(() => { first.current?.focus(); }, [hosts.length]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    document.addEventListener('keydown', key, true);
    return () => document.removeEventListener('keydown', key, true);
  }, [onClose]);

  const open = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ssh?.tunnelOpen || !hostId || busy) return;
    setBusy(true); setErr('');
    try {
      const r = await ssh.tunnelOpen(hostId, { remoteHost: remoteHost.trim() || undefined, remotePort: Number(remotePort), localPort: num(localPort) });
      if (r.success) { setRemotePort(''); setLocalPort(''); await load(); } else setErr(errText(r.error));
    } catch { setErr(t('tnErrFail')); } finally { setBusy(false); }
  };
  const close = async (id: string) => { await ssh?.tunnelClose?.(id).catch(() => undefined); await load(); };
  const copy = (tn: SshTunnel) => {
    const addr = `127.0.0.1:${tn.localPort}`;
    void navigator.clipboard?.writeText(addr).then(() => { setCopied(tn.id); setTimeout(() => setCopied((c) => (c === tn.id ? '' : c)), 1400); }).catch(() => undefined);
  };

  const FIELD = 'h-8 min-w-0 rounded-md bg-zinc-800 px-2 text-[12px] text-zinc-100 outline-none placeholder:text-zinc-500 focus:bg-zinc-700 transition-colors duration-(--dur-fast)';

  return createPortal(
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/50 p-3" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="tn-title" className="animate-dialog w-[min(440px,100%)] max-h-full overflow-y-auto rounded-xl border border-nv-border bg-nv-editor p-4 text-zinc-300 float-card">
        <div className="flex items-center gap-2">
          <Waypoints size={15} className="shrink-0 text-indigo-300" />
          <h2 id="tn-title" className="flex-1 min-w-0 truncate text-[14px] font-medium text-zinc-100">{t('tnTitle')}</h2>
          <button type="button" onClick={onClose} aria-label={t('wcClose')} title={t('wcClose')} className="size-7 shrink-0 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press"><X size={14} /></button>
        </div>
        <p className="mt-1 text-[11.5px] leading-snug text-zinc-500">{t('tnHint')}</p>

        {hosts.length === 0 ? (
          <div className="mt-3 flex items-center gap-2 rounded-md bg-zinc-800/60 px-3 py-2 text-[12px] text-zinc-300">
            <span className="min-w-0 flex-1">{t('tnNeedConn')}</span>
            {onOpenSsh && <button type="button" onClick={() => { onClose(); onOpenSsh(); }} className="h-7 shrink-0 rounded bg-indigo-500/20 px-2.5 text-[11.5px] text-indigo-100 hover:bg-indigo-500/30 motion-press">SSH…</button>}
          </div>
        ) : (
          <form onSubmit={(e) => void open(e)} className="mt-3 grid grid-cols-2 gap-2">
            <label className="col-span-2 grid gap-1 text-[11px] text-zinc-500">{t('tnServer')}
              <select value={hostId} onChange={(e) => setHostId(e.target.value)} className={FIELD}>{hosts.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}</select>
            </label>
            <label className="grid gap-1 text-[11px] text-zinc-500">{t('tnRemoteHost')}
              <input value={remoteHost} onChange={(e) => setRemoteHost(e.target.value)} maxLength={253} dir="ltr" spellCheck={false} className={FIELD} />
            </label>
            <label className="grid gap-1 text-[11px] text-zinc-500">{t('tnRemotePort')}
              <input ref={first} value={remotePort} onChange={(e) => setRemotePort(e.target.value.replace(/\D/g, '').slice(0, 5))} inputMode="numeric" required dir="ltr" placeholder="8080" className={FIELD} />
            </label>
            <label className="col-span-2 grid gap-1 text-[11px] text-zinc-500">{t('tnLocalPort')}
              <input value={localPort} onChange={(e) => setLocalPort(e.target.value.replace(/\D/g, '').slice(0, 5))} inputMode="numeric" dir="ltr" placeholder="3000" className={FIELD} />
            </label>
            {err && <p role="alert" className="col-span-2 text-[11.5px] text-rose-300">{err}</p>}
            <button type="submit" disabled={busy || !remotePort} className="col-span-2 h-8 inline-flex items-center justify-center gap-1.5 rounded-md bg-indigo-500/25 text-[12px] text-indigo-100 hover:bg-indigo-500/35 disabled:opacity-50 motion-press">
              {busy && <Loader2 size={12} className="animate-spin" />}{t('tnOpen')}
            </button>
          </form>
        )}

        <div className="mt-4 border-t border-zinc-800 pt-3">
          <div className="mb-1 text-[11px] text-zinc-500">{t('tnActive')}</div>
          {tunnels.length === 0 ? <div className="text-[12px] text-zinc-600">{t('tnNone')}</div> : (
            <ul className="grid gap-1">
              {tunnels.map((tn) => (
                <li key={tn.id} className="lp-row flex items-center gap-2 rounded-md bg-zinc-800/50 px-2 py-1.5 min-w-0">
                  <div className="min-w-0 flex-1 text-[12px]" dir="ltr">
                    <div className="truncate text-zinc-100">127.0.0.1:{tn.localPort} <span className="text-zinc-500">→</span> {tn.remoteHost}:{tn.remotePort}</div>
                    <div className="truncate text-[11px] text-zinc-500">{tn.hostName}</div>
                  </div>
                  <button type="button" onClick={() => copy(tn)} title={t('tnCopy')} aria-label={t('tnCopy')} className="size-7 shrink-0 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-zinc-100 motion-press">{copied === tn.id ? <Check size={13} className="text-indigo-300" aria-label={t('tnCopied')} /> : <Copy size={13} />}</button>
                  <button type="button" onClick={() => void close(tn.id)} title={t('tnClose')} aria-label={t('tnClose')} className="size-7 shrink-0 flex items-center justify-center rounded text-zinc-400 hover:bg-white/10 hover:text-rose-300 motion-press"><X size={13} /></button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
