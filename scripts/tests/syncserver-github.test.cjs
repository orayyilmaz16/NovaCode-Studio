// Senkron sunucusu GitHub girişi (NOVA_SYNC_GITHUB_AUTH=1): kanıtsız/geçersiz token reddedilir, sonuç özetle önbelleğe alınır,
// geçici GitHub hatası önbelleğe alınmaz, izin listesi ve ortak token birlikte çalışır. GitHub sahte fetch ile taklit edilir (fixtures/gh-fetch-stub.mjs).
// Çalıştırma: node scripts/tests/syncserver-github.test.cjs
const { spawn } = require('child_process');
const path = require('path');
const { pathToFileURL } = require('url');
const WebSocket = require('ws');

const ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) process.exitCode = 1; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const gh = (t) => 'nova-ghauth.' + Buffer.from(t).toString('base64url');
// Alt sürecin stderr borusu asenkron akar: GHCALL satırları WebSocket yanıtından SONRA gelebilir (CI'da #881 kararsızlığı). Sayımdan önce `settle` bekle.
const settle = () => sleep(300);
const shared = (t) => 'nova-auth.' + Buffer.from(t).toString('base64url');

async function start(env) {
  const port = 20000 + Math.floor(Math.random() * 20000);
  const child = spawn(process.execPath, ['--import', pathToFileURL(path.join(__dirname, 'fixtures', 'gh-fetch-stub.mjs')).href, path.join(__dirname, '..', '..', 'server', 'sync-server.mjs')], {
    env: { ...process.env, PORT: String(port), NOVA_SYNC_ROOM_TTL_MS: '200', ...env }, stdio: ['ignore', 'pipe', 'pipe']
  });
  const srv = { port, child, logs: '', calls: (t) => srv.logs.split('\n').filter((l) => l.trim() === `GHCALL ${t}`).length };
  child.stdout.on('data', (d) => { srv.logs += d; });
  child.stderr.on('data', (d) => { srv.logs += d; });
  for (let i = 0; i < 100 && !srv.logs.includes('dinliyor'); i++) await sleep(100);
  srv.open = (protocols) => new Promise((resolve) => {
    const w = new WebSocket(`ws://127.0.0.1:${port}/room`, protocols);
    w.on('open', () => { resolve({ ok: true, w }); });
    w.on('unexpected-response', (_q, res) => resolve({ ok: false, status: res.statusCode }));
    w.on('error', () => resolve({ ok: false }));
  });
  return srv;
}
const close = (r) => { if (r.ok) r.w.close(); };

