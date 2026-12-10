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
  ok(r.ok && a.calls('good-ann') === 1, 'başarılı doğrulama önbelleğe alınır (GitHub\'a tek çağrı)');
  close(r);
  r = await a.open(['nova-sync', gh('revoked')]);
  ok(!r.ok && a.calls('revoked') === 1, 'reddedilen sonuç da kısa süre önbelleğe alınır');
  await a.open(['nova-sync', gh('flaky')]); await a.open(['nova-sync', gh('flaky')]);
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
})().catch((e) => { console.error(e); process.exitCode = 1; });
