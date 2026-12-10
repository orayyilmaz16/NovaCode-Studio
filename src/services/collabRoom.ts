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

// Uzak imleç etiketleri. Awareness'ta yalnız { name, c } paylaşılır (GitHub kullanıcı adı + renk sırası); avatar/e-posta yok.
// Gelen ad doğrulanmadan CSS'e yazılmaz (yalnız GitHub kullanıcı adı biçimi), renk gelen değerden değil sabit paletten seçilir.
export const COLLAB_COLORS = ['#f87171', '#fb923c', '#fbbf24', '#a3e635', '#34d399', '#22d3ee', '#818cf8', '#e879f9'];
const NAME_OK = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/;
export const collabColorIndex = (clientId: number, c?: unknown): number => {
  const n = typeof c === 'number' && Number.isInteger(c) ? c : clientId;
  return ((n % COLLAB_COLORS.length) + COLLAB_COLORS.length) % COLLAB_COLORS.length;
};
export function collabCursorCss(states: Map<number, unknown>, selfId: number, guest: string): string {
  const g = guest.replace(/["\\\n]/g, '').slice(0, 20) || 'Guest';
  let css = '';
  states.forEach((st, id) => {
    if (id === selfId) return;
    const u = (st as { user?: { name?: unknown; c?: unknown } } | null)?.user;
    const name = typeof u?.name === 'string' && NAME_OK.test(u.name) ? u.name : g;
    const col = COLLAB_COLORS[collabColorIndex(id, u?.c)];
    css += `.yRemoteSelection-${id}{background:${col}33}` +
      `.yRemoteSelectionHead-${id}{position:absolute;border-left:2px solid ${col};height:100%;box-sizing:border-box}` +
      `.yRemoteSelectionHead-${id}::after{content:"${name}";position:absolute;top:-1.4em;left:-2px;padding:0 4px;font-size:10px;line-height:1.4em;white-space:nowrap;color:#111;background:${col};border-radius:3px 3px 3px 0;pointer-events:none}`;
  });
  return css;
}

// Token URL yerine WebSocket alt protokolüyle gider (sunucu günlüklerine/URL'ye düşmez)
export function collabProtocols(token: string, githubProof = ''): string[] {
  const out = ['nova-sync'];
  if (token) {
    const bytes = new TextEncoder().encode(token);
    let bin = '';
    bytes.forEach((b) => { bin += String.fromCharCode(b); });
    out.push(`nova-auth.${btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`);
  }
  if (githubProof) out.push(githubProof); // GitHub oturum kanıtı: ana süreçten gelir, saklanmaz
  return out;
}
