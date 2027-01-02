'use strict';
// Ortak oturum daveti üretimi (OR1 adım 3): sunucudaki POST /invite'a ana süreçten gider; paylaşılan belirteç ana süreçte kalır (şifreli depo),
// renderer yalnız sunucu adresi, oda, rol ve süre verir. Yanıt yalnız davet belgesi + bitiş; günlüğe ya da diske yazılmaz.
const SERVER_OK = /^(wss:\/\/[a-z0-9.-]+(:\d{1,5})?(\/[A-Za-z0-9._~\/-]*)?|ws:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?(\/[A-Za-z0-9._~\/-]*)?)$/i;
const ROOM_OK = /^[A-Za-z0-9-]{8,128}$/;
const INVITE_OK = /^[A-Za-z0-9_-]{10,700}\.[A-Za-z0-9_-]{20,100}$/;

/** Doğrulanmış girdiden POST adresi; geçersizse ''. wss→https, ws→http. */
function inviteEndpoint(server) {
  const s = typeof server === 'string' ? server.trim().replace(/\/+$/, '') : '';
  if (s.length > 200 || !SERVER_OK.test(s) || /@/.test(s)) return '';
  return s.replace(/^wss:/i, 'https:').replace(/^ws:/i, 'http:') + '/invite';
}

/** @returns {Promise<{success:true,invite:string,expires:number}|{success:false,error:string}>} */
async function createInvite(input, token, fetchImpl = fetch) {
  const i = input && typeof input === 'object' ? input : {};
  const url = inviteEndpoint(i.server);
  const ttl = Number(i.ttlSec);
  if (!url || !ROOM_OK.test(String(i.room || '')) || !['r', 'rw', 'owner'].includes(i.role) || !Number.isInteger(ttl) || ttl < 60 || ttl > 30 * 24 * 3600) return { success: false, error: 'invalid-input' };
  if (!token) return { success: false, error: 'no-token' };
  try {
    const res = await fetchImpl(url, {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000),
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ room: i.room, role: i.role, ttlSec: ttl })
    });
    if (res.status === 404) return { success: false, error: 'disabled' };
    if (res.status === 401) return { success: false, error: 'unauthorized' };
    if (!res.ok) return { success: false, error: 'failed' };
    const text = await res.text();
    if (text.length > 2048) return { success: false, error: 'failed' };
    const j = JSON.parse(text);
    if (typeof j.invite !== 'string' || !INVITE_OK.test(j.invite) || !Number.isFinite(j.expires)) return { success: false, error: 'failed' };
    return { success: true, invite: j.invite, expires: j.expires };
  } catch { return { success: false, error: 'failed' }; }
}

function register({ ipcMain, fromMain, readSecret }) {
  ipcMain.handle('collab:createInvite', async (e, input) => {
    if (!fromMain(e)) return { success: false, error: 'invalid-input' };
    return createInvite(input, await readSecret('collabToken'));
  });
}

module.exports = { register, createInvite, inviteEndpoint };
