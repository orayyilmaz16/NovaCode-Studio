import { useSyncExternalStore, type CSSProperties } from 'react';

// Sohbet görünümü tercihleri (Ajan penceresi): yalnız bu cihazda yerel depolamada durur, hiçbir yere gönderilmez; kişisel veri içermez.
export type ChatWidth = 'cozy' | 'wide' | 'full';
export type ChatSize = 's' | 'm' | 'l';
export type ChatDensity = 'compact' | 'cozy' | 'roomy';
export type ChatBubbles = 'soft' | 'flat';
export type ChatAccent = 'indigo' | 'violet' | 'sky' | 'emerald' | 'amber' | 'rose';

export interface ChatPrefs { width: ChatWidth; size: ChatSize; density: ChatDensity; bubbles: ChatBubbles; accent: ChatAccent }

export const DEFAULT_PREFS: ChatPrefs = { width: 'wide', size: 'm', density: 'cozy', bubbles: 'soft', accent: 'indigo' };
export const ACCENTS: ChatAccent[] = ['indigo', 'violet', 'sky', 'emerald', 'amber', 'rose'];
const KEY = 'nova.chat.prefs';
const OPTS: { [K in keyof ChatPrefs]: readonly ChatPrefs[K][] } = {
  width: ['cozy', 'wide', 'full'], size: ['s', 'm', 'l'], density: ['compact', 'cozy', 'roomy'], bubbles: ['soft', 'flat'], accent: ACCENTS,
};

function read(): ChatPrefs {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}') as Partial<ChatPrefs>;
    const out = { ...DEFAULT_PREFS };
    for (const k of Object.keys(OPTS) as (keyof ChatPrefs)[]) if ((OPTS[k] as readonly string[]).includes(raw[k] as string)) (out as Record<string, string>)[k] = raw[k] as string;
    return out;
  } catch { return { ...DEFAULT_PREFS }; }
}

let cache = read();
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export function setChatPrefs(patch: Partial<ChatPrefs>) {
  cache = { ...cache, ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch { /* depolama kapalı */ }
  emit();
}
export const resetChatPrefs = () => setChatPrefs(DEFAULT_PREFS);

export function useChatPrefs(): ChatPrefs {
  return useSyncExternalStore((cb) => { subs.add(cb); return () => { subs.delete(cb); }; }, () => cache, () => cache);
}

// Tailwind tonları sabit yazılır (kullanılmayan tema değişkenleri pakete girmez)
export const ACCENT_HEX: Record<ChatAccent, [string, string, string, string, string]> = {
  indigo: ['#c7d2fe', '#a5b4fc', '#818cf8', '#6366f1', '#4f46e5'],
  violet: ['#ddd6fe', '#c4b5fd', '#a78bfa', '#8b5cf6', '#7c3aed'],
  sky: ['#bae6fd', '#7dd3fc', '#38bdf8', '#0ea5e9', '#0284c7'],
  emerald: ['#a7f3d0', '#6ee7b7', '#34d399', '#10b981', '#059669'],
  amber: ['#fde68a', '#fcd34d', '#fbbf24', '#f59e0b', '#d97706'],
  rose: ['#fecdd3', '#fda4af', '#fb7185', '#f43f5e', '#e11d48'],
};

/** Vurgu rengi: sohbet kapsamında indigo tonlarını seçilen renge yönlendirir (genel tema değişmez). */
export function accentStyle(a: ChatAccent): CSSProperties | undefined {
  if (a === 'indigo') return undefined;
  const o: Record<string, string> = {};
  ['200', '300', '400', '500', '600'].forEach((n, i) => { o[`--color-indigo-${n}`] = ACCENT_HEX[a][i]; });
  return o as CSSProperties;
}
