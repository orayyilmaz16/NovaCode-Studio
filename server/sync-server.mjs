#!/usr/bin/env node
// NovaCode Studio gerçek zamanlı senkron sunucusu (Yjs protokolü, açık kaynak, kendi sunucunda çalışır).
// Kullanım:
//   NOVA_SYNC_TOKEN=<uzun-rastgele-token> PORT=1234 node server/sync-server.mjs
// Token zorunludur: istemci WebSocket alt protokolüyle gönderir (Sec-WebSocket-Protocol: nova-sync, nova-auth.<base64url(token)>);
// token URL'de taşınmaz, günlüğe yazılmaz. Eski istemciler için ?token= yalnız NOVA_SYNC_ALLOW_QUERY_TOKEN=1 ile kabul edilir.
// Token'sız açmak için NOVA_SYNC_ALLOW_ANON=1 gerekir (yalnız yerel test).
// GitHub girişi (isteğe bağlı): NOVA_SYNC_GITHUB_AUTH=1 ise istemci GitHub oturumunu kanıtlamak zorundadır
// (Sec-WebSocket-Protocol: nova-ghauth.<base64url(github-token)>). Sunucu token'ı yalnız GET https://api.github.com/user ile doğrular,
// yalnız SHA-256 özetini 5 dk önbelleğe alır; token ve kullanıcı adı diske/günlüğe yazılmaz. NOVA_SYNC_GITHUB_USERS=ad1,ad2 (isteğe bağlı) yalnız bu kullanıcılara izin verir.
// GitHub modunda NOVA_SYNC_TOKEN de tanımlıysa ikisi birden gerekir.
// Oturum akışı (önerilen): istemci GitHub token'ını yalnız bir kez POST /auth ile (Authorization: Bearer) gönderir, sunucu 12 saatlik imzalı oturum verir;
// WebSocket'e yalnız bu oturum gider (Sec-WebSocket-Protocol: nova-session.<oturum>), GitHub token'ı WebSocket'ten hiç geçmez. GET /auth token'sız
// yalnız "GitHub girişi isteniyor" (401 + X-Nova-Auth: github) yanıtı verir; istemci token'ı ancak bunu görünce gönderir. İmza anahtarı NOVA_SYNC_SESSION_SECRET
// (yoksa her başlatmada rastgele; yeniden başlatma oturumları geçersiz kılar).
// Ek ayarlar (hepsi isteğe bağlı): NOVA_SYNC_ALLOWED_ORIGINS (virgülle ayrılmış Origin listesi; varsayılan: Origin'siz, file/null ve localhost),
// NOVA_SYNC_MAX_CONNS, NOVA_SYNC_MAX_CONNS_PER_IP, NOVA_SYNC_MAX_ROOMS, NOVA_SYNC_ROOM_TTL_MS, NOVA_SYNC_MAX_DOC_BYTES (oda başına toplam güncelleme, varsayılan 64 MB), NOVA_SYNC_TRUST_PROXY=1 (X-Forwarded-For).
// İzleme: GET /metrics (Prometheus metni; Authorization: Bearer <token>), `server/deploy/status.sh` özetler. Veri yalnızca bellektedir; son bağlantı kapandıktan sonra oda silinir, istemciler dosya içeriğini yeniden gönderir.
import http from 'node:http';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { WebSocketServer } from 'ws';
import { MAX_TTL_MS, MIN_TTL_MS, ROLES, signInvite, verifyInvite } from './invite.mjs';
import * as Y from 'yjs';
import * as syncProtocol from 'y-protocols/sync';
import * as awarenessProtocol from 'y-protocols/awareness';
import * as encoding from 'lib0/encoding';
import * as decoding from 'lib0/decoding';

