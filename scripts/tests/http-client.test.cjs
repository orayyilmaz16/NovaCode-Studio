// .http istemcisi testleri: ayrıştırıcı (src/services/httpFile.ts) ve ana süreç modülü (electron/dev/http-client.cjs).
// Çalıştırma: node scripts/tests/http-client.test.cjs
const fs = require('fs');
const path = require('path');
const http = require('http');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');

(async () => {
  const file = path.join(ROOT, 'src', 'services', 'httpFile.ts');
  const { transformWithOxc } = await import('vite');
  const out = await transformWithOxc(fs.readFileSync(file, 'utf8'), file, { lang: 'ts' });
  const m = await import('data:text/javascript;base64,' + Buffer.from(out.code).toString('base64'));
  const { parseHttpFile, applyVariables, resolveRequest, formatResponse } = m;

  // 1) Ayrıştırıcı
  const src = ['@host = http://localhost:3000', '@token = abc', '', '# @name liste', 'GET {{host}}/users HTTP/1.1', 'Accept: application/json', '', '###', '// yorum', 'POST {{host}}/users', 'Content-Type: application/json', 'Authorization: Bearer {{token}}', '', '{', '  "ad": "Ada"', '}', '', '###', 'DELETE {{host}}/users/1'].join('\r\n');
  const p = parseHttpFile(src);
  ok(p.requests.length === 3, 'üç istek bulundu', JSON.stringify(p.requests.map((r) => r.method)));
  ok(p.variables.host === 'http://localhost:3000' && p.variables.token === 'abc', 'dosya değişkenleri okundu');
  ok(p.requests[0].name === 'liste' && p.requests[0].line === 5, 'ad ve satır numarası', JSON.stringify(p.requests[0]));
  ok(p.requests[1].headers['Content-Type'] === 'application/json' && /"ad": "Ada"/.test(p.requests[1].body), 'başlık ve gövde');
  ok(p.requests[2].body === '' && p.requests[2].method === 'DELETE', 'gövdesiz istek');
  const r = resolveRequest(p.requests[1], p.variables);
  ok(r.url === 'http://localhost:3000/users' && r.headers.Authorization === 'Bearer abc', 'değişkenler yerine kondu');
  ok(applyVariables('{{yok}}/x', {}) === '{{yok}}/x', 'bilinmeyen değişken olduğu gibi kalır');
  ok(applyVariables('{{a}}', { a: '{{a}}' }) === '{{a}}', 'özyinelemeli değişken sonsuz döngüye girmez');
  ok(parseHttpFile('metin\nbaşka').requests.length === 0, 'istek olmayan dosya boş döner');
  const f = formatResponse({ status: 200, statusText: 'OK', headers: { 'content-type': 'application/json' }, body: '{"a":1}', ms: 5, bytes: 7, truncated: false, binary: false }, 'ikili', 'kesildi');
  ok(f.name === 'response-200.http' && /^HTTP 200 OK/.test(f.text) && /"a": 1/.test(f.text), 'yanıt biçimi (JSON girintilenir)');

  // 2) Ana süreç modülü
  const mod = require(path.join(ROOT, 'electron', 'dev', 'http-client.cjs'));
  ok(mod.prepare({ method: 'TRACE', url: 'http://a' }).error === 'bad-method', 'bilinmeyen yöntem reddedilir');
  ok(mod.prepare({ method: 'GET', url: 'http://a', headers: { 'X\r\nEvil': '1' } }).error === 'bad-header', 'başlık adında CRLF reddedilir');
  ok(mod.prepare({ method: 'GET', url: 'http://a', headers: { A: 'x\r\nSet-Cookie: 1' } }).error === 'bad-header', 'başlık değerinde CRLF reddedilir');
  ok(mod.prepare({ method: 'POST', url: 'http://a', body: 'x'.repeat(mod.MAX_BODY + 1) }).error === 'body-too-large', 'büyük gövde reddedilir');
  const pr = mod.prepare({ method: 'POST', url: 'http://a', headers: { Host: 'evil', 'Content-Length': '1', A: 'b' }, body: 'çok' });
  ok(!('Host' in pr.init.headers) && pr.init.headers['Content-Length'] === '4' && pr.init.headers.A === 'b', 'Host atılır, Content-Length gerçek bayt sayısı olur');
  ok(mod.isTextual('application/ld+json') && mod.isTextual('text/html') && !mod.isTextual('image/png'), 'metin türü ayrımı');

  // 3) Gerçek yerel sunucuyla uçtan uca (localhost, kullanıcı açıkça yazdığı için izinli)
  const srv = http.createServer((req, res) => {
    if (req.url === '/redir') { res.writeHead(302, { Location: 'http://169.254.169.254/' }); return res.end(); }
    if (req.url === '/big') { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end('a'.repeat(mod.MAX_RESP + 5000)); }
    if (req.url === '/bin') { res.writeHead(200, { 'Content-Type': 'image/png' }); return res.end(Buffer.from([0x89, 0x50, 0xff, 0xfe])); }
    let body = '';
    req.on('data', (c) => (body += c));
    req.on('end', () => { res.writeHead(201, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ method: req.method, body, a: req.headers.a })); });
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const guard = require(path.join(ROOT, 'electron', 'security', 'netguard.cjs')).createGuard();
  const a = await mod.send({ method: 'POST', url: base + '/x', headers: { A: 'v' }, body: 'merhaba' }, guard);
  const j = a.ok ? JSON.parse(a.body) : {};
  ok(a.ok && a.status === 201 && j.method === 'POST' && j.body === 'merhaba' && j.a === 'v', 'POST gövde ve başlık sunucuya ulaştı', JSON.stringify(a));
  const rd = await mod.send({ method: 'GET', url: base + '/redir' }, guard);
  ok(rd.ok && rd.status === 302 && rd.headers.location === 'http://169.254.169.254/', 'yönlendirme İZLENMEZ (302 olduğu gibi döner)');
  const big = await mod.send({ method: 'GET', url: base + '/big' }, guard);
  ok(big.ok && big.truncated && big.bytes === mod.MAX_RESP, 'yanıt 2 MB’ta kesilir', JSON.stringify({ t: big.truncated, b: big.bytes }));
  const bin = await mod.send({ method: 'GET', url: base + '/bin' }, guard);
  ok(bin.ok && bin.binary && bin.body === '', 'ikili yanıt gösterilmez');
  const nope = await mod.send({ method: 'GET', url: 'file:///etc/passwd' }, guard);
  ok(!nope.ok && nope.error === 'bad-url', 'file: adresi reddedilir');
  const cred = await mod.send({ method: 'GET', url: 'http://u:p@example.com/' }, guard);
  ok(!cred.ok && cred.error === 'bad-url', 'kimlik bilgili adres reddedilir');
  const priv = await mod.send({ method: 'GET', url: 'http://10.0.0.1:1/' }, { fetch: (u, i, o) => guard.fetch(u, i, { allowPrivate: false }) });
  ok(!priv.ok, 'allowPrivate kapalıyken özel ağ reddedilir');
  const dead = await mod.send({ method: 'GET', url: 'http://127.0.0.1:1/' }, guard);
  ok(!dead.ok && dead.error === 'network', 'kapalı port ağ hatası verir (adres sızdırmaz)', JSON.stringify(dead));
  srv.close();

  // 4) Kayıt
  const ch = [];
  mod.register({ ipcMain: { handle: (c) => ch.push(c) } });
  ok(ch.length === 1 && ch[0] === 'http:send', 'http:send kanalı kayıtlı');
  console.log(fails ? `${fails} test başarısız` : 'Tüm http istemci testleri geçti');
})();
