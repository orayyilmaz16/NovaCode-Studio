import { useRef, type Dispatch, type SetStateAction } from 'react';
import { dropFormatOnly } from './gitFormatOnly';
import type { GitStatus } from '../types';

// Git durum yenilemesi: App.tsx'ten taşındı, gövde aynı (yeni davranış yok).
export function useGitRefresh(
  currentRootPath: string | null | undefined,
  setGitStatus: Dispatch<SetStateAction<GitStatus>>,
  getSettings: () => { gitIgnoreFormatOnly?: unknown }
) {
  // Tek uçuş: yenileme sürerken gelen istekler (izleyici, yoklama, git olayı) birleşir ve bitince yalnız BİR kez daha çalışır.
  // Eskiden her olay ayrı bir git + Prettier turu başlatıyordu ve büyük depoda arayüz donuyordu.
  const gitRefresh = useRef<{ busy: boolean; again: string | null; p: Promise<void> | null }>({ busy: false, again: null, p: null });
  const refreshGitStatus = (repoPath?: string): Promise<void> => {
    const target = repoPath || currentRootPath;
    if (!window.electronAPI?.getGitStatus || !target) return Promise.resolve();
    const st = gitRefresh.current;
    if (st.busy) { st.again = target; return st.p ?? Promise.resolve(); }
    st.busy = true;
    st.p = (async () => {
      let next: string | null = target;
      try {
        while (next) {
          const t0: string = next;
          st.again = null;
          let status = await window.electronAPI!.getGitStatus(t0);
          // Yalnız biçim farkı olan dosyalar (içerikte ekleme/silme yok) değişiklik sayılmaz; ayar: gitIgnoreFormatOnly
          if (getSettings().gitIgnoreFormatOnly !== false && status.isRepo && status.files?.length) status = await dropFormatOnly(status, t0);
          // İçerik aynıysa durumu bırak: gitDecor/ağaç boşuna yeniden hesaplanmaz (P-17)
          setGitStatus((prev) => (JSON.stringify(prev) === JSON.stringify(status) ? prev : status));
          next = st.again;
          // Olay seli (dışarıdan sürekli dosya yazılırken): art arda tam tur yerine ≥1 sn bekle, bu sürede gelen istekler birleşir
          if (next) await new Promise<void>((r) => setTimeout(r, 1000));
          if (next) next = st.again ?? next;
        }
      } finally {
        st.busy = false;
        st.p = null;
      }
    })();
    return st.p;
  };
  return refreshGitStatus;
}
