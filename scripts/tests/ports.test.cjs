// Bağlantı noktaları (Ports) testi: çıktı ayrıştırıcıları, saf yardımcılar, gerçek dinleyen port ve sonlandırma kuralları.
// Çalıştırma: node scripts/tests/ports.test.cjs
const Module = require('module');
const net = require('net');
const path = require('path');
const { spawn } = require('child_process');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

const handlers = new Map();
const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (req === 'electron') return { ipcMain: { handle: (ch, fn) => handlers.set(ch, fn), on: () => {} } };
  return origLoad.call(this, req, ...rest);
};
const root = path.join(__dirname, '..', '..');
const P = require(path.join(root, 'electron/terminal/ports.cjs'));
const { parseNetstat, parseTasklist, parseSs, parseLsof, splitAddr } = P._test;

const listen = (port = 0) => new Promise((res) => { const s = net.createServer(); s.listen(port, '127.0.0.1', () => res(s)); });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  // 1) Ayrıştırıcılar
  ok(JSON.stringify(splitAddr('0.0.0.0:3000')) === '{"addr":"0.0.0.0","port":3000}' && splitAddr('[::1]:5173').addr === '::1' && splitAddr('*:80').port === 80, 'splitAddr IPv4/IPv6/joker');
  ok(splitAddr('x') === null && splitAddr('1.2.3.4:0') === null && splitAddr('1.2.3.4:70000') === null, 'splitAddr geçersizi reddeder');

  const ns = [
    '  Proto  Local Address          Foreign Address        State           PID',
    '  TCP    0.0.0.0:135            0.0.0.0:0              LISTENING       1040',
    '  TCP    127.0.0.1:5173         0.0.0.0:0              LISTENING       4242',
    '  TCP    127.0.0.1:50000        127.0.0.1:5173         ESTABLISHED     999',
    '  TCP    [::]:3000              [::]:0                 LISTENING       4242',
    '  TCP    [::1]:5173             [::]:0                 LISTENING       4242',
  ].join('\r\n');
  const names = parseTasklist('"node.exe","4242","Console","1","80,000 K"\r\n"svchost.exe","1040","Services","0","9 K"\r\n');
  ok(names.get(4242) === 'node' && names.get(1040) === 'svchost', 'tasklist ayrıştırılır (.exe atılır)');
  const wn = parseNetstat(ns, names);
  ok(wn.length === 3 && wn.map((r) => r.port).join() === '135,3000,5173', 'netstat: yalnız LISTENING, port sıralı, aynı port+pid tekil', JSON.stringify(wn));
  ok(wn.find((r) => r.port === 5173).local === true && wn.find((r) => r.port === 135).local === false && wn.find((r) => r.port === 3000).local === false, 'yerel/ağa açık ayrımı');
  ok(wn.find((r) => r.port === 5173).name === 'node', 'süreç adı eşlenir');

  const ss = parseSs([
    'LISTEN 0 511 127.0.0.1:3000 0.0.0.0:* users:(("node",pid=777,fd=20))',
    'LISTEN 0 128 [::]:22 [::]:* users:(("sshd",pid=1,fd=3),("sshd",pid=2,fd=4))',
    'LISTEN 0 4096 0.0.0.0:8080 0.0.0.0:*',
    'ESTAB 0 0 127.0.0.1:1 127.0.0.1:2',
  ].join('\n'));
  ok(ss.length === 3 && ss[0].name === 'sshd' && ss[1].pid === 777 && ss[2].pid === 0, 'ss: LISTEN satırları, pid yoksa 0', JSON.stringify(ss));

  const ls = parseLsof('p500\ncnode\nn127.0.0.1:4000\nn*:4001\np600\ncpython\nn[::1]:9000 (LISTEN)\n');
  ok(ls.length === 3 && ls.find((r) => r.port === 9000).name === 'python' && ls.find((r) => r.port === 4000).pid === 500 && ls.find((r) => r.port === 4001).local === false, 'lsof ayrıştırılır', JSON.stringify(ls));
  ok(parseNetstat('') .length === 0 && parseSs('').length === 0 && parseLsof('').length === 0, 'boş çıktı boş liste');

  // 2) Saf yardımcılar (Vite SSR)
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  const servers = [];
  let child = null;
  try {
    const U = await vite.ssrLoadModule('/src/services/ports.ts');
    const rows = [{ port: 3000, addr: '0.0.0.0', pid: 11, name: 'Node', local: false, self: false }, { port: 5173, addr: '127.0.0.1', pid: 22, name: 'vite', local: true, self: false }];
    ok(U.filterPorts(rows, '').length === 2 && U.filterPorts(rows, '  ').length === 2, 'boş sorgu hepsini verir');
    ok(U.filterPorts(rows, '517').length === 1 && U.filterPorts(rows, 'NODE')[0].port === 3000 && U.filterPorts(rows, '22')[0].port === 5173 && U.filterPorts(rows, '0.0.0.0').length === 1, 'port/ad/PID/adres süzme');
    ok(U.filterPorts(rows, 'yok').length === 0, 'eşleşme yoksa boş');
    ok(U.samePorts(rows, rows.map((r) => ({ ...r }))) && !U.samePorts(rows, rows.slice(1)) && !U.samePorts(rows, [rows[0], { ...rows[1], pid: 99 }]), 'samePorts');
    ok(U.portUrl(3000) === 'http://localhost:3000' && U.portUrl(0) === 'http://localhost' && U.portUrl(70000) === 'http://localhost' && U.portUrl(1.5) === 'http://localhost', 'portUrl yalnız geçerli portu kullanır');

    // 3) Gerçek dinleyen port + IPC kuralları
    P.register();
    const s1 = await listen(); servers.push(s1);
    const myPort = s1.address().port;
    const list = handlers.get('ports:list');
    const r = await list({});
    const mine = r.ports.find((x) => x.port === myPort);
    ok(r.success && mine && mine.pid === process.pid && mine.self === true && mine.local === true, 'gerçek dinleyen port listelenir (kendi süreci self)', JSON.stringify(mine));
    const kill = handlers.get('ports:kill');
    ok((await kill({}, { pid: 'x', port: myPort })).error === 'invalid' && (await kill({}, { pid: 2, port: myPort })).error === 'invalid' && (await kill({}, { pid: process.pid, port: 0 })).error === 'invalid' && (await kill({}, null)).error === 'invalid', 'geçersiz istek reddedilir');
    ok((await kill({}, { pid: process.pid, port: myPort })).error === 'self', 'uygulamanın kendi süreci sonlandırılmaz');
    ok((await kill({}, { pid: 999999, port: myPort })).error === 'gone', 'listede olmayan PID/port eşleşmesine dokunulmaz');

    // Ayrı süreç dinler → sonlandırılır
    child = spawn(process.execPath, ['-e', "require('net').createServer().listen(0,'127.0.0.1',function(){console.log(this.address().port)});setInterval(()=>{},1000)"], { stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true });
    const cport = await new Promise((res, rej) => { child.stdout.once('data', (d) => res(Number(String(d).trim()))); setTimeout(() => rej(new Error('çocuk süreç port açmadı')), 8000); });
    let seen = null;
    for (let i = 0; i < 20 && !seen; i++) { seen = (await list({})).ports.find((x) => x.port === cport); if (!seen) await sleep(250); }
    ok(seen && seen.pid === child.pid && !seen.self, 'başka sürecin portu listelenir', JSON.stringify(seen));
    const kr = await kill({}, { pid: child.pid, port: cport });
    ok(kr.success, 'süreç sonlandırılır', JSON.stringify(kr));
    let gone = false;
    for (let i = 0; i < 20 && !gone; i++) { gone = !(await list({})).ports.some((x) => x.port === cport); if (!gone) await sleep(250); }
    ok(gone, 'sonlandırılan portu artık dinlemiyor');
  } finally {
    try { child && child.kill(); } catch { /* bitmiş */ }
    for (const s of servers) s.close();
    await vite.close();
  }
  console.log(fails ? `\n${fails} test başarısız` : '\nTüm ports testleri geçti');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
