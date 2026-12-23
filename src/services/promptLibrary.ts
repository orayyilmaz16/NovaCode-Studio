import { useSyncExternalStore } from 'react';

// Kayıtlı istem şablonları (kullanıcı kitaplığı): sohbet girişinde "/ad" ile çağrılır. Yalnız bu cihazda (localStorage
// `nova.ai.prompts.v1`) tutulur; hiçbir yere gönderilmez, dışa aktarma kullanıcının kendi dosyasına yapılır. Çalışma klasöründeki
// `.nova/commands` komutlarıyla birlikte listelenir; aynı adda ikisi varsa klasördeki komut önceliklidir.
// Saf mantık (ad üretme, doğrulama, içe/dışa aktarma, değişken doldurma) ağ/DOM kullanmaz. Test: prompt-library.test.cjs.

export interface SavedPrompt { id: string; name: string; text: string; updatedAt: number }

export const PROMPT_KEY = 'nova.ai.prompts.v1';
export const MAX_PROMPTS = 50;
export const MAX_NAME = 32;
export const MAX_TEXT = 8000;
/** Yerleşik eğik çizgi komutları: kayıtlı şablon bu adları alamaz. */
export const RESERVED = ['new', 'ask', 'agent', 'test'] as const;

const TR_FOLD: Record<string, string> = { 'ı': 'i', 'İ': 'i', 'ş': 's', 'Ş': 's', 'ğ': 'g', 'Ğ': 'g', 'ü': 'u', 'Ü': 'u', 'ö': 'o', 'Ö': 'o', 'ç': 'c', 'Ç': 'c', 'ß': 'ss' };

/** "Kod İncele!" → "kod-incele": sohbet girişindeki `/[\w-]+` söz dizimine uyan ad (ASCII, küçük harf, tire). */
export function slugName(raw: string): string {
  let out = '';
  for (const ch of String(raw ?? '')) out += TR_FOLD[ch] ?? ch;
  return out
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9_\s-]+/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX_NAME)
    .replace(/-+$/, '');
}

export type PromptError = 'name' | 'reserved' | 'text' | 'dup' | 'limit';

export interface UpsertOk { ok: true; list: SavedPrompt[]; item: SavedPrompt }
export interface UpsertFail { ok: false; error: PromptError }

/** Yeni şablon ekler ya da `id` verilirse günceller. Ad kendiliğinden slug'lanır; yinelenen ad reddedilir. */
export function upsertPrompt(list: readonly SavedPrompt[], input: { id?: string; name: string; text: string }, now: number, newId: () => string): UpsertOk | UpsertFail {
  const name = slugName(input.name);
  const text = String(input.text ?? '').replace(/\r\n/g, '\n').trim().slice(0, MAX_TEXT);
  if (!name) return { ok: false, error: 'name' };
  if ((RESERVED as readonly string[]).includes(name)) return { ok: false, error: 'reserved' };
  if (!text) return { ok: false, error: 'text' };
  if (list.some((p) => p.name === name && p.id !== input.id)) return { ok: false, error: 'dup' };
  if (!input.id && list.length >= MAX_PROMPTS) return { ok: false, error: 'limit' };
  const item: SavedPrompt = { id: input.id || newId(), name, text, updatedAt: now };
  const exists = !!input.id && list.some((p) => p.id === input.id);
  const next = exists ? list.map((p) => (p.id === input.id ? item : p)) : [...list, item];
  return { ok: true, list: next, item };
}

export const removePrompt = (list: readonly SavedPrompt[], id: string): SavedPrompt[] => list.filter((p) => p.id !== id);