const PORT = Number(process.env.PORT || 1234);
const TOKEN = process.env.NOVA_SYNC_TOKEN || '';
const ALLOW_ANON = process.env.NOVA_SYNC_ALLOW_ANON === '1';
const GH_AUTH = process.env.NOVA_SYNC_GITHUB_AUTH === '1';
const GH_USERS = (process.env.NOVA_SYNC_GITHUB_USERS || '').split(',').map((u) => u.trim().toLowerCase()).filter(Boolean);
const GH_PREFIX = 'nova-ghauth.';
const SESS_PREFIX = 'nova-session.';
const SESSION_MS = 12 * 60 * 60_000;
const SESSION_SECRET = process.env.NOVA_SYNC_SESSION_SECRET || randomBytes(32).toString('hex');
const GH_OK_MS = 5 * 60_000;
const GH_BAD_MS = 60_000;
const MAX_ROOM_NAME = 512;
const MAX_MESSAGE_BYTES = 5 * 1024 * 1024;
const intEnv = (k, d) => { const n = Number(process.env[k]); return Number.isFinite(n) && n > 0 ? Math.floor(n) : d; };
const MAX_CONNS = intEnv('NOVA_SYNC_MAX_CONNS', 200);
const MAX_CONNS_PER_IP = intEnv('NOVA_SYNC_MAX_CONNS_PER_IP', 20);
const MAX_ROOMS = intEnv('NOVA_SYNC_MAX_ROOMS', 500);
// Oda başına toplam güncelleme baytı: tek katılımcı 5 MB'lık iletilerle sunucu belleğini şişiremez (yorum/sohbet dâhil). Aşan bağlantı 1009 ile kapanır.
const MAX_DOC_BYTES = intEnv('NOVA_SYNC_MAX_DOC_BYTES', 64 * 1024 * 1024);
// Satır yorumları (istemci Y.Array 'nova-comments', en çok 200): sunucu da sınırı uygular; payı aşan bağlantı kapatılır (yorum şişirme).
const MAX_COMMENTS = intEnv('NOVA_SYNC_MAX_COMMENTS', 250);
const ROOM_TTL_MS = intEnv('NOVA_SYNC_ROOM_TTL_MS', 60_000);
const FAIL_LIMIT = 10; // pencere içinde izin verilen başarısız deneme
const FAIL_WINDOW_MS = 60_000;
const BLOCK_MS = 5 * 60_000;
const ALLOW_QUERY_TOKEN = process.env.NOVA_SYNC_ALLOW_QUERY_TOKEN === '1';
const TRUST_PROXY = process.env.NOVA_SYNC_TRUST_PROXY === '1';
const ALLOWED_ORIGINS = (process.env.NOVA_SYNC_ALLOWED_ORIGINS || '').split(',').map((o) => o.trim()).filter(Boolean);
const INVITE_SECRET = process.env.NOVA_SYNC_INVITE_SECRET || ''; // OR1: davet belgeleri (rol + süre); yoksa davet kapalı
const REQUIRE_INVITE = process.env.NOVA_SYNC_REQUIRE_INVITE === '1' && !!INVITE_SECRET; // paylaşılan token yerine yalnız davet kabul edilir
const INV_PREFIX = 'nova-inv.';
const MAX_INVITE_BODY = 2048;
const PROTOCOL = 'nova-sync';
const AUTH_PREFIX = 'nova-auth.';

if (!TOKEN && !ALLOW_ANON && !GH_AUTH) {
  console.error('NOVA_SYNC_TOKEN (ya da NOVA_SYNC_GITHUB_AUTH=1) tanımlı değil. Güvenlik için sunucu başlatılmadı.');
  process.exit(1);
}

// Beklenmeyen hata süreci düşürmesin; ayrıntı (token/içerik) yazılmaz.
process.on('uncaughtException', (e) => { stats.errors += 1; console.error('uncaughtException:', e && e.name); });
process.on('unhandledRejection', (e) => { stats.errors += 1; console.error('unhandledRejection:', e && e.name); });

// Metrikler (yalnız sayaç/ölçü: IP, oda adı, token, içerik YOK). GET /metrics, Authorization: Bearer <token> ister.
const startedAt = Date.now();
const stats = { connectionsTotal: 0, messagesTotal: 0, bytesIn: 0, errors: 0,
  rejects: { auth: 0, origin: 0, blocked: 0, limit: 0, badRequest: 0, readonly: 0, admin: 0, kicked: 0 } };

