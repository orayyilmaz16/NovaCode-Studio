import { useEffect, useState } from 'react';
import { getRecentFolders } from './recentFolders';

/**
 * Son açılan klasörler (yalnız yerelde, ana süreçte tutulur): tek paylaşılan çağrı (P-21). 3 sn içinde yanıt gelmezse
 * `recentLoaded` yine true olur (açılış ekranı beklemesin). App.tsx'ten taşındı (G1, 31.12.2026): davranış aynı.
 */
export function useRecentFolders() {
  const [recentFolders, setRecentFolders] = useState<{ path: string; name: string }[]>([]);
  const [recentLoaded, setRecentLoaded] = useState(false);
  const loadRecent = (force = false) => {
    void getRecentFolders(force).then((l) => { setRecentFolders(l); setRecentLoaded(true); });
  };
  useEffect(() => {
    loadRecent();
    const fallback = window.setTimeout(() => setRecentLoaded(true), 3000);
    return () => window.clearTimeout(fallback);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return { recentFolders, recentLoaded, loadRecent };
}
