// Ortak düzenleme oda kimliği ve token taşıma yardımcıları.
// KVKK: sunucuya yerel mutlak yol (Windows kullanıcı adı içerebilir) gitmez; oda adı rastgele kimlik + göreli yolun özetidir.
const KEY = 'nova.collab.rooms';

function readMap(): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(KEY);
    const obj = raw ? JSON.parse(raw) : {};
    return obj && typeof obj === 'object' ? obj : {};
  } catch {
    return {};
  }
}

function randomId(): string {
  const c = globalThis.crypto;
  if (c?.randomUUID) return c.randomUUID();
  const b = new Uint8Array(16);
  c.getRandomValues(b);
  return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
}

// Klasör için kalıcı rastgele oda kimliği (yerel depoda yolla eşlenir; yol sunucuya gitmez).
// Aynı projede çalışacak kişiler kimliği paylaşır: setCollabRoomId ile girilebilir.
export function getCollabRoomId(rootPath: string): string {
  if (!rootPath) return '';
  const map = readMap();
  if (map[rootPath]) return map[rootPath];
  const id = randomId();
  try {
    map[rootPath] = id;
    window.localStorage.setItem(KEY, JSON.stringify(map));
  } catch {
    /* depolama kapalı: bu oturum için geçici kimlik */
  }
  return id;
}

export function setCollabRoomId(rootPath: string, id: string): void {
  const clean = id.trim().slice(0, 128);
  if (!rootPath || !clean) return;
  try {
    const map = readMap();
    map[rootPath] = clean;
    window.localStorage.setItem(KEY, JSON.stringify(map));
  } catch {
    /* depolama kapalı */
  }
}

// Klasör için yeni rastgele oda kimliği üretir ve kaydeder (eski odadan ayrılınır). Yeni kimliği döndürür.
export function regenerateCollabRoomId(rootPath: string): string {
  if (!rootPath) return '';
  const id = randomId();
  try {
    const map = readMap();
    map[rootPath] = id;
    window.localStorage.setItem(KEY, JSON.stringify(map));
  } catch {
    /* depolama kapalı: kimlik bu oturumda geçerli değil */
  }
  return id;
}

function relativePath(root: string, file: string): string {
  const norm = (p: string) => p.replace(/\\/g, '/');
  const r = norm(root).replace(/\/+$/, '');
  const f = norm(file);
  return f.toLowerCase().startsWith(r.toLowerCase() + '/') ? f.slice(r.length + 1) : f.split('/').pop() || f;
}

// Dosya odası: <oda-kimliği>/<göreli yolun SHA-256 özeti>. Mutlak yol ve dosya adı sunucuya gitmez.
export async function collabFileRoom(roomId: string, rootPath: string, filePath: string): Promise<string> {
  const rel = relativePath(rootPath, filePath);
  let digest = '';
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(rel));
    digest = Array.from(new Uint8Array(buf), (x) => x.toString(16).padStart(2, '0')).join('');
  } catch {
    digest = encodeURIComponent(rel);
  }
  return `${encodeURIComponent(roomId)}/${digest}`;
}

import { applyPeerPref, type PeerPrefs } from './collabPeers';

