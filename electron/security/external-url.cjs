'use strict';
// Dış bağlantı doğrulaması: tarayıcıda açılacak adres tek yerde ayrıştırılır ve normalleştirilir.
// Yalnız https; kimlik bilgisi (kullanıcı:parola@) yok; hosts verilirse ana makine birebir listede olmalı.
// Dönen değer URL'nin NORMALLEŞMİŞ hâlidir (ham metin işletim sistemine verilmez). Geçersizse null.
// Kural: docs/brain/actions/security-kvkk.md

/**
 * @param {unknown} raw
 * @param {string[]=} hosts izinli ana makine adları (küçük harf, birebir); verilmezse her https adresi kabul
 * @returns {string|null}
 */
function safeHttpsUrl(raw, hosts) {
  if (typeof raw !== 'string' || !raw || raw.length > 2048) return null;
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f\\]/.test(raw)) return null; // satır sonu, kontrol karakteri ve ters bölü (ayrıştırıcı farkı) yok
  let u;
  try { u = new URL(raw); } catch { return null; }
  if (u.protocol !== 'https:' || u.username || u.password) return null;
  if (Array.isArray(hosts) && !hosts.includes(u.hostname.toLowerCase())) return null;
  const out = u.toString();
  // Kararlılık: normalleşmiş adres yeniden ayrıştırılınca aynı olmalı (IDN/punycode gibi ayrıştırıcı uç durumlarında kendi çıktısını reddeden adres işletim sistemine verilmez; fuzz bulgusu 30.12.2026)
  try { if (new URL(out).toString() !== out) return null; } catch { return null; }
  return out;
}

module.exports = { safeHttpsUrl };
