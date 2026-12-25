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
export const RESERVED = ['new', 'ask', 'agent', 'test', 'task-fix', 'task-test', 'task-refactor', 'task-docs', 'task-deps', 'ctx', 'ctx-save', 'ctx-del'] as const;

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

export interface ExpandCtx { args: string; selection: string; file: string; /** Parametre değerleri (ad → değer); eksik olanlar varsayılanını alır. */ params?: Record<string, string> }

// Parametre: `{{ad:varsayılan}}` (iki nokta zorunlu; varsayılan boş olabilir: `{{ad:}}`); tipler: `{{ad:uzun}}`, `{{ad:seç(a|b|c)}}`. Ad harfle başlar, en çok 32 karakter.
// Tek `{{ad}}` (iki noktasız) eskisi gibi düz metin kalır (geriye uyum); args/selection/file ayrılmış adlardır, parametre olamaz.
const VAR_RE = /\{\{(args|selection|file)\}\}|\{\{([A-Za-z_][\w-]{0,31}):([^{}\n]{0,200})\}\}/g;
const BUILTIN_VARS: readonly string[] = ['args', 'selection', 'file'];
export const MAX_PARAMS = 8;

export type ParamKind = 'text' | 'long' | 'select';
export interface TemplateParam { name: string; def: string; kind: ParamKind; options?: string[] }
export const MAX_SELECT_OPTIONS = 20;
export const MAX_OPTION_LEN = 60;
export const MAX_LONG = 4000;

/**
 * Parametre tipi çözümü. `{{ad:uzun}}` (ya da `long`) çok satırlı alan; `{{ad:seç(a|b|c)}}` (ya da `select(...)`) seçim listesi,
 * ilk seçenek varsayılandır. Seçenekler 2..20 adet, boş/yinelenen olamaz, her biri en çok 60 karakter; geçersizse değer eskisi gibi
 * düz varsayılan metin sayılır (geriye uyum). `uzun`/`long` yazan eski şablonlar da çok satırlı olur (kabul edilen tek davranış farkı).
 */
export function parseParamSpec(raw: string): { def: string; kind: ParamKind; options?: string[] } {
  const v = String(raw ?? '');
  const t = v.trim();
  if (/^(uzun|long)$/i.test(t)) return { def: '', kind: 'long' };
  const m = /^(?:seç|sec|select)\(([^()]*)\)$/i.exec(t);
  if (m) {
    const opts = m[1].split('|').map((x) => x.trim());
    const valid = opts.length >= 2 && opts.length <= MAX_SELECT_OPTIONS && opts.every((o) => o && o.length <= MAX_OPTION_LEN) && new Set(opts).size === opts.length;
    if (valid) return { def: opts[0], kind: 'select', options: opts };
  }
  return { def: v, kind: 'text' };
}

/** Şablondaki parametreler (ilk geçiş sırasıyla, ad başına bir kez; ilk varsayılan geçerli; en çok MAX_PARAMS). */
export function extractParams(template: string): TemplateParam[] {
  const out: TemplateParam[] = [];
  for (const m of String(template ?? '').matchAll(VAR_RE)) {
    const name = m[2];
    if (!name || BUILTIN_VARS.includes(name) || out.some((p) => p.name === name)) continue;
    out.push({ name, ...parseParamSpec(m[3] ?? '') });
    if (out.length >= MAX_PARAMS) break;
  }
  return out;
}

/**
 * Şablondaki değişkenleri doldurur: `{{args}}` (komuttan sonra yazılan), `{{selection}}` (editördeki seçim), `{{file}}` (açık dosya adı),
 * `{{ad:varsayılan}}` (parametre: verilen değer, yoksa varsayılan). `{{args}}` yoksa ve argüman varsa metnin sonuna eklenir.
 * Metin yerleşimi düz değiştirmedir (`$&` gibi desenler yorumlanmaz).
 */
export function expandTemplate(template: string, ctx: ExpandCtx): string {
  const hasArgs = template.includes('{{args}}');
  const params = ctx.params ?? {};
  // tek geçiş: doldurulan metindeki {{...}} yeniden yorumlanmaz
  let out = template.replace(VAR_RE, (m, k: string | undefined, pn: string | undefined, pd: string | undefined) => {
    if (k) return ctx[k as 'args' | 'selection' | 'file'];
    if (!pn || BUILTIN_VARS.includes(pn)) return m;
    const spec = parseParamSpec(pd ?? '');
    if (!Object.prototype.hasOwnProperty.call(params, pn)) return spec.def;
    const val = String(params[pn]);
    if (spec.kind === 'select') return spec.options!.includes(val) ? val : spec.def; // listede olmayan değer kabul edilmez
    return spec.kind === 'long' ? val.slice(0, MAX_LONG) : val;
  });
  if (!hasArgs && ctx.args.trim()) out = `${out}\n\n${ctx.args}`;
  return out;
}

/** İletiden şablon adı önerisi: ilk anlamlı birkaç kelimenin slug'ı ("Kodu incele ve hataları bul" → "kodu-incele-ve-hatalari"). */
export function suggestName(text: string): string {
  const first = String(text ?? '').trim().split(/\r?\n/)[0] ?? '';
  const words = first.replace(/^\/\S+\s*/, '').split(/\s+/).filter(Boolean).slice(0, 4).join(' ');
  return slugName(words);
}

/** Çalışma klasörü komut dosyası gövdesi (.nova/commands/<ad>.md): şablon metni olduğu gibi, sonda tek satır sonu. */
export const commandFileBody = (text: string): string => `${String(text ?? '').replace(/\r\n/g, '\n').trim().slice(0, MAX_TEXT)}\n`;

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
