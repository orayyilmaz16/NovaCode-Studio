// Gezgin → Git paneli köprüsü: "Dosya geçmişini göster" isteği (göreli yol). Panel henüz açık değilken de kaybolmasın diye
// değer bellekte tutulur; Git paneli bağlanınca tüketir. Yalnız bellek, kalıcı saklama yok.
import { useSyncExternalStore } from 'react';

let current: string | null = null;
let version = 0;
const listeners = new Set<() => void>();

export function requestFileHistory(relPath: string | null): void {
  current = relPath;
  version++;
  listeners.forEach((l) => l());
}

// "Git HEAD ile karşılaştır" isteği (gezgin sağ tık): panel hazır olunca tüketir; her istek yeni bir nesnedir (aynı dosya art arda istenebilir).
export interface HeadCompareReq { path: string; n: number }
let headReq: HeadCompareReq | null = null;
let seq = 0;
export function requestHeadCompare(relPath: string): void {
  headReq = { path: relPath, n: ++seq };
  version++;
  listeners.forEach((l) => l());
}
export const clearHeadCompare = (): void => { headReq = null; };
export function useHeadCompareRequest(): HeadCompareReq | null {
  useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; }, () => version);
  return headReq;
}

export const getFileHistoryRequest = (): string | null => current;

export function useFileHistoryRequest(): string | null {
  useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; }, () => version);
  return current;
}
