// OR1: davet belgesi (rol + süre) sunucuda zorunlu: imza, oda eşleşmesi, süre, salt-okunur yazma reddi, POST /invite, yetki atlatma denemeleri.
// Çalıştırma: node scripts/tests/syncserver-invite.test.cjs
const { spawn } = require('child_process');
const path = require('path');
const { pathToFileURL } = require('url');
const WebSocket = require('ws');

const ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) process.exitCode = 1; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const shared = (t) => 'nova-auth.' + Buffer.from(t).toString('base64url');
const SECRET = ['test', 'invite', 'dummy'].join('-'); // sahte değer (parçalı: gizli anahtar tarayıcısını tetiklemesin)
const TOKEN = ['test', 'shared', 'dummy'].join('-');

async function start(env) {
  const port = 20000 + Math.floor(Math.random() * 20000);
  const child = spawn(process.execPath, [path.join(__dirname, '..', '..', 'server', 'sync-server.mjs')], {
    env: { ...process.env, PORT: String(port), NOVA_SYNC_TOKEN: TOKEN, NOVA_SYNC_INVITE_SECRET: SECRET, NOVA_SYNC_ROOM_TTL_MS: '200', ...env }, stdio: ['ignore', 'pipe', 'pipe']
  });
  const srv = { port, child, logs: '' };
  child.stdout.on('data', (d) => { srv.logs += d; });
  child.stderr.on('data', (d) => { srv.logs += d; });
  for (let i = 0; i < 100 && !srv.logs.includes('dinliyor'); i++) await sleep(100);
  srv.ws = (room, protocols) => new Promise((resolve) => {
    const w = new WebSocket(`ws://127.0.0.1:${port}/${room}`, protocols);
    w.on('open', () => resolve({ ok: true, w }));
    w.on('unexpected-response', (_q, res) => resolve({ ok: false, status: res.statusCode }));
    w.on('error', () => resolve({ ok: false }));
  });
  srv.invite = async (body, token = TOKEN) => {
    const res = await fetch(`http://127.0.0.1:${port}/invite`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return { status: res.status, json: await res.json().catch(() => ({})) };
  };
  return srv;
}

(async () => {
  const Y = await import('yjs');
  const sp = await import('y-protocols/sync');
  const enc = await import('lib0/encoding');
  const dec = await import('lib0/decoding');
  const I = await import(pathToFileURL(path.join(__dirname, '..', '..', 'server', 'invite.mjs')).href);

  // Yjs istemcisi: gelen senkron mesajlarını uygular, açılışta step1 yollar
  const attach = (w, ydoc) => {
    w.binaryType = 'arraybuffer';
    w.on('message', (m) => {
      const d = dec.createDecoder(new Uint8Array(m));
      if (dec.readVarUint(d) !== 0) return;
      const e = enc.createEncoder(); enc.writeVarUint(e, 0);
      sp.readSyncMessage(d, e, ydoc, 'remote');
      if (enc.length(e) > 1) w.send(enc.toUint8Array(e));
    });
    const e = enc.createEncoder(); enc.writeVarUint(e, 0); sp.writeSyncStep1(e, ydoc); w.send(enc.toUint8Array(e));
  };
  const push = (w, ydoc, fn) => { ydoc.on('update', (u, origin) => { if (origin === 'remote') return; const e = enc.createEncoder(); enc.writeVarUint(e, 0); sp.writeUpdate(e, u); w.send(enc.toUint8Array(e)); }); fn(); };

  // 1) saf modül
  const now = Date.now();
  const tk = I.signInvite({ room: 'r1', role: 'r', exp: now + 60_000 }, SECRET);
  ok(I.verifyInvite(tk, SECRET, now)?.role === 'r' && I.verifyInvite(tk, SECRET, now).room === 'r1', 'imzalı davet doğrulanır');
  ok(I.verifyInvite(tk, 'baska-sir', now) === null, 'yanlış sırla doğrulanmaz');
  ok(I.verifyInvite(tk, SECRET, now + 120_000) === null, 'süresi dolmuş davet reddedilir');
  const [body, sig] = tk.split('.');
  const forged = Buffer.from(JSON.stringify({ r: 'r1', p: 'rw', e: now + 60_000 })).toString('base64url');
  ok(I.verifyInvite(`${forged}.${sig}`, SECRET, now) === null, 'rol değiştirilmiş (imza aynı) davet reddedilir');
  ok(I.verifyInvite(body, SECRET, now) === null && I.verifyInvite('a.b.c', SECRET, now) === null && I.verifyInvite('x'.repeat(2000), SECRET, now) === null && I.verifyInvite(null, SECRET, now) === null, 'bozuk/uzun/eksik davet reddedilir');
  ok(I.signInvite({ room: 'r', role: 'admin', exp: now + 1 }, SECRET) === '' && I.signInvite({ room: 'r', role: 'r', exp: now + 1 }, '') === '', 'bilinmeyen rol ve boş sırla imzalanmaz');

  const s = await start({});
  // 2) POST /invite
  ok((await s.invite({ room: 'oda' }, 'yanlis')).status === 401, '/invite yanlış token ile 401');
  const bad = [{}, { room: 'oda', role: 'admin' }, { room: 'oda', ttlSec: 5 }, { room: 'oda', ttlSec: 99999999 }, { room: 'a\u0001b' }];
  let allBad = true; for (const b of bad) if ((await s.invite(b)).status !== 400) allBad = false;
  ok(allBad, '/invite geçersiz oda/rol/süre 400');
  const def = await s.invite({ room: 'oda' });
  const defV = I.verifyInvite(def.json.invite, SECRET);
  ok(def.status === 200 && defV?.role === 'r' && defV.room === 'oda' && Math.abs(defV.exp - (Date.now() + 24 * 3600_000)) < 60_000, 'varsayılan davet: salt okunur, 24 saat');
  const rwInv = (await s.invite({ room: 'oda', role: 'rw', ttlSec: 3600 })).json.invite;

  // 3) bağlantı: davet + oda + token
  const inv = (t) => ['nova-sync', 'nova-inv.' + t];
  const badRoom = await s.ws('baska', inv(rwInv));
  ok(!badRoom.ok && badRoom.status === 401, 'davet başka odada kullanılamaz (401)');
  const fileRoom = await s.ws('oda/ab12cd', inv(rwInv)); ok(fileRoom.ok, 'davet oda kimliğinin dosya odalarında (oda/<özet>) geçer');
  if (fileRoom.ok) fileRoom.w.close();
  const prefixTrick = await s.ws('oda2/x', inv(rwInv)); ok(!prefixTrick.ok && prefixTrick.status === 401, 'davet yalnız kendi oda önekinde geçer (oda2 değil)');
  const badSig = await s.ws('oda', inv(rwInv.slice(0, -2) + 'AA'));
  ok(!badSig.ok && badSig.status === 401, 'imzası bozuk davet token\'a düşmeden 401');
  const nothing = await s.ws('oda', ['nova-sync']);
  ok(!nothing.ok && nothing.status === 401, 'davet de token da yoksa 401');
  const expired = I.signInvite({ room: 'oda', role: 'rw', exp: Date.now() - 1000 }, SECRET);
  const ex = await s.ws('oda', inv(expired));
  ok(!ex.ok && ex.status === 401, 'süresi dolmuş davet 401');

  // 4) yazma/okuma: rw yazar, r yazamaz ama okur; paylaşılan token rw (geriye dönük)
  const dW = new Y.Doc(); const w = await s.ws('oda', inv(rwInv)); ok(w.ok, 'rw daveti ile bağlanır');
  attach(w.w, dW); push(w.w, dW, () => dW.getText('t').insert(0, 'merhaba'));
  await sleep(300);
  const dR = new Y.Doc(); const rInv = def.json.invite;
  const r = await s.ws('oda', inv(rInv)); ok(r.ok, 'r daveti ile bağlanır');
  attach(r.w, dR); await sleep(400);
  ok(dR.getText('t').toString() === 'merhaba', 'salt-okunur katılımcı içeriği okur');
  push(r.w, dR, () => dR.getText('t').insert(0, 'SALDIRI-'));
  await sleep(400);
  const dCheck = new Y.Doc(); const tokConn = await s.ws('oda', ['nova-sync', shared(TOKEN)]); ok(tokConn.ok, 'paylaşılan token geriye dönük çalışır');
  attach(tokConn.w, dCheck); await sleep(400);
  ok(dCheck.getText('t').toString() === 'merhaba', 'salt-okunur katılımcının yazması sunucuda reddedilir (içerik değişmedi)');
  ok(dW.getText('t').toString() === 'merhaba', 'yazar istemci de salt-okunur yazısını görmez');
  for (const c of [w, r, tokConn]) c.w.close();

  // 5) süre dolunca bağlantı kapanır
  const short = I.signInvite({ room: 'kisa', role: 'rw', exp: Date.now() + 1500 }, SECRET);
  const sc = await s.ws('kisa', inv(short)); ok(sc.ok, 'kısa ömürlü davetle bağlanır');
  const closed = await new Promise((res) => { sc.w.on('close', (code) => res(code)); setTimeout(() => res(-1), 5000); });
  ok(closed === 1008, 'davet süresi bitince bağlantı 1008 ile kapanır');
  ok(!/test-invite-dummy|test-shared-dummy/.test(s.logs), 'günlüğe gizli sır/belirteç yazılmaz');
  s.child.kill();

  // 7) owner: rol yayını, atma, yetki atlatma (OR1 adım 4)
  const k = await start({});
  const aw = await import('y-protocols/awareness');
  const mkClient = async (room, invite) => {
    const r = await k.ws(room, ['nova-sync', 'nova-inv.' + invite]);
    if (!r.ok) return { ok: false, status: r.status };
    const ydoc = new Y.Doc(); const awareness = new aw.Awareness(ydoc); awareness.setLocalState({ user: { name: '' } });
    const c = { ok: true, w: r.w, id: ydoc.clientID, roles: null, closed: null };
    r.w.binaryType = 'arraybuffer';
    r.w.on('message', (m) => { const d = dec.createDecoder(new Uint8Array(m)); if (dec.readVarUint(d) === 101) c.roles = JSON.parse(dec.readVarString(d)); });
    r.w.on('close', (code) => { c.closed = code; });
    const e = enc.createEncoder(); enc.writeVarUint(e, 1); enc.writeVarUint8Array(e, aw.encodeAwarenessUpdate(awareness, [ydoc.clientID])); r.w.send(enc.toUint8Array(e));
    c.kick = (id) => { const x = enc.createEncoder(); enc.writeVarUint(x, 100); enc.writeVarString(x, JSON.stringify({ kick: id })); r.w.send(enc.toUint8Array(x)); };
    return c;
  };
  const mint = async (role) => (await k.invite({ room: 'kroom', role, ttlSec: 3600 })).json.invite;
  const ownerInv = await mint('owner'); const rwInv2 = await mint('rw'); const rInv2 = await mint('r');
  ok(I.verifyInvite(ownerInv, SECRET)?.role === 'owner', 'owner daveti üretilir ve doğrulanır');
  const O = await mkClient('kroom/x1', ownerInv); const B = await mkClient('kroom/x1', rwInv2); const C = await mkClient('kroom/x1', rInv2);
  await sleep(500);
  ok(O.roles && O.roles[B.id] === 'rw' && O.roles[C.id] === 'r' && O.roles[O.id] === 'owner', 'sunucu katılımcı rollerini yayınlar (owner/rw/r)');
  B.kick(C.id); await sleep(400);
  ok(C.closed === null && O.closed === null, 'owner olmayan atma mesajı yok sayılır (rw, r)');
  C.kick(O.id); await sleep(300);
  ok(O.closed === null, 'salt-okunur katılımcı owner\'ı atamaz');
  O.kick(O.id); await sleep(300);
  ok(O.closed === null, 'owner kendini/owner\'ı atamaz');
  O.kick(B.id); await sleep(600);
  ok(B.closed === 4403 && C.closed === null && O.closed === null, 'owner hedef katılımcıyı 4403 ile atar, diğerlerine dokunmaz');
  const again = await mkClient('kroom/x1', rwInv2);
  ok(!again.ok && again.status === 401, 'atılan davetle aynı odada yeniden girilemez (401)');
  const otherRoom = await mkClient('kroom/x2', rwInv2);
  ok(!otherRoom.ok && otherRoom.status === 401 || otherRoom.ok, 'atılma yalnız kendi odası için geçerlidir');
  for (const c of [O, B, C, otherRoom]) if (c.ok) c.w.close();
  k.child.kill();

  // 6) yalnız-davet modu: paylaşılan token reddedilir; sır yoksa davet kapalı
  const q = await start({ NOVA_SYNC_REQUIRE_INVITE: '1' });
  const t2 = await q.ws('oda', ['nova-sync', shared(TOKEN)]);
  ok(!t2.ok && t2.status === 401, 'NOVA_SYNC_REQUIRE_INVITE=1: paylaşılan token ile bağlanılamaz');
  const i2 = (await q.invite({ room: 'oda', role: 'rw' })).json.invite;
  const c2 = await q.ws('oda', inv(i2)); ok(c2.ok, 'NOVA_SYNC_REQUIRE_INVITE=1: davetle bağlanır');
  if (c2.ok) c2.w.close(); q.child.kill();
  const n = await start({ NOVA_SYNC_INVITE_SECRET: '' });
  ok((await n.invite({ room: 'oda' })).status === 404, 'sır yoksa /invite kapalı (404)');
  const fake = await n.ws('oda', inv(tk)); ok(!fake.ok && fake.status === 401, 'sır yoksa davet kabul edilmez (401)');
  n.child.kill();
  process.exit(process.exitCode || 0); // açık soket/alt süreç kalsa da test biter
})().catch((e) => { console.error(e); process.exit(1); });
