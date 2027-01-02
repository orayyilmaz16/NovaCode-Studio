import { useSyncExternalStore } from 'react';

// Ortak düzenleme davet belgesi (OR1): süreli, tek oda, rol sınırlı. Diskte yalnız ana süreçte şifreli saklanır (secrets.cjs `collabInvite`).
// Belirteçten farkı: süresi dolar ve başka odada geçmez. Bellekte tutulur; şifreli depo yoksa yalnız bu oturumda geçerli.
type State = { invite: string; loaded: boolean };
let state: State = { invite: '', loaded: false };
const listeners = new Set<() => void>();
const set = (patch: Partial<State>) => { state = { ...state, ...patch }; listeners.forEach((l) => l()); };

let started = false;
async function load() {
  if (started) return;
  started = true;
  const api = window.electronAPI?.secrets;
  if (!api) return set({ loaded: true });
  try {
    const res = await api.get('collabInvite');
    set({ invite: 'value' in res ? res.value : '', loaded: true });
  } catch { set({ loaded: true }); }
}

export async function saveCollabInvite(value: string): Promise<{ encrypted: boolean }> {
  let encrypted = false;
  try { const res = await window.electronAPI?.secrets?.set('collabInvite', value); encrypted = !!res?.success; } catch { encrypted = false; }
  set({ invite: value });
  return { encrypted: encrypted || value === '' };
}

export function useCollabInvite() {
  void load();
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, () => state);
}
