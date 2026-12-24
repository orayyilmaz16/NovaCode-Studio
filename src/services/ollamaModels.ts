// Ollama model yöneticisi (renderer yardımcıları): ad doğrulaması (ana süreçteki kuralın aynısı), boyut biçimi, ilerleme metni. Saf mantık.
// Ağ işlemlerini ana süreç yapar (electron/ai/ollama-manager.cjs; yalnız yerel uç nokta). Test: scripts/tests/ollama-manager.test.cjs.
const NAME_RE = /^[a-z0-9][a-z0-9._-]{0,63}(?:\/[a-z0-9][a-z0-9._-]{0,63})?(?::[A-Za-z0-9][A-Za-z0-9._-]{0,63})?$/i;

/** Geçerli model adı mı: `ad`, `ad:etiket`, `alan/ad[:etiket]`; özel kayıt sunucusu (`host.örnek/ad`) kabul edilmez. */
export function validModelName(name: string): boolean {
  if (typeof name !== 'string' || name.length < 1 || name.length > 130 || !NAME_RE.test(name)) return false;
  return !(name.includes('/') && name.split('/')[0].includes('.'));
}

/** Bayt → "1,9 GB" / "420 MB" (ondalık ayracı dile göre `Intl`). */
export function formatBytes(n: number, locale?: string): string {
  if (!Number.isFinite(n) || n <= 0) return '';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let v = n, i = 0;
  while (v >= 1000 && i < units.length - 1) { v /= 1000; i++; }
  const f = new Intl.NumberFormat(locale, { maximumFractionDigits: v >= 100 || i === 0 ? 0 : 1 });
  return `${f.format(v)} ${units[i]}`;
}

export interface PullState { name: string; status: string; percent: number | null; done: boolean }
/** Ana süreçten gelen ilerleme olayını durumlaştırır; biçimsiz olay null. */
export function toPullState(ev: unknown): PullState | null {
  if (!ev || typeof ev !== 'object') return null;
  const o = ev as Record<string, unknown>;
  if (typeof o.name !== 'string') return null;
  const percent = typeof o.percent === 'number' && Number.isFinite(o.percent) ? Math.max(0, Math.min(100, Math.round(o.percent))) : null;
  return { name: o.name.slice(0, 130), status: typeof o.status === 'string' ? o.status.slice(0, 60) : '', percent, done: o.done === true };
}
