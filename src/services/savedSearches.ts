// Kayıtlı aramalar (GZ6): adlandırılmış sorgu + bayraklar + dahil/hariç kapsamı. Yalnız bu cihazda (localStorage, içerik sınıfı: sorgu metni
// kod parçası içerebilir); ağa gitmez, "Yerel verilerim"den dışa aktarılır/silinir. Saf mantık: test Vite SSR ile yükler.
import { readJson, writeJson } from './localStore';

export const SAVED_KEY = 'nova.search.saved.v1';
export const MAX_SAVED = 20;
export interface SavedSearch { name: string; query: string; caseSensitive: boolean; regex: boolean; wholeWord: boolean; include: string; exclude: string }

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').slice(0, max) : ''); // eslint-disable-line no-control-regex

/** Bozuk/yabancı girdiyi güvenli kayda çevirir; ad ya da sorgu boşsa null. */
export function sanitizeSaved(raw: unknown): SavedSearch | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const name = str(r.name, 40).trim();
  const query = str(r.query, 200);
  if (!name || !query.trim()) return null;
  return { name, query, caseSensitive: r.caseSensitive === true, regex: r.regex === true, wholeWord: r.wholeWord === true, include: str(r.include, 200).trim(), exclude: str(r.exclude, 200).trim() };
}

export function sanitizeList(raw: unknown): SavedSearch[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: SavedSearch[] = [];
  for (const it of raw) {
    const s = sanitizeSaved(it);
    if (!s || seen.has(s.name.toLowerCase())) continue;
    seen.add(s.name.toLowerCase());
    out.push(s);
    if (out.length >= MAX_SAVED) break;
  }
  return out;
}

/** Aynı adlı kaydı günceller, yoksa başa ekler; sınır aşılırsa en eskisi düşer. */
export function upsert(list: SavedSearch[], item: SavedSearch): SavedSearch[] {
  const s = sanitizeSaved(item);
  if (!s) return list;
  return sanitizeList([s, ...list.filter((x) => x.name.toLowerCase() !== s.name.toLowerCase())]);
}
export const removeByName = (list: SavedSearch[], name: string): SavedSearch[] => list.filter((x) => x.name !== name);

const isArr = (v: unknown): v is unknown[] => Array.isArray(v);
export const loadSaved = (): SavedSearch[] => sanitizeList(readJson<unknown[]>(SAVED_KEY, [], isArr));
export const storeSaved = (list: SavedSearch[]): void => { writeJson(SAVED_KEY, sanitizeList(list)); };
