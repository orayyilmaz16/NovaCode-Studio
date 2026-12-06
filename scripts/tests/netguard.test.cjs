// Ağ koruması testleri: özel/yerel adres sınıflandırma (IPv4/IPv6/gömülü), alan adı çözümleme + pinleme (DNS rebinding),
// karışık kayıt, localhost, gerçek taşıyıcı (pin gerçekten kullanılıyor mu, 204/SSE/yönlendirme).
// Çalıştırma: node scripts/tests/netguard.test.cjs
const http = require('http');
const { createGuard, isPrivateIp, expandV6, nodeTransport } = require('../../electron/security/netguard.cjs');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const priv = ['0.0.0.0', '10.1.2.3', '127.0.0.1', '100.64.0.1', '100.127.255.255', '169.254.169.254', '172.16.0.1', '172.31.255.255', '192.168.0.1', '192.0.0.1', '198.18.0.1', '224.0.0.1', '255.255.255.255',
  '::', '::1', 'fc00::1', 'fd12:3456::1', 'fe80::1', 'fe80::1%eth0', 'ff02::1', '::ffff:10.0.0.1', '::ffff:7f00:1', '::ffff:192.168.1.1', '64:ff9b::a00:1', '2002:c0a8:0101::1', '2001:db8::1', '[::1]', 'bozuk', '999.1.1.1'];
const pub = ['8.8.8.8', '1.1.1.1', '93.184.216.34', '100.63.255.255', '100.128.0.1', '172.15.0.1', '172.32.0.1', '192.169.0.1', '198.20.0.1', '2606:4700:4700::1111', '2a00:1450:4001::200e', '::ffff:8.8.8.8', '64:ff9b::808:808'];

