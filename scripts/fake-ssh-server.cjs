'use strict';
// Sahte SSH/SFTP sunucusu: saf Node, mevcut `ssh2` paketi, bellek içi dosya sistemi, YALNIZ 127.0.0.1 (rastgele port). Yeni bağımlılık yok.
// Kullanım: scripts/tests/ssh-flow.test.cjs (CI akış testi) ve scripts/e2e-live.cjs (Docker kapalıyken gerçek Electron'a karşı yedek sunucu).
// Desteklenen: parola kimlik doğrulama, SFTP (liste/oku/yaz/oluştur/sil/adlandır, aralıklı okuma), kabuk (satır yankısı), doğrudan TCP tüneli (yalnız 127.0.0.1).
// Test kancaları: dropAfterWrite / dropAfterRead (yazılan/okunan bayt eşiğinde bağlantıyı keser = ağ kopması), dropClients(), kapatıp aynı portta başka anahtarla yeniden başlatma (parmak izi değişimi).
// Gizli bilgi yok: parola/anahtar çağıran tarafından verilir ya da her çalıştırmada rastgele üretilir.
const net = require('net');
const path = require('path');
const crypto = require('crypto');
const { Server, utils } = require('ssh2');

const { STATUS_CODE, OPEN_MODE } = utils.sftp;
const dirname = (p) => path.posix.dirname(p);

// ssh2'nin üreticisi nadiren (~%0,3) kendi ayrıştırıcısının reddettiği anahtar üretiyor; geçerli çıkana dek yeniden dene.
function genHostKey() {
  for (let i = 0; i < 50; i++) { const k = utils.generateKeyPairSync('ed25519').private; if (!(utils.parseKey(k) instanceof Error)) return k; }
  throw new Error('geçerli anahtar üretilemedi');
}

function createFs() {
  const M = new Map(); // yol -> { t:'file'|'dir'|'link', data?, target?, mode }
  const api = {
    M,
    dir: (p) => { M.set(p, { t: 'dir' }); },
    file: (p, s) => { M.set(p, { t: 'file', data: Buffer.isBuffer(s) ? s : Buffer.from(String(s)), mode: 0o100644 }); },
    link: (p, target) => { M.set(p, { t: 'link', target }); },
    mkdirp: (p) => { let cur = ''; for (const part of p.split('/').filter(Boolean)) { cur += '/' + part; if (!M.has(cur)) M.set(cur, { t: 'dir' }); } },
    read: (p) => { const e = M.get(p); return e && e.data ? e.data : null; },
    names: () => [...M.keys()],
  };
  M.set('/', { t: 'dir' });
  return api;
}

/**
 * opts: { port?, hostKey?, user?, pass?, fs? (createFs()), home?, dropAfterWrite? (bayt) }
 * Dönüş: { port, user, pass, hostKey, fs, M, stop(), dropClients(), setDropAfterWrite(n), clients() }
 */
