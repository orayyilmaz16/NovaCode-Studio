'use strict';
// Gizlilik panosu (GV1): pencerenin (renderer) ağ isteklerinin yalnız ANA BİLGİSAYAR adı ve sayısı, yalnız bellekte ve oturum boyunca tutulur.
// Yol, sorgu, başlık, gövde, IP ve kullanıcı kimliği KAYDEDİLMEZ; diske yazılmaz; ağa gönderilmez. Yerel adresler (localhost, 127.x, ::1) ve
// http/https/ws/wss dışındaki şemalar sayılmaz.
// KAPSAM SINIRI: yalnız pencerelerin (Chromium) istekleri. Ana süreçteki Node istekleri (güncelleme kontrolü, MCP/OAuth, git, AI sağlayıcı
// çağrıları, eklenti mağazası) burada GÖRÜNMEZ. Arayüz bunu açıkça söyler; "tüm ağ trafiği" iddiası yapılmaz. Ayrıntı: docs/brain/actions/security-kvkk.md
const MAX_HOSTS = 200;
const LOCAL = /^(localhost|127(?:\.\d{1,3}){3}|\[?::1\]?|0\.0\.0\.0)$/i;

function createNetLog(now = Date.now) {
  const hosts = new Map(); // ana bilgisayar -> { count, last }
  let total = 0;
  const since = now();

  /** Adresten yalnız ana bilgisayar adını çıkarır; sayılmayacaksa null. */
  function hostOf(url) {
    let u;
    try { u = new URL(String(url)); } catch { return null; }
    if (!/^(https?|wss?):$/.test(u.protocol)) return null;
    const h = u.hostname.toLowerCase();
    if (!h || h.length > 253 || LOCAL.test(h)) return null;
    return h;
  }

  function record(url) {
    const h = hostOf(url);
    if (!h) return false;
    total += 1;
    const cur = hosts.get(h);
    if (cur) { cur.count += 1; cur.last = now(); return true; }
    if (hosts.size >= MAX_HOSTS) return true; // toplama girer, ayrı satır açılmaz
    hosts.set(h, { count: 1, last: now() });
    return true;
  }

  const snapshot = () => ({
    total,
    since,
    capped: hosts.size >= MAX_HOSTS,
    hosts: [...hosts.entries()].map(([host, v]) => ({ host, count: v.count, last: v.last })).sort((a, b) => b.count - a.count),
  });
  const clear = () => { hosts.clear(); total = 0; };
  return { record, snapshot, clear, hostOf };
}

/** İstek gözlemcisi: her zaman isteği değiştirmeden geçirir (callback({})). */
function attach(session, log) {
  session.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] }, (details, cb) => {
    try { log.record(details.url); } catch { /* sayaç hatası isteği bozmaz */ }
    cb({});
  });
}

function register({ ipcMain, fromMain, log }) {
  ipcMain.handle('privacy:net', (e) => (fromMain(e) ? log.snapshot() : null));
  ipcMain.handle('privacy:netClear', (e) => { if (fromMain(e)) log.clear(); return true; });
}

module.exports = { createNetLog, attach, register, MAX_HOSTS };
