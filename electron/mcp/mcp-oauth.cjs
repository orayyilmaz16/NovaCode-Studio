'use strict';
// MCP uzak sunucuları için OAuth 2.1 istemcisi (MCP yetkilendirme belirtimi): 401 → korumalı kaynak üst verisi (RFC 9728) →
// yetkilendirme sunucusu üst verisi (RFC 8414) → dinamik istemci kaydı (RFC 7591) → PKCE S256 yetki kodu akışı (loopback yönlendirme)
// → token + yenileme token'ı. Saf Node: tarayıcı açma (`openUrl`) ve şifreli depo (`store`) dışarıdan verilir (test edilebilir).
// Güvenlik: durum (`state`) ve PKCE zorunlu; uç noktalar https (yalnız sunucunun kendisi yerelse loopback http) ve özel ağ adresi olamaz
// (SSRF); token günlüğe/arayüze verilmez; yönlendirme dinleyicisi yalnız 127.0.0.1, tek kullanımlık ve zaman aşımlı.
const http = require('http');
const crypto = require('crypto');
const net = require('net');
const { createGuard, isPrivateIp, explicitPrivate } = require('../security/netguard.cjs');

const b64u = (buf) => Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const LOOPBACK = new Set(['localhost', '127.0.0.1', '[::1]', '::1']);
const DEFAULT_GUARD = createGuard();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Ad/IP değişmezi özel ya da yerel mi? (Alan adlarının DNS çözümü ayrıca ağ korumasında (electron-netguard) yapılır.) */
function isPrivateHost(host) {
  const h = String(host).toLowerCase().replace(/^\[|\]$/g, '');
  if (LOOPBACK.has(h) || h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local') || h.endsWith('.internal')) return true;
  return net.isIP(h) ? isPrivateIp(h) : false;
}

class OAuthError extends Error {
  constructor(code, message) { super(message || code); this.code = code; }
}

class McpOAuth {
  /** store: { get(key) → obj|null, set(key, obj), del(key) } (zaman uyumsuz olabilir) */
  constructor({ fetchImpl, openUrl, store, now = () => Date.now(), clientName = 'NovaCode Studio', guard = DEFAULT_GUARD }) {
    // Varsayılan: ağ korumalı istek (alan adı çözümü + adres sabitleme, özel ağ yasak). fetchImpl yalnız test içindir.
    this.fetch = fetchImpl || ((u, i, o) => guard.fetch(u, i, o));
    this.privateOk = new Set(); // kullanıcının açıkça özel ağa izin verdiği sunucu adresleri
    this.openUrl = openUrl;
    this.store = store;
    this.now = now;
    this.clientName = clientName;
    this.flights = new Map();
    this.sleep = sleep; // testte hızlandırılır
  }

  /** Bu sunucu için özel ağa izin var mı: adres açıkça IP/localhost ise ya da yapılandırmada allowPrivateNetwork verildiyse. */
  allow(serverUrl) { return explicitPrivate(serverUrl) || this.privateOk.has(serverUrl); }
  allowPrivateFor(serverUrl, on) { if (on) this.privateOk.add(serverUrl); else this.privateOk.delete(serverUrl); }
  request(url, init, serverUrl) { return this.fetch(url, init, { allowPrivate: this.allow(serverUrl) }); }

  /** Uç nokta adresi doğrulaması: https; http yalnız özel ağa izinli sunucuda ve loopback; izin yoksa özel ağ adresi yasak. */
  checkUrl(raw, serverUrl) {
    let u;
    try { u = new URL(String(raw)); } catch { throw new OAuthError('bad-url', 'geçersiz adres'); }
    const ap = this.allow(serverUrl);
    if (u.username || u.password) throw new OAuthError('bad-url', 'kimlik bilgili adres');
    if (u.protocol === 'https:' || (u.protocol === 'http:' && ap && LOOPBACK.has(u.hostname))) {
      if (!ap && isPrivateHost(u.hostname)) throw new OAuthError('private', 'özel ağ adresi reddedildi');
      return u;
    }
    throw new OAuthError('bad-url', 'https gerekli');
  }

  async getJson(url, serverUrl) {
    this.checkUrl(url, serverUrl);
    const res = await this.request(url, { headers: { accept: 'application/json' } }, serverUrl);
    if (!res.ok) throw new OAuthError('discovery', `HTTP ${res.status}`);
    const j = await res.json();
    if (!isObj(j)) throw new OAuthError('discovery', 'geçersiz üst veri');
    return j;
  }

  async discover(serverUrl, challenge) {
    const origin = new URL(serverUrl).origin;
    let prmUrl = '';
    const m = /resource_metadata="([^"]+)"/i.exec(challenge || '');
    if (m) prmUrl = m[1];
    let asBase = origin;
    try {
      const prm = await this.getJson(prmUrl || `${origin}/.well-known/oauth-protected-resource`, serverUrl);
      if (Array.isArray(prm.authorization_servers) && typeof prm.authorization_servers[0] === 'string') asBase = prm.authorization_servers[0];
    } catch (e) { if (e.code === 'private' || e.code === 'bad-url') throw e; /* üst veri yoksa sunucu kendi yetkilendirme sunucusudur */ }
    const base = new URL(this.checkUrl(asBase, serverUrl).toString());
    let meta = null;
    for (const p of ['/.well-known/oauth-authorization-server', '/.well-known/openid-configuration']) {
      try { meta = await this.getJson(base.origin + p + (base.pathname !== '/' ? base.pathname.replace(/\/$/, '') : ''), serverUrl); break; } catch (e) { if (e.code === 'private' || e.code === 'bad-url') throw e; }
    }
    if (!meta) meta = { authorization_endpoint: base.origin + '/authorize', token_endpoint: base.origin + '/token', registration_endpoint: base.origin + '/register' }; // belirtim varsayılanları
    for (const k of ['authorization_endpoint', 'token_endpoint']) this.checkUrl(meta[k], serverUrl);
    if (meta.registration_endpoint) this.checkUrl(meta.registration_endpoint, serverUrl);
    if (Array.isArray(meta.code_challenge_methods_supported) && !meta.code_challenge_methods_supported.includes('S256')) throw new OAuthError('pkce', 'sunucu PKCE S256 desteklemiyor');
    if (meta.device_authorization_endpoint) this.checkUrl(meta.device_authorization_endpoint, serverUrl);
    return { issuer: String(meta.issuer || base.origin), authorization_endpoint: meta.authorization_endpoint, token_endpoint: meta.token_endpoint, registration_endpoint: meta.registration_endpoint || '', device_authorization_endpoint: typeof meta.device_authorization_endpoint === 'string' ? meta.device_authorization_endpoint : '' };
  }

  async register(meta, redirectUri, serverUrl) {
    if (!meta.registration_endpoint) throw new OAuthError('no-client', 'sunucu dinamik kayıt sunmuyor; yapılandırmaya oauth.clientId ekle');
    this.checkUrl(meta.registration_endpoint, serverUrl);
    const res = await this.request(meta.registration_endpoint, {
      method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ client_name: this.clientName, redirect_uris: [redirectUri], grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'], token_endpoint_auth_method: 'none' })
    }, serverUrl);
    if (!res.ok) throw new OAuthError('register', `kayıt reddedildi (HTTP ${res.status})`);
    const j = await res.json();
    if (!isObj(j) || typeof j.client_id !== 'string') throw new OAuthError('register', 'geçersiz kayıt yanıtı');
    return j.client_id;
  }

  async tokenRequest(meta, params, serverUrl) {
    this.checkUrl(meta.token_endpoint, serverUrl);
    const res = await this.request(meta.token_endpoint, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' }, body: new URLSearchParams(params).toString() }, serverUrl);
    let j = null;
    try { j = await res.json(); } catch { /* gövde yok */ }
    if (!res.ok || !isObj(j) || typeof j.access_token !== 'string') throw Object.assign(new OAuthError('token', `token alınamadı (${(isObj(j) && j.error) || 'HTTP ' + res.status})`), { oauthError: isObj(j) ? String(j.error || '') : '' });
    if (j.token_type && String(j.token_type).toLowerCase() !== 'bearer') throw new OAuthError('token', 'desteklenmeyen token türü');
    return j;
  }

  /** Tarayıcıyla yetkilendirir; token'ları depoya yazar. Aynı anahtar için eşzamanlı çağrılar tek akışa katılır. */
  authorize(key, serverUrl, { challenge = '', clientId = '', scope = '', timeoutMs = 180000 } = {}) {
    if (this.flights.has(key)) return this.flights.get(key);
    const p = this.doAuthorize(key, serverUrl, { challenge, clientId, scope, timeoutMs }).finally(() => this.flights.delete(key));
    this.flights.set(key, p);
    return p;
  }

  async doAuthorize(key, serverUrl, { challenge, clientId, scope, timeoutMs }) {
    const meta = await this.discover(serverUrl, challenge);
    const verifier = b64u(crypto.randomBytes(48));
    const state = b64u(crypto.randomBytes(24));
    // Yönlendirme dinleyicisi: yalnız 127.0.0.1, rastgele port, tek kullanımlık
    let finish;
    const done = new Promise((resolve, reject) => { finish = { resolve, reject }; });
    const srv = http.createServer((req, res) => {
      const u = new URL(req.url, 'http://127.0.0.1');
      if (u.pathname !== '/callback') { res.writeHead(404); return res.end(); }
      const ok = u.searchParams.get('state') === state && u.searchParams.get('code') && !u.searchParams.get('error');
      res.writeHead(ok ? 200 : 400, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
      res.end(`<!doctype html><meta charset="utf-8"><title>NovaCode</title><body style="font:15px system-ui;padding:2rem">${ok ? 'Giriş tamam. Bu sekmeyi kapatabilirsin.' : 'Giriş başarısız. NovaCode\'a dön ve yeniden dene.'}</body>`);
      if (ok) finish.resolve(u.searchParams.get('code')); else finish.reject(new OAuthError('state', u.searchParams.get('error') || 'durum eşleşmedi'));
    });
    await new Promise((resolve, reject) => { srv.once('error', reject); srv.listen(0, '127.0.0.1', resolve); });
    const redirectUri = `http://127.0.0.1:${srv.address().port}/callback`;
    const timer = setTimeout(() => finish.reject(new OAuthError('timeout', 'giriş zaman aşımına uğradı')), timeoutMs);
    if (timer.unref) timer.unref();
    try {
      const id = clientId || (await this.register(meta, redirectUri, serverUrl));
      const url = new URL(meta.authorization_endpoint);
      url.search = new URLSearchParams({ response_type: 'code', client_id: id, redirect_uri: redirectUri, state, code_challenge: b64u(crypto.createHash('sha256').update(verifier).digest()), code_challenge_method: 'S256', resource: new URL(serverUrl).origin + new URL(serverUrl).pathname, ...(scope ? { scope } : {}) }).toString();
      if (!(await this.openUrl(url.toString()))) throw new OAuthError('browser', 'tarayıcı açılamadı');
      const code = await done;
      const tok = await this.tokenRequest(meta, { grant_type: 'authorization_code', code, redirect_uri: redirectUri, client_id: id, code_verifier: verifier, resource: new URL(serverUrl).origin + new URL(serverUrl).pathname }, serverUrl);
      await this.save(key, { clientId: id, tokenEndpoint: meta.token_endpoint, issuer: meta.issuer, access: tok.access_token, refresh: typeof tok.refresh_token === 'string' ? tok.refresh_token : '', expiresAt: tok.expires_in ? this.now() + Number(tok.expires_in) * 1000 : 0, scope });
      return true;
    } finally {
      clearTimeout(timer);
      srv.close();
      if (srv.closeAllConnections) srv.closeAllConnections();
    }
  }

  /** Cihaz kodu ile giriş (RFC 8628): tarayıcısız/uzak ortamlar için. Kodu `onCode` ile arayüze verir, kullanıcı başka cihazda onaylayana dek yoklar. */
  deviceAuthorize(key, serverUrl, opts = {}) {
    const fk = 'device:' + key;
    if (this.flights.has(fk)) return this.flights.get(fk);
    const p = this.doDevice(key, serverUrl, opts).finally(() => this.flights.delete(fk));
    this.flights.set(fk, p);
    return p;
  }

  async doDevice(key, serverUrl, { challenge = '', clientId = '', scope = '', onCode = () => {}, signal } = {}) {
    const meta = await this.discover(serverUrl, challenge);
    if (!meta.device_authorization_endpoint) throw new OAuthError('no-device', 'sunucu cihaz kodu akışı sunmuyor');
    const GRANT = 'urn:ietf:params:oauth:grant-type:device_code';
    const resource = new URL(serverUrl).origin + new URL(serverUrl).pathname;
    let id = clientId;
    if (!id) {
      if (!meta.registration_endpoint) throw new OAuthError('no-client', 'sunucu dinamik kayıt sunmuyor; yapılandırmaya oauth.clientId ekle');
      const rr = await this.request(meta.registration_endpoint, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify({ client_name: this.clientName, grant_types: [GRANT, 'refresh_token'], token_endpoint_auth_method: 'none' }) }, serverUrl);
      if (!rr.ok) throw new OAuthError('register', `kayıt reddedildi (HTTP ${rr.status})`);
      const rj = await rr.json().catch(() => null);
      if (!isObj(rj) || typeof rj.client_id !== 'string') throw new OAuthError('register', 'geçersiz kayıt yanıtı');
      id = rj.client_id;
    }
    const dres = await this.request(meta.device_authorization_endpoint, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' }, body: new URLSearchParams({ client_id: id, resource, ...(scope ? { scope } : {}) }).toString() }, serverUrl);
    const d = await dres.json().catch(() => null);
    if (!dres.ok || !isObj(d) || typeof d.device_code !== 'string' || typeof d.user_code !== 'string') throw new OAuthError('device', `cihaz kodu alınamadı (HTTP ${dres.status})`);
    const verifyRaw = typeof d.verification_uri === 'string' ? d.verification_uri : typeof d.verification_url === 'string' ? d.verification_url : '';
    let verification = '';
    try { const vu = new URL(verifyRaw); if (vu.protocol === 'https:' || vu.protocol === 'http:') verification = vu.toString(); } catch { /* geçersiz */ }
    if (!verification) throw new OAuthError('device', 'geçersiz doğrulama adresi');
    let complete = '';
    try { const cu = new URL(String(d.verification_uri_complete || '')); if (cu.origin === new URL(verification).origin) complete = cu.toString(); } catch { /* yok */ }
    const expiresIn = Math.min(Math.max(Number(d.expires_in) || 600, 30), 900);
    let interval = Math.min(Math.max(Number(d.interval) || 5, 1), 30);
    await onCode({ userCode: String(d.user_code).slice(0, 40), verificationUri: verification, verificationUriComplete: complete, expiresIn });
    const deadline = this.now() + expiresIn * 1000;
    for (;;) {
      await this.sleep(interval * 1000);
      if (signal && signal.aborted) throw new OAuthError('cancelled', 'giriş iptal edildi');
      if (this.now() > deadline) throw new OAuthError('timeout', 'cihaz kodunun süresi doldu');
      try {
        const tok = await this.tokenRequest(meta, { grant_type: GRANT, device_code: d.device_code, client_id: id, resource }, serverUrl);
        await this.save(key, { clientId: id, tokenEndpoint: meta.token_endpoint, issuer: meta.issuer, access: tok.access_token, refresh: typeof tok.refresh_token === 'string' ? tok.refresh_token : '', expiresAt: tok.expires_in ? this.now() + Number(tok.expires_in) * 1000 : 0, scope });
        return true;
      } catch (e) {
        const code = e && e.oauthError;
        if (code === 'authorization_pending') continue;
        if (code === 'slow_down') { interval = Math.min(interval + 5, 60); continue; }
        if (code === 'access_denied') throw new OAuthError('denied', 'giriş reddedildi');
        if (code === 'expired_token') throw new OAuthError('timeout', 'cihaz kodunun süresi doldu');
        throw e;
      }
    }
  }

  async save(key, rec) { await this.store.set(key, rec); }

  /** Geçerli erişim token'ı; süresi dolduysa yeniler; yoksa/yenilenemezse null. */
  async getAccessToken(key, serverUrl) {
    const rec = await this.store.get(key);
    if (!rec || !rec.access) return null;
    if (!rec.expiresAt || rec.expiresAt - this.now() > 30000) return rec.access;
    return (await this.refresh(key, serverUrl)) ? (await this.store.get(key)).access : null;
  }

  async refresh(key, serverUrl) {
    const rec = await this.store.get(key);
    if (!rec || !rec.refresh) { await this.store.del(key); return false; }
    try {
      const tok = await this.tokenRequest({ token_endpoint: rec.tokenEndpoint }, { grant_type: 'refresh_token', refresh_token: rec.refresh, client_id: rec.clientId, resource: new URL(serverUrl).origin + new URL(serverUrl).pathname }, serverUrl);
      await this.save(key, { ...rec, access: tok.access_token, refresh: typeof tok.refresh_token === 'string' ? tok.refresh_token : rec.refresh, expiresAt: tok.expires_in ? this.now() + Number(tok.expires_in) * 1000 : 0 });
      return true;
    } catch (e) {
      // Oturum yalnız sunucu refresh token'ı açıkça reddederse silinir (invalid_grant vb.).
      // Ağ kesintisi/5xx gibi geçici hatada kayıt kalır; günlerce açık oturum bir kesintide düşmez.
      const rejected = e && e.code === 'token' && /^(invalid_grant|invalid_client|unauthorized_client|invalid_token)$/.test(e.oauthError || '');
      if (rejected) await this.store.del(key); // yeniden giriş gerekir
      return false;
    }
  }

  async has(key) { const r = await this.store.get(key); return !!(r && r.access); }
  async logout(key) { await this.store.del(key); }
}

module.exports = { McpOAuth, OAuthError, isPrivateHost, b64u };
