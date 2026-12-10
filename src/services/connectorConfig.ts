import type { Connector } from './connectorCatalog';

// Bağlayıcıların kullanıcı MCP yapılandırmasına (mcp.json) eklenmesi/çıkarılması: saf, test edilebilir metin işlemleri.
// Var olan sunucular ve `inputs` korunur; bozuk JSON'un üstüne yazılmaz.

export const NAME_RE = /^[A-Za-z0-9._-]{1,40}$/;
type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v);

export type ConfigResult = { ok: true; text: string } | { ok: false; error: 'json' | 'name' | 'url' | 'exists' };

function load(text: string): { raw: Obj; table: Obj } | null {
  let raw: unknown;
  try { raw = text.trim() ? JSON.parse(text) : { servers: {} }; } catch { return null; }
  if (!isObj(raw)) return null;
  const table = isObj(raw.servers) ? raw.servers : isObj(raw.mcpServers) ? raw.mcpServers : {};
  return { raw, table };
}
const dump = (table: Obj, inputs?: unknown[]) => JSON.stringify({ ...(inputs && inputs.length ? { inputs } : {}), servers: table }, null, 2);

/** Katalog bağlayıcısını (ya da özel ad + adres) ekler. Aynı ad varsa 'exists'. Düz http yalnız yerel adreste; uzak https zorunlu. */
export function addServer(text: string, name: string, url: string, token?: { input: string }): ConfigResult {
  if (!NAME_RE.test(name)) return { ok: false, error: 'name' };
  let u: URL;
  try { u = new URL(url); } catch { return { ok: false, error: 'url' }; }
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(u.hostname);
  if (!(u.protocol === 'https:' || (u.protocol === 'http:' && loopback)) || u.username || u.password) return { ok: false, error: 'url' };
  const cfg = load(text);
  if (!cfg) return { ok: false, error: 'json' };
  if (name in cfg.table) return { ok: false, error: 'exists' };
  const inputs = Array.isArray(cfg.raw.inputs) ? [...cfg.raw.inputs] : [];
  const entry: Obj = { url: u.toString() };
  if (token) {
    entry.headers = { Authorization: `Bearer \${input:${token.input}}` };
    if (!inputs.some((i) => isObj(i) && i.id === token.input)) inputs.push({ id: token.input, type: 'promptString', description: 'Personal access token', password: true });
  }
  return { ok: true, text: dump({ ...cfg.table, [name]: entry }, inputs) };
}

export const addConnector = (text: string, c: Connector): ConfigResult => addServer(text, c.id, c.url, c.token);

/** Sunucuyu yapılandırmadan çıkarır (yoksa değişmeden döner). */
export function removeServer(text: string, name: string): ConfigResult {
  const cfg = load(text);
  if (!cfg) return { ok: false, error: 'json' };
  const { [name]: _gone, ...rest } = cfg.table;
  void _gone;
  return { ok: true, text: dump(rest, Array.isArray(cfg.raw.inputs) ? cfg.raw.inputs : undefined) };
}

/** Kaldırılan sunucuları önceki yapılandırma metninden geri koyar (var olan adlara ve sonradan yapılan değişikliklere dokunmaz). */
export function restoreServers(currentText: string, previousText: string, names: string[]): ConfigResult {
  const cur = load(currentText);
  const prev = load(previousText);
  if (!cur || !prev) return { ok: false, error: 'json' };
  const table: Obj = { ...cur.table };
  for (const n of names) if (!(n in table) && n in prev.table) table[n] = prev.table[n];
  const inputs = Array.isArray(cur.raw.inputs) ? [...cur.raw.inputs] : [];
  for (const i of Array.isArray(prev.raw.inputs) ? prev.raw.inputs : []) if (isObj(i) && !inputs.some((x) => isObj(x) && x.id === i.id)) inputs.push(i);
  return { ok: true, text: dump(table, inputs) };
}

/** Plugin sunucularını (zaten tarayıcıdan geçmiş, yalnız https) ekler; var olan adlar atlanır. */
export function addMany(text: string, list: { name: string; url: string }[]): { ok: true; text: string; added: number; skipped: number } | { ok: false; error: 'json' } {
  let cur = text; let added = 0; let skipped = 0;
  if (!load(cur)) return { ok: false, error: 'json' };
  for (const s of list) {
    const r = addServer(cur, s.name, s.url);
    if (r.ok) { cur = r.text; added++; } else skipped++;
  }
  return { ok: true, text: cur, added, skipped };
}
