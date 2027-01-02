// OR1 adım 3: istemci davet belgesi (bağlantıya ekleme/ayrıştırma, protokol, oda eşleşmesi, süre) ve ana süreç davet üretimi.
const assert = require('node:assert/strict');
const path = require('node:path');
const { createHmac } = require('node:crypto');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
const ROOT = path.join(__dirname, '..', '..');
const SECRET = ['test', 'dummy', 'secret'].join('-');
const mk = (room, role, exp) => { const b = Buffer.from(JSON.stringify({ r: room, p: role, e: exp })).toString('base64url'); return `${b}.${createHmac('sha256', SECRET).update(b).digest('base64url')}`; };
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root: ROOT, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  globalThis.window = globalThis.window || { localStorage: { getItem: () => null, setItem() {} } };
  try {
    const m = await vite.ssrLoadModule('/src/services/collabRoom.ts');
    const room = '3f2a9c1e-7b44-4d0a-9e51-0c8a1b2d3e4f';
    const doc = mk(room, 'r', Date.now() + 3600_000);
    const info = m.inviteDocInfo(doc);
    ok(info && info.role === 'r' && info.room === room, 'davet belgesi rolü ve odayı gösterir (yalnız görüntü)');
    ok(m.inviteDocInfo(mk(room, 'r', Date.now() - 1)) === null && m.inviteDocInfo(mk(room, 'admin', Date.now() + 9e6)) === null && m.inviteDocInfo('x.y') === null && m.inviteDocInfo(null) === null, 'süresi dolmuş, bilinmeyen rol ve bozuk belge reddedilir');
    const link = m.buildCollabInvite(room, 'wss://sync.ornek.com', doc);
    ok(link.includes('&inv=') && m.buildCollabInvite(room, 'wss://sync.ornek.com', 'gecersiz') === 'nova-collab://join?v=1&room=' + room + '&server=' + encodeURIComponent('wss://sync.ornek.com'), 'bağlantıya yalnız geçerli belge eklenir');
    const p = m.parseCollabInvite(link);
    ok(p && p.inv === doc && p.role === 'r' && p.roomId === room, 'belgeli bağlantı ayrıştırılır');
    ok(m.parseCollabInvite(link.replace(room.slice(0, 8), 'aaaaaaaa')) === null, 'belgenin odası bağlantıdaki odayla uyuşmazsa reddedilir');
    ok(m.parseCollabInvite(link + '&token=x') === null && m.parseCollabInvite(link.replace('&inv=' + doc, '&inv=bozuk.bozuk')) === null, 'fazladan alan ve bozuk belge reddedilir');
    ok(m.parseCollabInvite(m.buildCollabInvite(room, 'wss://a.b')).inv === undefined, 'belgesiz eski bağlantı aynen çalışır');
    const pr = m.collabProtocols('tok', 'nova-ghauth.x', doc);
    ok(pr[0] === 'nova-sync' && pr.includes('nova-inv.' + doc) && pr.includes('nova-ghauth.x') && m.collabProtocols('', '', 'bozuk').length === 1, 'protokole nova-inv eklenir, bozuk belge eklenmez');
    ok(m.collabRoomInvite(doc, room) === doc && m.collabRoomInvite(doc, 'baska-oda-kimligi-1') === '' && m.collabRoomInvite(mk(room, 'rw', Date.now() - 5), room) === '' && m.collabRoomInvite('', room) === '', 'saklı davet yalnız kendi odası ve süresi içinde kullanılır');
    // OR1 adım 4: roller ve atma
    const R = m.parseRoles('{"12":"owner","13":"rw","14":"r","x":"r","15":"admin","-3":"r","16":5}');
    ok(R[12] === 'owner' && R[13] === 'rw' && R[14] === 'r' && Object.keys(R).length === 3, 'rol mesajında yalnız geçerli kimlik ve rol alınır');
    ok(Object.keys(m.parseRoles('bozuk')).length === 0 && Object.keys(m.parseRoles('[1,2]')).length === 0 && Object.keys(m.parseRoles('null')).length === 0, 'bozuk rol mesajı boş döner');
    const many = {}; for (let i = 0; i < 500; i++) many[i] = 'r';
    ok(Object.keys(m.parseRoles(JSON.stringify(many))).length === 200, 'rol sayısı 200 ile sınırlı');
    const kk = m.encodeKick(123456789);
    ok(kk[0] === 100 && kk[1] === kk.length - 2 && new TextDecoder().decode(kk.slice(2)) === '{"kick":123456789}', 'atma mesajı: tür 100 + JSON');
    ok(m.encodeKick(-1) === null && m.encodeKick(1.5) === null && m.encodeKick(NaN) === null, 'geçersiz kimlik için atma mesajı üretilmez');
    ok(m.inviteDocInfo(mk(room, 'owner', Date.now() + 9e6))?.role === 'owner', 'owner davet belgesi gösterilir');
    ok(m.collabPeers(new Map([[5, { user: { name: 'ali' } }]]), 1, 'Guest', {}, { 5: 'r' })[0].role === 'r', 'katılımcı satırına rol eklenir');
  } finally { await vite.close(); }

  const C = require(path.join(ROOT, 'electron/app/collab-invite.cjs'));
  ok(C.inviteEndpoint('wss://sync.ornek.com/') === 'https://sync.ornek.com/invite' && C.inviteEndpoint('ws://localhost:1234') === 'http://localhost:1234/invite', 'wss→https, ws→http uç noktası');
  ok(C.inviteEndpoint('ws://evil.com') === '' && C.inviteEndpoint('wss://u:p@x.com') === '' && C.inviteEndpoint('https://x.com') === '' && C.inviteEndpoint(null) === '', 'yerel olmayan ws, kullanıcı bilgisi ve yanlış şema reddedilir');
  const good = { server: 'wss://sync.ornek.com', room: '3f2a9c1e-7b44-4d0a-9e51-0c8a1b2d3e4f', role: 'r', ttlSec: 3600 };
  const calls = [];
  const fake = (status, body) => async (url, init) => { calls.push({ url, init }); return { status, ok: status >= 200 && status < 300, text: async () => body }; };
  const okBody = JSON.stringify({ invite: mk(good.room, 'r', Date.now() + 9e6), expires: Date.now() + 3600_000 });
  const r1 = await C.createInvite(good, 'BELIRTEC', fake(200, okBody));
  ok(r1.success && calls[0].url === 'https://sync.ornek.com/invite' && calls[0].init.headers.Authorization === 'Bearer BELIRTEC' && calls[0].init.redirect === 'error' && JSON.parse(calls[0].init.body).role === 'r', 'POST doğru uca, belirteç başlıkta, yönlendirme kapalı');
  ok(!JSON.stringify(r1).includes('BELIRTEC'), 'yanıtta belirteç yok');
  for (const [bad, why] of [[{ ...good, role: 'admin' }, 'bilinmeyen rol'], [{ ...good, ttlSec: 5 }, 'çok kısa süre'], [{ ...good, ttlSec: 99999999 }, 'çok uzun süre'], [{ ...good, room: 'kisa' }, 'geçersiz oda'], [{ ...good, server: 'ws://evil.com' }, 'yerel olmayan ws']]) {
    const before = calls.length; const r = await C.createInvite(bad, 'T', fake(200, okBody));
    ok(!r.success && r.error === 'invalid-input' && calls.length === before, 'geçersiz girdi ağa çıkmadan reddedilir: ' + why);
  }
  ok((await C.createInvite(good, '', fake(200, okBody))).error === 'no-token', 'belirteç yoksa reddedilir');
  ok((await C.createInvite(good, 'T', fake(404, ''))).error === 'disabled' && (await C.createInvite(good, 'T', fake(401, ''))).error === 'unauthorized' && (await C.createInvite(good, 'T', fake(500, ''))).error === 'failed', 'sunucu durum kodları eşlenir');
  ok((await C.createInvite(good, 'T', fake(200, '{"invite":"zararli<script>","expires":1}'))).error === 'failed' && (await C.createInvite(good, 'T', fake(200, 'x'.repeat(3000)))).error === 'failed' && (await C.createInvite(good, 'T', async () => { throw new Error('ağ'); })).error === 'failed', 'bozuk/büyük yanıt ve ağ hatası güvenle reddedilir');
  const main = require('node:fs').readFileSync(path.join(ROOT, 'electron/app/collab-invite.cjs'), 'utf8');
  ok(/collab:createInvite[\s\S]{0,120}fromMain\(e\)/.test(main), 'IPC yalnız ana pencereden');
  console.log(`collab-invite-doc: ${n} denetim geçti`);
})().catch((e) => { console.error(e); process.exit(1); });
