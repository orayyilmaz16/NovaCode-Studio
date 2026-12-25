// İstem şablonu sürüm geçmişi (G78): bir şablon güncellenince ESKİ metni kaydeder; en çok 10 sürüm, geri yükleme düzenleme kutusuna konur
// (kaydetmek kullanıcıya kalır). Yalnız bu cihazda (localStorage); şablon silinince geçmişi de silinir. Ağ yok. Test: prompt-history.test.cjs
import { MAX_TEXT } from './promptLibrary';

export interface PromptVersion { text: string; at: number }
export type PromptHistory = Record<string, PromptVersion[]>;
export const HIST_KEY = 'nova.ai.prompts.history.v1';
export const MAX_VERSIONS = 10;
export const MAX_TRACKED = 50;

/** Güncellemeden önceki metni geçmişe ekler: boş ya da en son sürümle aynıysa eklenmez; en yeni başta, en çok 10. */
export function pushVersion(h: PromptHistory, id: string, oldText: string, now: number): PromptHistory {
  const text = String(oldText ?? '').replace(/\r\n/g, '\n').trim().slice(0, MAX_TEXT);
  if (!id || !text) return h;
  const cur = h[id] ?? [];
  if (cur[0]?.text === text) return h;
  const next: PromptHistory = { ...h, [id]: [{ text, at: now }, ...cur].slice(0, MAX_VERSIONS) };
  const ids = Object.keys(next);
  if (ids.length > MAX_TRACKED) { // en eski etkinliği olan şablonların geçmişi düşer
    const last = (k: string) => next[k][0]?.at ?? 0;
    for (const k of ids.sort((a, b) => last(a) - last(b)).slice(0, ids.length - MAX_TRACKED)) delete next[k];
  }
  return next;
}
export const versionsOf = (h: PromptHistory, id: string): PromptVersion[] => h[id] ?? [];
export function dropHistory(h: PromptHistory, id: string): PromptHistory { if (!(id in h)) return h; const n = { ...h }; delete n[id]; return n; }

export function normalizeHistory(raw: unknown): PromptHistory {
  const out: PromptHistory = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [id, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!/^[\w-]{1,40}$/.test(id) || id === '__proto__' || !Array.isArray(v)) continue;
    const list: PromptVersion[] = [];
    for (const x of v) {
      const r = x as Partial<PromptVersion> | null;
      if (r && typeof r.text === 'string' && r.text.trim() && Number.isFinite(r.at)) list.push({ text: r.text.slice(0, MAX_TEXT), at: Number(r.at) });
      if (list.length >= MAX_VERSIONS) break;
    }
    if (list.length) out[id] = list;
    if (Object.keys(out).length >= MAX_TRACKED) break;
  }
  return out;
}
export function loadHistory(): PromptHistory {
  try { return normalizeHistory(JSON.parse(window.localStorage.getItem(HIST_KEY) || '{}')); } catch { return {}; }
}
export function storeHistory(h: PromptHistory): void {
  try { window.localStorage.setItem(HIST_KEY, JSON.stringify(h)); } catch { /* dolu/yasak depolama */ }
}
