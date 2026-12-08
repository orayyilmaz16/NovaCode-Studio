import { useCallback, useEffect, useRef, useState } from 'react';
import { Network, Settings } from 'lucide-react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextAgentWin';

// Ajan penceresi üst çubuğu: uzak (SSH) bağlantı durumu. YALNIZ OKUNUR özet (ad + bağlı mı; sunucu adresi/kullanıcı/anahtar gelmez,
// bkz. electron/remote/ssh.cjs `ssh:statusAgent`). Bağlanma, parola ve sunucu parmak izi onayı ana pencerede kalır ("Bağlantıları yönet…").
type Status = { available: boolean; hosts: { id: string; name: string; connected: boolean }[]; active: { hostId: string } | null };

export function AgentRemote({ onManage, rootPath }: { onManage: () => void; rootPath: string }) {
  const aw = typeof window !== 'undefined' ? window.electronAPI?.agentWin : undefined;
  const [st, setSt] = useState<Status | null>(null);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  const load = useCallback(() => {
    if (!aw?.remoteStatus) return;
    void aw.remoteStatus().then((r) => {
      if (r?.success) setSt({ available: r.available === true, hosts: r.hosts ?? [], active: r.active ?? null });
    }).catch(() => undefined);
  }, [aw]);

  // Açılışta, pencere odaklanınca, klasör değişince ve menü açıkken 4 sn'de bir tazelenir (gizliyken yoklama yok)
  useEffect(() => { load(); }, [load, rootPath]);
  useEffect(() => {
    window.addEventListener('focus', load);
    return () => window.removeEventListener('focus', load);
  }, [load]);
  useEffect(() => {
    if (!open) return;
    load();
    const iv = window.setInterval(() => { if (document.visibilityState === 'visible') load(); }, 4000);
    const onDown = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey, true);
    return () => { window.clearInterval(iv); document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey, true); };
  }, [open, load]);

  // Eski (yeniden başlatılmamış) önyükleme betiğinde durum kanalı yoktur: düğme yine görünür, yalnız durum 'Yerel' kalır
  const active = st?.active ? st.hosts.find((h) => h.id === st.active?.hostId) : undefined;
  const live = !!st?.active;
  const label = active?.name || (live ? t('agentWinRemoteActive') : t('agentWinRemoteLocal'));
  return (
    <div ref={box} className="relative app-no-drag shrink-0">
      <button
        type="button" onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open} title={t('agentWinRemote')} aria-label={t('agentWinRemote')}
        className="h-7 max-w-[11rem] px-2 flex items-center gap-1.5 rounded text-[12.5px] text-zinc-300 hover:bg-white/10 hover:text-zinc-100 aria-expanded:bg-white/[0.08] motion-press"
      >
        <Network size={14} className="shrink-0" />
        <span className={`size-1.5 rounded-full shrink-0 ${live ? 'bg-emerald-500' : 'bg-zinc-600'}`} aria-hidden />
        <span className="truncate hidden @2xl:inline">{label}</span>
      </button>
      {open && (
        <div role="menu" aria-label={t('agentWinRemote')} className="float-card absolute end-0 top-full mt-1 z-50 w-64 rounded-[var(--r-lg)] border border-nv-border bg-nv-side py-1 text-[12.5px]">
          <div className="px-3 py-1 text-[11px] uppercase tracking-wide text-zinc-500">{t('agentWinRemote')}</div>
          {!aw?.remoteStatus && <p className="px-3 py-1.5 text-[12px] text-amber-300">{t('agentWinRemoteUnavail')}</p>}
          {st && !st.available && <p className="px-3 py-1.5 text-[12px] text-amber-300">{t('agentWinRemoteUnavail')}</p>}
          {st && st.available && st.hosts.length === 0 && <p className="px-3 py-1.5 text-[12px] text-zinc-500">{t('agentWinRemoteNone')}</p>}
          <ul>
            {(st?.hosts ?? []).map((h) => {
              const isActive = st?.active?.hostId === h.id;
              return (
                <li key={h.id} role="menuitem" className="flex items-center gap-2 px-3 h-7 text-zinc-200">
                  <span className={`size-2 rounded-full shrink-0 ${h.connected ? 'bg-emerald-500' : 'bg-zinc-600'}`} aria-hidden />
                  <span className="truncate min-w-0 flex-1" title={h.name}>{h.name}</span>
                  <span className="shrink-0 text-[11px] text-zinc-500">{isActive ? t('agentWinRemoteActive') : h.connected ? t('agentWinRemoteConnected') : t('agentWinRemoteIdle')}</span>
                </li>
              );
            })}
          </ul>
          <p className="px-3 py-1.5 text-[11px] leading-snug text-zinc-500 border-t border-white/[0.08] mt-1">{t('agentWinRemoteHint')}</p>
          <button type="button" role="menuitem" onClick={() => { setOpen(false); onManage(); }} className="w-full h-8 flex items-center gap-2 px-3 text-start text-zinc-100 hover:bg-white/[0.06] motion-press"><Settings size={13} className="text-zinc-500" />{t('agentWinRemoteManage')}</button>
        </div>
      )}
    </div>
  );
}
