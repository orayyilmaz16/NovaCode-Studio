// SSH port tüneli (electron/remote/ssh-tunnel.cjs): sahte ssh2 istemcisiyle uçtan uca (yerel echo sunucusu + gerçek TCP).
// Çalıştırma: node scripts/tests/ssh-tunnel.test.cjs
const net = require('net');
const path = require('path');
const { createTunnels, MAX_TUNNELS } = require(path.join(__dirname, '..', '..', 'electron/remote/ssh-tunnel.cjs'));

const ok = (c, m) => { if (!c) process.exitCode = 1; console.log(c ? 'ok  ' : 'FAIL', m); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  // "Uzak" hizmet: gelen veriyi büyük harfe çevirip geri yollar
  const upper = net.createServer((s) => s.on('data', (d) => s.write(d.toString().toUpperCase())));
  await new Promise((r) => upper.listen(0, '127.0.0.1', r));
  const upperPort = upper.address().port;

  const calls = [];
  let connected = true;
  const fakeClient = {
    forwardOut(_sa, _sp, dstHost, dstPort, cb) {
      calls.push({ dstHost, dstPort });
      if (dstPort === 9) return cb(new Error('refused')); // uzak port kapalı
      const up = net.connect(upperPort, '127.0.0.1');
      up.once('connect', () => cb(null, up));
      up.once('error', (e) => cb(e));
    },
  };
  const T = createTunnels({ getClient: (id) => (connected && id === 'h1' ? fakeClient : null), hostName: () => 'Sunucu' });

  const talk = (port, msg) => new Promise((resolve) => {
    const c = net.connect(port, '127.0.0.1');
    let out = '';
    c.on('connect', () => c.write(msg));
    c.on('data', (d) => { out += d; c.end(); });
    c.on('close', () => resolve(out));
    c.on('error', () => resolve(null));
  });

  ok((await T.open('yok', { remotePort: 80 })).error === 'not-connected', 'bağlı olmayan sunucuda tünel açılmaz');
  ok((await T.open('h1', { remotePort: 0 })).error === 'bad-tunnel' && (await T.open('h1', { localPort: 80, remotePort: 80 })).error === 'bad-tunnel', 'geçersiz istek reddedilir');

  const r = await T.open('h1', { remotePort: upperPort, remoteHost: 'app.internal' });
  ok(r.success && r.tunnel.localPort > 1023 && r.tunnel.hostName === 'Sunucu' && r.tunnel.remotePort === upperPort, 'tünel açılır, boş yerel port atanır');
  ok(await talk(r.tunnel.localPort, 'merhaba') === 'MERHABA', 'veri tünel üzerinden gidip gelir');
  ok(calls[0].dstHost === 'app.internal' && calls[0].dstPort === upperPort, 'uzak ana bilgisayar ve port forwardOut\'a iletilir');
  ok((await Promise.all([1, 2, 3].map((i) => talk(r.tunnel.localPort, 'x' + i)))).join() === 'X1,X2,X3', 'eşzamanlı bağlantılar çalışır');

  // yalnız 127.0.0.1: aynı porta başka arayüzden (LAN adresi) dinlenmez
  const lan = Object.values(require('os').networkInterfaces()).flat().find((i) => i && i.family === 'IPv4' && !i.internal);
  if (lan) ok(await new Promise((res) => { const c = net.connect({ port: r.tunnel.localPort, host: lan.address }); c.once('connect', () => { c.destroy(); res(false); }); c.once('error', () => res(true)); }), 'tünel yalnız 127.0.0.1 üzerinde dinler (LAN adresinden erişilmez)');

  ok((await T.open('h1', { localPort: r.tunnel.localPort, remotePort: 80 })).error === 'port-in-use', 'aynı yerel port ikinci kez açılmaz');
  const busy = net.createServer(); await new Promise((res) => busy.listen(0, '127.0.0.1', res));
  ok((await T.open('h1', { localPort: busy.address().port, remotePort: 80 })).error === 'port-in-use', 'başka süreç portu tutuyorsa port-in-use');
  busy.close();

  const bad = await T.open('h1', { remotePort: 9 });
  ok(bad.success && !(await talk(bad.tunnel.localPort, 'a')), 'uzak port kapalıysa bağlantı sessizce kapanır, tünel ayakta kalır');
  ok(T.list().length === 2, 'liste açık tünelleri verir');

  const lp = r.tunnel.localPort;
  T.close(r.tunnel.id);
  await sleep(30);
  ok(await talk(lp, 'z') === null && T.list().length === 1, 'kapatılan tünelin portu serbest kalır');

  connected = false;
  ok(!(await talk(bad.tunnel.localPort, 'a')), 'SSH oturumu koptuysa yeni bağlantı reddedilir');
  connected = true;
  T.closeForHost('h1');
  ok(T.list().length === 0, 'sunucu kopunca o sunucunun tünelleri kapanır');

  const many = [];
  for (let i = 0; i < MAX_TUNNELS; i++) many.push(await T.open('h1', { remotePort: upperPort }));
  ok(many.every((m) => m.success) && (await T.open('h1', { remotePort: upperPort })).error === 'too-many', `en çok ${MAX_TUNNELS} tünel`);
  T.closeAll();
  ok(T.list().length === 0, 'closeAll hepsini kapatır');
  upper.close();
}
main().then(() => { console.log(process.exitCode ? '\nBazı testler başarısız' : '\nTüm testler geçti'); process.exit(process.exitCode || 0); });
