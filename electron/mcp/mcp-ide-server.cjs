'use strict';
// NovaCode'u YEREL MCP sunucusu olarak sunar (G60): harici istemciler (yerel ajanlar/IDE'ler) çalışma klasörünü SALT OKUNUR görebilir.
// Güvenlik (hepsi zorunlu): varsayılan KAPALI ve her uygulama açılışında kapalı başlar (kalıcı değil); yalnız 127.0.0.1 (loopback), rastgele port;
// her istek `Authorization: Bearer <belirteç>` ister (belirteç her açışta yenilenir, yalnız bellekte, sabit zamanlı karşılaştırma);
// `Origin` başlığı olan (tarayıcı) istekler ve loopback olmayan `Host` (DNS rebinding) reddedilir; yalnız POST /mcp, gövde ≤ 64 KB, toplu istek yok;
// araçlar yalnız list_dir/read_file/search_text, her yol resolveInRoot'tan (kök içi, sembolik bağ kaçışı yok, gizli dosya yok), çıktı scrubSecrets'ten
// geçer ve kırpılır; dakikada en çok 120 çağrı. Yazma/komut/terminal aracı YOK. KVKK: veri bu cihazdan çıkmaz; bağlanan istemcinin kendi
// işleme/aktarımı kullanıcının sorumluluğundadır (açma onayı bunu söyler). Test: scripts/tests/mcp-ide-server.test.cjs
const http = require('http');
const fs = require('fs');
const crypto = require('crypto');
const { resolveInRoot, scrubSecrets, clip } = require('../ai/ai-tools.cjs');
const search = require('../workspace/search.cjs');
const { IGNORED } = require('../workspace/search-rules.cjs');

const PROTOCOL = '2025-06-18';
const MAX_BODY = 64 * 1024;
const MAX_OUT = 100 * 1024;
const MAX_FILE = 2 * 1024 * 1024;
const RATE = 120;

const RO = { readOnlyHint: true, destructiveHint: false, openWorldHint: false };
const TOOLS = [
  { name: 'list_dir', description: 'List a folder of the open NovaCode workspace (relative path; "." is the root).', inputSchema: { type: 'object', properties: { path: { type: 'string' } } }, annotations: RO },
  { name: 'read_file', description: 'Read a text file of the workspace with line numbers (optional start_line/end_line). Secret files are blocked.', inputSchema: { type: 'object', properties: { path: { type: 'string' }, start_line: { type: 'number' }, end_line: { type: 'number' } }, required: ['path'] }, annotations: RO },
  { name: 'search_text', description: 'Case-insensitive text search across the workspace; returns file:line: text.', inputSchema: { type: 'object', properties: { query: { type: 'string' } }, required: ['query'] }, annotations: RO },
];

async function callTool(root, name, input) {
  if (!root) throw new Error('No workspace folder is open in NovaCode.');
  const a = input && typeof input === 'object' ? input : {};
  if (name === 'list_dir') {
    const dir = resolveInRoot(root, typeof a.path === 'string' && a.path ? a.path : '.');
    return fs.readdirSync(dir, { withFileTypes: true }).filter((e) => !IGNORED.has(e.name)).slice(0, 300).map((e) => (e.isDirectory() ? e.name + '/' : e.name)).join('\n') || '(empty)';
  }
  if (name === 'read_file') {
    const file = resolveInRoot(root, a.path);
    const st = fs.statSync(file);
    if (!st.isFile()) throw new Error('Not a file.');
    if (st.size > MAX_FILE) throw new Error('File too large.');
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    const s = Math.max(1, Number(a.start_line) || 1);
    const e = Math.min(lines.length, Number(a.end_line) || lines.length);
    return lines.slice(s - 1, e).map((l, i) => `${s + i}: ${l}`).join('\n');
  }
  if (name === 'search_text') {
    if (typeof a.query !== 'string' || !a.query || a.query.length > 200) throw new Error('Invalid query.');
    // Düz metin: özel karakterler burada kaçışlanır (uzaktan gelen değer arama motoruna kaçışlanmış, düzenli ifade olarak girer)
    const literal = a.query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const res = await search.searchText(root, { query: literal, regex: true, caseSensitive: false, maxResults: 80 });
    return res.results.map((r) => `${r.rel}:${r.line}: ${r.text}`).join('\n') || 'No matches.';
  }
  throw new Error('Unknown tool.');
}

// Kaynaklar (resources): salt okunur; URI `novacode://workspace/<göreli yol>`; okuma read_file ile aynı yol doğrulaması/sır maskesi/kırpmadan geçer. Liste yalnız kök dizindeki dosyalar (≤100, gizli/yoksayılan hariç).
const URI_PREFIX = 'novacode://workspace/';
const TEMPLATES = [{ uriTemplate: URI_PREFIX + '{path}', name: 'workspace-file', description: 'A text file of the open NovaCode workspace (read-only, secrets blocked).', mimeType: 'text/plain' }];
function listResources(root) {
  if (!root) return [];
  return fs.readdirSync(root, { withFileTypes: true }).filter((e) => e.isFile() && !IGNORED.has(e.name) && (() => { try { resolveInRoot(root, e.name); return true; } catch { return false; } })()).slice(0, 100).map((e) => ({ uri: URI_PREFIX + encodeURIComponent(e.name), name: e.name, mimeType: 'text/plain' }));
}
function readResource(root, uri) {
  if (typeof uri !== 'string' || !uri.startsWith(URI_PREFIX) || uri.length > 600) throw new Error('Unknown resource.');
  let rel; try { rel = decodeURIComponent(uri.slice(URI_PREFIX.length)); } catch { throw new Error('Unknown resource.'); }
  return callTool(root, 'read_file', { path: rel });
}

