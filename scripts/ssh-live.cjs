#!/usr/bin/env node
'use strict';
// Gerçek OpenSSH'e karşı uzak çalışma alanı denetimi (yerel; CI'da koşmaz). Docker açıksa tek kullanımlık bir OpenSSH kapsayıcısı
// başlatır (yalnız 127.0.0.1, rastgele parola, dışarıya açık değil), electron/remote/ssh.cjs'i gerçek sunucuya karşı sürer ve kapsayıcıyı siler.
// Docker kapalıysa 0 ile atlar. Parola ekrana yazılmaz. Kullanım: npm run ssh:live   (kural: docs/brain/actions/remote-ssh.md)
const { execFileSync } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const Module = require('module');

const sh = (args, opts = {}) => execFileSync('docker', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 120000, ...opts }).trim();
try { sh(['version', '--format', '{{.Server.Version}}']); } catch { console.log('Docker çalışmıyor (Docker Desktop\'ı aç); gerçek SSH denetimi atlandı.'); process.exit(0); }

const keyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-ssh-key-'));
const name = 'nova-ssh-live-' + crypto.randomBytes(3).toString('hex');
const pass = crypto.randomBytes(12).toString('hex');
const cleanup = () => { try { sh(['rm', '-f', name]); } catch { /* yok */ } try { fs.rmSync(keyDir, { recursive: true, force: true }); } catch { /* yok */ } };
process.on('exit', cleanup);
process.on('SIGINT', () => process.exit(130));

