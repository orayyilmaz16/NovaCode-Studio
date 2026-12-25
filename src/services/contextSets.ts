// Bağlam setleri (G24): bir sohbetteki "dosya anmaları + talimat" metnini adla kaydet, başka sohbette tek komutla yükle.
// `/ctx-save <ad>` etkin sohbetteki SON kullanıcı iletisini kaydeder; `/ctx <ad>` metni giriş kutusuna koyar (anmalar gönderilirken yine güncel dosya
// içeriğiyle çözülür, eski içerik saklanmaz); `/ctx` kayıtlıları listeler; `/ctx-del <ad>` siler. Yalnız bu cihazda (localStorage), ağ yok.
// Gizli değer izi olan metin kaydedilmez. Test: context-sets.test.cjs
import { hasSecret } from './secretScan';
import { slugName } from './promptLibrary';

export interface CtxSet { name: string; text: string; savedAt: number }
export const CTX_KEY = 'nova.ctx.sets';
export const MAX_SETS = 20;
export const MAX_SET_TEXT = 2000;

export type SaveResult = { ok: true; sets: CtxSet[]; replaced: boolean } | { ok: false; error: 'name' | 'empty' | 'secret' | 'full' };

export function saveSet(list: readonly CtxSet[], rawName: string, rawText: string, now: number): SaveResult {
  const name = slugName(rawName).slice(0, 30);
  if (!name) return { ok: false, error: 'name' };
  const text = String(rawText ?? '').replace(/\r\n/g, '\n').replace(/\u0000/g, '').trim().slice(0, MAX_SET_TEXT);
  if (!text) return { ok: false, error: 'empty' };
  if (hasSecret(text)) return { ok: false, error: 'secret' };
  const exists = list.some((s) => s.name === name);
  if (!exists && list.length >= MAX_SETS) return { ok: false, error: 'full' };
  const next = exists ? list.map((s) => (s.name === name ? { name, text, savedAt: now } : s)) : [...list, { name, text, savedAt: now }];
  return { ok: true, sets: next, replaced: exists };
}
export const removeSet = (list: readonly CtxSet[], rawName: string): CtxSet[] => { const n = slugName(rawName); return list.filter((s) => s.name !== n); };
export const findSet = (list: readonly CtxSet[], rawName: string): CtxSet | undefined => { const n = slugName(rawName); return n ? list.find((s) => s.name === n) : undefined; };

export function loadSets(): CtxSet[] {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(CTX_KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    const out: CtxSet[] = [];
    for (const x of raw) {
      const r = x as Partial<CtxSet> | null;
      if (r && typeof r.name === 'string' && /^[a-z0-9_-]{1,30}$/.test(r.name) && typeof r.text === 'string' && r.text.trim() && !out.some((s) => s.name === r.name)) out.push({ name: r.name, text: r.text.slice(0, MAX_SET_TEXT), savedAt: Number(r.savedAt) || 0 });
      if (out.length >= MAX_SETS) break;
    }
    return out;
  } catch { return []; }
}
export function storeSets(list: readonly CtxSet[]): void {
  try { window.localStorage.setItem(CTX_KEY, JSON.stringify(list)); } catch { /* dolu/yasak depolama */ }
}
