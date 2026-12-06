'use strict';
// NovaCode'u MCP SUNUCUSU olarak dışa açar: diğer araçlar ve asistanlar (VS Code, Claude Desktop vb.) açık çalışma klasörünü
// salt-okunur araçlarla (list_dir, read_file, search_text, workspace_info) kullanabilir. Kapalı gelir; kullanıcı açar.
// İsteğe bağlı YAZMA araçları (write_file, replace_in_file) ayrıca açılır ve HER çağrı kullanıcı onayıyla (arayüz penceresi) yürür;
// komut çalıştırma aracı yoktur.
// Güvenlik: yalnız 127.0.0.1; taşıyıcı (Bearer) token zorunlu (sabit zamanlı karşılaştırma); Host/Origin doğrulaması (DNS rebinding);
// gövde ≤ 1 MB; dakikada 120 istek sınırı; komut aracı YOK, yazma aracı varsayılan kapalı + onaylı; yol doğrulaması ve gizli dosya engeli ajanla aynı koddan (runTool).
// Ayrıntı: docs/brain/actions/mcp.md
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PROTOCOL = '2025-06-18';
const MAX_BODY = 1024 * 1024;
const RATE = { windowMs: 60000, max: 120 };
const DEFAULT_PORT = 39517;
const TOOLS = [
  { name: 'workspace_info', description: 'Açık çalışma klasörünün adını ve en üst düzey içeriğini verir.', inputSchema: { type: 'object', properties: {} }, annotations: { readOnlyHint: true } },
  { name: 'list_dir', description: 'Bir klasörün içeriğini listeler (çalışma klasörüne göre yol; "." kök).', inputSchema: { type: 'object', properties: { path: { type: 'string' } } }, annotations: { readOnlyHint: true } },
  { name: 'read_file', description: 'Dosya içeriğini okur (satır numaralı). İsteğe bağlı start_line/end_line.', inputSchema: { type: 'object', properties: { path: { type: 'string' }, start_line: { type: 'number' }, end_line: { type: 'number' } }, required: ['path'] }, annotations: { readOnlyHint: true } },
  { name: 'search_text', description: 'Projede metin arar (büyük/küçük harf duyarsız). Eşleşen dosya:satır döner.', inputSchema: { type: 'object', properties: { query: { type: 'string' } }, required: ['query'] }, annotations: { readOnlyHint: true } }
];
const ALLOWED = new Set(['list_dir', 'read_file', 'search_text']);
const WRITE_TOOLS = [
  { name: 'write_file', description: 'Dosyayı tamamen yazar/oluşturur. Her çağrı NovaCode\'da kullanıcı onayı ister.', inputSchema: { type: 'object', properties: { path: { type: 'string' }, content: { type: 'string' } }, required: ['path', 'content'] }, annotations: { readOnlyHint: false, destructiveHint: true } },
  { name: 'replace_in_file', description: 'Dosyada tek bir benzersiz metni değiştirir. Her çağrı NovaCode\'da kullanıcı onayı ister.', inputSchema: { type: 'object', properties: { path: { type: 'string' }, old: { type: 'string' }, new: { type: 'string' } }, required: ['path', 'old', 'new'] }, annotations: { readOnlyHint: false, destructiveHint: true } }
];
const WRITE_ALLOWED = new Set(WRITE_TOOLS.map((t) => t.name));

const safeEq = (a, b) => { const x = Buffer.from(String(a)); const y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };

class McpHost {
  /** runTool(name, input, ctx) ajanın araç çalıştırıcısıdır (yol/gizli dosya denetimi içinde). */
  constructor({ userDir, getRoot, runTool, approve = null, port = DEFAULT_PORT, now = () => Date.now() }) {
    this.approve = approve; // async ({kind, server, summary, preview}) → boolean; yoksa yazma her zaman reddedilir
    this.userDir = userDir;
    this.getRoot = getRoot;
    this.runTool = runTool;
    this.now = now;
    this.server = null;
    this.activity = [];
    this.hits = [];
    this.cfg = this.load();
    this.cfg.port = this.cfg.port || port;
  }

  file() { return path.join(this.userDir, 'mcp-host.json'); }

