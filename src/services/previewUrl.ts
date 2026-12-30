/** Önizleme adres doğrulayıcıları (saf). Ana süreçteki `electron/security/external-url.cjs` ile aynı sertlik: kontrol karakteri/ters bölü/boşluk yok, kimlik bilgisi yok,
 *  normalleşmiş çıktı yeniden ayrıştırılınca aynı (kararlı), en çok 2048 karakter. Fuzz: scripts/tests/preview-url.test.cjs */
const MAX = 2048;
// eslint-disable-next-line no-control-regex
const BAD = /[\u0000-\u0020\u007f\\]/;

function parse(raw: string): URL | null {
  if (typeof raw !== 'string' || !raw || raw.length > MAX || BAD.test(raw)) return null;
  try { const u = new URL(raw); return u.username || u.password || !u.hostname ? null : u; } catch { return null; }
}
function stable(u: URL): string | null {
  const out = u.toString();
  try { return new URL(out).toString() === out ? out : null; } catch { return null; }
}

/** Önizlemedeki bağlantı tıklaması: https, ya da döngü adresinde http. */
export function safeExternalUrl(raw: string): string | null {
  const u = parse(raw);
  if (!u) return null;
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname);
  return u.protocol === 'https:' || (u.protocol === 'http:' && loopback) ? stable(u) : null;
}

/** Yerel sunucu önizlemesi: yalnız http + localhost/127.0.0.1 ([::1] CSP frame-src'ta geçerli kaynak değil, S-01), uygulamanın kendi kökeni olmayan. */
export function safeLocalUrl(raw: string, appOrigin: string): string | null {
  const u = parse(typeof raw === 'string' ? raw.trim() : '');
  if (!u || u.protocol !== 'http:' || !['localhost', '127.0.0.1'].includes(u.hostname) || u.origin === appOrigin) return null;
  return stable(u);
}