const messageSync = 0;
const messageAwareness = 1;
const messageAdmin = 100; // istemci → sunucu: { kick: <awareness kimliği> } (yalnız owner)
const messageRoles = 101; // sunucu → istemci: { <awareness kimliği>: 'r'|'rw'|'owner' } (yalnız görüntü)
const docs = new Map();

function tokenOk(provided) {
  if (!TOKEN) return ALLOW_ANON || GH_AUTH;
  const a = Buffer.from(provided || '');
  const b = Buffer.from(TOKEN);
  return a.length === b.length && timingSafeEqual(a, b);
}

function extractInvite(req) {
  const protos = String(req.headers['sec-websocket-protocol'] || '').split(',').map((p) => p.trim());
  for (const p of protos) if (p.startsWith(INV_PREFIX)) return p.slice(INV_PREFIX.length);
  return '';
}

function originOk(origin) {
  if (ALLOWED_ORIGINS.length) return !origin || ALLOWED_ORIGINS.includes(origin);
  if (!origin || origin === 'null' || origin.startsWith('file://')) return true;
  try {
    const h = new URL(origin).hostname;
    return h === 'localhost' || h === '127.0.0.1' || h === '[::1]';
  } catch { return false; }
}

function clientIp(req) {
  if (TRUST_PROXY) {
    const xf = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    if (xf) return xf;
  }
  return req.socket.remoteAddress || 'unknown';
}

// IP başına başarısız deneme sınırı (bellek içi, kayan pencere)
const failures = new Map(); // ip -> { count, first, blockedUntil }
function isBlocked(ip) {
  const f = failures.get(ip);
  return !!f && f.blockedUntil > Date.now();
}
function recordFailure(ip) {
  const now = Date.now();
  let f = failures.get(ip);
  if (!f || (now - f.first > FAIL_WINDOW_MS && f.blockedUntil < now)) f = { count: 0, first: now, blockedUntil: 0 };
  f.count += 1;
  if (f.count >= FAIL_LIMIT) f.blockedUntil = now + BLOCK_MS;
  failures.set(ip, f);
}
setInterval(() => {
  const now = Date.now();
  for (const [ip, f] of failures) if (f.blockedUntil < now && now - f.first > FAIL_WINDOW_MS) failures.delete(ip);
}, 60_000).unref();

const connsPerIp = new Map();
let totalConns = 0;

function extractToken(req, url) {
  const protos = String(req.headers['sec-websocket-protocol'] || '').split(',').map((p) => p.trim());
  for (const p of protos) {
    if (p.startsWith(AUTH_PREFIX)) {
      try { return Buffer.from(p.slice(AUTH_PREFIX.length), 'base64url').toString('utf8'); } catch { return ''; }
    }
  }
  return ALLOW_QUERY_TOKEN ? url.searchParams.get('token') : '';
}

function extractGithubToken(req) {
  const protos = String(req.headers['sec-websocket-protocol'] || '').split(',').map((p) => p.trim());
  for (const p of protos) {
    if (p.startsWith(GH_PREFIX)) {
      try { return Buffer.from(p.slice(GH_PREFIX.length), 'base64url').toString('utf8'); } catch { return ''; }
    }
  }
  return '';
}

// İmzalı oturum: base64url({u: kullanıcı, e: bitiş ms}).imza (HMAC-SHA256). Kullanıcı adı yalnız imzalı oturumda taşınır, saklanmaz.
const sign = (payload) => createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
function makeSession(login) {
  const payload = Buffer.from(JSON.stringify({ u: login, e: Date.now() + SESSION_MS })).toString('base64url');
  return `${payload}.${sign(payload)}`;
}
function sessionLogin(session) {
  const i = session.indexOf('.');
  if (i < 1) return '';
  const payload = session.slice(0, i);
  const a = Buffer.from(session.slice(i + 1));
  const b = Buffer.from(sign(payload));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return '';
  try {
    const o = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!o || typeof o.u !== 'string' || typeof o.e !== 'number' || o.e < Date.now()) return '';
    return GH_USERS.length === 0 || GH_USERS.includes(o.u.toLowerCase()) ? o.u : '';
  } catch { return ''; }
}
function extractSession(req) {
  const protos = String(req.headers['sec-websocket-protocol'] || '').split(',').map((p) => p.trim());
  for (const p of protos) if (p.startsWith(SESS_PREFIX)) return p.slice(SESS_PREFIX.length);
  return '';
}