  load() {
    try {
      const j = JSON.parse(fs.readFileSync(this.file(), 'utf8'));
      if (j && typeof j.token === 'string' && j.token.length >= 32) return { enabled: j.enabled === true, port: Number(j.port) || 0, token: j.token, writeTools: j.writeTools === true };
    } catch { /* yok */ }
    return { enabled: false, port: 0, token: crypto.randomBytes(32).toString('hex'), writeTools: false };
  }

  save() {
    fs.mkdirSync(this.userDir, { recursive: true });
    fs.writeFileSync(this.file(), JSON.stringify(this.cfg, null, 2), { mode: 0o600 });
  }

  log(entry) {
    this.activity.push({ t: this.now(), ...entry });
    if (this.activity.length > 100) this.activity.shift();
  }

  status() {
    const addr = this.server && this.server.address();
    return { enabled: this.cfg.enabled, writeTools: this.cfg.writeTools, running: !!addr, port: addr ? addr.port : this.cfg.port, url: addr ? `http://127.0.0.1:${addr.port}/mcp` : '', token: this.cfg.token, activity: this.activity.slice(-30) };
  }

  async enable(on) {
    this.cfg.enabled = !!on;
    this.save();
    if (on) await this.start(); else await this.stop();
    return this.status();
  }

  /** Yazma araçlarını aç/kapat (yalnız kullanıcı eylemi; her çağrı yine onaylıdır). */
  setWrites(on) {
    this.cfg.writeTools = !!on;
    this.save();
    this.log({ k: 'info', m: on ? 'yazma araçları açıldı (her çağrı onaylı)' : 'yazma araçları kapatıldı' });
    return this.status();
  }

  rotate() {
    this.cfg.token = crypto.randomBytes(32).toString('hex'); // eski token anında geçersiz
    this.save();
    this.log({ k: 'token', m: 'token yenilendi' });
    return this.status();
  }

  async start() {
    if (this.server) return;
    const srv = http.createServer((req, res) => this.handle(req, res));
    srv.requestTimeout = 30000;
    srv.headersTimeout = 10000;
    await new Promise((resolve, reject) => {
      srv.once('error', (e) => {
        if (e.code === 'EADDRINUSE' && this.cfg.port !== 0) { this.cfg.port = 0; srv.listen(0, '127.0.0.1', resolve); } // sabit port doluysa rastgele
        else reject(e);
      });
      srv.listen(this.cfg.port, '127.0.0.1', resolve);
    });
    this.server = srv;
    this.cfg.port = srv.address().port;
    this.save();
    this.log({ k: 'info', m: `dinleniyor 127.0.0.1:${this.cfg.port}` });
  }

  async stop() {
    const s = this.server;
    this.server = null;
    if (!s) return;
    await new Promise((r) => { s.close(() => r()); if (s.closeAllConnections) s.closeAllConnections(); });
    this.log({ k: 'info', m: 'durduruldu' });
  }

  allowedHost(h) {
    const port = this.server && this.server.address() && this.server.address().port;
    return [`127.0.0.1:${port}`, `localhost:${port}`, `[::1]:${port}`].includes(String(h || '').toLowerCase());
  }

  handle(req, res) {
    const reply = (code, obj, headers = {}) => { res.writeHead(code, { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers }); res.end(obj === undefined ? '' : JSON.stringify(obj)); };
    // DNS rebinding / tarayıcı kaynaklı istek koruması
    if (!this.allowedHost(req.headers.host)) return reply(403, { error: 'host' });
    const origin = req.headers.origin;
    if (origin) { let ok = false; try { ok = ['127.0.0.1', 'localhost', '[::1]'].includes(new URL(origin).hostname); } catch { /* geçersiz */ } if (!ok) return reply(403, { error: 'origin' }); }
    const u = new URL(req.url, 'http://127.0.0.1');
    if (u.pathname !== '/mcp') return reply(404, { error: 'not-found' });
    const auth = String(req.headers.authorization || '');
    if (!auth.startsWith('Bearer ') || !safeEq(auth.slice(7), this.cfg.token)) { this.log({ k: 'denied', m: 'geçersiz token' }); return reply(401, { error: 'unauthorized' }, { 'www-authenticate': 'Bearer' }); }
    if (req.method === 'DELETE') return reply(200, {});
    if (req.method !== 'POST') return reply(405, { error: 'method' }, { allow: 'POST, DELETE' });
    const t = this.now();
    this.hits = this.hits.filter((x) => t - x < RATE.windowMs);
    if (this.hits.length >= RATE.max) { this.log({ k: 'denied', m: 'hız sınırı' }); return reply(429, { error: 'rate-limit' }, { 'retry-after': '10' }); }
    this.hits.push(t);
    let size = 0;
    const chunks = [];
    let dead = false;
    req.on('data', (c) => { size += c.length; if (size > MAX_BODY) { dead = true; reply(413, { error: 'too-large' }); req.destroy(); } else chunks.push(c); });
    req.on('end', () => {
      if (dead) return;
      let msg;
      try { msg = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { return reply(400, { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'parse error' } }); }
      this.dispatch(msg).then((out) => (out === null ? reply(202) : reply(200, out)), () => reply(500, { error: 'internal' }));
    });
  }

