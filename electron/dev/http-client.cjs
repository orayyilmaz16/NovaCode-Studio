'use strict';
// .http / .rest istemcisi: editördeki "İsteği gönder" satırı bu kanalı çağırır (yalnız kullanıcı tıklayınca).
// Güvenlik: istek ana süreçte netguard ile gider (alan adı çözülür, adrese sabitlenir, yönlendirme izlenmez). Genel internet
// serbest; localhost/özel ağ yalnız kullanıcı adresi açıkça yazdıysa (IP değişmezi ya da localhost). Yanıt boyutu ve süre sınırlıdır.
// Veri: istek/yanıt yalnız kullanıcının yazdığı adrese gider, hiçbir yerde saklanmaz ve günlüğe yazılmaz. Ayrıntı: docs/brain/actions/http-client.md
const { createGuard, explicitPrivate, NetGuardError } = require('../security/netguard.cjs');

const METHODS = new Set(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS']);
const MAX_BODY = 1024 * 1024;
const MAX_RESP = 2 * 1024 * 1024;
const MAX_HEADERS = 50;
const TIMEOUT_MS = 30000;
const TOKEN = /^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/;
const DROP = new Set(['host', 'content-length', 'connection', 'transfer-encoding', 'upgrade', 'proxy-authorization']);

/** İstek gövdesini doğrular ve fetch benzeri init üretir; geçersizse { error }. */
function prepare(req) {
  if (!req || typeof req !== 'object') return { error: 'bad-request' };
  const method = String(req.method || 'GET').toUpperCase();
  if (!METHODS.has(method)) return { error: 'bad-method' };
  const url = String(req.url || '');
  if (url.length > 4096) return { error: 'bad-url' };
  const headers = {};
  const given = req.headers && typeof req.headers === 'object' ? Object.entries(req.headers) : [];
  if (given.length > MAX_HEADERS) return { error: 'too-many-headers' };
  for (const [k, v] of given) {
    const name = String(k);
    const value = String(v);
    if (!TOKEN.test(name) || /[\r\n\0]/.test(value) || value.length > 8192) return { error: 'bad-header' };
    if (!DROP.has(name.toLowerCase())) headers[name] = value;
  }
  let body;
  if (method !== 'GET' && method !== 'HEAD' && typeof req.body === 'string' && req.body.length) {
    body = Buffer.from(req.body, 'utf8');
    if (body.length > MAX_BODY) return { error: 'body-too-large' };
    headers['Content-Length'] = String(body.length);
  }
  return { url, init: { method, headers, body } };
}

const isTextual = (type) => !type || /^(text\/|application\/(json|xml|javascript|x-www-form-urlencoded|[a-z.+-]*\+(json|xml))|image\/svg)/i.test(type);

async function readLimited(res) {
  if (!res.body) return { buf: Buffer.alloc(0), truncated: false };
  const chunks = [];
  let total = 0;
  const reader = res.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > MAX_RESP) {
      chunks.push(Buffer.from(value.subarray(0, value.length - (total - MAX_RESP))));
      await reader.cancel().catch(() => {});
      return { buf: Buffer.concat(chunks), truncated: true };
    }
    chunks.push(Buffer.from(value));
  }
  return { buf: Buffer.concat(chunks), truncated: false };
}

async function send(req, guard) {
  const p = prepare(req);
  if (p.error) return { ok: false, error: p.error };
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  const t0 = Date.now();
  try {
    const res = await guard.fetch(p.url, { ...p.init, signal: ctl.signal }, { allowPrivate: explicitPrivate(p.url) });
    const { buf, truncated } = await readLimited(res);
    const headers = {};
    res.headers.forEach((v, k) => { headers[k] = v; });
    const type = headers['content-type'] || '';
    let text = '';
    let binary = false;
    if (isTextual(type)) {
      try { text = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch { binary = true; }
    } else binary = true;
    return { ok: true, status: res.status, statusText: res.statusText || '', headers, body: binary ? '' : text, binary, truncated, bytes: buf.length, ms: Date.now() - t0 };
  } catch (e) {
    if (ctl.signal.aborted) return { ok: false, error: 'timeout' };
    if (e instanceof NetGuardError) return { ok: false, error: e.code };
    return { ok: false, error: 'network', detail: String((e && e.code) || 'ERR').slice(0, 40) }; // yalnız hata kodu (ECONNREFUSED vb.), adres/yanıt yok
  } finally {
    clearTimeout(timer);
  }
}

function register({ ipcMain, guard = createGuard() }) {
  ipcMain.handle('http:send', (_e, req) => send(req, guard));
}

module.exports = { register, send, prepare, isTextual, MAX_RESP, MAX_BODY };