// GitHub token doğrulaması: yalnız /user çağrılır; sonuç token özetiyle kısa süre önbelleğe alınır (token saklanmaz).
const ghCache = new Map(); // sha256(token) -> { login, exp } (login '' = reddedildi)
setInterval(() => { const now = Date.now(); for (const [k, v] of ghCache) if (v.exp < now) ghCache.delete(k); }, 60_000).unref();
async function githubLogin(token) {
  if (!token || token.length > 500 || !/^[\w.-]+$/.test(token)) return '';
  const key = createHash('sha256').update(token).digest('hex');
  const hit = ghCache.get(key);
  if (hit && hit.exp > Date.now()) return hit.login;
  let login = '';
  try {
    const r = await fetch('https://api.github.com/user', {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'novacode-sync-server' },
      signal: AbortSignal.timeout(5000)
    });
    if (r.ok) {
      const j = await r.json();
      const l = j && typeof j.login === 'string' && /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(j.login) ? j.login : '';
      login = l && (GH_USERS.length === 0 || GH_USERS.includes(l.toLowerCase())) ? l : '';
    } else if (r.status !== 401 && r.status !== 403) {
      return ''; // GitHub geçici hatası: sonuç önbelleğe alınmaz
    }
  } catch { return ''; }
  if (ghCache.size < 5000) ghCache.set(key, { login, exp: Date.now() + (login ? GH_OK_MS : GH_BAD_MS) });
  return login;
}

function reject(socket, status) {
  try { socket.write(`HTTP/1.1 ${status}\r\nConnection: close\r\n\r\n`); } catch { /* soket kapalı */ }
  socket.destroy();
}

const ROLE_RANK = { r: 0, rw: 1, owner: 2 };
/** Katılımcı rolleri (yalnız görüntü): awareness kimliği → rol. Aynı kimliği birden çok bağlantı iddia ederse en düşük yetki gösterilir. */
function roleMap(doc) {
  const out = {};
  for (const [c, ids] of doc.conns) for (const id of ids) {
    const r = c.role || 'rw';
    if (!(id in out) || ROLE_RANK[r] < ROLE_RANK[out[id]]) out[id] = r;
  }
  return out;
}
function broadcastRoles(doc) {
  const enc = encoding.createEncoder();
  encoding.writeVarUint(enc, messageRoles);
  encoding.writeVarString(enc, JSON.stringify(roleMap(doc)));
  broadcast(doc, encoding.toUint8Array(enc));
}

/** Owner'ın atması (OR1 adım 4): hedef kimliği denetleyen owner OLMAYAN bağlantılar kapatılır (4403) ve davet/GitHub adı "atılanlar"a girer. */
function kickClient(doc, by, id) {
  for (const [c, ids] of [...doc.conns]) {
    if (c === by || c.role === 'owner' || !ids.has(id)) continue;
    if (c.kickKey) doc.kicked.add(c.kickKey);
    stats.rejects.kicked += 1;
    closeConn(doc, c, 4403);
  }
}

function closeConn(doc, conn, code) {
  const controlled = doc.conns.get(conn);
  if (controlled) {
    doc.conns.delete(conn);
    awarenessProtocol.removeAwarenessStates(doc.awareness, Array.from(controlled), null);
    scheduleRoomCleanup(doc);
    if (doc.conns.size > 0) broadcastRoles(doc);
  }
  try { if (code) conn.close(code); else conn.close(); } catch (e) { /* zaten kapalı */ }
}

// Son bağlantı kapanınca oda kısa bir süre sonra bellekten silinir (bellek tüketimi sınırı)
function scheduleRoomCleanup(doc) {
  if (doc.conns.size > 0 || doc.cleanupTimer) return;
  doc.cleanupTimer = setTimeout(() => {
    doc.cleanupTimer = null;
    if (doc.conns.size === 0 && docs.get(doc.name) === doc) {
      docs.delete(doc.name);
      doc.awareness.destroy();
      doc.destroy();
    }
  }, ROOM_TTL_MS);
  doc.cleanupTimer.unref();
}