  async dispatch(msg) {
    if (Array.isArray(msg) || !msg || typeof msg !== 'object' || typeof msg.method !== 'string') return { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'invalid request' } };
    if (msg.id === undefined) return null; // bildirim
    const ok = (result) => ({ jsonrpc: '2.0', id: msg.id, result });
    const err = (code, message) => ({ jsonrpc: '2.0', id: msg.id, error: { code, message } });
    switch (msg.method) {
      case 'initialize':
        return ok({ protocolVersion: PROTOCOL, capabilities: { tools: { listChanged: false } }, serverInfo: { name: 'novacode-studio', version: '1.0.0' }, instructions: 'NovaCode Studio açık çalışma klasörüne salt-okunur erişim.' });
      case 'ping': return ok({});
      case 'tools/list': return ok({ tools: this.cfg.writeTools ? [...TOOLS, ...WRITE_TOOLS] : TOOLS });
      case 'tools/call': {
        const name = msg.params && msg.params.name;
        const args = msg.params && msg.params.arguments && typeof msg.params.arguments === 'object' ? msg.params.arguments : {};
        const writable = this.cfg.writeTools && WRITE_ALLOWED.has(name);
        if (!TOOLS.some((x) => x.name === name) && !writable) return err(-32602, 'bilinmeyen araç');
        const root = this.getRoot();
        if (!root) { this.log({ k: 'call', m: `${name} (klasör yok)` }); return ok({ isError: true, content: [{ type: 'text', text: 'NovaCode\'da açık bir çalışma klasörü yok.' }] }); }
        try {
          let text;
          if (name === 'workspace_info') text = `Klasör: ${path.basename(root)}\n` + (await this.runTool('list_dir', { path: '.' }, this.ctx(root)));
          else if (ALLOWED.has(name) || writable) text = await this.runTool(name, args, this.ctx(root, writable));
          this.log({ k: 'call', m: name + (typeof args.path === 'string' ? ' ' + args.path.slice(0, 120) : '') + (writable ? (/^Kullanıcı reddetti/.test(String(text)) ? ' (reddedildi)' : ' (onaylı)') : '') });
          return ok({ content: [{ type: 'text', text: String(text).slice(0, 60000) }] });
        } catch (e) {
          this.log({ k: 'error', m: `${name}: ${String(e.message).slice(0, 120)}` });
          return ok({ isError: true, content: [{ type: 'text', text: 'Hata: ' + String(e.message).slice(0, 300) }] });
        }
      }
      default: return err(-32601, 'method not found');
    }
  }

  // Komut yolu her zaman kapalı. Yazma yalnız açıksa ve kullanıcı o çağrıyı onaylarsa (onay penceresi); onay mekanizması yoksa red.
  ctx(root, writable = false) {
    const approve = writable && this.approve ? (info) => this.approve({ kind: 'host-write', server: 'harici istemci', summary: info.summary, preview: info.preview }) : async () => false;
    return { root, approve, autoApproveEdits: false, allowCommands: false, changed: new Set() };
  }
}

function register({ ipcMain, userDir, getRoot, runTool, approve }) {
  const host = new McpHost({ userDir, getRoot, runTool, approve });
  ipcMain.handle('mcphost:status', () => host.status());
  ipcMain.handle('mcphost:enable', (_e, on) => host.enable(on === true));
  ipcMain.handle('mcphost:rotate', () => host.rotate());
  ipcMain.handle('mcphost:writes', (_e, on) => host.setWrites(on === true));
  if (host.cfg.enabled) host.start().catch(() => { host.cfg.enabled = false; });
  return host;
}

module.exports = { McpHost, register, TOOLS, WRITE_TOOLS, DEFAULT_PORT };
