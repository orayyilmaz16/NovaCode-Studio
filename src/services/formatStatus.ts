import { useSyncExternalStore } from 'react';

// Biçimlendirme durumu: editorBridge yazar, durum çubuğu simgesi okur.
// idle: boşta · busy: biçimlendiriliyor · done: bitti (değişiklik yapıldı) · clean: zaten biçimliydi · error: sözdizimi hatası/zaman aşımı (dosya olduğu gibi kaldı)
export type FormatState = 'idle' | 'busy' | 'done' | 'clean' | 'error';
/** Durum ayrıntısı: lines = değişen satır sayısı (done), line = hatalı satır (error), reason = hata nedeni. */
export interface FormatDetail { lines?: number; line?: number; reason?: 'syntax' | 'timeout' | 'other' }
export interface FormatSnapshot { state: FormatState; detail: FormatDetail }

const HOLD_MS = { done: 2000, clean: 1600, error: 3200 } as const;
/** Biçimlendirme çok hızlı biter (birkaç ms); "çalışıyor" göstergesi fark edilsin diye en az bu kadar görünür kalır. Kaydetmeyi geciktirmez. */
export const MIN_BUSY_MS = 380;

const IDLE: FormatSnapshot = { state: 'idle', detail: {} };
let snap: FormatSnapshot = IDLE;
let holdTimer: ReturnType<typeof setTimeout> | undefined;
let busyTimer: ReturnType<typeof setTimeout> | undefined;
let busyAt = 0;
const listeners = new Set<() => void>();

const emit = (next: FormatSnapshot) => { snap = next; listeners.forEach((l) => l()); };

function show(state: FormatState, detail: FormatDetail) {
  if (holdTimer) { clearTimeout(holdTimer); holdTimer = undefined; }
  emit({ state, detail });
  if (state === 'done' || state === 'clean' || state === 'error') {
    // Sonuç kısa süre görünür kalır, sonra boşa döner (onay/uyarı fark edilsin)
    holdTimer = setTimeout(() => { holdTimer = undefined; if (snap.state === state) emit(IDLE); }, HOLD_MS[state]);
  }
}

export function setFormatState(next: FormatState, detail: FormatDetail = {}) {
  if (busyTimer) { clearTimeout(busyTimer); busyTimer = undefined; }
  if (next === 'busy') { busyAt = Date.now(); show('busy', {}); return; }
  // Sonuç, "çalışıyor" göstergesi en az MIN_BUSY_MS görünene kadar bekletilir (yalnız gösterge; çağıran beklemez)
  const wait = snap.state === 'busy' && next !== 'idle' ? MIN_BUSY_MS - (Date.now() - busyAt) : 0;
  if (wait > 0) busyTimer = setTimeout(() => { busyTimer = undefined; show(next, detail); }, wait);
  else show(next, detail);
}

export const getFormatState = () => snap.state;
export const getFormatSnapshot = () => snap;
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export const useFormatState = () => useSyncExternalStore(subscribe, () => snap, () => snap).state;
export const useFormatSnapshot = () => useSyncExternalStore(subscribe, () => snap, () => snap);