function send(doc, conn, data) {
  if (conn.readyState !== 1) return closeConn(doc, conn);
  try {
    conn.send(data, (err) => { if (err) closeConn(doc, conn); });
  } catch (e) {
    closeConn(doc, conn);
  }
}

function broadcast(doc, data) {
  doc.conns.forEach((_, conn) => send(doc, conn, data));
}

function getDoc(name) {
  let doc = docs.get(name);
  if (doc) {
    if (doc.cleanupTimer) { clearTimeout(doc.cleanupTimer); doc.cleanupTimer = null; }
    return doc;
  }
  if (docs.size >= MAX_ROOMS) return null;
  doc = new Y.Doc();
  doc.name = name;
  doc.conns = new Map();
  doc.kicked = new Set(); // atılan davet özeti / GitHub adı (oda ömrü kadar, bellekte): aynı kimlikle yeniden girilemez
  doc.cleanupTimer = null;
  doc.awareness = new awarenessProtocol.Awareness(doc);
  doc.awareness.setLocalState(null);

  doc.awareness.on('update', ({ added, updated, removed }, conn) => {
    const changed = added.concat(updated, removed);
    if (conn !== null) {
      const controlled = doc.conns.get(conn);
      if (controlled) added.concat(updated).forEach((id) => controlled.add(id));
    }
    const enc = encoding.createEncoder();
    encoding.writeVarUint(enc, messageAwareness);
    encoding.writeVarUint8Array(enc, awarenessProtocol.encodeAwarenessUpdate(doc.awareness, changed));
    broadcast(doc, encoding.toUint8Array(enc));
    if (conn !== null) broadcastRoles(doc);
  });

  doc.bytes = 0;
  doc.on('update', (update) => {
    doc.bytes += update.byteLength;
    const enc = encoding.createEncoder();
    encoding.writeVarUint(enc, messageSync);
    syncProtocol.writeUpdate(enc, update);
    broadcast(doc, encoding.toUint8Array(enc));
  });

  docs.set(name, doc);
  return doc;
}

// GitHub modunda imleç adı sunucuca zorlanır: awareness güncellemesindeki user.name yalnız bağlantının doğrulanmış GitHub adı ya da boş olabilir
// (kullanıcı adını gizleyebilir, başkasının adını yazamaz). user yalnız { name, c } olarak yeniden yazılır; diğer alanlar (seçim vb.) korunur.
function sanitizeAwareness(update, login) {
  const dec = decoding.createDecoder(update);
  const len = decoding.readVarUint(dec);
  const enc = encoding.createEncoder();
  encoding.writeVarUint(enc, len);
  for (let i = 0; i < len; i++) {
    const clientId = decoding.readVarUint(dec);
    const clock = decoding.readVarUint(dec);
    let state = null;
    try { state = JSON.parse(decoding.readVarString(dec)); } catch { state = null; }
    if (state && typeof state === 'object' && state.user !== undefined) {
      const u = state.user && typeof state.user === 'object' ? state.user : {};
      const c = Number.isInteger(u.c) && u.c >= 0 && u.c < 1_000_000 ? u.c : 0;
      state.user = { name: login && typeof u.name === 'string' && u.name.toLowerCase() === login.toLowerCase() ? login : '', c };
    }
    encoding.writeVarUint(enc, clientId);
    encoding.writeVarUint(enc, clock);
    encoding.writeVarString(enc, JSON.stringify(state));
  }
  return encoding.toUint8Array(enc);
}

