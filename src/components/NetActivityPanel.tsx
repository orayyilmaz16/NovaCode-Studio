import React, { useEffect, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextDev';

// Ayarlar > Hakkında: pencerenin bu oturumda hangi ana bilgisayarlara kaç istek gönderdiği (GV1). Yalnız ana bilgisayar adı ve sayı; bellekte, ağa gitmez.
// Kapsam sınırı arayüzde açıkça yazılır: ana süreçteki Node istekleri (güncelleme, AI sağlayıcı, MCP, git) burada görünmez.
type Net = { total: number; since: number; capped: boolean; hosts: { host: string; count: number; last: number }[] };
const hhmmss = (ms: number) => { const d = new Date(ms); const p = (n: number) => String(n).padStart(2, '0'); return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`; };

export const NetActivityPanel: React.FC = () => {
  const [net, setNet] = useState<Net | null>(null);
  const api = window.electronAPI;
  useEffect(() => {
    const get = window.electronAPI?.netActivity;
    if (!get) return;
    let alive = true;
    const tick = () => { void get().then((r) => { if (alive && r) setNet(r); }).catch(() => undefined); };
    tick();
    const id = window.setInterval(tick, 5000);
    return () => { alive = false; window.clearInterval(id); };
  }, []);
  if (!api?.netActivity || !net) return null;
  return (
    <section className="rounded-lg border border-nv-border bg-nv-side/40 px-4 py-3" aria-labelledby="net-title">
      <h3 id="net-title" className="text-[13px] text-zinc-100">{t('netTitle')}</h3>
      <p className="mt-1 text-[12px] text-zinc-500 leading-relaxed max-w-[560px]">{t('netScope')}</p>
      <p className="mt-2 text-[12px] text-zinc-300">{t('netTotal').replace('{n}', String(net.total)).replace('{time}', hhmmss(net.since))}</p>
      {net.hosts.length === 0
        ? <p className="mt-1 text-[12px] text-zinc-500">{t('netEmpty')}</p>
        : (
          <ul className="mt-2 text-[12px] text-zinc-400 space-y-0.5 max-h-48 overflow-y-auto">
            {net.hosts.map((h) => <li key={h.host} className="flex gap-2"><span className="font-mono text-zinc-300 break-all">{h.host}</span><span className="shrink-0">×{h.count} · {hhmmss(h.last)}</span></li>)}
          </ul>
        )}
      {net.capped && <p className="mt-1 text-[11.5px] text-zinc-500">{t('netCapped')}</p>}
      <button type="button" onClick={() => { void api.netActivityClear().then(() => setNet({ ...net, total: 0, hosts: [], capped: false })); }} className="mt-2.5 h-8 px-3 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[12px] motion-press">{t('netClear')}</button>
    </section>
  );
};
