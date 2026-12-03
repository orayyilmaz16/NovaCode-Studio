'use strict';
// Ağ koruması (SSRF + DNS rebinding): dışarı çıkan MCP/OAuth istekleri için. Alan adı ÇÖZÜLÜR, bütün adresler genel (public)
// olmalıdır; bağlantı çözülen adrese SABİTLENİR (bağlanırken ikinci bir DNS sorgusu yapılmaz → rebinding kapalı). IP değişmezi
// ve `localhost` yalnız çağıran açıkça izin verirse (allowPrivate) kullanılabilir. Yönlendirme (redirect) izlenmez.
// Saf Node; çözücü ve taşıyıcı dışarıdan verilebilir (test). Ayrıntı: docs/brain/actions/mcp.md
const dns = require('dns');
const net = require('net');
const http = require('http');
const https = require('https');
const { Readable } = require('stream');

class NetGuardError extends Error {
  constructor(code, message) { super(message || code); this.code = code; }
}

/** IPv6 metnini 8 adet 16 bitlik gruba açar (::, gömülü IPv4 ve bölge kimliği dahil); geçersizse null. */
function expandV6(ip) {
  let s = String(ip).split('%')[0].toLowerCase();
  const m4 = /(\d+\.\d+\.\d+\.\d+)$/.exec(s);
  if (m4) {
    const p = m4[1].split('.').map(Number);
    if (p.some((n) => n > 255)) return null;
    s = s.slice(0, -m4[1].length) + ((p[0] << 8) | p[1]).toString(16) + ':' + ((p[2] << 8) | p[3]).toString(16);
  }
  const halves = s.split('::');
  if (halves.length > 2) return null;
  const head = halves[0] ? halves[0].split(':') : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  const fill = halves.length === 2 ? 8 - head.length - tail.length : 0;
  if (fill < 0 || (halves.length === 1 && head.length !== 8)) return null;
  const all = [...head, ...Array(fill).fill('0'), ...tail];
  if (all.length !== 8 || all.some((g) => !/^[0-9a-f]{1,4}$/.test(g))) return null;
  return all.map((g) => parseInt(g, 16));
}

function privateV4(a, b, c) {
  return a === 0 || a === 10 || a === 127 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31)
    || (a === 192 && b === 0 && c === 0) || (a === 192 && b === 168) || (a === 198 && (b === 18 || b === 19)) || a >= 224;
}

/** Genel internete ait olmayan (özel, yerel, bağlantı-yerel, CGNAT, çok noktaya yayın, ayrılmış, belge) adres mi? Geçersiz metin de true. */
function isPrivateIp(ip) {
  const kind = net.isIP(String(ip).replace(/^\[|\]$/g, '').split('%')[0]);
  const raw = String(ip).replace(/^\[|\]$/g, '');
  if (kind === 4) { const p = raw.split('.').map(Number); return privateV4(p[0], p[1], p[2]); }
  if (kind === 6) {
    const g = expandV6(raw);
    if (!g) return true;
    const v4 = (hi, lo) => privateV4(hi >> 8, hi & 255, lo >> 8);
    if (g.slice(0, 5).every((x) => x === 0) && (g[5] === 0xffff || g[5] === 0)) return g.slice(0, 7).every((x) => x === 0) && g[7] <= 1 ? true : v4(g[6], g[7]); // ::, ::1, ::ffff:a.b.c.d, ::a.b.c.d
    if (g[0] === 0x64 && g[1] === 0xff9b && g.slice(2, 6).every((x) => x === 0)) return v4(g[6], g[7]); // NAT64 64:ff9b::/96
    if (g[0] === 0x2002) return v4(g[1], g[2]); // 6to4: gömülü IPv4
    if ((g[0] & 0xfe00) === 0xfc00 || (g[0] & 0xffc0) === 0xfe80 || (g[0] & 0xff00) === 0xff00) return true; // ULA, bağlantı-yerel, çok noktaya yayın
    if (g[0] === 0x2001 && (g[1] === 0x0db8 || g[1] === 0)) return true; // belge, Teredo
    return false;
  }
  return true;
}

const stripBrackets = (h) => String(h).replace(/^\[|\]$/g, '');

