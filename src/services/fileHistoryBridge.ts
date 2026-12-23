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

export const getFileHistoryRequest = (): string | null => current;

export function useFileHistoryRequest(): string | null {
  useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb); }; }, () => version);
  return current;
}
