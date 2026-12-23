// Ayarlar sayfası "Değiştirilenler" görünümünün saf mantığı: hangi ayarlar varsayılandan farklı, listeyi nasıl süzeriz.
// Veri yalnız cihazdaki ayar değerleridir; ağa gitmez. Arayüz: SettingsPage.tsx, test: settings-modified.test.cjs.
import type { SettingValue, SettingsValues } from './settings';

interface DefLike { id: string; hidden?: boolean }

/** Varsayılandan farklı ayarların kimlikleri (şema sırasıyla). Kimlik virgül içermez, anahtar olarak birleştirilebilir. */
export function modifiedIds(values: SettingsValues, defaults: Record<string, SettingValue>, schema: readonly DefLike[]): string[] {
  const out: string[] = [];
  for (const d of schema) if (values[d.id] !== defaults[d.id]) out.push(d.id);
  return out;
}

/** Kararlı dize anahtarı: useSettingsSlice yalnız küme değişince yeniden çizsin. */
export const modifiedKey = (ids: readonly string[]): string => ids.join(',');
export const parseModifiedKey = (key: string): Set<string> => new Set(key ? key.split(',') : []);

/** Verilen girişlerden yalnız değiştirilmiş ve görünür olanları (sırayı koruyarak) bırakır. */
export function keepModified<T extends { id: string }>(entries: readonly T[], modified: ReadonlySet<string>, isShown: (e: T) => boolean = () => true): T[] {
  return entries.filter((e) => modified.has(e.id) && isShown(e));
}