function handleMessage(conn, doc, message) {
  const decoder = decoding.createDecoder(message);
  const type = decoding.readVarUint(decoder);
  if (type === messageSync) {
    // Salt-okunur bağlantı (OR1): Yjs step2/update (yazma) sunucuda düşer; step1 (okuma isteği) serbest
    if (conn.role === 'r') {
      const peek = decoding.createDecoder(message);
      decoding.readVarUint(peek); // mesaj türü
      if (decoding.readVarUint(peek) !== 0) { stats.rejects.readonly += 1; return; } // 0 = step1; 1 = step2, 2 = update düşer
    }
    const enc = encoding.createEncoder();
    encoding.writeVarUint(enc, messageSync);
    syncProtocol.readSyncMessage(decoder, enc, doc, conn);
    if (encoding.length(enc) > 1) send(doc, conn, encoding.toUint8Array(enc));
  } else if (type === messageAdmin) {
    if (conn.role !== 'owner') { stats.rejects.admin += 1; return; } // yetki sunucuda: owner olmayan yönetim mesajı düşer
    let o = null;
    try { o = JSON.parse(decoding.readVarString(decoder)); } catch { return; }
    if (o && Number.isInteger(o.kick)) kickClient(doc, conn, o.kick);
  } else if (type === messageAwareness) {
    const upd = decoding.readVarUint8Array(decoder);
    awarenessProtocol.applyAwarenessUpdate(doc.awareness, GH_AUTH ? sanitizeAwareness(upd, conn.nsLogin || '') : upd, conn);
  }
}

function metricsText() {
  const m = process.memoryUsage();
  const blockedIps = [...failures.values()].filter((f) => f.blockedUntil > Date.now()).length;
  const lines = [
    ['nova_sync_up', 'gauge', 1],
    ['nova_sync_uptime_seconds', 'gauge', Math.floor((Date.now() - startedAt) / 1000)],
    ['nova_sync_connections', 'gauge', totalConns],
    ['nova_sync_connections_max', 'gauge', MAX_CONNS],
    ['nova_sync_rooms', 'gauge', docs.size],
    ['nova_sync_rooms_max', 'gauge', MAX_ROOMS],
    ['nova_sync_blocked_ips', 'gauge', blockedIps],
    ['nova_sync_connections_total', 'counter', stats.connectionsTotal],
    ['nova_sync_messages_total', 'counter', stats.messagesTotal],
    ['nova_sync_received_bytes_total', 'counter', stats.bytesIn],
    ['nova_sync_errors_total', 'counter', stats.errors],
    ['nova_sync_memory_rss_bytes', 'gauge', m.rss],
    ['nova_sync_memory_heap_used_bytes', 'gauge', m.heapUsed],
  ].map(([n, t, v]) => `# TYPE ${n} ${t}\n${n} ${v}`);
  lines.push('# TYPE nova_sync_rejected_total counter');
  for (const [reason, v] of Object.entries(stats.rejects)) lines.push(`nova_sync_rejected_total{reason="${reason}"} ${v}`);
  return lines.join('\n') + '\n';
}

