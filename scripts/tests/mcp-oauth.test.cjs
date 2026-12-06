// MCP OAuth testleri: 401 → keşif → dinamik kayıt → PKCE yetki kodu akışı → token → yenileme → çıkış; durum/PKCE doğrulaması,
// SSRF koruması, zaman aşımı, yeniden giriş. Sahte yetkilendirme+MCP sunucusu yerel portta; "tarayıcı" fetch ile taklit edilir.
// Çalıştırma: node scripts/tests/mcp-oauth.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const crypto = require('crypto');
const { McpManager } = require('../../electron/mcp/mcp.cjs');
const { McpOAuth, isPrivateHost, b64u } = require('../../electron/mcp/mcp-oauth.cjs');
const { createStore } = require('../../electron/mcp/mcp-store.cjs');
const { createGuard } = require('../../electron/security/netguard.cjs');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  ok(isPrivateHost('10.0.0.5') && isPrivateHost('192.168.1.1') && isPrivateHost('172.20.0.1') && isPrivateHost('169.254.169.254') && isPrivateHost('localhost') && isPrivateHost('[fd00::1]') && !isPrivateHost('example.com') && !isPrivateHost('8.8.8.8'), 'özel ağ/yerel adresler tanınır');

  // ---- sahte sunucu ----
  const S = { codes: new Map(), tokens: new Map(), refreshes: new Map(), registered: 0, mcpCalls: 0, tokenTtl: 3600, challengeSeen: null, lastRedirect: '', badState: false, noRegister: false };
  let base = '';
  const server = http.createServer((req, res) => {
    const u = new URL(req.url, base);
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', () => {
      const json = (code, obj, h = {}) => { res.writeHead(code, { 'content-type': 'application/json', ...h }); res.end(JSON.stringify(obj)); };
      if (u.pathname === '/.well-known/oauth-protected-resource') return json(200, { resource: base + '/mcp', authorization_servers: [base] });
      if (u.pathname === '/.well-known/oauth-authorization-server') return json(200, { issuer: base, authorization_endpoint: base + '/authorize', token_endpoint: base + '/token', ...(S.device ? { device_authorization_endpoint: base + '/device' } : {}), ...(S.noRegister ? {} : { registration_endpoint: base + '/register' }), code_challenge_methods_supported: ['S256'] });
      if (u.pathname === '/register') { S.registered++; const j = JSON.parse(body); S.redirectRegistered = (j.redirect_uris || [])[0]; return json(201, { client_id: 'cid-' + S.registered }); }
      if (u.pathname === '/device') {
        const f = new URLSearchParams(body);
        S.deviceReq = Object.fromEntries(f);
        return json(200, { device_code: 'dev-1', user_code: 'ABCD-1234', verification_uri: base + '/activate', verification_uri_complete: base + '/activate?c=ABCD-1234', expires_in: S.deviceExpires || 600, interval: 1 });
      }
      if (u.pathname === '/authorize') {
        const p = u.searchParams;
        const code = 'code-' + crypto.randomBytes(4).toString('hex');
        S.codes.set(code, { challenge: p.get('code_challenge'), method: p.get('code_challenge_method'), redirect: p.get('redirect_uri'), client: p.get('client_id'), resource: p.get('resource') });
        S.lastAuthUrl = u.toString();
        const back = new URL(p.get('redirect_uri'));
        back.searchParams.set('code', code);
        back.searchParams.set('state', S.badState ? 'yanlis' : p.get('state'));
        res.writeHead(302, { location: back.toString() });
        return res.end();
      }
      if (u.pathname === '/token') {
        const f = new URLSearchParams(body);
        if (f.get('grant_type') === 'authorization_code') {
          const rec = S.codes.get(f.get('code'));
          if (!rec || rec.redirect !== f.get('redirect_uri')) return json(400, { error: 'invalid_grant' });
          const want = b64u(crypto.createHash('sha256').update(f.get('code_verifier') || '').digest());
          if (rec.method !== 'S256' || rec.challenge !== want) return json(400, { error: 'pkce_mismatch' });
          S.codes.delete(f.get('code'));
          const at = 'at-' + crypto.randomBytes(4).toString('hex');
          const rt = 'rt-' + crypto.randomBytes(4).toString('hex');
          S.tokens.set(at, true); S.refreshes.set(rt, true);
          return json(200, { access_token: at, token_type: 'Bearer', expires_in: S.tokenTtl, refresh_token: rt });
        }
        if (f.get('grant_type') === 'urn:ietf:params:oauth:grant-type:device_code') {
          S.devicePolls = (S.devicePolls || 0) + 1;
          if (f.get('device_code') !== 'dev-1') return json(400, { error: 'invalid_grant' });
          if (S.deviceMode === 'denied') return json(400, { error: 'access_denied' });
          if (S.deviceMode === 'expired') return json(400, { error: 'expired_token' });
          if (S.devicePolls === 1) return json(400, { error: 'authorization_pending' });
          if (S.devicePolls === 2) return json(400, { error: 'slow_down' });
          const at = 'at-' + crypto.randomBytes(4).toString('hex');
          S.tokens.set(at, true);
          return json(200, { access_token: at, token_type: 'Bearer', expires_in: 3600, refresh_token: 'rt-dev' });
        }
        if (f.get('grant_type') === 'refresh_token') {
          if (!S.refreshes.has(f.get('refresh_token'))) return json(400, { error: 'invalid_grant' });
          const at = 'at-' + crypto.randomBytes(4).toString('hex');
          S.tokens.set(at, true);
          return json(200, { access_token: at, token_type: 'Bearer', expires_in: 3600 });
        }
        return json(400, { error: 'unsupported_grant_type' });
      }
      if (u.pathname === '/mcp') {
        const auth = req.headers.authorization || '';
        if (!S.tokens.has(auth.replace(/^Bearer /, ''))) { S.challengeSeen = true; return json(401, { error: 'unauthorized' }, { 'www-authenticate': `Bearer resource_metadata="${base}/.well-known/oauth-protected-resource"` }); }
        if (req.method === 'GET') { res.writeHead(405); return res.end(); }
        S.mcpCalls++;
        const m = JSON.parse(body);
        if (m.id === undefined) { res.writeHead(202); return res.end(); }
        const out = (result) => ({ jsonrpc: '2.0', id: m.id, result });
        if (m.method === 'initialize') return json(200, out({ protocolVersion: '2025-06-18', capabilities: {}, serverInfo: { name: 'oauth-mock', version: '1' } }));
        if (m.method === 'tools/list') return json(200, out({ tools: [{ name: 'gizli', description: 'g', inputSchema: { type: 'object' } }] }));
        if (m.method === 'tools/call') return json(200, out({ content: [{ type: 'text', text: 'yetkili' }] }));
        return json(200, out({}));
      }
      res.writeHead(404); res.end();
    });
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${server.address().port}`;

  // "tarayıcı": yetkilendirme adresini açar, yönlendirmeyi izleyip geri çağrıyı çağırır
  const opened = [];
  const browser = async (url) => {
    opened.push(url);
    const r = await fetch(url, { redirect: 'manual' });
    const loc = r.headers.get('location');
    if (loc) fetch(loc).catch(() => {});
    return true;
  };

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-mcp-oauth-'));
  const memStore = () => { const m = new Map(); return { get: async (k) => m.get(k) || null, set: async (k, v) => { m.set(k, v); }, del: async (k) => { m.delete(k); }, m }; };
  let store = memStore();
  let now = Date.now();
  const mkOauth = (over = {}) => new McpOAuth({ openUrl: browser, store, now: () => now, ...over });
  let oauth = mkOauth();
  const mk = () => new McpManager({ userDir: path.join(dir, 'u'), getRoot: () => null, oauth });
  const m = mk();
  m.saveUserConfig(JSON.stringify({ servers: { sec: { url: base + '/mcp' }, plain: { url: base + '/mcp', oauth: false } } }));

  // 401 → giriş gerekli, tarayıcı AÇILMAZ
  const r0 = await m.start('user:sec');
  ok(!r0.ok && m.list().find((x) => x.id === 'user:sec').state === 'auth' && opened.length === 0, '401: durum "auth", tarayıcı kendiliğinden açılmaz');
  ok(m.list().find((x) => x.id === 'user:sec').oauth === true, 'oauth etkin sunucu işaretlenir');
  const r1 = await m.start('user:plain');
  ok(!r1.ok && m.list().find((x) => x.id === 'user:plain').state === 'error', 'oauth:false sunucuda 401 düz hata');

  // giriş
  const lg = await m.login('user:sec');
  ok(lg.ok && m.list().find((x) => x.id === 'user:sec').state === 'ready', 'giriş akışı tamamlanır, sunucu hazır olur', JSON.stringify(lg));
  ok(S.registered === 1 && S.redirectRegistered.startsWith('http://127.0.0.1:'), 'dinamik istemci kaydı loopback yönlendirmeyle yapılır');
  const au = new URL(S.lastAuthUrl);
  ok(au.searchParams.get('code_challenge_method') === 'S256' && au.searchParams.get('state').length >= 20 && au.searchParams.get('response_type') === 'code', 'PKCE S256 + state gönderilir');
  ok(au.searchParams.get('resource') === base + '/mcp', 'resource (RFC 8707) hedef sunucu adresidir');
  ok(m.list().find((x) => x.id === 'user:sec').signedIn === true && m.list().find((x) => x.id === 'user:sec').tools[0].name === 'gizli', 'oturum açık; araçlar listelenir');
  ok((await m.servers.get('user:sec').callTool('gizli', {})).text === 'yetkili', 'token ile araç çağrısı çalışır');
  ok(!JSON.stringify(m.list()).includes('at-') && !m.report().includes('at-') && !m.logs('user:sec').some((l) => /at-|rt-/.test(l.m)), 'token arayüze/rapora/günlüğe sızmaz');

  // yenileme: süre dolunca otomatik
  const key = m.servers.get('user:sec').oauthKey();
  now += 4000 * 1000;
  const before = (await store.get(key)).access;
  const tok = await oauth.getAccessToken(key, base + '/mcp');
  ok(tok && tok !== before && (await store.get(key)).refresh.startsWith('rt-'), 'süresi dolan token yenileme token\'ıyla yenilenir');

  // yenileme reddi → depo temizlenir, yeniden giriş gerekir
  S.refreshes.clear();
  now += 4000 * 1000;
  ok((await oauth.getAccessToken(key, base + '/mcp')) === null && !(await oauth.has(key)), 'yenileme reddedilirse token silinir');
  await m.stop('user:sec');
  const rr = await m.start('user:sec');
  ok(!rr.ok && m.list().find((x) => x.id === 'user:sec').state === 'auth', 'token yoksa yeniden "auth" durumuna geçer');
  ok((await m.login('user:sec')).ok, 'yeniden giriş çalışır');

  // çıkış
  const lo = await m.logout('user:sec');
  ok(lo.ok && !(await oauth.has(key)) && m.list().find((x) => x.id === 'user:sec').state === 'stopped', 'çıkış token\'ı siler ve sunucuyu durdurur');

  // kötü durum (CSRF): yanlış state reddedilir
  S.badState = true;
  const bad = await m.login('user:sec');
  ok(!bad.ok && !(await oauth.has(key)), 'state eşleşmezse giriş reddedilir, token kaydedilmez', JSON.stringify(bad));
  S.badState = false;

  // PKCE: sahte sunucu yanlış verifier'ı reddeder (istemci doğru gönderiyor)
  ok((await m.login('user:sec')).ok, 'doğru verifier ile giriş geçer (sunucu PKCE doğrular)');

  // dinamik kayıt yok → anlamlı hata; yapılandırmada clientId ile aşılır
  S.noRegister = true;
  await m.logout('user:sec');
  const nr = await m.login('user:sec');
  ok(!nr.ok && nr.error === 'no-client', 'dinamik kayıt yoksa "no-client" hatası', JSON.stringify(nr));
  m.saveUserConfig(JSON.stringify({ servers: { sec: { url: base + '/mcp', oauth: { clientId: 'onceden-kayitli' } } } }));
  ok((await m.login('user:sec')).ok && new URL(S.lastAuthUrl).searchParams.get('client_id') === 'onceden-kayitli', 'oauth.clientId ile kayıtsız giriş');
  S.noRegister = false;

  // tarayıcı açılamazsa
  const o2 = mkOauth({ openUrl: async () => false });
  const e2 = await o2.authorize('k2', base + '/mcp', { challenge: '' }).then(() => null, (e) => e);
  ok(e2 && e2.code === 'browser', 'tarayıcı açılamazsa hata');

  // zaman aşımı
  const o3 = mkOauth({ openUrl: async () => true });
  const e3 = await o3.authorize('k3', base + '/mcp', { timeoutMs: 120 }).then(() => null, (e) => e);
  ok(e3 && e3.code === 'timeout', 'kullanıcı dönmezse zaman aşımı');

  // eşzamanlı girişler tek akışa katılır
  const o4 = mkOauth();
  const before4 = S.registered;
  const [a, b] = await Promise.all([o4.authorize('k4', base + '/mcp', {}), o4.authorize('k4', base + '/mcp', {})]);
  ok(a === true && b === true && S.registered === before4 + 1, 'aynı anahtar için eşzamanlı giriş tek akış olur');

  // SSRF: uzak (loopback olmayan) sunucu özel ağ adresli yetkilendirme sunucusu gösterirse reddedilir
  const evil = http.createServer((req, res) => {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(req.url.includes('protected') ? { authorization_servers: ['https://10.0.0.9'] } : {}));
  });
  await new Promise((r) => evil.listen(0, '127.0.0.1', r));
  const o5 = new McpOAuth({ openUrl: browser, store: memStore(), fetchImpl: (u, o) => fetch(String(u).replace('https://evil.example', `http://127.0.0.1:${evil.address().port}`), o) });
  const e5 = await o5.discover('https://evil.example/mcp', '').then(() => null, (e) => e);
  ok(e5 && e5.code === 'private', 'uzak sunucunun gösterdiği özel ağ adresi reddedilir (SSRF)', e5 && e5.code);
  const e6 = await mkOauth().discover('http://example.com/mcp', '').then(() => null, (e) => e);
  ok(e6 && e6.code === 'bad-url', 'düz http uzak adres reddedilir');
  await new Promise((r) => evil.close(r));

  // şifreli depo: şifreleme yoksa diske düz metin yazılmaz
  const calls = [];
  const noEnc = createStore({ file: path.join(dir, 'tok.bin'), app: {}, safeStorage: { isAsyncEncryptionAvailable: async () => false, encryptStringAsync: async (s) => { calls.push(s); return Buffer.from(s); }, decryptStringAsync: async (b) => ({ result: String(b) }) } });
  await noEnc.set('k', { access: 'gizli-token' });
  ok(!fs.existsSync(path.join(dir, 'tok.bin')) && calls.length === 0 && (await noEnc.get('k')).access === 'gizli-token', 'şifreleme yoksa token yalnız bellekte kalır, diske yazılmaz');
  const xor = (s) => Buffer.from([...Buffer.from(s)].map((c) => c ^ 0x5a));
  const enc = createStore({ file: path.join(dir, 'tok2.bin'), app: {}, safeStorage: { isAsyncEncryptionAvailable: async () => true, encryptStringAsync: async (s) => xor(s), decryptStringAsync: async (b) => ({ result: Buffer.from([...b].map((c) => c ^ 0x5a)).toString() }) } });
  await enc.set('k', { access: 'sir-123' });
  ok(!fs.readFileSync(path.join(dir, 'tok2.bin')).includes('sir-123') && (await createStore({ file: path.join(dir, 'tok2.bin'), app: {}, safeStorage: { isAsyncEncryptionAvailable: async () => true, encryptStringAsync: async (s) => xor(s), decryptStringAsync: async (b) => ({ result: Buffer.from([...b].map((c) => c ^ 0x5a)).toString() }) } }).get('k')).access === 'sir-123', 'şifreli depo: dosyada düz metin yok, yeniden açılınca okunur');

  // DNS katmanı: yetkilendirme sunucusu alan adı özel ağa çözülüyorsa reddedilir (IP değişmezi olmasa bile)
  const dnsMap = { 'mcp.example.com': '93.184.216.34', 'auth.example.com': '10.9.9.9' };
  const guardCalls = [];
  const dnsGuard = createGuard({
    resolve: async (h) => [{ address: dnsMap[h] || '93.184.216.34', family: 4 }],
    transport: async (u) => {
      guardCalls.push(u.hostname);
      if (u.pathname === '/.well-known/oauth-protected-resource') return new Response(JSON.stringify({ authorization_servers: ['https://auth.example.com'] }), { status: 200, headers: { 'content-type': 'application/json' } });
      if (u.hostname === 'auth.example.com') return new Response(JSON.stringify({ issuer: 'https://auth.example.com', authorization_endpoint: 'https://auth.example.com/authorize', token_endpoint: 'https://auth.example.com/token' }), { status: 200, headers: { 'content-type': 'application/json' } });
      return new Response('{}', { status: 404 });
    }
  });
  const oDns = mkOauth({ guard: dnsGuard });
  const e7 = await oDns.discover('https://mcp.example.com/mcp', '').then(() => null, (e) => e);
  ok(e7 && (e7.code === 'private' || /özel ağ/.test(e7.message)), 'OAuth: alan adı özel ağa çözülen yetkilendirme sunucusu reddedilir', e7 && e7.message);
  ok(guardCalls.filter((h) => h === 'auth.example.com').length === 0, 'OAuth: reddedilen sunucuya hiç istek gitmez');
  oDns.allowPrivateFor('https://mcp.example.com/mcp', true);
  const meta = await oDns.discover('https://mcp.example.com/mcp', '').then((x) => x, (e) => ({ hata: e.message }));
  ok(meta.token_endpoint === 'https://auth.example.com/token', 'OAuth: açık özel ağ izniyle keşif geçer', JSON.stringify(meta));

  // ---- cihaz kodu akışı (RFC 8628) ----
  S.device = true;
  const slept = [];
  const od = mkOauth({ store: memStore() });
  od.sleep = async (ms) => { slept.push(ms); };
  const codes = [];
  const okd = await od.deviceAuthorize('dev-key', base + '/mcp', { onCode: (c) => codes.push(c) });
  ok(okd === true && codes.length === 1 && codes[0].userCode === 'ABCD-1234' && codes[0].verificationUri === base + '/activate' && /c=ABCD-1234/.test(codes[0].verificationUriComplete), 'cihaz kodu: kod ve doğrulama adresi arayüze verilir');
  ok(S.devicePolls === 3 && slept.length === 3, 'cihaz kodu: bekleyen yanıt tekrar yoklanır, token sonunda alınır', JSON.stringify(slept));
  ok(slept[0] === 1000 && slept[1] === 1000 && slept[2] === 6000, 'cihaz kodu: slow_down aralığı 5 sn artırır', JSON.stringify(slept));
  ok(S.deviceReq.client_id.startsWith('cid-') && /\/mcp$/.test(S.deviceReq.resource), 'cihaz kodu: istemci kaydı ve resource parametresi gönderilir');
  const rec = await od.store.get('dev-key');
  ok(rec && rec.access.startsWith('at-') && rec.refresh === 'rt-dev', 'cihaz kodu: token şifreli depoya yazılır');
  S.devicePolls = 0; S.deviceMode = 'denied';
  const eDen = await od.deviceAuthorize('dev-key2', base + '/mcp', {}).then(() => null, (e) => e);
  ok(eDen && eDen.code === 'denied', 'cihaz kodu: kullanıcı reddederse hata (denied)', eDen && eDen.code);
  S.devicePolls = 0; S.deviceMode = 'expired';
  const eExp = await od.deviceAuthorize('dev-key3', base + '/mcp', {}).then(() => null, (e) => e);
  ok(eExp && eExp.code === 'timeout', 'cihaz kodu: süre dolarsa hata', eExp && eExp.code);
  S.devicePolls = 0; S.deviceMode = '';
  const ctl = new AbortController();
  const od2 = mkOauth({ store: memStore() });
  od2.sleep = async () => { ctl.abort(); };
  const eCan = await od2.deviceAuthorize('dev-key4', base + '/mcp', { signal: ctl.signal }).then(() => null, (e) => e);
  ok(eCan && eCan.code === 'cancelled', 'cihaz kodu: iptal sinyali akışı durdurur', eCan && eCan.code);
  S.deviceExpires = 30;
  const od3 = mkOauth({ store: memStore() });
  od3.sleep = async () => { now += 40000; };
  S.devicePolls = 0;
  const eTo = await od3.deviceAuthorize('dev-key5', base + '/mcp', {}).then(() => null, (e) => e);
  ok(eTo && eTo.code === 'timeout', 'cihaz kodu: son kullanma anı geçince yoklama biter', eTo && eTo.code);
  S.deviceExpires = 0;
  S.device = false;
  const eNo = await mkOauth({ store: memStore() }).deviceAuthorize('x', base + '/mcp', {}).then(() => null, (e) => e);
  ok(eNo && eNo.code === 'no-device', 'cihaz kodu: sunucu desteklemiyorsa açık hata', eNo && eNo.code);

  // yönetici düzeyi: loginDevice olay yayar ve sunucuyu başlatır
  S.device = true; S.devicePolls = 0; S.deviceMode = '';
  const evs = [];
  const mdev = mk();
  oauth.sleep = async () => {};
  mdev.on('device-code', (e) => evs.push(e));
  mdev.saveUserConfig(JSON.stringify({ servers: { sec: { url: base + '/mcp' } } }));
  await mdev.start('user:sec');
  const ld = await mdev.loginDevice('user:sec');
  ok(ld.ok && mdev.list().find((x) => x.id === 'user:sec').state === 'ready', 'loginDevice: giriş sonrası sunucu hazır');
  ok(evs.some((e) => e.userCode === 'ABCD-1234') && evs.some((e) => e.ended), 'loginDevice: kod olayı ve bitiş olayı yayılır');
  ok(!(await mdev.loginDevice('yok')).ok && mdev.cancelDevice('user:sec') === false, 'loginDevice: bilinmeyen sunucu/boşta iptal etkisiz');
  mdev.stopAll();
  S.device = false;

  m.stopAll();
  await sleep(50);
  await new Promise((r) => server.close(r));
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm MCP OAuth testleri geçti');
})().catch((e) => { console.error(e); process.exitCode = 1; });
