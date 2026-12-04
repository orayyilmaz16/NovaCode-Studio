// Açılır/kapanır panel bölümlerinin durumu: yerelde saklanır (sonraki açılışta aynı kalır), React dışından da değiştirilebilir.
// Hata ayıklama paneli kullanır; yalnız açık/kapalı bilgisi tutulur, içerik tutulmaz.
import { useSyncExternalStore } from 'react';

const KEY = 'nova.debug.sections';

function read(): Record<string, boolean> {
  try {
    const raw = JSON.parse(window.localStorage.getItem(KEY) || '{}');
    const out: Record<string, boolean> = {};
    if (raw && typeof raw === 'object') for (const [k, v] of Object.entries(raw)) if (typeof v === 'boolean') out[k.slice(0, 40)] = v;
    return out;
  } catch {
    return {};
  }
}

let map: Record<string, boolean> | null = null;
const listeners = new Set<() => void>();
const get = () => (map ??= read());
const emit = () => { listeners.forEach((l) => l()); };
const persist = () => { try { window.localStorage.setItem(KEY, JSON.stringify(get())); } catch { /* depolama kapalı */ } };
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

/** Bölüm açık mı (kayıt yoksa varsayılan). */
export const useSectionOpen = (id: string, def: boolean) => useSyncExternalStore(subscribe, () => get()[id] ?? def, () => def);

/** Verilen bölümlerin hepsi açık mı (kayıt yoksa açık sayılır). */
export const useAllSectionsOpen = (ids: string[]) => useSyncExternalStore(subscribe, () => ids.every((id) => get()[id] ?? true), () => true);

export function setSectionOpen(id: string, open: boolean) {
  map = { ...get(), [id]: open };
  persist();
  emit();
}

export function toggleSection(id: string, def: boolean) {
  setSectionOpen(id, !(get()[id] ?? def));
}

/** Verilen bölümlerin hepsini açar ya da kapatır. */
export function setAllSections(ids: string[], open: boolean) {
  const next = { ...get() };
  for (const id of ids) next[id] = open;
  map = next;
  persist();
  emit();
}

/** Yalnız test için: bellek önbelleğini sıfırlar (depodan yeniden okunur). */
export function _resetSections() { map = null; emit(); }
