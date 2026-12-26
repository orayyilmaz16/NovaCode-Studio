// Kod çalıştıran eklenti API'sinin SAF politika katmanı (tasarım: docs/brain/details/eklenti-api-tasarimi.md).
// Bu dosya KOD ÇALIŞTIRMAZ: eval, Function, Worker, iframe, ağ yok (saf politika). Çalıştırma ortamı: extSandboxHost.ts (çerçeve + RPC) ve
// electron/workspace/ext-sandbox.cjs (nova-ext: protokolü, yükleyici); ikisi de gelen HER iletiyi buradan geçirmeden işlemez.
// İçerik: bildirimsel manifest doğrulaması, varsayılan-yok izin modeli, ileti şeması + boyut/derinlik/hız sınırı, API çağrısı yetkilendirme.
// Eklenti verisi güvenilmeyen girdidir.

export const EXT_API_VERSION = 1;
export const EXT_PERMISSIONS = ['workspace.read', 'workspace.search', 'agent.tool'] as const;
/** Eklenti ajan aracı (G61) sınırları: giriş/çıktı düz metin, sınırlı. */
export const EXT_TOOL_LIMITS = { maxTools: 5, inputChars: 2000, outputChars: 8000, descChars: 200 } as const;
const TOOL_RE = /^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/;
export type ExtPermission = (typeof EXT_PERMISSIONS)[number];
export type ExtMethod = 'window.showMessage' | 'workspace.readActiveFileText' | 'workspace.search';

export const EXT_LIMITS = {
  manifestBytes: 16 * 1024,
  codeBytes: 128 * 1024,
  messageBytes: 64 * 1024,
  resultTextBytes: 512 * 1024,
  showMessageChars: 500,
  maxCommands: 20,
  maxPending: 8,
  maxActive: 5,
  maxMessagesPerSecond: 100,
  activateTimeoutMs: 3000,
  callTimeoutMs: 2000,
  maxDepth: 6,
  // Sağlık ölçümü (nabız): ölçüme dayalı, SERT BELLEK SINIRI DEĞİL (Chromium Worker/iframe için sınır koymaz; bkz. docs/brain/actions/extensions.md).
  // Bellek = eklenti çerçevesinin kendi işleminin çalışma kümesi (ana süreçten ölçülür; işlem paylaşılıyorsa ölçülemez → null).
  heartbeatMs: 1000,
  slowLagMs: 750,
  hangMs: 6000,
  memWarnBytes: 256 * 1024 * 1024,
  memKillBytes: 768 * 1024 * 1024,
  slowStreak: 2,
  // workspace.search (okuma yetkili): kısa sorgu, az sonuç, hız sınırı; ana süreçte aynı değerler (ext-sandbox.cjs LIMITS) yeniden uygulanır.
  searchMinChars: 2,
  searchMaxChars: 100,
  searchMaxResults: 50,
  searchPerWindow: 5,
  searchWindowMs: 10_000,
  searchTimeoutMs: 1500,
  searchResultBytes: 48 * 1024,
  searchTextChars: 200,
  searchPathChars: 260,
} as const;

// Bellek eşikleri ayardan değiştirilebilir ama SINIRLI aralıkta (MB). Varsayılanlar EXT_LIMITS.memWarnBytes/memKillBytes ile aynıdır.
// Tek kaynak burası; ana süreç (ext-sandbox.cjs MEM_RANGE) aynı aralığı yeniden uygular, testi eşitliği denetler.
export const EXT_MEM_RANGE = { warnMinMb: 128, warnMaxMb: 512, killMinMb: 384, killMaxMb: 1536, warnDefaultMb: 256, killDefaultMb: 768, gapMb: 64 } as const;
export interface MemLimits { warnBytes: number; killBytes: number }
export const DEFAULT_MEM_LIMITS: MemLimits = { warnBytes: EXT_LIMITS.memWarnBytes, killBytes: EXT_LIMITS.memKillBytes };
const MB = 1024 * 1024;