const server = http.createServer(async (req, res) => {
  const path = (req.url || '/').split('?')[0];
  if (path === '/auth') {
    const hdr = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
    if (!GH_AUTH) { res.writeHead(404, hdr); return res.end('{}'); }
    // GET: token'sız yoklama. İstemci GitHub token'ını yalnız bu yanıtı görünce gönderir.
    if (req.method === 'GET') { res.writeHead(401, { ...hdr, 'X-Nova-Auth': 'github' }); return res.end('{"auth":"github"}'); }
    if (req.method !== 'POST') { res.writeHead(405, hdr); return res.end('{}'); }
    const ip = clientIp(req);
    if (isBlocked(ip)) { stats.rejects.blocked += 1; res.writeHead(429, hdr); return res.end('{}'); }
    const h = String(req.headers.authorization || '');
    const login = h.startsWith('Bearer ') ? await githubLogin(h.slice(7)) : '';
    if (!login) { recordFailure(ip); stats.rejects.auth += 1; res.writeHead(401, hdr); return res.end('{}'); }
    res.writeHead(200, hdr);
    return res.end(JSON.stringify({ session: makeSession(login), expires: Date.now() + SESSION_MS }));
  }
  if (path === '/invite') {
    const hdr = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' };
    if (!INVITE_SECRET || !TOKEN) { res.writeHead(404, hdr); return res.end('{}'); }
    if (req.method !== 'POST') { res.writeHead(405, hdr); return res.end('{}'); }
    const ip = clientIp(req);
    if (isBlocked(ip)) { stats.rejects.blocked += 1; res.writeHead(429, hdr); return res.end('{}'); }
    const h = String(req.headers.authorization || '');
    if (!h.startsWith('Bearer ') || !tokenOk(h.slice(7))) { recordFailure(ip); stats.rejects.auth += 1; res.writeHead(401, hdr); return res.end('{}'); }
    let raw = '';
    for await (const chunk of req) { raw += chunk; if (raw.length > MAX_INVITE_BODY) { res.writeHead(413, hdr); return res.end('{}'); } }
    let b;
    try { b = JSON.parse(raw || '{}'); } catch { res.writeHead(400, hdr); return res.end('{}'); }
    const room = b && typeof b.room === 'string' ? b.room : '';
    const role = b && b.role === undefined ? 'r' : b && b.role; // varsayılan salt okunur
    const ttl = b && b.ttlSec === undefined ? 24 * 3600_000 : Number(b && b.ttlSec) * 1000; // varsayılan 24 saat
    // eslint-disable-next-line no-control-regex
    if (!room || room.length > MAX_ROOM_NAME || /[\u0000-\u001f]/.test(room) || !ROLES.includes(role) || !Number.isFinite(ttl) || ttl < MIN_TTL_MS || ttl > MAX_TTL_MS) { res.writeHead(400, hdr); return res.end('{}'); }
    const exp = Date.now() + ttl;
    res.writeHead(200, hdr);
    return res.end(JSON.stringify({ invite: signInvite({ room, role, exp }, INVITE_SECRET), expires: exp }));
  }
  if (path === '/metrics') {
    // Yalnız token'la (sayaçlar bile herkese açık değil); önbelleğe alınmaz
    const h = String(req.headers.authorization || '');
    const given = h.startsWith('Bearer ') ? h.slice(7) : '';
    if (!TOKEN || !tokenOk(given)) { res.writeHead(401, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }); return res.end('unauthorized'); }
    res.writeHead(200, { 'Content-Type': 'text/plain; version=0.0.4; charset=utf-8', 'Cache-Control': 'no-store' });
    return res.end(metricsText());
  }
  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('NovaCode sync server');
});
server.on('clientError', (_err, socket) => {
  try { socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n'); } catch { socket.destroy(); }
});

const wss = new WebSocketServer({
  noServer: true,
  maxPayload: MAX_MESSAGE_BYTES,
  // Token alt protokolü yanıtta geri yansıtılmaz; yalnız sabit protokol seçilir
  handleProtocols: (protocols) => (protocols.has(PROTOCOL) ? PROTOCOL : false)
});

server.on('upgrade', async (req, socket, head) => {
  socket.on('error', () => socket.destroy());
  try {
    const ip = clientIp(req);
    if (isBlocked(ip)) { stats.rejects.blocked += 1; return reject(socket, '429 Too Many Requests'); }
    if (!originOk(req.headers.origin)) { stats.rejects.origin += 1; return reject(socket, '403 Forbidden'); }
    const url = new URL(req.url || '/', 'http://localhost');
    // Davet (OR1): varsa imza doğrulanır (oda eşleşmesi + süre); geçersiz davet sessizce token'a düşmez, 401 verir.
    const invRaw = extractInvite(req);
    const inv = invRaw ? verifyInvite(invRaw, INVITE_SECRET) : null;
    if (invRaw && !inv) { recordFailure(ip); stats.rejects.auth += 1; return reject(socket, '401 Unauthorized'); }
    if (!inv && (REQUIRE_INVITE || !tokenOk(extractToken(req, url)))) {
      recordFailure(ip);
      stats.rejects.auth += 1;
      return reject(socket, '401 Unauthorized');
    }
    let who = '';
    if (GH_AUTH) who = sessionLogin(extractSession(req)) || (await githubLogin(extractGithubToken(req)));
    if (GH_AUTH && !who) {
      recordFailure(ip);
      stats.rejects.auth += 1;
      return reject(socket, '401 Unauthorized');
    }
    if (socket.destroyed) return;
    let room;
    try { room = decodeURIComponent(url.pathname.slice(1)); } catch { stats.rejects.badRequest += 1; return reject(socket, '400 Bad Request'); }
    // eslint-disable-next-line no-control-regex
    if (!room || room.length > MAX_ROOM_NAME || /[\u0000-\u001f]/.test(room)) { stats.rejects.badRequest += 1; return reject(socket, '400 Bad Request'); }
    if (totalConns >= MAX_CONNS || (connsPerIp.get(ip) || 0) >= MAX_CONNS_PER_IP) { stats.rejects.limit += 1; return reject(socket, '503 Service Unavailable'); }
    if (inv && inv.room !== room && !room.startsWith(inv.room + '/')) { recordFailure(ip); stats.rejects.auth += 1; return reject(socket, '401 Unauthorized'); }
    if (!docs.has(room) && docs.size >= MAX_ROOMS) { stats.rejects.limit += 1; return reject(socket, '503 Service Unavailable'); }

    const kickKey = inv ? 'inv:' + createHash('sha256').update(invRaw).digest('hex') : who ? 'login:' + who : '';
    const existing = docs.get(room);
    if (kickKey && existing && existing.kicked.has(kickKey)) { stats.rejects.kicked += 1; return reject(socket, '401 Unauthorized'); }

    wss.handleUpgrade(req, socket, head, (conn) => {
      const doc = getDoc(room);
      if (!doc) return conn.close(1013);
      totalConns += 1;
      stats.connectionsTotal += 1;
      connsPerIp.set(ip, (connsPerIp.get(ip) || 0) + 1);
      conn.binaryType = 'arraybuffer';
      conn.nsLogin = who;
      conn.role = inv ? inv.role : 'rw';
      conn.kickKey = kickKey;
      let expTimer = null;
      if (inv) { // bitişte bağlantıyı 1008 ile kapat (zamanlayıcı üst sınırı aşılırsa yeniden kurulur)
        const arm = () => {
          const left = inv.exp - Date.now();
          if (left <= 0) return closeConn(doc, conn, 1008);
          expTimer = setTimeout(arm, Math.min(left, 2 ** 31 - 1));
          expTimer.unref();
        };
        arm();
        conn.on('close', () => clearTimeout(expTimer));
      }
      doc.conns.set(conn, new Set());
      conn.on('error', () => closeConn(doc, conn));
      conn.on('message', (msg) => {
        stats.messagesTotal += 1;
        stats.bytesIn += msg.byteLength || msg.length || 0;
        try {
          handleMessage(conn, doc, new Uint8Array(msg));
          if (doc.bytes > MAX_DOC_BYTES || doc.getArray('nova-comments').length > MAX_COMMENTS) { stats.rejects.limit += 1; closeConn(doc, conn, 1009); }
        } catch (e) {
          stats.errors += 1;
          closeConn(doc, conn, 1003); // bozuk Yjs/awareness mesajı süreci düşürmez
        }
      });
      conn.on('close', () => {
        totalConns = Math.max(0, totalConns - 1);
        const n = (connsPerIp.get(ip) || 1) - 1;
        if (n <= 0) connsPerIp.delete(ip); else connsPerIp.set(ip, n);
        closeConn(doc, conn);
      });

      broadcastRoles(doc);

      // İlk senkron: istemcinin durumunu iste
      const enc = encoding.createEncoder();
      encoding.writeVarUint(enc, messageSync);
      syncProtocol.writeSyncStep1(enc, doc);
      send(doc, conn, encoding.toUint8Array(enc));

      if (doc.awareness.getStates().size > 0) {
        const aw = encoding.createEncoder();
        encoding.writeVarUint(aw, messageAwareness);
        encoding.writeVarUint8Array(aw, awarenessProtocol.encodeAwarenessUpdate(doc.awareness, Array.from(doc.awareness.getStates().keys())));
        send(doc, conn, encoding.toUint8Array(aw));
      }
    });
  } catch (e) {
    stats.errors += 1;
    stats.rejects.badRequest += 1;
    reject(socket, '400 Bad Request');
  }
});

server.listen(PORT, () => {
  console.log(`NovaCode sync server dinliyor: ws://localhost:${PORT}/<oda-kimliği>${TOKEN ? ' (token korumalı)' : GH_AUTH ? ' (GitHub girişi zorunlu)' : ' (ANONİM — yalnız yerel test)'}`);
});