// Uzak imleç etiketleri. Awareness'ta yalnız { name, c } paylaşılır (GitHub kullanıcı adı + renk sırası); avatar/e-posta yok.
// Gelen ad doğrulanmadan CSS'e yazılmaz (yalnız GitHub kullanıcı adı biçimi), renk gelen değerden değil sabit paletten seçilir.
export const COLLAB_COLORS = ['#f87171', '#fb923c', '#fbbf24', '#a3e635', '#34d399', '#22d3ee', '#818cf8', '#e879f9'];
const NAME_OK = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
export const collabColorIndex = (clientId: number, c?: unknown): number => {
  const n = typeof c === 'number' && Number.isInteger(c) ? c : clientId;
  return ((n % COLLAB_COLORS.length) + COLLAB_COLORS.length) % COLLAB_COLORS.length;
};
export type CollabRole = 'r' | 'rw' | 'owner';
export interface CollabPeer { id: number; name: string; color: string; /** Doğrulanmış GitHub kullanıcı adı (yerel takma ad uygulanmamış); misafirse ''. */ login: string; /** Yerel takma ad uygulandı mı. */ aliased: boolean; /** Sunucunun bildirdiği rol (yalnız görüntü; yetkiyi sunucu verir). */ role?: CollabRole }
/** Odadaki diğer katılımcılar (kendisi hariç): ad aynı doğrulamadan geçer (geçersizse misafir), renk imleç rengiyle aynı. En çok 50. */
export function collabPeers(states: Map<number, unknown>, selfId: number, guest: string, prefs: PeerPrefs = {}, roles: Record<number, CollabRole> = {}): CollabPeer[] {
  const g = guest.replace(/["\\\n]/g, '').slice(0, 20) || 'Guest';
  const out: CollabPeer[] = [];
  states.forEach((st, id) => {
    if (id === selfId || out.length >= 50) return;
    const u = (st as { user?: { name?: unknown; c?: unknown } } | null)?.user;
    const login = typeof u?.name === 'string' && NAME_OK.test(u.name) ? u.name : '';
    const v = login ? applyPeerPref(login, prefs, collabColorIndex(id, u?.c)) : { name: g, colorIdx: collabColorIndex(id, u?.c), aliased: false };
    out.push({ id, name: v.name, color: COLLAB_COLORS[v.colorIdx], login, aliased: v.aliased, role: roles[id] });
  });
  return out.sort((a, b) => a.name.localeCompare(b.name) || a.id - b.id);
}
export function collabCursorCss(states: Map<number, unknown>, selfId: number, guest: string, prefs: PeerPrefs = {}, chats: Map<number, string> = new Map()): string {
  const g = guest.replace(/["\\\n]/g, '').slice(0, 20) || 'Guest';
  let css = '';
  states.forEach((st, id) => {
    if (id === selfId) return;
    const u = (st as { user?: { name?: unknown; c?: unknown } } | null)?.user;
    const login = typeof u?.name === 'string' && NAME_OK.test(u.name) ? u.name : '';
    const v = login ? applyPeerPref(login, prefs, collabColorIndex(id, u?.c)) : { name: g, colorIdx: collabColorIndex(id, u?.c) };
    const bubble = (chats.get(id) || '').replace(/[^\p{L}\p{N} .,!?'’:;()\-+/@#%&*=_~]/gu, '').slice(0, 60); // yalnız süzülmüş kısa metin CSS'e girer (F11)
    const name = bubble ? `${v.name}: ${bubble}` : v.name;
    const col = COLLAB_COLORS[v.colorIdx];
    css += `.yRemoteSelection-${id}{background:${col}33}` +
      `.yRemoteSelectionHead-${id}{position:absolute;border-left:2px solid ${col};height:100%;box-sizing:border-box}` +
      `.yRemoteSelectionHead-${id}::after{content:"${name}";position:absolute;top:-1.4em;left:-2px;padding:0 4px;font-size:10px;line-height:1.4em;white-space:nowrap;color:#111;background:${col};border-radius:3px 3px 3px 0;pointer-events:none}`;
  });
  return css;
}

// Token URL yerine WebSocket alt protokolüyle gider (sunucu günlüklerine/URL'ye düşmez)
export function collabProtocols(token: string, githubProof = '', invite = ''): string[] {
  const out = ['nova-sync'];
  if (token) {
    const bytes = new TextEncoder().encode(token);
    let bin = '';
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    out.push(`nova-auth.${btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`);
  }
  if (invite && inviteDocInfo(invite)) out.push(`nova-inv.${invite}`); // süreli davet (OR1): sunucu imza/oda/süreyi doğrular
  if (githubProof) out.push(githubProof); // GitHub oturum kanıtı: ana süreçten gelir, saklanmaz
  return out;
}

// ---- Davet: oda kimliği + sunucu adresi tek satırlık metin olur. BELİRTEÇ (token) davete ASLA girmez: ayrı kanaldan paylaşılır. ----
// Biçim: nova-collab://join?v=1&room=<kimlik>&server=<wss adresi>. Davet yalnız ayrıştırılır; sunucu ayarı kullanıcı onayı olmadan değişmez.
const ROOM_OK = /^[A-Za-z0-9-]{8,128}$/;
const SERVER_OK = /^(wss:\/\/[a-z0-9.-]+(:\d{1,5})?(\/[A-Za-z0-9._~\/-]*)?|ws:\/\/(localhost|127\.0\.0\.1)(:\d{1,5})?(\/[A-Za-z0-9._~\/-]*)?)$/i;

export function isValidCollabServer(url: string): boolean {
  return typeof url === 'string' && url.length <= 200 && SERVER_OK.test(url.trim());
}

export function buildCollabInvite(roomId: string, serverUrl: string, inviteDoc = ''): string | null {
  const room = String(roomId || '').trim();
  const server = String(serverUrl || '').trim().replace(/\/+$/, '');
  if (!ROOM_OK.test(room) || !isValidCollabServer(server)) return null;
  const inv = inviteDoc && inviteDocInfo(inviteDoc) ? `&inv=${inviteDoc}` : '';
  return `nova-collab://join?v=1&room=${encodeURIComponent(room)}&server=${encodeURIComponent(server)}${inv}`;
}

/** Süreli davet belgesi (OR1): `<gövde>.<imza>`; imzayı yalnız sunucu doğrular. İstemci yalnız rol/bitişi GÖSTERİR (güvenlik kararı vermez). */
export const INVITE_DOC_OK = /^[A-Za-z0-9_-]{10,700}\.[A-Za-z0-9_-]{20,100}$/;
export function inviteDocInfo(doc: string, now = Date.now()): { role: CollabRole; exp: number; room: string } | null {
  if (typeof doc !== 'string' || !INVITE_DOC_OK.test(doc)) return null;
  try {
    const b64 = doc.split('.')[0].replace(/-/g, '+').replace(/_/g, '/');
    const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))));
    if ((o.p !== 'r' && o.p !== 'rw' && o.p !== 'owner') || !Number.isFinite(o.e) || o.e <= now) return null;
    return typeof o.r === 'string' ? { role: o.p, exp: o.e, room: o.r } : null;
  } catch { return null; }
}

export interface CollabInvite { roomId: string; server: string; host: string; inv?: string; role?: CollabRole; exp?: number }

/** Daveti doğrular; geçersizse null. Ek parametre (token, parola, kullanıcı bilgisi) içeren davet reddedilir. */
export function parseCollabInvite(text: string): CollabInvite | null {
  const raw = String(text || '').trim();
  if (raw.length > 1000 || !raw.startsWith('nova-collab://join?')) return null;
  let q: URLSearchParams;
  try { q = new URLSearchParams(raw.slice('nova-collab://join?'.length)); } catch { return null; }
  const keys = [...q.keys()];
  const hasInv = keys.includes('inv');
  if (keys.length !== (hasInv ? 4 : 3) || !['v', 'room', 'server'].every((k) => keys.includes(k)) || q.get('v') !== '1') return null;
  const roomId = q.get('room') || '';
  const server = (q.get('server') || '').trim().replace(/\/+$/, '');
  if (!ROOM_OK.test(roomId) || !isValidCollabServer(server) || /@/.test(server)) return null;
  const host = server.replace(/^wss?:\/\//i, '').split('/')[0];
  if (!hasInv) return { roomId, server, host };
  const inv = q.get('inv') || '';
  const info = inviteDocInfo(inv);
  return info && info.room === roomId ? { roomId, server, host, inv, role: info.role, exp: info.exp } : null; // bozuk/süresi dolmuş davet belgesi: reddedilir
}

/** Saklı davet yalnız kendi odası için ve süresi dolmadıysa kullanılır; aksi halde '' (eski/başka oda daveti 401 yedirmesin). */
export function collabRoomInvite(invite: string, roomId: string): string {
  const info = invite ? inviteDocInfo(invite) : null;
  return info && roomId && info.room === roomId ? invite : '';
}

/** Sunucu rol mesajı (türü 101, JSON `{ "<kimlik>": "r"|"rw"|"owner" }`): yalnız geçerli kimlik/rol çiftleri alınır, en çok 200. */
export function parseRoles(text: string): Record<number, CollabRole> {
  const out: Record<number, CollabRole> = {};
  try {
    const o = JSON.parse(text) as Record<string, unknown>;
    if (!o || typeof o !== 'object' || Array.isArray(o)) return out;
    let n = 0;
    for (const [k, v] of Object.entries(o)) {
      if (n >= 200) break;
      const id = Number(k);
      if (Number.isSafeInteger(id) && id >= 0 && (v === 'r' || v === 'rw' || v === 'owner')) { out[id] = v; n += 1; }
    }
  } catch { /* bozuk mesaj yok sayılır */ }
  return out;
}

/** Atma mesajı (OR1): türü 100 + JSON `{"kick":<kimlik>}` (lib0 varUint/varString biçimi). Yetkiyi sunucu denetler (yalnız owner). */
export function encodeKick(id: number): Uint8Array<ArrayBuffer> | null {
  if (!Number.isSafeInteger(id) || id < 0) return null;
  const body = new TextEncoder().encode(JSON.stringify({ kick: id }));
  if (body.length >= 128) return null; // tek baytlık uzunluk öneki
  const out = new Uint8Array(2 + body.length);
  out[0] = 100; out[1] = body.length; out.set(body, 2);
  return out;
}
