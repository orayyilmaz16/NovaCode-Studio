import { CATEGORIES, SCHEMA } from './settings';

// Ayarlar sayfasına yönlendirme: hedef bir kategori kimliği ('files') ya da tek bir ayar kimliği ('formatOnSave') olabilir.
// Hedef localStorage'a yazılır (sayfa henüz açık değilse açılışta okunur); sayfa zaten açıksa olay ile haber verilir.
const KEY = 'nova.settings.category';
export const SETTINGS_GOTO_EVENT = 'nova-settings-goto';

export interface SettingsTarget { cat: string; focus?: string }

/** Kategori ya da ayar kimliğini çözer; bilinmeyen hedef null (sayfa ilk kategoriyle açılır). */
export function resolveSettingsTarget(want: string | null | undefined): SettingsTarget | null {
  if (!want) return null;
  if (CATEGORIES.some((c) => c.id === want)) return { cat: want };
  const d = SCHEMA.find((s) => s.id === want && !s.hidden);
  return d ? { cat: d.category, focus: d.id } : null;
}

export function requestSettingsTarget(target: string) {
  try { window.localStorage.setItem(KEY, target); } catch { /* depolama kapalı */ }
  window.dispatchEvent(new Event(SETTINGS_GOTO_EVENT));
}
/** Okur ama silmez (React StrictMode başlatıcıyı iki kez çalıştırır); silme `clearSettingsTarget` ile açılış sonrası. */
export function peekSettingsTarget(): SettingsTarget | null {
  try { return resolveSettingsTarget(window.localStorage.getItem(KEY)); } catch { return null; }
}
export function clearSettingsTarget() {
  try { window.localStorage.removeItem(KEY); } catch { /* depolama kapalı */ }
}
