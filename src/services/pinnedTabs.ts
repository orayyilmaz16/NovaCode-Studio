// Sabitlenmiş sekmeler: sekme çubuğunun başında durur, X yerine iğne gösterir, Ctrl+W / orta tıkla / X ile kapanmaz.
// Saklama: yalnız dosya yolu, yalnız bu cihazda (localStorage 'nova.pinnedTabs'); dışarı gönderilmez, 3. parti yok.
// KVKK: veri = dosya yolu; amaç = kullanıcının kendi sekme düzeni; saklama = cihazda, sabitleme kaldırılınca silinir.
import { useSyncExternalStore } from 'react';

const KEY = 'nova.pinnedTabs';
export const MAX_PINNED = 30;

let pinned: Set<string> = load();
const listeners = new Set<() => void>();
let version = 0;

function load(): Set<string> {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]') as unknown;
    return new Set(Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string' && x.length > 0 && x.length < 1000).slice(0, MAX_PINNED) : []);
  } catch {
    return new Set();
  }
}

function persist() {
  try { localStorage.setItem(KEY, JSON.stringify([...pinned].filter((k) => !k.startsWith('diff:')))); } catch { /* depolama dolu ya da kapalı */ }
}

/** Sekmenin kalıcı anahtarı: dosya yolu, yoksa kimliği. */
export const tabKey = (f: { id: string; path?: string }): string => f.path || f.id;

export const isPinned = (f: { id: string; path?: string }): boolean => pinned.has(tabKey(f));

export function togglePinned(f: { id: string; path?: string }): boolean {
  const k = tabKey(f);
  const next = new Set(pinned);
  if (next.has(k)) next.delete(k);
  else if (next.size < MAX_PINNED) next.add(k);
  else return false;
  pinned = next;
  version++;
  persist();
  listeners.forEach((l) => l());
  return next.has(k);
}

export function usePinnedVersion(): number {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; }, () => version);
}

/** Sabitlenenleri başa alır; kendi içlerinde ve sabitlenmeyenlerde özgün sıra korunur (kararlı bölme). */
export function pinnedFirst<T extends { id: string; path?: string }>(files: readonly T[]): T[] {
  const a: T[] = [];
  const b: T[] = [];
  for (const f of files) (isPinned(f) ? a : b).push(f);
  return a.length && b.length ? [...a, ...b] : [...files];
}

/** Yalnız testler için: belleği ve depoyu yeniden okur. */
export function _reloadForTest(): void { pinned = load(); version++; }