async function startFakeSsh(opts = {}) {
  const user = opts.user || 'tester';
  const pass = opts.pass || crypto.randomBytes(9).toString('hex');
  const home = opts.home || '/home/u';
  const fsx = opts.fs || createFs();
  const { M } = fsx;
  fsx.mkdirp(home);
  const hostKey = opts.hostKey || genHostKey();
  const live = new Set();
  const state = { drop: Number(opts.dropAfterWrite) || 0, written: 0, dropRead: Number(opts.dropAfterRead) || 0, sent: 0 };

  function resolve(p, follow = true, depth = 0) {
    if (depth > 20) return null;
    const parts = path.posix.normalize(p).split('/').filter(Boolean);
    let cur = '';
    for (let i = 0; i < parts.length; i++) {
      cur += '/' + parts[i];
      const e = M.get(cur);
      if (e && e.t === 'link' && (follow || i < parts.length - 1)) return resolve(path.posix.join(e.target, ...parts.slice(i + 1)), follow, depth + 1);
    }
    return cur || '/';
  }
  const attrsOf = (e) => ({ mode: e.t === 'dir' ? 0o040755 : e.t === 'link' ? 0o120777 : (e.mode || 0o100644), size: e.data ? e.data.length : 0, uid: 1, gid: 1, atime: 0, mtime: 0 });

  function sftpServer(sftp, client) {
    const handles = new Map();
    let n = 0;
    const newHandle = (v) => { const h = Buffer.from(String(++n).padStart(4, '0')); handles.set(h.toString(), v); return h; };
    const st = (id, code) => sftp.status(id, code);
    sftp.on('REALPATH', (id, p) => {
      const r = resolve(!p || p === '.' ? home : p);
      if (!r || !M.has(r)) return st(id, STATUS_CODE.NO_SUCH_FILE);
      sftp.name(id, [{ filename: r, longname: r, attrs: {} }]);
    });
    const statLike = (follow) => (id, p) => { const r = resolve(p, follow); const e = r && M.get(r); return e ? sftp.attrs(id, attrsOf(e)) : st(id, STATUS_CODE.NO_SUCH_FILE); };
    sftp.on('STAT', statLike(true));
    sftp.on('LSTAT', statLike(false));
    sftp.on('OPENDIR', (id, p) => { const r = resolve(p); const e = M.get(r); if (!e || e.t !== 'dir') return st(id, STATUS_CODE.NO_SUCH_FILE); sftp.handle(id, newHandle({ dir: r, done: false })); });
    sftp.on('READDIR', (id, h) => {
      const x = handles.get(h.toString());
      if (!x || x.done) return st(id, STATUS_CODE.EOF);
      x.done = true;
      const items = [];
      for (const [p, e] of M) if (p !== '/' && dirname(p) === x.dir) items.push({ filename: path.posix.basename(p), longname: path.posix.basename(p), attrs: attrsOf(e) });
      sftp.name(id, items);
    });
    sftp.on('OPEN', (id, p, flags) => {
      const r = resolve(p); let e = M.get(r);
      if (flags & OPEN_MODE.WRITE) {
        if ((flags & OPEN_MODE.EXCL) && e) return st(id, STATUS_CODE.FAILURE);
        if (!M.get(dirname(r))) return st(id, STATUS_CODE.NO_SUCH_FILE);
        if (!e) { if (!(flags & OPEN_MODE.CREAT)) return st(id, STATUS_CODE.NO_SUCH_FILE); e = { t: 'file', data: Buffer.alloc(0), mode: 0o100644 }; M.set(r, e); } else if (flags & OPEN_MODE.TRUNC) e.data = Buffer.alloc(0);
      } else if (!e || e.t !== 'file') return st(id, STATUS_CODE.NO_SUCH_FILE);
      sftp.handle(id, newHandle({ file: r }));
    });
    sftp.on('READ', (id, h, off, len) => {
      const x = handles.get(h.toString()); const e = x && M.get(x.file); if (!e || off >= e.data.length) return st(id, STATUS_CODE.EOF);
      state.sent += Math.min(len, e.data.length - off);
      if (state.dropRead > 0 && state.sent >= state.dropRead) { state.dropRead = 0; try { client.end(); } catch { /* kapalı */ } return; }
      sftp.data(id, e.data.subarray(off, off + len));
    });
    sftp.on('WRITE', (id, h, off, data) => {
      const x = handles.get(h.toString()); const e = x && M.get(x.file); if (!e) return st(id, STATUS_CODE.FAILURE);
      const buf = Buffer.alloc(Math.max(e.data.length, off + data.length)); e.data.copy(buf); data.copy(buf, off); e.data = buf;
      state.written += data.length;
      if (state.drop > 0 && state.written >= state.drop) { state.drop = 0; try { client.end(); } catch { /* kapalı */ } return; } // ağ kopması taklidi: yanıt verilmeden bağlantı kesilir
      st(id, STATUS_CODE.OK);
    });
    sftp.on('FSTAT', (id, h) => { const x = handles.get(h.toString()); const e = x && M.get(x.file); e ? sftp.attrs(id, attrsOf(e)) : st(id, STATUS_CODE.FAILURE); });
    sftp.on('FSETSTAT', (id) => st(id, STATUS_CODE.OK));
    sftp.on('SETSTAT', (id) => st(id, STATUS_CODE.OK));
    sftp.on('CLOSE', (id, h) => { handles.delete(h.toString()); st(id, STATUS_CODE.OK); });
    sftp.on('MKDIR', (id, p) => { const r = resolve(p); if (M.has(r) || !M.has(dirname(r))) return st(id, STATUS_CODE.FAILURE); M.set(r, { t: 'dir' }); st(id, STATUS_CODE.OK); });
    sftp.on('RMDIR', (id, p) => { const r = resolve(p, false); for (const k of M.keys()) if (k !== r && dirname(k) === r) return st(id, STATUS_CODE.FAILURE); M.delete(r) ? st(id, STATUS_CODE.OK) : st(id, STATUS_CODE.NO_SUCH_FILE); });
    sftp.on('REMOVE', (id, p) => { const r = resolve(p, false); M.delete(r) ? st(id, STATUS_CODE.OK) : st(id, STATUS_CODE.NO_SUCH_FILE); });
    sftp.on('RENAME', (id, a, b) => {
      const x = resolve(a, false), y = resolve(b, false);
      if (!M.has(x) || M.has(y)) return st(id, STATUS_CODE.FAILURE);
      for (const k of [...M.keys()]) if (k === x || k.startsWith(x + '/')) { M.set(y + k.slice(x.length), M.get(k)); M.delete(k); }
      st(id, STATUS_CODE.OK);
    });
  }

  const server = new Server({ hostKeys: [hostKey] }, (client) => {
    live.add(client);
    client.on('close', () => live.delete(client));
    client.on('authentication', (ctx) => (ctx.method === 'password' && ctx.username === user && ctx.password === pass ? ctx.accept() : ctx.reject(['password'])));
    client.on('ready', () => {
      client.on('session', (accept) => {
        const session = accept();
        session.on('sftp', (acc) => sftpServer(acc(), client));
        session.on('pty', (acc) => acc && acc());
        session.on('window-change', (acc) => acc && acc());
        session.on('shell', (acc) => { const ch = acc(); ch.write('welcome\r\n'); ch.on('data', (d) => ch.write('echo:' + d.toString())); });
      });
      // doğrudan TCP tüneli: yalnız yerel adreslere
      client.on('tcpip', (accept, reject, info) => {
        if (!['127.0.0.1', 'localhost', '::1'].includes(info.destIP)) return reject();
        const sock = net.connect(info.destPort, '127.0.0.1');
        sock.once('connect', () => { const ch = accept(); ch.pipe(sock).pipe(ch); ch.on('close', () => sock.destroy()); sock.on('close', () => { try { ch.close(); } catch { /* kapalı */ } }); });
        sock.once('error', () => reject());
      });
    });
    client.on('error', () => {});
  });
  await new Promise((r, j) => { server.once('error', j); server.listen(opts.port || 0, '127.0.0.1', r); });
  const port = server.address().port;

  return {
    port, user, pass, hostKey, fs: fsx, M, home,
    clients: () => live.size,
    setDropAfterWrite: (n) => { state.drop = n; state.written = 0; },
    setDropAfterRead: (n) => { state.dropRead = n; state.sent = 0; },
    dropClients: () => { for (const c of [...live]) { try { c.end(); } catch { /* kapalı */ } } },
    stop: () => new Promise((resolve) => { for (const c of [...live]) { try { c.end(); } catch { /* kapalı */ } } server.close(() => resolve()); setTimeout(resolve, 500); }),
  };
}

module.exports = { startFakeSsh, createFs, genHostKey };