(async () => {
  ok(priv.every((ip) => isPrivateIp(ip)), 'özel/yerel/ayrılmış adresler tanınır', priv.filter((ip) => !isPrivateIp(ip)).join());
  ok(pub.every((ip) => !isPrivateIp(ip)), 'genel adresler özel sayılmaz', pub.filter((ip) => isPrivateIp(ip)).join());
  ok(expandV6('::1').join() === '0,0,0,0,0,0,0,1' && expandV6('1:2:3:4:5:6:7:8').length === 8 && expandV6('1::2::3') === null && expandV6('1:2') === null, 'IPv6 açma doğru ve bozuklara null');

  // sahte çözücü + taşıyıcı
  const calls = [];
  let dnsAnswer = [{ address: '93.184.216.34', family: 4 }];
  const guard = createGuard({
    resolve: async (h) => { calls.push('dns:' + h); if (h === 'yok.example') throw new Error('ENOTFOUND'); return dnsAnswer; },
    transport: async (u, init, pin) => { calls.push('tx:' + (pin ? pin.address : '-')); return new Response('{}', { status: 200 }); }
  });
  const err = (p) => p.then(() => null, (e) => e);

  ok((await guard.fetch('https://api.example.com/x')).status === 200 && calls.includes('tx:93.184.216.34'), 'genel alan adı çözülür ve çözülen adrese sabitlenir');
  dnsAnswer = [{ address: '10.0.0.7', family: 4 }];
  ok((await err(guard.fetch('https://intranet.example.com'))).code === 'private', 'özel ağa çözülen alan adı reddedilir');
  dnsAnswer = [{ address: '93.184.216.34', family: 4 }, { address: '192.168.1.5', family: 4 }];
  ok((await err(guard.fetch('https://karisik.example.com'))).code === 'private', 'karışık kayıt (genel + özel) reddedilir');
  dnsAnswer = [{ address: 'fd00::5', family: 6 }];
  ok((await err(guard.fetch('https://v6.example.com'))).code === 'private', 'IPv6 ULA\'ya çözülen ad reddedilir');
  dnsAnswer = [{ address: '::ffff:127.0.0.1', family: 6 }];
  ok((await err(guard.fetch('https://map.example.com'))).code === 'private', 'IPv4-eşlemeli loopback reddedilir');
  ok((await err(guard.fetch('https://yok.example'))).code === 'dns', 'çözülemeyen ad "dns" hatası');
  dnsAnswer = [];
  ok((await err(guard.fetch('https://bos.example.com'))).code === 'dns', 'boş yanıt "dns" hatası');
  dnsAnswer = [{ address: '10.0.0.7', family: 4 }];
  ok((await guard.fetch('https://intranet.example.com', {}, { allowPrivate: true })).status === 200, 'allowPrivate ile özel ağa çözülen ada izin verilir (kullanıcı açık izni)');

  calls.length = 0;
  ok((await err(guard.fetch('http://127.0.0.1:8080/'))).code === 'private' && (await err(guard.fetch('http://169.254.169.254/latest/meta-data'))).code === 'private' && (await err(guard.fetch('http://[::1]/'))).code === 'private', 'IP değişmezi (loopback/metadata/IPv6) izinsiz reddedilir');
  ok((await err(guard.fetch('http://localhost:9/'))).code === 'private' && (await err(guard.fetch('http://a.localhost/'))).code === 'private', 'localhost / *.localhost izinsiz reddedilir');
  ok(!calls.some((c) => c.startsWith('dns:')), 'IP değişmezi ve localhost için DNS sorgusu yapılmaz');
  ok((await guard.fetch('http://127.0.0.1:8080/', {}, { allowPrivate: true })).status === 200 && (await guard.fetch('http://localhost:9/', {}, { allowPrivate: true })).status === 200, 'allowPrivate ile loopback izinli');
  ok((await err(guard.fetch('ftp://x.example.com'))).code === 'bad-url' && (await err(guard.fetch('https://u:p@x.example.com'))).code === 'bad-url' && (await err(guard.fetch('nope'))).code === 'bad-url', 'http(s) dışı, kimlik bilgili ve geçersiz adres reddedilir');

  // DNS rebinding: ilk çözüm genel; sonraki çözüm özel. Bağlantı ilk (pinlenen) adrese gider, ikinci sorgu yapılmaz
  let n = 0;
  const seen = [];
  const reb = createGuard({
    resolve: async () => (++n === 1 ? [{ address: '93.184.216.34', family: 4 }] : [{ address: '127.0.0.1', family: 4 }]),
    transport: async (u, init, pin) => { seen.push(pin.address); return new Response('', { status: 200 }); }
  });
  await reb.fetch('https://rebind.example.com/a');
  ok(seen[0] === '93.184.216.34' && n === 1, 'rebinding: bağlantı çözülen genel adrese sabitlenir, ikinci DNS sorgusu yok');
  ok((await err(reb.fetch('https://rebind.example.com/b'))).code === 'private', 'rebinding: sonraki istekte özel çözüm yakalanır');

  // gerçek taşıyıcı: pin gerçekten kullanılıyor mu?
  let hostHeader = '';
  const srv = http.createServer((req, res) => {
    hostHeader = req.headers.host;
    if (req.url === '/204') { res.writeHead(204); return res.end(); }
    if (req.url === '/redir') { res.writeHead(302, { location: 'http://127.0.0.1:1/' }); return res.end(); }
    if (req.url === '/sse') { res.writeHead(200, { 'content-type': 'text/event-stream' }); res.write('data: bir\n\n'); setTimeout(() => res.end('data: iki\n\n'), 30); return; }
    if (req.url === '/echo') { let b = ''; req.on('data', (c) => { b += c; }); req.on('end', () => { res.writeHead(200, { 'content-type': 'application/json', 'x-a': 'b' }); res.end(JSON.stringify({ m: req.method, b, ct: req.headers['content-type'] })); }); return; }
    res.writeHead(200); res.end('merhaba');
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const port = srv.address().port;
  const real = createGuard({ resolve: async () => [{ address: '127.0.0.1', family: 4 }] }); // gerçek taşıyıcı
  const r1 = await real.fetch(`http://pinli.test:${port}/`, {}, { allowPrivate: true });
  ok(r1.status === 200 && (await r1.text()) === 'merhaba' && hostHeader === `pinli.test:${port}`, 'gerçek taşıyıcı: çözülmeyen adı sabit adrese bağlar, Host başlığı alan adı kalır');
  const r2 = await real.fetch(`http://127.0.0.1:${port}/204`, {}, { allowPrivate: true });
  ok(r2.status === 204 && r2.body === null, '204 yanıtı gövdesiz');
  const r3 = await real.fetch(`http://127.0.0.1:${port}/redir`, {}, { allowPrivate: true });
  ok(r3.status === 302 && !r3.ok, 'yönlendirme izlenmez (302 olduğu gibi döner)');
  const r4 = await real.fetch(`http://127.0.0.1:${port}/sse`, {}, { allowPrivate: true });
  let got = '';
  for await (const c of r4.body) got += Buffer.from(c).toString();
  ok(got === 'data: bir\n\ndata: iki\n\n', 'akış (SSE) gövdesi parça parça okunur');
  const r5 = await real.fetch(`http://127.0.0.1:${port}/echo`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"a":1}' }, { allowPrivate: true });
  const j5 = await r5.json();
  ok(j5.m === 'POST' && j5.b === '{"a":1}' && j5.ct === 'application/json' && r5.headers.get('x-a') === 'b', 'POST gövdesi ve başlıklar iletilir');
  const ac = new AbortController();
  const p6 = real.fetch(`http://127.0.0.1:${port}/sse`, { signal: ac.signal }, { allowPrivate: true }).then(async (r) => { ac.abort(); for await (const c of r.body) void c; return 'bitti'; }).catch(() => 'iptal');
  ok((await p6) === 'iptal', 'AbortSignal bağlantıyı keser');
  await new Promise((r) => srv.close(r));
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm ağ koruması testleri geçti');
})().catch((e) => { console.error(e); process.exitCode = 1; });
