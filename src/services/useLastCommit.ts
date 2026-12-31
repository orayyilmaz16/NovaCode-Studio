import { useEffect, useState } from 'react';
import type { GitStatus } from '../types';

export type LastCommit = { author: string; ts?: number; when: string };

/**
 * Durum çubuğundaki "son commit" özeti: depo/dal/ileri sayısı/değişiklik sayısı değişince tazelenir (commit sonrası liste küçülür).
 * Dakikada bir yeniden çizdirir ("3 dk önce" metni eskimesin). App.tsx'ten taşındı (G1, 31.12.2026): davranış aynı.
 */
export function useLastCommit(currentRootPath: string | null, gitStatus: GitStatus): { lastCommit: LastCommit | null; agoTick: number } {
  const [lastCommit, setLastCommit] = useState<LastCommit | null>(null);
  const [agoTick, setAgoTick] = useState(0);
  useEffect(() => {
    if (!currentRootPath || !gitStatus.isRepo || !window.electronAPI?.gitLog) { setLastCommit(null); return; }
    let alive = true;
    void window.electronAPI.gitLog(currentRootPath, 1).then((r) => {
      if (!alive) return;
      const c = r.success ? r.commits[0] : undefined;
      setLastCommit(c ? { author: c.author, ts: c.ts, when: c.when } : null);
    }).catch(() => { if (alive) setLastCommit(null); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentRootPath, gitStatus.isRepo, gitStatus.branch, gitStatus.ahead, gitStatus.files?.length]);
  useEffect(() => {
    if (!lastCommit?.ts) return;
    const id = window.setInterval(() => setAgoTick((n) => n + 1), 60000);
    return () => window.clearInterval(id);
  }, [lastCommit?.ts]);
  return { lastCommit, agoTick };
}