/** Ayardan gelen ham değerleri güvenli eşiğe çevirir: sayı değilse varsayılan, aralığa sıkıştırılır, uyarı < sonlandırma ZORUNLU (en az 64 MB fark). */
export function resolveMemLimits(warnMb: unknown, killMb: unknown): MemLimits & { warnMb: number; killMb: number; adjusted: boolean } {
  const R = EXT_MEM_RANGE;
  const num = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : d);
  const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
  const w = clamp(num(warnMb, R.warnDefaultMb), R.warnMinMb, R.warnMaxMb);
  let k = clamp(num(killMb, R.killDefaultMb), R.killMinMb, R.killMaxMb);
  const adjusted = k < w + R.gapMb;
  if (adjusted) k = w + R.gapMb; // uyarı en çok 512 → sonlandırma en çok 576 (aralık içinde kalır)
  return { warnMb: w, killMb: k, warnBytes: w * MB, killBytes: k * MB, adjusted };
}

// eslint-disable-next-line no-control-regex
const CTRL = /[\u0000-\u001f\u007f]/;
// Düz metin ek kısıtı: bidi/sıfır genişlik denetim karakterleri (görsel sahtecilik) iletide yok sayılır.
const BIDI = /[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g;
const BIDI_ANY = /[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/;
const NAME_RE = /^[a-z0-9][a-z0-9-]{0,39}$/;
const CMD_RE = /^[a-z0-9][a-z0-9.-]{0,59}$/;
const VERSION_RE = /^\d{1,4}\.\d{1,4}\.\d{1,4}$/;
const MAIN_RE = /^[A-Za-z0-9_-][A-Za-z0-9_./-]{0,78}\.js$/;
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export interface ExtCommand { id: string; title: string }
/** Araç parametresi (G61 şema katmanı): ajan girdisi bu şemaya göre ana süreçte doğrulanır; yoksa tek düz metin `input`. */
export interface ExtParam { name: string; type: 'string' | 'number' | 'boolean'; description?: string; required?: boolean; enum?: string[] }
export interface ExtTool { name: string; description: string; params?: ExtParam[] }
export const EXT_PARAM_LIMITS = { maxParams: 5, maxEnum: 10 } as const;
const PARAM_RE = /^[a-z][a-zA-Z0-9_]{0,19}$/;
export interface ExtManifest {
  name: string;
  version: string;
  main: string;
  permissions: ExtPermission[];
  commands: ExtCommand[];
  tools: ExtTool[];
}
export type Checked<T> = { ok: true; value: T } | { ok: false; error: string };
const bad = (error: string): { ok: false; error: string } => ({ ok: false, error });

const isPlainObject = (v: unknown): v is Record<string, unknown> => {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return false;
  const p = Object.getPrototypeOf(v);
  return p === Object.prototype || p === null;
};
const bytes = (s: string) => new TextEncoder().encode(s).length;
const onlyKeys = (o: Record<string, unknown>, allowed: string[]) => {
  for (const k of Object.keys(o)) if (FORBIDDEN_KEYS.has(k) || !allowed.includes(k)) return k;
  return null;
};
export const isLabel = (v: unknown, max = 80): v is string => typeof v === 'string' && v.trim().length > 0 && v.length <= max && !CTRL.test(v) && !BIDI_ANY.test(v);

/** Bildirimsel manifest (`.nova/extensions/<ad>/extension.json`). Bilinmeyen alan, ayrıcalıklı anahtar, kötü yol reddedilir. */
export function validateManifest(raw: unknown, rawBytes?: number): Checked<ExtManifest> {
  if (typeof rawBytes === 'number' && rawBytes > EXT_LIMITS.manifestBytes) return bad('manifest-too-large');
  if (!isPlainObject(raw)) return bad('manifest-shape');
  const k = onlyKeys(raw, ['name', 'version', 'main', 'permissions', 'contributes', 'apiVersion']);
  if (k) return bad('manifest-unknown-key');
  if (raw.apiVersion !== EXT_API_VERSION) return bad('api-version');
  if (typeof raw.name !== 'string' || !NAME_RE.test(raw.name)) return bad('name');
  if (typeof raw.version !== 'string' || !VERSION_RE.test(raw.version)) return bad('version');
  if (typeof raw.main !== 'string' || !MAIN_RE.test(raw.main) || raw.main.split('/').some((s) => s === '..' || s === '.' || s === '')) return bad('main');
  const perms: ExtPermission[] = [];
  if (raw.permissions !== undefined) {
    if (!Array.isArray(raw.permissions) || raw.permissions.length > EXT_PERMISSIONS.length) return bad('permissions');
    for (const p of raw.permissions) {
      if (typeof p !== 'string' || !(EXT_PERMISSIONS as readonly string[]).includes(p)) return bad('permission-unknown');
      if (perms.includes(p as ExtPermission)) return bad('permission-duplicate');
      perms.push(p as ExtPermission);
    }
  }
  const commands: ExtCommand[] = [];
  const tools: ExtTool[] = [];
  const c = raw.contributes;
  if (c !== undefined) {
    if (!isPlainObject(c) || onlyKeys(c, ['commands', 'tools'])) return bad('contributes');
    if (c.tools !== undefined) {
      if (!Array.isArray(c.tools) || c.tools.length > EXT_TOOL_LIMITS.maxTools) return bad('tools');
      if (c.tools.length && !perms.includes('agent.tool')) return bad('tool-permission'); // ajana araç eklemek açık izin ister
      for (const it of c.tools) {
        if (!isPlainObject(it) || onlyKeys(it, ['name', 'description', 'params'])) return bad('tool-shape');
        if (typeof it.name !== 'string' || it.name.length > 30 || !TOOL_RE.test(it.name) || tools.some((x) => x.name === it.name)) return bad('tool-name');
        if (!isLabel(it.description, EXT_TOOL_LIMITS.descChars)) return bad('tool-description');
        let params: ExtParam[] | undefined;
        if (it.params !== undefined) {
          if (!Array.isArray(it.params) || it.params.length === 0 || it.params.length > EXT_PARAM_LIMITS.maxParams) return bad('tool-params');
          params = [];
          for (const p of it.params) {
            if (!isPlainObject(p) || onlyKeys(p, ['name', 'type', 'description', 'required', 'enum'])) return bad('tool-params');
            if (typeof p.name !== 'string' || !PARAM_RE.test(p.name) || params.some((x) => x.name === p.name)) return bad('tool-params');
            if (p.type !== 'string' && p.type !== 'number' && p.type !== 'boolean') return bad('tool-params');
            if (p.description !== undefined && !isLabel(p.description, 100)) return bad('tool-params');
            if (p.required !== undefined && typeof p.required !== 'boolean') return bad('tool-params');
            let en: string[] | undefined;
            if (p.enum !== undefined) {
              if (p.type !== 'string' || !Array.isArray(p.enum) || p.enum.length === 0 || p.enum.length > EXT_PARAM_LIMITS.maxEnum || !p.enum.every((v) => isLabel(v, 40)) || new Set(p.enum).size !== p.enum.length) return bad('tool-params');
              en = (p.enum as string[]).map((v) => v.trim());
            }
            params.push({ name: p.name, type: p.type, ...(p.description !== undefined ? { description: (p.description as string).trim() } : {}), ...(p.required ? { required: true } : {}), ...(en ? { enum: en } : {}) });
          }
        }
        tools.push({ name: it.name, description: (it.description as string).trim(), ...(params ? { params } : {}) });
      }
    }
    if (c.commands !== undefined) {
      if (!Array.isArray(c.commands) || c.commands.length > EXT_LIMITS.maxCommands) return bad('commands');
      for (const it of c.commands) {
        if (!isPlainObject(it) || onlyKeys(it, ['id', 'title'])) return bad('command-shape');
        if (typeof it.id !== 'string' || !CMD_RE.test(it.id) || commands.some((x) => x.id === it.id)) return bad('command-id');
        if (!isLabel(it.title)) return bad('command-title');
        commands.push({ id: it.id, title: (it.title as string).trim() });
      }
    }
  }
  return { ok: true, value: { name: raw.name, version: raw.version, main: raw.main, permissions: perms, commands, tools } };
}

/** JSON benzeri değer: yalnız düz nesne/dizi/string/sonlu sayı/bool/null; derinlik ve bayt sınırlı, döngü yok, ayrıcalıklı anahtar yok. */
export function boundedJsonSize(v: unknown, maxBytes: number = EXT_LIMITS.messageBytes, maxDepth: number = EXT_LIMITS.maxDepth): number {
  let total = 0;
  const seen = new Set<unknown>();
  const walk = (x: unknown, d: number): boolean => {
    if (total > maxBytes || d > maxDepth) return false;
    if (x === null || typeof x === 'boolean') { total += 4; return true; }
    if (typeof x === 'number') { total += 8; return Number.isFinite(x); }
    if (typeof x === 'string') { total += bytes(x) + 2; return total <= maxBytes; }
    if (typeof x !== 'object' || seen.has(x)) return false;
    seen.add(x);
    if (Array.isArray(x)) { total += 2; for (const i of x) if (!walk(i, d + 1)) return false; return true; }
    if (!isPlainObject(x)) return false;
    for (const key of Object.keys(x)) {
      if (FORBIDDEN_KEYS.has(key)) return false;
      total += bytes(key) + 3;
      if (!walk(x[key], d + 1)) return false;
    }
    return true;
  };
  return walk(v, 0) && total <= maxBytes ? total : -1;
}

export type ExtToHost =
  | { t: 'ready' }
  | { t: 'crash' }
  | { t: 'done'; id: number; output?: string }
  | { t: 'fail'; id: number; reason: string }
  | { t: 'pong'; n: number }
  | { t: 'call'; id: number; method: ExtMethod; args: unknown[] };
export type HostToExt =
  | { t: 'activate' }
  | { t: 'run'; id: number; command: string; input?: string }
  | { t: 'ping'; n: number }
  | { t: 'result'; id: number; ok: boolean; value?: string; error?: string };

const isId = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 1_000_000_000;

/** Eklentiden gelen ham iletiyi şemaya göre doğrular (boyut/derinlik dahil). Geçersiz her şey reddedilir, kısmi kabul yok. */
export function parseExtMessage(raw: unknown): Checked<ExtToHost> {
  if (boundedJsonSize(raw) < 0) return bad('message-size-or-shape');
  if (!isPlainObject(raw)) return bad('message-shape');
  switch (raw.t) {
    case 'ready': return onlyKeys(raw, ['t']) ? bad('message-keys') : { ok: true, value: { t: 'ready' } };
    case 'crash': return onlyKeys(raw, ['t']) ? bad('message-keys') : { ok: true, value: { t: 'crash' } };
    case 'done': {
      if (onlyKeys(raw, ['t', 'id', 'output']) || !isId(raw.id) || (raw.output !== undefined && typeof raw.output !== 'string')) return bad('message-done');
      return { ok: true, value: raw.output === undefined ? { t: 'done', id: raw.id } : { t: 'done', id: raw.id, output: raw.output.replace(BIDI, '').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, ' ').slice(0, EXT_TOOL_LIMITS.outputChars) } };
    }
    case 'fail': {
      if (onlyKeys(raw, ['t', 'id', 'reason']) || !isId(raw.id) || typeof raw.reason !== 'string') return bad('message-fail');
      return { ok: true, value: { t: 'fail', id: raw.id, reason: raw.reason.replace(BIDI, '').replace(/[\u0000-\u001f\u007f]/g, ' ').slice(0, 200) } };
    }
    case 'pong': {
      if (onlyKeys(raw, ['t', 'n']) || !isId(raw.n)) return bad('message-pong');
      return { ok: true, value: { t: 'pong', n: raw.n } };
    }
    case 'call': {
      if (onlyKeys(raw, ['t', 'id', 'method', 'args']) || !isId(raw.id) || !Array.isArray(raw.args) || raw.args.length > 2) return bad('message-call');
      if (raw.method !== 'window.showMessage' && raw.method !== 'workspace.readActiveFileText' && raw.method !== 'workspace.search') return bad('method-unknown');
      return { ok: true, value: { t: 'call', id: raw.id, method: raw.method, args: raw.args } };
    }
    default: return bad('message-type');
  }
}

/** API çağrısı yetkisi: varsayılan YOK. Yalnız manifestte beyan edilen ve kullanıcının onayladığı izinler geçerlidir. */
export function authorizeCall(method: ExtMethod, granted: readonly ExtPermission[]): Checked<true> {
  if (method === 'window.showMessage') return { ok: true, value: true };
  if (method === 'workspace.readActiveFileText') return granted.includes('workspace.read') ? { ok: true, value: true } : bad('permission-denied');
  if (method === 'workspace.search') return granted.includes('workspace.search') ? { ok: true, value: true } : bad('permission-denied');
  return bad('method-unknown');
}

/** showMessage argümanı: tek metin, düz metin olarak gösterilir (HTML yok); denetim/bidi karakterleri atılır, uzunluk sınırlı. */
export function parseShowMessageArgs(args: unknown[]): Checked<string> {
  if (args.length !== 1 || typeof args[0] !== 'string') return bad('args-shape');
  const t = args[0].replace(BIDI, '').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim();
  if (!t || t.length > EXT_LIMITS.showMessageChars) return bad('args-text');
  return { ok: true, value: t };
}

/** Salt okunur dosya sonucu eklentiye gitmeden önce boyut sınırı. Gizli dosya (SECRET_FILE) reddi çağıran tarafın işidir (tasarım notu §4). */
export function capReadResult(text: string): string {
  return text.length > EXT_LIMITS.resultTextBytes ? text.slice(0, EXT_LIMITS.resultTextBytes) : text;
}

/** Bekleyen çağrı sayacı: eklenti ileti seli göndererek ana iş parçacığını boğamaz. */
export function canQueueCall(pending: number): boolean {
  return Number.isInteger(pending) && pending >= 0 && pending < EXT_LIMITS.maxPending;
}

/** İleti hızı sınırı (1 sn'lik pencere): eklenti ileti seli göndererek ana iş parçacığını boğamaz. `state` çağıranın tuttuğu sayaçtır; false = sınır aşıldı. */
export function rateAllow(state: { start: number; count: number }, now: number): boolean {
  if (now - state.start >= 1000 || now < state.start) { state.start = now; state.count = 0; }
  state.count++;
  return state.count <= EXT_LIMITS.maxMessagesPerSecond;
}

/** Kullanıcıya gösterilen eklenti iletisi: eklenti adı önek olarak sabit (iletiyi eklenti adına sahte "sistem" metni gibi sunamaz). */
export function formatExtMessage(name: string, text: string): string {
  return `${name}: ${text}`;
}

// ---- Sağlık ölçümü (nabız): Worker yanıt gecikmesi (CPU'yu boğma göstergesi) + eklenti işleminin belleği ----
// Saniyede bir "ping" gider, Worker "pong" döner (gecikme = olay döngüsü tıkalı mı). Bellek/CPU ana süreçten (`extsb:metrics`) işlem bazında ölçülür.
// Chromium Worker/iframe için sert bellek sınırı vermez: aşım SONRADAN (örnekleme aralığında) sonlandırılır; işlem paylaşılıyorsa bellek ölçülemez (null).
export type ExtHealth = 'ok' | 'slow' | 'hang' | 'mem-warn' | 'mem-kill';

export function assessHealth(s: { lagMs: number; sinceLastPongMs: number; memBytes: number | null }, limits: MemLimits = DEFAULT_MEM_LIMITS): ExtHealth {
  if (s.sinceLastPongMs >= EXT_LIMITS.hangMs) return 'hang';
  if (s.memBytes !== null && s.memBytes >= limits.killBytes) return 'mem-kill';
  if (s.memBytes !== null && s.memBytes >= limits.warnBytes) return 'mem-warn';
  if (s.lagMs >= EXT_LIMITS.slowLagMs) return 'slow';
  return 'ok';
}

export interface Heartbeat { n: number; sentAt: number; outstanding: boolean; lastPongAt: number; lastTickAt: number; lagMs: number; mem: number | null; cpu: number | null; slowRun: number }
export const newHeartbeat = (now: number): Heartbeat => ({ n: 0, sentAt: 0, outstanding: false, lastPongAt: now, lastTickAt: now, lagMs: 0, mem: null, cpu: null, slowRun: 0 });

/** Zamanlayıcı tıklaması: gönderilecek ping numarası (0 = yok, önceki yanıtsız) + durum. Uyku/askı sonrası (uzun boşluk) sayaç sıfırlanır. 'slow' ancak ardışık iki ölçümde bildirilir (uygulamanın kendi yükü tek seferlik yanlış alarm vermesin). */
export function hbTick(h: Heartbeat, now: number, limits: MemLimits = DEFAULT_MEM_LIMITS): { ping: number; health: ExtHealth } {
  if (now - h.lastTickAt > EXT_LIMITS.heartbeatMs * 3 || now < h.lastTickAt) { h.lastPongAt = now; h.outstanding = false; h.slowRun = 0; }
  h.lastTickAt = now;
  const lagMs = h.outstanding ? now - h.sentAt : h.lagMs;
  let health = assessHealth({ lagMs, sinceLastPongMs: now - h.lastPongAt, memBytes: h.mem }, limits);
  if (health === 'slow') { h.slowRun++; if (h.slowRun < EXT_LIMITS.slowStreak) health = 'ok'; } else h.slowRun = 0;
  let ping = 0;
  if (!h.outstanding) { h.n = h.n >= 1_000_000_000 ? 1 : h.n + 1; h.sentAt = now; h.outstanding = true; ping = h.n; }
  return { ping, health };
}

/** Pong geldi: yalnız beklenen numara kabul edilir (eski/sahte numara yok sayılır). */
export function hbPong(h: Heartbeat, n: number, now: number): boolean {
  if (!h.outstanding || n !== h.n) return false;
  h.outstanding = false;
  h.lastPongAt = now;
  h.lagMs = Math.max(0, now - h.sentAt);
  return true;
}

/** İşlem ölçümü (ana süreçten): bellek bayt, CPU yüzde; ölçülemediyse null. Yalnız sonlu, makul değerler kabul edilir. */
export function hbSample(h: Heartbeat, mem: unknown, cpu: unknown): void {
  h.mem = typeof mem === 'number' && Number.isFinite(mem) && mem >= 0 && mem <= 2 ** 42 ? mem : null;
  h.cpu = typeof cpu === 'number' && Number.isFinite(cpu) && cpu >= 0 && cpu <= 10000 ? cpu : null;
}

// ---- "Yavaş" bildirimi yok-say listesi (yalnız BİLDİRİM; ölçüm, uyarı eşikleri ve sonlandırma sınırı sürer) ----
export const SLOW_IGNORE_MAX = 20;

/** Ayar metni (virgül/boşluk/noktalı virgülle ayrılmış eklenti adları) → geçerli, tekil ad listesi (en çok 20). Geçersiz adlar sessizce atılır. */
export function parseSlowIgnore(raw: unknown): string[] {
  if (typeof raw !== 'string') return [];
  const out: string[] = [];
  for (const part of raw.slice(0, 2000).split(/[\s,;]+/)) {
    if (NAME_RE.test(part) && !out.includes(part)) out.push(part);
    if (out.length >= SLOW_IGNORE_MAX) break;
  }
  return out;
}

/** Listeye ad ekler (zaten varsa ya da ad geçersiz/liste doluysa aynı liste). Dönen metin ayara yazılır. */
export function addSlowIgnore(raw: unknown, name: string): string {
  const cur = parseSlowIgnore(raw);
  if (!NAME_RE.test(name) || cur.includes(name) || cur.length >= SLOW_IGNORE_MAX) return cur.join(', ');
  return [...cur, name].join(', ');
}

/** "Yavaş" bildirimi gösterilsin mi? Yok-sayılan eklenti susar; AMA bellek uyarı eşiğini aşan eklentinin bildirimi susturulamaz (sınırı aşan eklenti gizlenemez). */
export function slowNoticeAllowed(name: string, ignored: readonly string[], memBytes: number | null, limits: MemLimits = DEFAULT_MEM_LIMITS): boolean {
  if (!ignored.includes(name)) return true;
  return memBytes !== null && memBytes >= limits.warnBytes;
}

// ---- Sağlık özeti (durum komutu): çalışma süresi biçimi ve izin özeti. Saf; dile bağlı birim yok (m:ss / h:mm:ss). ----
/** 45 sn → "0:45", 725 sn → "12:05", 7509 sn → "2:05:09"; negatif/NaN → "0:00". */
export function formatUptime(ms: number): string {
  const s = Number.isFinite(ms) && ms > 0 ? Math.floor(ms / 1000) : 0;
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  const two = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${two(m)}:${two(sec)}` : `${m}:${two(sec)}`;
}
/** İzin listesi → kısa metin ("workspace.read, workspace.search"); boşsa none. Yalnız bilinen izin kimlikleri gösterilir. */
export function permSummary(perms: readonly string[], none: string): string {
  const known = perms.filter((p) => (EXT_PERMISSIONS as readonly string[]).includes(p));
  return known.length ? known.join(', ') : none;
}

// ---- workspace.search: argüman + sonuç doğrulama ----
/** İsteğe bağlı arama seçenekleri (2. argüman): yalnız bu dört mantıksal alan. `files` = yalnız dosya adı/yol araması (içerik okunmaz). */
export interface ExtSearchOpts { regex?: boolean; caseSensitive?: boolean; wholeWord?: boolean; files?: boolean }
const SEARCH_OPT_KEYS = ['regex', 'caseSensitive', 'wholeWord', 'files'] as const;
export function parseSearchOpts(args: unknown[]): Checked<ExtSearchOpts | undefined> {
  if (args.length < 2) return { ok: true, value: undefined };
  const o = args[1];
  if (!isPlainObject(o)) return bad('args-opts');
  const out: ExtSearchOpts = {};
  for (const k of Object.keys(o)) {
    if (!(SEARCH_OPT_KEYS as readonly string[]).includes(k) || typeof o[k] !== 'boolean') return bad('args-opts');
    out[k as keyof ExtSearchOpts] = o[k] as boolean;
  }
  return { ok: true, value: out };
}

/** Arama argümanı: 1. argüman düz metin sorgusu (2-100 karakter, denetim/bidi karakteri yok); `regex` seçeneğiyle desen sayılır (ana süreçte ReDoS sezgisi + zaman bütçesi). 2. argüman isteğe bağlı: parseSearchOpts. */
export function parseSearchArgs(args: unknown[]): Checked<string> {
  if ((args.length !== 1 && args.length !== 2) || typeof args[0] !== 'string') return bad('args-shape');
  const o = parseSearchOpts(args);
  if (!o.ok) return o;
  const q = args[0].trim();
  if (q.length < EXT_LIMITS.searchMinChars || q.length > EXT_LIMITS.searchMaxChars || CTRL.test(q) || BIDI_ANY.test(q)) return bad('args-text');
  return { ok: true, value: q };
}

// Gizli dosya adları (ana süreçteki security/secret-files.cjs ve search-rules.cjs'in aynası; ana süreç zaten eler, burada ikinci savunma).
const SECRET_REL = /(^|\/)(\.env(\..*)?|.*\.(pem|key|p12|pfx)|id_(rsa|ed25519|ecdsa)(\.pub)?|\.npmrc|\.netrc|\.pypirc|\.git-credentials|credentials(\.json)?|\.git\/config|\.docker\/config\.json|\.aws\/.*|\.ssh\/.*|\.kube\/config)$/i;
export interface ExtSearchHit { rel: string; line: number; text: string }

/**
 * Ana süreçten gelen arama sonucunu eklentiye gitmeden süzer: yalnız göreli yol (mutlak yol/`..`/gizli dosya yok), sınırlı sayı, sınırlı uzunluk, toplam bayt sınırı.
 * Dönen JSON metni eklentiye `result.value` olarak gider (mutlak yol ve kullanıcı adı hiç gitmez). Şekil bozuksa boş liste.
 */
export function capSearchResults(raw: unknown): string {
  const L = EXT_LIMITS;
  const list: ExtSearchHit[] = [];
  const arr = Array.isArray(raw) ? raw : [];
  for (const it of arr) {
    if (list.length >= L.searchMaxResults) break;
    if (!isPlainObject(it) || typeof it.rel !== 'string' || typeof it.text !== 'string' || typeof it.line !== 'number') continue;
    const rel = it.rel;
    if (!rel || rel.length > L.searchPathChars || rel.startsWith('/') || /^[a-zA-Z]:/.test(rel) || rel.includes('\\') || rel.split('/').some((x) => x === '..' || x === '') || SECRET_REL.test(rel) || CTRL.test(rel)) continue;
    if (!Number.isInteger(it.line) || it.line < 1 || it.line > 10_000_000) continue;
    const text = it.text.replace(BIDI, '').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, ' ').slice(0, L.searchTextChars);
    list.push({ rel, line: it.line, text });
  }
  let json = JSON.stringify(list);
  while (bytes(json) > L.searchResultBytes && list.length) { list.pop(); json = JSON.stringify(list); }
  return json;
}

/** Pencereli hız sınırı (eklenti başına): pencere içinde en çok `max` çağrı; false = sınır aşıldı. */
export function windowAllow(state: { start: number; count: number }, now: number, windowMs: number, max: number): boolean {
  if (now - state.start >= windowMs || now < state.start) { state.start = now; state.count = 0; }
  state.count++;
  return state.count <= max;
}