(async () => {
  // 1) Yalnız GitHub modu
  const a = await start({ NOVA_SYNC_GITHUB_AUTH: '1' });
  ok(a.logs.includes('GitHub girişi zorunlu'), 'GitHub modu başlangıçta bildirilir (ortak token olmadan başlar)');
  let r = await a.open(['nova-sync']);
  ok(!r.ok && r.status === 401, 'GitHub kanıtı olmadan 401');
  ok(a.calls('') === 0, 'kanıtsız istek GitHub\'a gitmez');
  r = await a.open(['nova-sync', gh('revoked')]);
  ok(!r.ok && r.status === 401, 'GitHub\'ın reddettiği token 401');
  r = await a.open(['nova-sync', gh('good ann!')]);
  ok(!r.ok && r.status === 401 && a.calls('good ann!') === 0, 'geçersiz karakterli token GitHub\'a gönderilmeden 401');
  r = await a.open(['nova-sync', gh('good-ann')]);
  ok(r.ok && r.w.protocol === 'nova-sync', 'geçerli GitHub token bağlanır');
  ok(r.ok && !String(r.w.protocol).includes('ghauth'), 'token yanıt alt protokolüne yansımaz');
  close(r);
  r = await a.open(['nova-sync', gh('good-ann')]);
  await settle();
  ok(r.ok && a.calls('good-ann') === 1, 'başarılı doğrulama önbelleğe alınır (GitHub\'a tek çağrı)');
  close(r);
  r = await a.open(['nova-sync', gh('revoked')]);
  await settle();
  ok(!r.ok && a.calls('revoked') === 1, 'reddedilen sonuç da kısa süre önbelleğe alınır');
  await a.open(['nova-sync', gh('flaky')]); await a.open(['nova-sync', gh('flaky')]);
  await settle();
  ok(a.calls('flaky') === 2, 'geçici GitHub hatası (500) önbelleğe alınmaz');
  ok(!a.logs.includes('good-ann') || a.logs.split('\n').every((l) => !l.includes('good-ann') || l.startsWith('GHCALL')), 'token yalnız sahte GitHub çağrısında görünür, sunucu günlüğüne yazılmaz');
  a.child.kill();

  // 2) İzin listesi (büyük/küçük harf duyarsız)
  const b = await start({ NOVA_SYNC_GITHUB_AUTH: '1', NOVA_SYNC_GITHUB_USERS: 'ann' });
  r = await b.open(['nova-sync', gh('good-ann')]);
  ok(r.ok, 'izin listesindeki kullanıcı (Ann ~ ann) bağlanır'); close(r);
  r = await b.open(['nova-sync', gh('good-bob')]);
  ok(!r.ok && r.status === 401, 'izin listesinde olmayan geçerli GitHub kullanıcısı 401');
  b.child.kill();

  // 3) Ortak token + GitHub birlikte: ikisi de gerekir
  const c = await start({ NOVA_SYNC_GITHUB_AUTH: '1', NOVA_SYNC_TOKEN: 'shared-secret' });
  r = await c.open(['nova-sync', gh('good-ann')]);
  ok(!r.ok && r.status === 401, 'ortak token yokken yalnız GitHub yetmez');
  r = await c.open(['nova-sync', shared('shared-secret')]);
  ok(!r.ok && r.status === 401, 'GitHub kanıtı yokken yalnız ortak token yetmez');
  r = await c.open(['nova-sync', shared('shared-secret'), gh('good-ann')]);
  ok(r.ok, 'ikisi birlikte bağlanır'); close(r);
  c.child.kill();

  // 4) Başarısız deneme sınırı GitHub reddinde de işler
  const d = await start({ NOVA_SYNC_GITHUB_AUTH: '1' });
  let last;
  for (let i = 0; i < 12; i++) last = await d.open(['nova-sync', gh('revoked' + i)]);
  ok(!last.ok && last.status === 429, 'tekrarlayan GitHub reddi IP\'yi geçici engeller (429)');
  d.child.kill();

  // 5) Oturum akışı: GET /auth yoklaması, POST /auth, imzalı oturumla WebSocket (GitHub token'ı WebSocket'ten geçmez)
  const e = await start({ NOVA_SYNC_GITHUB_AUTH: '1', NOVA_SYNC_SESSION_SECRET: 'test-secret-1' });
  const url = (p) => `http://127.0.0.1:${e.port}${p}`;
  let res = await fetch(url('/auth'));
  ok(res.status === 401 && res.headers.get('x-nova-auth') === 'github', 'GET /auth token\'sız: 401 + X-Nova-Auth: github (istemci yoklaması)');
  await settle();
  ok(e.calls('good-ann') === 0, 'yoklama GitHub\'a gitmez');
  res = await fetch(url('/auth'), { method: 'POST' });
  ok(res.status === 401, 'POST /auth Authorization olmadan 401');
  res = await fetch(url('/auth'), { method: 'POST', headers: { Authorization: 'Bearer revoked' } });
  ok(res.status === 401, 'POST /auth GitHub\'ın reddettiği token ile 401');
  res = await fetch(url('/auth'), { method: 'PUT' });
  ok(res.status === 405, 'POST/GET dışı yöntem 405');
  res = await fetch(url('/auth'), { method: 'POST', headers: { Authorization: 'Bearer good-ann' } });
  const body = await res.json();
  ok(res.status === 200 && typeof body.session === 'string' && /^[\w.-]+$/.test(body.session) && body.expires > Date.now(), 'POST /auth geçerli token ile imzalı oturum verir');
  ok(!JSON.stringify(body).includes('good-ann') && !res.headers.get('set-cookie'), 'oturum yanıtı GitHub token\'ını içermez, çerez yok');
  const sess = body.session;
  await settle();
  const before = e.calls('good-ann');
  r = await e.open(['nova-sync', 'nova-session.' + sess]);
  ok(r.ok && r.w.protocol === 'nova-sync', 'oturumla WebSocket bağlanır');
  close(r);
  await settle();
  ok(e.calls('good-ann') === before, 'oturumla bağlanmak GitHub\'a yeniden gitmez');
  const [pl, sig] = sess.split('.');
  r = await e.open(['nova-sync', 'nova-session.' + pl + '.' + sig.slice(0, -2) + 'AA']);
  ok(!r.ok && r.status === 401, 'imzası bozulmuş oturum 401');
  const forged = Buffer.from(JSON.stringify({ u: 'admin', e: Date.now() + 1e9 })).toString('base64url');
  r = await e.open(['nova-sync', 'nova-session.' + forged + '.' + sig]);
  ok(!r.ok && r.status === 401, 'içeriği değiştirilmiş (başka kullanıcı/süre) oturum 401');
  r = await e.open(['nova-sync', 'nova-session.garbage']);
  ok(!r.ok && r.status === 401, 'çöp oturum 401');
  const e2 = await start({ NOVA_SYNC_GITHUB_AUTH: '1', NOVA_SYNC_SESSION_SECRET: 'baska-anahtar' });
  r = await e2.open(['nova-sync', 'nova-session.' + sess]);
  ok(!r.ok && r.status === 401, 'başka sunucunun (başka anahtar) oturumu geçersiz');
  e2.child.kill();
  const f = await start({ NOVA_SYNC_GITHUB_AUTH: '1', NOVA_SYNC_GITHUB_USERS: 'ann' });
  res = await fetch(`http://127.0.0.1:${f.port}/auth`, { method: 'POST', headers: { Authorization: 'Bearer good-bob' } });
  ok(res.status === 401, 'izin listesinde olmayan kullanıcı POST /auth ile oturum alamaz');
  f.child.kill();
  const g = await start({ NOVA_SYNC_TOKEN: 'only-shared' });
  res = await fetch(`http://127.0.0.1:${g.port}/auth`);
  ok(res.status === 404 && !res.headers.get('x-nova-auth'), 'GitHub modunda olmayan sunucuda /auth yok (404): istemci token göndermez');
  g.child.kill();

  // 6) İmleç adı sunucuca zorlanır: başkasının adı yazılamaz, gizleme serbest
  const Y = await import('yjs'); const AW = await import('y-protocols/awareness'); const enc = await import('lib0/encoding'); const dec = await import('lib0/decoding');
  const sessOf = async (tok) => (await (await fetch(url('/auth'), { method: 'POST', headers: { Authorization: 'Bearer ' + tok } })).json()).session;
  const bobSess = await sessOf('good-bob');
  const sendAware = (w, user) => {
    const d = new Y.Doc(); const aw = new AW.Awareness(d);
    aw.setLocalState({ user, selection: { anchor: 1 } });
    const m = enc.createEncoder(); enc.writeVarUint(m, 1); enc.writeVarUint8Array(m, AW.encodeAwarenessUpdate(aw, [d.clientID]));
    w.send(enc.toUint8Array(m)); return d.clientID;
  };
  const listen = (w) => { const got = []; w.on('message', (data) => { try { const dd = dec.createDecoder(new Uint8Array(data)); if (dec.readVarUint(dd) !== 1) return; const d = new Y.Doc(); const aw = new AW.Awareness(d); AW.applyAwarenessUpdate(aw, dec.readVarUint8Array(dd), 'x'); aw.getStates().forEach((st) => { if (st && st.user) got.push(st); }); } catch { /* sync mesajı */ } }); return got; };
  const A = await e.open(['nova-sync', 'nova-session.' + sess]);
  const B = await e.open(['nova-sync', 'nova-session.' + bobSess]);
  const seen = listen(B.w);
  sendAware(A.w, { name: 'bob', c: 3 });   // ann, bob gibi görünmeye çalışıyor
  await sleep(300);
  ok(seen.length > 0 && seen.every((x) => x.user.name === ''), 'başkasının adıyla etiketlenme girişimi sunucuda boş ada çevrilir');
  sendAware(A.w, { name: 'ann', c: 3 });
  await sleep(300);
  ok(seen.some((x) => x.user.name === 'Ann' && x.user.c === 3), 'kendi doğrulanmış adı (Ann) geçer, yazım GitHub\'daki hâliyle yazılır');
  sendAware(A.w, { name: '', c: 99999999 });
  await sleep(300);
  const lastSeen = seen[seen.length - 1];
  ok(lastSeen.user.name === '' && lastSeen.user.c === 0, 'adı gizleme serbest; geçersiz renk sırası 0\'a çekilir');
  ok(seen.every((x) => x.selection && x.selection.anchor === 1), 'seçim gibi diğer awareness alanları korunur');
  sendAware(A.w, { name: 'ann', c: 1, evil: '<x>' });
  await sleep(300);
  ok(seen.every((x) => Object.keys(x.user).sort().join() === 'c,name'), 'user nesnesi yalnız { name, c } olarak yeniden yazılır');
  close(A); close(B);
  e.child.kill();
  process.exit(process.exitCode || 0); // y-protocols Awareness zamanlayıcıları süreci açık tutar
})().catch((e) => { console.error(e); process.exitCode = 1; });
