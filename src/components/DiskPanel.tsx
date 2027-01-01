import React, { useEffect, useState } from 'react';
import { t } from '../i18n/uiText';
import '../i18n/uiTextDev';

// Ayarlar > Hakkında: uygulamanın yerel veri klasörlerinin boyutu (PF5). Salt okunur, yalnız bu cihazda ölçülür; yol gösterilmez, silme yok.
type Disk = { items: { key: string; bytes: number; files: number; truncated: boolean }[]; totalBytes: number };

export const formatBytes = (b: number): string => (b >= 1073741824 ? `${(b / 1073741824).toFixed(1)} GB` : b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

export const DiskPanel: React.FC = () => {
  const [d, setD] = useState<Disk | null>(null);
  useEffect(() => {
    const api = window.electronAPI?.diskUsage;
    if (!api) return;
    let alive = true;
    void api().then((r) => { if (alive && r) setD(r); }).catch(() => undefined);
    return () => { alive = false; };
  }, []);
  if (!d || d.items.length === 0) return null;
  return (
    <section className="rounded-lg border border-nv-border bg-nv-side/40 px-4 py-3" aria-labelledby="disk-title">
      <h3 id="disk-title" className="text-[13px] text-zinc-100">{t('diskTitle')}</h3>
      <p className="mt-1 text-[12px] text-zinc-300">{t('diskTotal').replace('{size}', formatBytes(d.totalBytes))}</p>
      <ul className="mt-2 text-[12px] text-zinc-400 space-y-0.5">
        {d.items.map((i) => <li key={i.key}>{t(`diskK_${i.key}` as never)}: {formatBytes(i.bytes)}{i.truncated ? '+' : ''}</li>)}
      </ul>
      <p className="mt-2 text-[11.5px] text-zinc-500 leading-snug">{t('diskNote')}</p>
    </section>
  );
};
