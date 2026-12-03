import React, { useSyncExternalStore } from 'react';
import { PlugZap } from 'lucide-react';
import { badge, summarize } from '../services/mcpSummary';
import { getMcpServers, subscribeMcp } from '../services/mcpStore';

const TONE = { ok: 'bg-emerald-500', warn: 'bg-amber-500', error: 'bg-rose-500' } as const;

// Etkinlik çubuğu MCP simgesi: rozet çalışan sunucu sayısını (yeşil) ya da ilgi bekleyenleri (sarı/kırmızı) gösterir.
// Kendi aboneliği vardır: durum değişince yalnız bu küçük bileşen yeniden çizilir.
export const McpActivityIcon: React.FC<{ label: string }> = ({ label }) => {
  const servers = useSyncExternalStore(subscribeMcp, getMcpServers, getMcpServers);
  const b = badge(summarize(servers));
  return (
    <>
      <PlugZap size={24} strokeWidth={1.5} aria-hidden />
      {b && b.level !== 'none' && (
        <span className={`absolute bottom-1 right-0.5 min-w-4 h-4 px-1 rounded-full ${TONE[b.level]} text-white text-[10px] leading-4 text-center font-semibold`} aria-hidden>{b.text}</span>
      )}
      <span className="sr-only">{label}</span>
    </>
  );
};

/** Araç ipucu: ad + çalışan/toplam. */
export const useMcpTip = (name: string): string => {
  const servers = useSyncExternalStore(subscribeMcp, getMcpServers, getMcpServers);
  const s = summarize(servers);
  return s.total ? `${name} · ${s.running}/${s.total}` : name;
};
