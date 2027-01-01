// Son projeleri sabitleme (PR9): sabitlenenler listenin başında kalır. Yalnız bu cihazda (localStorage, içerik sınıfı: klasör yolu
// kullanıcı adı içerebilir), ağa gitmez, "Yerel verilerim"den dışa aktarılır/silinir. Saf mantık: test Vite SSR ile yükler.
import { readJson, writeJson } from './localStore';

export const PINS_KEY = 'nova.recent.pinned.v1';
export const MAX_PINS = 10;

export function sanitizePins(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  for (const p of raw) {
    // eslint-disable-next-line no-control-regex
    if (typeof p !== 'string' || !p || p.length > 1024 || /[\u0000-\u001f]/.test(p) || out.includes(p)) continue;
    out.push(p);
    if (out.length >= MAX_PINS) break;
  }
  return out;
}

export const togglePin = (pins: string[], path: string): string[] => sanitizePins(pins.includes(path) ? pins.filter((p) => p !== path) : [path, ...pins]);

/** Sabitlenenler önce (sabitleme sırasıyla), gerisi gelen sırayla; listede olmayan sabit yok sayılır. */
export function orderRecent<T extends { path: string }>(list: T[], pins: string[]): T[] {
  const pinned = pins.map((p) => list.find((f) => f.path === p)).filter((f): f is T => !!f);
  const set = new Set(pinned.map((f) => f.path));
  return [...pinned, ...list.filter((f) => !set.has(f.path))];
}

const isArr = (v: unknown): v is unknown[] => Array.isArray(v);
export const loadPins = (): string[] => sanitizePins(readJson<unknown[]>(PINS_KEY, [], isArr));
export const storePins = (pins: string[]): void => { writeJson(PINS_KEY, sanitizePins(pins)); };
