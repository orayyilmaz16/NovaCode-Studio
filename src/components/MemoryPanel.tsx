import React, { useEffect, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextDev';

// Ayarlar > Hakkında: uygulamanın bellek kullanımı süreç türüne göre (PF2). Yalnız bu cihazda ölçülür; ağa bir şey gitmez.
type Mem = { items: { type: string; count: number; mb: number }[]; totalMb: number; high: boolean };

export const MemoryPanel: React.FC = () => {
  const [mem, setMem] = useState<Mem | null>(null);
  useEffect(() => {
    const api = window.electronAPI?.memoryUsage;
    if (!api) return;
    let alive = true;
    const tick = () => { void api().then((r) => { if (alive && r) setMem(r); }).catch(() => undefined); };
    tick();
    const id = window.setInterval(tick, 5000);
    return () => { alive = false; window.clearInterval(id); };
  }, []);
  if (!mem) return null;
  return (
    <section className="rounded-lg border border-nv-border bg-nv-side/40 px-4 py-3" aria-labelledby="mem-title">
      <h3 id="mem-title" className="text-[13px] text-zinc-100">{t('memTitle')}</h3>
      <p className="mt-1 text-[12px] text-zinc-300">{t('memTotal').replace('{mb}', String(mem.totalMb))}</p>
      {mem.high && <p role="status" className="mt-1 text-[12px] text-amber-300">{t('memHigh')}</p>}
      <ul className="mt-2 text-[12px] text-zinc-400 space-y-0.5">
        {mem.items.map((i) => <li key={i.type}>{i.type} ×{i.count}: {i.mb} MB</li>)}
      </ul>
    </section>
  );
};
