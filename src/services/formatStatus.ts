import { useSyncExternalStore } from 'react';

// Biçimlendirme durumu: editorBridge yazar, durum çubuğu simgesi okurken animasyonu buna göre seçer.
// idle: boşta · busy: biçimlendiriliyor · done: bitti (kısa onay) · error: sözdizimi hatası/zaman aşımı (dosya olduğu gibi kaldı)
export type FormatState = 'idle' | 'busy' | 'done' | 'error';

let state: FormatState = 'idle';
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

const HOLD_MS = { done: 1400, error: 2600 } as const;

export function setFormatState(next: FormatState) {
  if (timer) { clearTimeout(timer); timer = undefined; }
  if (state !== next) { state = next; listeners.forEach((l) => l()); }
  if (next === 'done' || next === 'error') {
    // Sonuç kısa süre görünür kalır, sonra boşa döner (onay/uyarı fark edilsin)
    timer = setTimeout(() => { timer = undefined; if (state === next) { state = 'idle'; listeners.forEach((l) => l()); } }, HOLD_MS[next]);
  }
}

export const getFormatState = () => state;
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const useFormatState = () => useSyncExternalStore(subscribe, () => state, () => state);