/** Pin'lenmiş adrese bağlanan HTTP(S) taşıyıcı; fetch benzeri bir Response döner. */
function nodeTransport(u, init, pin) {
  return new Promise((resolve, reject) => {
    const mod = u.protocol === 'https:' ? https : http;
    const host = stripBrackets(u.hostname);
    const opts = {
      hostname: host, port: u.port || undefined, path: u.pathname + u.search, method: init.method || 'GET', headers: init.headers || {}, signal: init.signal,
      ...(pin ? { lookup: (_h, o, cb) => (o && o.all ? cb(null, [{ address: pin.address, family: pin.family }]) : cb(null, pin.address, pin.family)) } : {}),
      ...(u.protocol === 'https:' && !net.isIP(host) ? { servername: host } : {}) // sertifika/SNI doğrulaması alan adına göre
    };
    const req = mod.request(opts, (res) => {
      const headers = new Headers();
      for (const [k, v] of Object.entries(res.headers)) for (const x of Array.isArray(v) ? v : [v]) if (x !== undefined) headers.append(k, x);
      const nullBody = [101, 204, 205, 304].includes(res.statusCode);
      if (nullBody) res.resume();
      resolve(new Response(nullBody ? null : Readable.toWeb(res), { status: res.statusCode, headers }));
    });
    req.setTimeout(120000, () => req.destroy(new NetGuardError('timeout', 'bağlantı zaman aşımı')));
    req.on('error', reject);
    if (init.body !== undefined && init.body !== null) req.write(init.body);
    req.end();
  });
}

function createGuard({ resolve = (h) => dns.promises.lookup(h, { all: true, verbatim: true }), transport = nodeTransport } = {}) {
  /** allowPrivate: IP değişmezi/localhost/özel ağa çözülen ada izin ver (yalnız kullanıcının açıkça verdiği adres için). */
  async function guardedFetch(url, init = {}, { allowPrivate = false } = {}) {
    let u;
    try { u = new URL(String(url)); } catch { throw new NetGuardError('bad-url', 'geçersiz adres'); }
    if (u.protocol !== 'http:' && u.protocol !== 'https:') throw new NetGuardError('bad-url', 'yalnız http(s)');
    if (u.username || u.password) throw new NetGuardError('bad-url', 'kimlik bilgili adres');
    const host = stripBrackets(u.hostname);
    let pin = null;
    if (net.isIP(host)) {
      if (!allowPrivate && isPrivateIp(host)) throw new NetGuardError('private', `özel ağ adresi reddedildi: ${host}`);
    } else if (host.toLowerCase() === 'localhost' || host.toLowerCase().endsWith('.localhost')) {
      if (!allowPrivate) throw new NetGuardError('private', 'localhost reddedildi');
      pin = { address: '127.0.0.1', family: 4 };
    } else {
      let addrs;
      try { addrs = await resolve(host); } catch { throw new NetGuardError('dns', `alan adı çözülemedi: ${host}`); }
      addrs = (Array.isArray(addrs) ? addrs : [addrs]).filter((a) => a && net.isIP(a.address));
      if (!addrs.length) throw new NetGuardError('dns', `alan adı çözülemedi: ${host}`);
      // Bir kayıt bile özel ise reddedilir: saldırgan karışık kayıtla (genel + özel) koruma atlatamaz
      if (!allowPrivate && addrs.some((a) => isPrivateIp(a.address))) throw new NetGuardError('private', `alan adı özel ağa çözülüyor: ${host}`);
      pin = { address: addrs[0].address, family: addrs[0].family || net.isIP(addrs[0].address) };
    }
    return transport(u, init, pin);
  }
  return { fetch: guardedFetch };
}

/** Kullanıcının adresi açıkça yerel/özel mi yazdı (IP değişmezi ya da localhost)? Bu durumda özel ağa izin verilir. */
function explicitPrivate(url) {
  try {
    const h = stripBrackets(new URL(String(url)).hostname).toLowerCase();
    return net.isIP(h) !== 0 || h === 'localhost' || h.endsWith('.localhost');
  } catch { return false; }
}

module.exports = { createGuard, isPrivateIp, expandV6, nodeTransport, explicitPrivate, NetGuardError };