/** Depodan/dosyadan gelen değeri güvenli listeye çevirir: tür, uzunluk, ad biçimi, yinelenen ad, üst sınır denetlenir. */
export function normalizePrompts(raw: unknown): SavedPrompt[] {
  if (!Array.isArray(raw)) return [];
  const out: SavedPrompt[] = [];
  const seen = new Set<string>();
  for (const r of raw) {
    if (!r || typeof r !== 'object') continue;
    const o = r as Record<string, unknown>;
    if (typeof o.name !== 'string' || typeof o.text !== 'string') continue;
    const name = slugName(o.name);
    const text = o.text.replace(/\r\n/g, '\n').trim().slice(0, MAX_TEXT);
    if (!name || !text || seen.has(name) || (RESERVED as readonly string[]).includes(name)) continue;
    seen.add(name);
    const id = typeof o.id === 'string' && /^[\w-]{1,40}$/.test(o.id) ? o.id : `p${out.length}-${name}`;
    out.push({ id, name, text, updatedAt: typeof o.updatedAt === 'number' && Number.isFinite(o.updatedAt) ? o.updatedAt : 0 });
    if (out.length >= MAX_PROMPTS) break;
  }
  return out;
}

export const exportPrompts = (list: readonly SavedPrompt[]): string =>
  JSON.stringify({ app: 'novacode-studio', kind: 'prompts', version: 1, prompts: list.map(({ name, text }) => ({ name, text })) }, null, 2);

/** Dışa aktarılan dosyayı mevcut listeyle birleştirir: aynı adlılar atlanır, üst sınır korunur. Geçersiz dosya → null. */
export function importPrompts(text: string, current: readonly SavedPrompt[], now: number, newId: () => string): { list: SavedPrompt[]; added: number; skipped: number } | null {
  let data: unknown;
  try { data = JSON.parse(String(text ?? '').replace(/^\uFEFF/, '')); } catch { return null; }
  const arr = Array.isArray(data) ? data : data && typeof data === 'object' ? (data as { prompts?: unknown }).prompts : null;
  if (!Array.isArray(arr)) return null;
  const incoming = arr.length;
  const list = [...current];
  let added = 0;
  for (const p of normalizePrompts(arr)) {
    if (list.length >= MAX_PROMPTS) break;
    if (list.some((x) => x.name === p.name)) continue;
    list.push({ id: newId(), name: p.name, text: p.text, updatedAt: now });
    added++;
  }
  return { list, added, skipped: incoming - added };
}

export interface ExpandCtx { args: string; selection: string; file: string }

/**
 * Şablondaki değişkenleri doldurur: `{{args}}` (komuttan sonra yazılan), `{{selection}}` (editördeki seçim), `{{file}}` (açık dosya adı).
 * `{{args}}` yoksa ve argüman varsa metnin sonuna eklenir. Metin yerleşimi düz değiştirmedir (`$&` gibi desenler yorumlanmaz).
 */
export function expandTemplate(template: string, ctx: ExpandCtx): string {
  const hasArgs = template.includes('{{args}}');
  let out = template.replace(/\{\{(args|selection|file)\}\}/g, (_m, k: keyof ExpandCtx) => ctx[k]); // tek geçiş: doldurulan metindeki {{...}} yeniden yorumlanmaz
  if (!hasArgs && ctx.args.trim()) out = `${out}\n\n${ctx.args}`;
  return out;
}

// ---------- Depo (abonelikli, tek kopya) ----------
let cache: SavedPrompt[] | null = null;
const subs = new Set<() => void>();

function read(): SavedPrompt[] {
  try { return normalizePrompts(JSON.parse(localStorage.getItem(PROMPT_KEY) || '[]')); } catch { return []; }
}
export const getPrompts = (): SavedPrompt[] => (cache ??= read());
export function setPrompts(list: SavedPrompt[]): void {
  cache = list;
  try { localStorage.setItem(PROMPT_KEY, JSON.stringify(list)); } catch { /* depolama kapalı ya da dolu */ }
  subs.forEach((f) => f());
}
const subscribe = (cb: () => void) => { subs.add(cb); return () => { subs.delete(cb); }; };
export const usePrompts = (): SavedPrompt[] => useSyncExternalStore(subscribe, getPrompts, getPrompts);
export const newPromptId = (): string => `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