const eq = (a, b) => { const x = Buffer.from(String(a)); const y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const hostOk = (h, port) => typeof h === 'string' && (h === `127.0.0.1:${port}` || h === `localhost:${port}`);

/** İstek işleyici (test edilebilsin diye ayrı): {method, host, origin, auth, body} → {status, json?}. */
function createHandler({ getRoot, getToken, getPort }) {
  let win = 0; let count = 0;
  return async function handle(req) {
    if (req.method !== 'POST' || req.url !== '/mcp') return { status: 404 };
    if (req.origin) return { status: 403 };
    if (!hostOk(req.host, getPort())) return { status: 403 };
    if (!eq(String(req.auth || '').replace(/^Bearer /, ''), getToken()) || !/^Bearer /.test(String(req.auth || ''))) return { status: 401 };
    const now = Math.floor(Date.now() / 60000);
    if (now !== win) { win = now; count = 0; }
    if (++count > RATE) return { status: 429 };
    let m;
    try { m = JSON.parse(req.body); } catch { return { status: 400, json: { jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } } }; }
    if (!m || typeof m !== 'object' || Array.isArray(m) || m.jsonrpc !== '2.0' || typeof m.method !== 'string') return { status: 400, json: { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid request' } } };
    const ok = (result) => ({ status: 200, json: { jsonrpc: '2.0', id: m.id, result } });
    const err = (code, message) => ({ status: 200, json: { jsonrpc: '2.0', id: m.id, error: { code, message } } });
    if (m.id === undefined) return { status: 202 }; // bildirimler
    switch (m.method) {
      case 'initialize': return ok({ protocolVersion: PROTOCOL, capabilities: { tools: {}, resources: {} }, serverInfo: { name: 'novacode-studio', version: '1' } });
      case 'ping': return ok({});
      case 'tools/list': return ok({ tools: TOOLS });
      case 'resources/list': try { return ok({ resources: listResources(getRoot()) }); } catch { return ok({ resources: [] }); }
      case 'resources/templates/list': return ok({ resourceTemplates: TEMPLATES });
      case 'resources/read': {
        const p = m.params && typeof m.params === 'object' ? m.params : {};
        try {
          const text = clip(scrubSecrets(await readResource(getRoot(), p.uri)), MAX_OUT);
          return ok({ contents: [{ uri: p.uri, mimeType: 'text/plain', text }] });
        } catch (e) { return err(-32002, scrubSecrets(String(e && e.message || e)).slice(0, 200)); }
      }
      case 'tools/call': {
        const p = m.params && typeof m.params === 'object' ? m.params : {};
        if (!TOOLS.some((t) => t.name === p.name)) return err(-32602, 'Unknown tool');
        try {
          const text = clip(scrubSecrets(await callTool(getRoot(), p.name, p.arguments)), MAX_OUT);
          return ok({ content: [{ type: 'text', text }] });
        } catch (e) {
          return ok({ content: [{ type: 'text', text: scrubSecrets(String(e && e.message || e)).slice(0, 300) }], isError: true });
        }
      }
      default: return err(-32601, 'Method not found');
    }
  };
}

function create({ getRoot }) {
  let srv = null; let token = ''; let port = 0;
  const handle = createHandler({ getRoot, getToken: () => token, getPort: () => port });
  const status = () => (srv ? { enabled: true, url: `http://127.0.0.1:${port}/mcp`, token } : { enabled: false, url: '', token: '' });
  const start = () => new Promise((resolve, reject) => {
    if (srv) return resolve(status());
    token = crypto.randomBytes(24).toString('hex');
    const s = http.createServer((rq, rs) => {
      let body = ''; let big = false;
      rq.on('data', (c) => { body += c; if (body.length > MAX_BODY) { big = true; rq.destroy(); } });
      rq.on('end', async () => {
        if (big) return;
        const r = await handle({ method: rq.method, url: rq.url, host: rq.headers.host, origin: rq.headers.origin, auth: rq.headers.authorization, body }).catch(() => ({ status: 500 }));
        rs.writeHead(r.status, r.json ? { 'Content-Type': 'application/json' } : {});
        rs.end(r.json ? JSON.stringify(r.json) : undefined);
      });
    });
    s.on('error', reject);
    s.listen(0, '127.0.0.1', () => { srv = s; port = s.address().port; resolve(status()); });
  });
  const stop = () => new Promise((resolve) => { const s = srv; srv = null; token = ''; port = 0; if (!s) return resolve(status()); s.close(() => resolve(status())); if (s.closeAllConnections) s.closeAllConnections(); });
  return { start, stop, status };
}

module.exports = { create, createHandler, callTool, listResources, readResource, TOOLS, hostOk, URI_PREFIX };
