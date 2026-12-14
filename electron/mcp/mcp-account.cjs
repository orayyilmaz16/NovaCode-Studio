'use strict';
// "Hangi hesapla bağlı?" bilgisi: sunucunun KENDİ salt-okunur "ben kimim" aracını (get_me, whoami...) bağlanınca bir kez çağırır.
// Yeni dış adres açılmaz (istek, kullanıcının zaten bağlandığı sunucuya gider); yalnız kullanıcı adı bellekte tutulur,
// diske yazılmaz, günlüğe düşmez, yapay zekâya gönderilmez. E-posta ve diğer alanlar bilerek okunmaz.

const WHOAMI_TOOLS = Object.freeze(['get_me', 'whoami', 'get_current_user', 'get_authenticated_user', 'current_user']);
const FIELDS = Object.freeze(['login', 'username', 'user_name', 'handle', 'name']);
const MAX_LEN = 80;

/** Aracı seç: adı listede, sunucu "salt okunur" demiş ve zorunlu girdisi olmayan araç. Bulunamazsa null. */
function pickWhoamiTool(tools) {
  for (const name of WHOAMI_TOOLS) {
    const t = (Array.isArray(tools) ? tools : []).find((x) => x && x.name === name);
    if (!t || t.readOnly !== true) continue;
    const req = t.inputSchema && t.inputSchema.required;
    if (Array.isArray(req) && req.length) continue;
    return t.name;
  }
  return null;
}

const clean = (v) => {
  if (typeof v !== 'string') return '';
  // eslint-disable-next-line no-control-regex
  return v.replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, MAX_LEN);
};

/** Araç çıktısından yalnız görünen ad/kullanıcı adı: JSON değilse (serbest metin) hiçbir şey gösterilmez. */
function extractAccount(text) {
  let data;
  try { data = JSON.parse(String(text || '')); } catch { return ''; }
  const roots = [data, data && data.user, data && data.data, data && data.viewer].filter((x) => x && typeof x === 'object' && !Array.isArray(x));
  for (const o of roots) for (const f of FIELDS) { const v = clean(o[f]); if (v) return v; }
  return '';
}

module.exports = { WHOAMI_TOOLS, pickWhoamiTool, extractAccount };
