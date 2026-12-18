import { useEffect, useState } from 'react';
import type { AgentRunInfo } from '../types';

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

export const activeRunCount = (runs: AgentRunInfo[]): number => runs.filter((r) => !r.endedAt).length;
