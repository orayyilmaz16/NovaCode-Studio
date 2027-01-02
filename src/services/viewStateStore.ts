// Editör görünüm durumunun (imleç, kaydırma, KATLAMA) dosya başına hatırlanması (ED2). Yalnız bu cihazda (localStorage, içerik sınıfı:
// anahtar dosya yoludur, kullanıcı adı içerebilir); ağa gitmez, "Yerel verilerim"den dışa aktarılır/silinir. Yalnız gerçek dosyalar (file://).
// Bozuk/aşırı büyük kayıt atılır; en çok MAX_FILES dosya (en eski düşer). Monaco'nun saveViewState çıktısı olduğu gibi saklanır.
import { readJson, writeJson } from './localStore';

export const VIEWSTATE_KEY = 'nova.editor.viewstate.v1';
export const MAX_FILES = 100;
export const MAX_STATE_CHARS = 20_000;

type Entry = { k: string; v: Record<string, unknown> };
const isArr = (v: unknown): v is unknown[] => Array.isArray(v);

export const isFileModel = (uri: string): boolean => typeof uri === 'string' && uri.startsWith('file:///') && uri.length < 2048;

/** Yalnız bilinen üst anahtarlar, boyut sınırlı; aksi halde null. */
export function sanitizeState(raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const k of ['cursorState', 'viewState', 'contributionsState']) if (o[k] !== undefined) out[k] = o[k];
  if (Object.keys(out).length === 0) return null;
  try { return JSON.stringify(out).length <= MAX_STATE_CHARS ? out : null; } catch { return null; }
}

export function loadAll(): Entry[] {
  const list = readJson<unknown[]>(VIEWSTATE_KEY, [], isArr);
  const out: Entry[] = [];
  for (const e of list) {
    const x = e as { k?: unknown; v?: unknown };
    const v = sanitizeState(x?.v);
    if (typeof x?.k === 'string' && isFileModel(x.k) && v && !out.some((o) => o.k === x.k)) out.push({ k: x.k, v });
  }
  return out.slice(-MAX_FILES);
}

export const getState = (uri: string): Record<string, unknown> | null => loadAll().find((e) => e.k === uri)?.v ?? null;

/** Kaydeder (en yeni sona); geçersiz durumda kaydı siler. */
export function setState(uri: string, state: unknown): void {
  if (!isFileModel(uri)) return;
  const all = loadAll().filter((e) => e.k !== uri);
  const v = sanitizeState(state);
  if (v) all.push({ k: uri, v });
  writeJson(VIEWSTATE_KEY, all.slice(-MAX_FILES));
}
