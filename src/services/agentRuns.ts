import { useEffect, useState } from 'react';
import type { AgentHistory, AgentRunInfo } from '../types';

// Çoklu ajan panosu verisi: ana süreç `ai:runs` ile yayınlar (yoklama yok); yalnız bellekte, istem metni içermez.
export function useAgentRuns(): AgentRunInfo[] {
  const [runs, setRuns] = useState<AgentRunInfo[]>([]);
  useEffect(() => {
    const api = window.electronAPI?.ai;
    if (!api?.onRuns) return;
    let live = true;
    void api.runs?.().then((r) => { if (live && Array.isArray(r)) setRuns(r); }).catch(() => undefined);
    const off = api.onRuns((r) => { if (live && Array.isArray(r)) setRuns(r); });
    return () => { live = false; off(); };
  }, []);
  return runs;
}

/** İsteğe bağlı kalıcı geçmiş (varsayılan kapalı, yalnız yerel). `refreshKey` değişince (bir çalıştırma bitince) yeniden okunur. */
export function useAgentHistory(refreshKey: number): { data: AgentHistory | null; setEnabled: (on: boolean) => void; clear: () => void } {
  const [data, setData] = useState<AgentHistory | null>(null);
  const api = window.electronAPI?.ai;
  useEffect(() => {
    let live = true;
    void api?.history?.().then((h) => { if (live && h) setData(h); }).catch(() => undefined);
    return () => { live = false; };
  }, [api, refreshKey]);
  const reload = () => void api?.history?.().then((h) => h && setData(h)).catch(() => undefined);
  return {
    data,
    setEnabled: (on) => void api?.historyEnable?.(on).then(reload).catch(() => undefined),
    clear: () => void api?.historyClear?.().then(reload).catch(() => undefined),
  };
}

export const activeRunCount = (runs: AgentRunInfo[]): number => runs.filter((r) => !r.endedAt).length;
