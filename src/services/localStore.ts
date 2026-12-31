/**
 * Yerel depo (localStorage) okuma/yazma yardımcısı (G4, 31.12.2026). Anahtarlar `scripts/storage-keys.json` kaydında sınıflıdır
 * (tercih / içerik; KVKK: yalnız cihazda, ağa gitmez). Depolama kapalı/dolu/özel kip olabilir: hiçbir çağrı istisna fırlatmaz,
 * okumada varsayılan döner, yazma sessizce atlanır (yazılamadı = tercih bu oturumda kalır).
 */
type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
const store = (): Store | null => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
    return typeof localStorage !== 'undefined' ? localStorage : null; // pencere dışı ortam (test/çalışan) için genel nesne
  } catch { return null; }
};

export function readString(key: string, fallback = ''): string {
  try { const v = store()?.getItem(key); return v == null ? fallback : v; } catch { return fallback; }
}
export function writeString(key: string, value: string): boolean {
  try { store()?.setItem(key, value); return !!store(); } catch { return false; }
}
/** '1'/'0' bayrağı: kayıt yoksa varsayılan. */
export function readFlag(key: string, fallback = false): boolean {
  const v = readString(key, '');
  return v === '1' ? true : v === '0' ? false : fallback;
}
export function writeFlag(key: string, on: boolean): boolean { return writeString(key, on ? '1' : '0'); }
/** JSON: bozuk ya da `check` doğrulamasından geçmeyen kayıt varsayılana düşer (eski sürüm/elle bozulma). */
export function readJson<T>(key: string, fallback: T, check?: (v: unknown) => v is T): T {
  try {
    const raw = store()?.getItem(key);
    if (raw == null) return fallback;
    const v: unknown = JSON.parse(raw);
    return check ? (check(v) ? v : fallback) : (v as T);
  } catch { return fallback; }
}
export function writeJson(key: string, value: unknown): boolean {
  try { return writeString(key, JSON.stringify(value)); } catch { return false; }
}
export function removeKey(key: string): void { try { store()?.removeItem(key); } catch { /* kapalı */ } }
