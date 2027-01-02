// Davet belgesi (OR1): HMAC-SHA256 imzalı `{r: oda, p: rol, e: bitiş(ms)}`. Sunucuda saklanmaz, imza doğrulanır.
// Kişi bilgisi içermez. Rol: "r" (salt okunur) | "rw" (yazar) | "owner" (yazar + atma). Gizli anahtar NOVA_SYNC_INVITE_SECRET (yoksa davet kapalı).
import { createHmac, timingSafeEqual } from 'node:crypto';

export const ROLES = ['r', 'rw', 'owner']; // owner: yazar + katılımcıyı atabilir (OR1 adım 4)
export const MAX_TTL_MS = 30 * 24 * 3600_000;
export const MIN_TTL_MS = 60_000;
const b64 = (s) => Buffer.from(s).toString('base64url');
const sig = (body, secret) => createHmac('sha256', secret).update(body).digest('base64url');

export function signInvite({ room, role, exp }, secret) {
  if (!secret || typeof room !== 'string' || !room || !ROLES.includes(role) || !Number.isFinite(exp)) return '';
  const body = b64(JSON.stringify({ r: room, p: role, e: Math.floor(exp) }));
  return `${body}.${sig(body, secret)}`;
}

/** Geçerliyse { room, role, exp }, değilse null (imza, biçim, rol, süre). Zamanlama saldırısına karşı sabit süreli karşılaştırma. */
export function verifyInvite(token, secret, now = Date.now()) {
  if (!secret || typeof token !== 'string' || token.length > 1024) return null;
  const dot = token.indexOf('.');
  if (dot < 1 || token.indexOf('.', dot + 1) !== -1) return null;
  const body = token.slice(0, dot);
  const a = Buffer.from(token.slice(dot + 1));
  const b = Buffer.from(sig(body, secret));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  let o;
  try { o = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')); } catch { return null; }
  if (!o || typeof o.r !== 'string' || !ROLES.includes(o.p) || !Number.isFinite(o.e) || o.e <= now) return null;
  return { room: o.r, role: o.p, exp: o.e };
}