let failed = 0;
let keyFile2 = null;
const ok = (c, m) => { if (!c) { failed++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const keyFile = path.join(keyDir, 'k');
  execFileSync('ssh-keygen', ['-q', '-t', 'ed25519', '-N', '', '-C', 'nova-live', '-f', keyFile]); // tek kullanımlık, yalnız bu denemede
  console.log('OpenSSH kapsayıcısı başlatılıyor (ilk seferde imaj iner)…');
  sh(['run', '-d', '--name', name, '-p', '127.0.0.1::2222', '-e', 'PUID=1000', '-e', 'PGID=1000', '-e', 'PASSWORD_ACCESS=true', '-e', 'USER_NAME=nova', '-e', 'USER_PASSWORD=' + pass, '-e', 'PUBLIC_KEY=' + fs.readFileSync(keyFile + '.pub', 'utf8').trim(), 'lscr.io/linuxserver/openssh-server:latest'], { timeout: 300000 });
  const port = Number(/:(\d+)\s*$/m.exec(sh(['port', name, '2222/tcp']))[1]);
  const dx = (cmd) => sh(['exec', name, 'sh', '-c', cmd]);
  for (let i = 0; i < 40; i++) { try { dx('test -d /config'); break; } catch { await sleep(1000); } }
  dx('mkdir -p /config/proj/src /config/proj/node_modules && printf "merhaba needle\\nikinci satir\\n" > /config/proj/a.txt && printf "const needle = 1;\\n" > /config/proj/src/b.js && printf "needle" > /config/proj/node_modules/x.js && printf "ab\\0needle" > /config/proj/bin.dat && ln -s /etc /config/proj/esc && chown -R 1000:1000 /config/proj');

  // ---- electron taklidi + modül ----
  const handlers = new Map(); const events = [];
  const fakeWin = { isDestroyed: () => false, webContents: { send: (_c, p) => events.push(p) } };
  const orig = Module._load;
  Module._load = function (req, ...rest) { if (req === 'electron') return { ipcMain: { handle: (ch, fn) => handlers.set(ch, fn) }, dialog: { showOpenDialog: async () => ({ canceled: false, filePaths: [keyFile2 || keyFile] }) }, BrowserWindow: { fromWebContents: () => null } }; return orig.call(this, req, ...rest); };
  const ipc = (ch, ...a) => handlers.get(ch)({ sender: 'main' }, ...a);
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-ssh-live-'));
  const mod = require(path.join(__dirname, '..', 'electron/remote/ssh.cjs')).create({
    getWindow: () => fakeWin, userDataDir, ignoredDirs: new Set(['node_modules', '.git']), tmpPrefix: '.nova-tmp-',
    languageFromExt: (e) => e || 'plaintext', fromMain: (e) => e.sender === 'main', fromAgent: () => false, onWorkspaceOpened: () => {}
  });
  mod.register();

  const saved = await ipc('ssh:hostSave', { name: 'live', host: '127.0.0.1', port, user: 'nova', auth: 'password', root: '/config/proj' });
  ok(saved.success, 'profil kaydedilir');
  const id = saved.host.id;
  let conn = null;
  for (let i = 0; i < 30 && !(conn && conn.success); i++) { // sshd hazır olana dek dene
    events.length = 0;
    const p = ipc('ssh:connect', id, pass);
    for (let j = 0; j < 40; j++) { if (events.some((e) => e.type === 'hostkey')) break; await sleep(25); }
    const hk = events.find((e) => e.type === 'hostkey');
    if (hk) { ok(/^SHA256:/.test(hk.fingerprint), 'gerçek sunucunun parmak izi onaya sunulur'); await ipc('ssh:hostKeyAnswer', hk.reqId, true); }
    conn = await p;
    if (!conn.success) await sleep(1000);
  }
  ok(conn && conn.success, 'gerçek OpenSSH\'e parola ile bağlanır' + (conn && !conn.success ? ': ' + conn.error : ''));
  if (!conn || !conn.success) return;
  const ws = await ipc('ssh:open', id, '/config/proj');
  ok(ws.rootPath && ws.tree && ws.tree.some((n) => n.name === 'a.txt') && !ws.tree.some((n) => n.name === 'node_modules'), 'klasör açılır, node_modules gizli');
  const R = (p) => `ssh://${id}${p}`;
  const f = mod.fs;
  ok((await f.readFile(R('/config/proj/a.txt'))).includes('merhaba'), 'dosya okunur');
  ok((await f.readFile(R('/config/proj/bin.dat')).catch(() => ({ success: false }))).error === 'binary-file', 'ikili dosya reddedilir');
  ok((await f.readFile(R('/etc/passwd')).catch((e) => ({ err: e.sshCode }))).err === 'outside', 'kök dışı yol reddedilir');
  ok((await f.readFile(R('/config/proj/esc/passwd')).catch((e) => ({ err: e.sshCode }))).err === 'outside', 'symlink ile kaçış reddedilir');
  const w = await f.writeFile(R('/config/proj/yeni.txt'), 'yazildi needle');
  ok(w.success && (await f.readFile(R('/config/proj/yeni.txt'))) === 'yazildi needle', 'atomik yazma (posix-rename) gerçek OpenSSH\'de çalışır');
  ok(dx('ls /config/proj | grep -c nova-tmp || true') === '0', 'geçici dosya geride kalmaz');
  const sr = await f.searchText({ query: 'needle' });
  const rels = sr.results.map((h) => h.rel).sort().join();
  ok(rels === 'a.txt,src/b.js,yeni.txt', 'uzak arama: bulunanlar a.txt, src/b.js, yeni.txt (node_modules, ikili, symlink atlanır): ' + rels);
  ok((await f.searchText({ query: 'root:' })).results.length === 0, 'uzak arama symlink ile /etc içine girmez');
  ok((await f.renameItem(R('/config/proj/yeni.txt'), R('/config/proj/yeni2.txt'))).success, 'yeniden adlandırılır');
  ok((await f.deleteItem(R('/config/proj/yeni2.txt'), {})).error === 'no-trash-remote', 'uzakta kalıcı silme onaysız reddedilir (çöp kutusu yok)');
  ok((await f.deleteItem(R('/config/proj/yeni2.txt'), { permanent: true })).success && dx('test ! -e /config/proj/yeni2.txt && echo yok') === 'yok', 'silinir');
  await ipc('ssh:disconnect', id);

  // ---- anahtar dosyasıyla giriş (anahtar yolu yalnız diyalogdan kabul edilir; diyalog taklit edilir) ----
  const pk = await ipc('ssh:pickKey');
  ok(pk.success && pk.path === keyFile, 'anahtar diyalogdan seçilir');
  const kh = await ipc('ssh:hostSave', { name: 'live-key', host: '127.0.0.1', port, user: 'nova', auth: 'key', keyPath: pk.path, root: '/config/proj' });
  ok(kh.success, 'anahtar profili kaydedilir');
  const kc = await ipc('ssh:connect', kh.host.id, '');
  ok(kc.success, 'anahtar dosyasıyla gerçek OpenSSH\'e bağlanır' + (kc.success ? '' : ': ' + kc.error));
  if (kc.success) {
    const kws = await ipc('ssh:open', kh.host.id, '/config/proj');
    ok(kws.tree && kws.tree.some((n) => n.name === 'a.txt'), 'anahtarla klasör açılır');
    await ipc('ssh:disconnect', kh.host.id);
  }
  const wrongKey = path.join(keyDir, 'k2');
  execFileSync('ssh-keygen', ['-q', '-t', 'ed25519', '-N', '', '-f', wrongKey]);
  const pk2 = await (async () => { keyFile2 = wrongKey; const r = await ipc('ssh:pickKey'); keyFile2 = null; return r; })();
  const kw = await ipc('ssh:hostSave', { name: 'live-wrongkey', host: '127.0.0.1', port, user: 'nova', auth: 'key', keyPath: pk2.path, root: '/config/proj' });
  const kwc = await ipc('ssh:connect', kw.host.id, '');
  ok(!kwc.success && kwc.error === 'auth-failed', 'sunucuya tanıtılmamış anahtar reddedilir: ' + kwc.error);
  fs.rmSync(userDataDir, { recursive: true, force: true });
})().catch((e) => { console.error('betik çöktü:', e.message); process.exitCode = 1; }).finally(() => {
  console.log(failed ? `\n${failed} denetim BAŞARISIZ` : '\nGerçek OpenSSH denetimi tamam');
  process.exit(process.exitCode || 0);
});
