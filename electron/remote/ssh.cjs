'use strict';
// Uzak çalışma alanı (SSH): bağlantı, sunucu parmak izi onayı, SFTP dosya işlemleri ve uzak kabuk (PTY'ye köprülenir).
// Güvenlik özeti (ayrıntı: docs/brain/actions/remote-ssh.md):
//  • Parola / anahtar parolası yalnız bağlanma anında ana sürece gelir, bellekte tutulur, diske/loga yazılmaz.
//  • Sunucu parmak izi ilk bağlantıda kullanıcıya gösterilip onaylanır; değişirse bağlantı reddedilir (MITM koruması).
//  • Renderer yalnız `ssh://<anaId>/<yol>` sanal yollarını görür; her işlem etkin uzak klasörün içinde (sözcüksel + realpath) denetlenir.
//  • Özel anahtar yolu yalnız ana sürecin açtığı dosya diyaloğundan gelir; anahtar içeriği renderer'a geçmez.
const { ipcMain, dialog, BrowserWindow } = require('electron');
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const core = require('./ssh-core.cjs');
const { createTunnels } = require('./ssh-tunnel.cjs');
const { searchRemote } = require('./ssh-search.cjs');
const { createTransfers, safeRemoteName } = require('./ssh-transfer.cjs');
const { createFolderJobs, walkLocal, walkRemote, safeLocalName } = require('./ssh-folder.cjs');

let Client = null;
const loadSsh2 = () => {
  if (Client !== null) return Client;
  try { Client = require('ssh2').Client; } catch { Client = false; }
  return Client;
};

const MAX_CONNS = 4;
const MAX_SHELLS = 8;
const CONNECT_TIMEOUT_MS = 20000;
const HOSTKEY_ANSWER_MS = 90000;
const MAX_OPEN_BYTES = 5 * 1024 * 1024;
const MAX_OPEN_BYTES_HARD = 64 * 1024 * 1024;
const MAX_WRITE_BYTES = 64 * 1024 * 1024;
const MAX_IMAGE_BYTES = 16 * 1024 * 1024; // uzak görsel görüntüleme üst sınırı (yerel görüntüleyiciyle aynı)
const IMAGE_MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml', ico: 'image/x-icon', bmp: 'image/bmp' };
const TREE_DEPTH = 3;       // uzak ağda gecikme var: yerel taramadan sığ
const TREE_BUDGET = 1500;
const TREE_CONCURRENCY = 6;
const DELETE_MAX_ENTRIES = 20000;
const COPY_MAX_ENTRIES = 2000;
const COPY_MAX_BYTES = 200 * 1024 * 1024;

const S_IFMT = 0o170000;
const S_IFDIR = 0o040000;
const S_IFLNK = 0o120000;

function create({ getWindow, userDataDir, ignoredDirs, tmpPrefix, languageFromExt, fromMain, fromAgent, onWorkspaceOpened }) {
  const hosts = core.createHostStore(path.join(userDataDir, 'ssh-hosts.json'));
  const known = core.createKnownHosts(path.join(userDataDir, 'ssh-known-hosts.json'));
  const conns = new Map();            // hostId -> { client, sftp, profile, shells:Map<string,{close}> }
  const connecting = new Set();       // hostId (aynı anda tek bağlanma denemesi)
  const pendingKeys = new Map();      // reqId -> resolve(allow)
  const pickedKeys = new Set();       // diyalogla seçilmiş anahtar yolları
  let lastEvent = null;               // son çağrının göndereni (anahtar diyaloğunun üst penceresi)
  let active = null;                  // { hostId, root, realRoot }
  const bom = new Set();
  const transfers = createTransfers({ send: (payload, wc) => send(payload, wc), tmpPrefix });
  const folders = createFolderJobs({ send: (payload, wc) => send(payload, wc), transfers });
  const tunnels = createTunnels({ getClient: (id) => (conns.get(id) ? conns.get(id).client : null), hostName: (id) => (conns.get(id) ? conns.get(id).profile.name : '') });

  // Olaylar (parmak izi onayı, kopma) bağlantıyı başlatan pencereye gider: ana pencere ya da Ajan penceresi
  let originWc = null;
  // `to`: olayı başlatan pencerenin webContents'i. Eşzamanlı isteklerde başka pencerenin kaydı ezmesin diye bağlantıya özel tutulur.
  const send = (payload, to = originWc) => {
    const target = to;
    if (target && typeof target.send === 'function' && typeof target.isDestroyed === 'function' && !target.isDestroyed()) { target.send('ssh:event', payload); return; }
    const w = getWindow();
    if (w && !w.isDestroyed()) w.webContents.send('ssh:event', payload);
  };

  const publicHost = (h) => ({ id: h.id, name: h.name, host: h.host, port: h.port, user: h.user, auth: h.auth, keyName: h.keyPath ? path.basename(h.keyPath) : '', root: h.root, lastRoot: h.lastRoot || '', lastUsed: h.lastUsed || 0, connected: conns.has(h.id) });

  // ---- sftp yardımcıları (geri çağırma -> söz) ----
  const call = (sftp, method, ...args) => new Promise((resolve, reject) => {
    try {
      sftp[method](...args, (err, res) => (err ? reject(err) : resolve(res)));
    } catch (e) { reject(e); }
  });

  const errCode = (e) => {
    const m = String((e && e.message) || e || '');
    const lvl = e && e.level;
    if (e && e.sshCode) return e.sshCode;
    if (/passphrase/i.test(m)) return 'passphrase';
    if (/Unable to start subsystem|subsystem request failed/i.test(m)) return 'sftp-unavailable'; // giriş tamam ama sunucuda SFTP alt sistemi kapalı
    if (lvl === 'agent' || /Failed to connect to agent/i.test(m)) return 'no-agent'; // ajan kapalı/ulaşılamıyor (gerçek makine denemesi: genel hataya düşüyordu)
    if (lvl === 'client-authentication' || /All configured authentication methods failed/i.test(m)) return 'auth-failed';
    if (lvl === 'client-timeout' || /Timed out/i.test(m)) return 'timeout';
    if (e && e.code === 'ENOTFOUND') return 'host-not-found';
    if (e && e.code === 'ECONNREFUSED') return 'refused';
    if (e && (e.code === 'ECONNRESET' || e.code === 'EHOSTUNREACH' || e.code === 'ENETUNREACH')) return 'unreachable';
    return 'connect-failed';
  };

  // ---- sunucu parmak izi doğrulaması ----
  function verifyHostKey(profile, wc, onFp) {
    return (key, verify) => {
      const fp = core.fingerprint(key);
      if (typeof onFp === 'function') onFp(fp); // bağlantıya özel parmak izi: aktarımı sürdürürken aynı sunucu olduğu doğrulanır
      const stored = known.get(profile.host, profile.port);
      if (stored) {
        if (stored === fp) return verify(true);
        send({ type: 'hostkey-changed', host: profile.host, port: profile.port, fingerprint: fp, expected: stored }, wc);
        const e = new Error('host-key-changed'); e.sshCode = 'host-key-changed'; pendingFail = e;
        return verify(false);
      }
      const reqId = crypto.randomBytes(8).toString('hex');
      const timer = setTimeout(() => { if (pendingKeys.delete(reqId)) verify(false); }, HOSTKEY_ANSWER_MS);
      pendingKeys.set(reqId, (allow) => {
        clearTimeout(timer);
        if (allow) known.set(profile.host, profile.port, fp);
        else { const e = new Error('host-key-rejected'); e.sshCode = 'host-key-rejected'; pendingFail = e; }
        verify(!!allow);
      });
      send({ type: 'hostkey', reqId, host: profile.host, port: profile.port, fingerprint: fp }, wc);
    };
  }
  let pendingFail = null; // hostVerifier ret sebebini bağlantı hatasına taşır

  function readKey(file) {
    const st = fs.statSync(file);
    if (!st.isFile() || st.size > 64 * 1024) throw Object.assign(new Error('bad-key'), { sshCode: 'bad-key' });
    return fs.readFileSync(file);
  }

  function dropConn(id, reason) {
    const c = conns.get(id);
    if (!c) return;
    conns.delete(id);
    tunnels.closeForHost(id);
    // Kopma (kullanıcı kapatmadı): sürdürülebilir aktarımlar 'interrupted' olur, geçici dosyalar kalır; kapatma: iptal + temizlik
    if (reason === 'closed') transfers.cancelForHost(id); else transfers.interruptForHost(id);
    folders.cancelForHost(id);
    const shellCount = c.shells.size;
    for (const sh of [...c.shells.values()]) { try { sh.close(); } catch { /* kapalı */ } }
    c.shells.clear();
    try { c.client.end(); } catch { /* kapalı */ }
    if (active && active.hostId === id) active = null;
    send({ type: 'disconnected', id, reason: reason || 'closed', shells: shellCount }, c.wc);
  }

  async function connect(id, secret) {
    const SshClient = loadSsh2();
    if (!SshClient) return { success: false, error: 'no-ssh2' };
    const wc = originWc; // eşzamanlı çağrılarda bu bağlantının başlatıcı penceresi (ilk await'ten önce okunur)
    const profile = hosts.get(id);
    if (!profile) return { success: false, error: 'unknown-host' };
    if (conns.has(id)) return { success: true, home: conns.get(id).home };
    if (connecting.has(id)) return { success: false, error: 'busy' };
    if (conns.size >= MAX_CONNS) return { success: false, error: 'too-many' };
    const pw = typeof secret === 'string' && secret.length <= 1024 ? secret : '';
    let seenFp = '';
    const cfg = {
      host: profile.host,
      port: profile.port,
      username: profile.user,
      readyTimeout: CONNECT_TIMEOUT_MS,
      keepaliveInterval: 15000,
      keepaliveCountMax: 4,
      hostVerifier: verifyHostKey(profile, wc, (f) => { seenFp = f; })
    };
    try {
      if (profile.auth === 'password') {
        if (!pw) return { success: false, error: 'secret-required' };
        cfg.password = pw;
        cfg.tryKeyboard = true;
      } else if (profile.auth === 'key') {
        cfg.privateKey = readKey(profile.keyPath);
        if (pw) cfg.passphrase = pw;
      } else {
        const sock = process.platform === 'win32' ? '\\\\.\\pipe\\openssh-ssh-agent' : process.env.SSH_AUTH_SOCK;
        if (!sock) return { success: false, error: 'no-agent' };
        cfg.agent = sock;
      }
    } catch (e) {
      return { success: false, error: errCode(e) === 'connect-failed' ? 'bad-key' : errCode(e) };
    }
    connecting.add(id);
    pendingFail = null;
    const client = new SshClient();
    try {
      await new Promise((resolve, reject) => {
        client.on('ready', resolve);
        client.on('error', reject);
        if (profile.auth === 'password') {
          // Yalnız tek istemli (parola) klavye-etkileşimli akışa parola verilir; çok adımlı doğrulama (2FA) desteklenmez.
          client.on('keyboard-interactive', (_n, _i, _l, prompts, finish) => finish(prompts.length === 1 ? [pw] : []));
        }
        client.connect(cfg);
      });
      const sftp = await new Promise((resolve, reject) => client.sftp((err, s) => (err ? reject(err) : resolve(s))));
      let home = '/';
      try { home = await call(sftp, 'realpath', '.'); } catch { /* ana dizin okunamadı */ }
      const rec = { client, sftp, profile, home, shells: new Map(), wc, fp: seenFp };
      conns.set(id, rec);
      client.on('close', () => dropConn(id, 'lost'));
      client.on('error', () => dropConn(id, 'error'));
      return { success: true, home };
    } catch (e) {
      try { client.end(); } catch { /* kapalı */ }
      return { success: false, error: pendingFail ? pendingFail.sshCode : errCode(e) };
    } finally {
      connecting.delete(id);
      pendingFail = null;
    }
  }

  // ---- yol yetkisi ----
  // Etkin uzak klasörün içinde mi (sözcüksel) ve gerçek yol (symlink çözülmüş) hâlâ içinde mi?
  // followLast=false (silme/yeniden adlandırma): son bileşen symlink ise bağın kendisi işlenir, hedefi değil.
  async function authorize(p, { allowRoot = true, followLast = true } = {}) {
    const rp = core.parseRemote(p);
    if (!rp || !active || rp.hostId !== active.hostId) throw Object.assign(new Error('outside'), { sshCode: 'outside' });
    const c = conns.get(rp.hostId);
    if (!c) throw Object.assign(new Error('disconnected'), { sshCode: 'disconnected' });
    if (!core.insideRoot(active.root, rp.path, allowRoot)) throw Object.assign(new Error('outside'), { sshCode: 'outside' });
    let real = null;
    const viaParent = async () => path.posix.join(await call(c.sftp, 'realpath', path.posix.dirname(rp.path)), path.posix.basename(rp.path));
    if (!followLast) { try { real = await viaParent(); } catch { /* üst yok */ } } else try { real = await call(c.sftp, 'realpath', rp.path); } catch {
      try { real = path.posix.join(await call(c.sftp, 'realpath', path.posix.dirname(rp.path)), path.posix.basename(rp.path)); } catch { /* üst de yok */ }
    }
    if (real && !core.insideRoot(active.realRoot, real, allowRoot)) throw Object.assign(new Error('outside'), { sshCode: 'outside' });
    return { c, path: rp.path };
  }

  const fail = (e) => ({ success: false, error: e && e.sshCode ? e.sshCode : String((e && e.message) || e) });
  const isDirAttrs = (a) => a && (a.mode & S_IFMT) === S_IFDIR;

  // ---- ağaç taraması (sınırlı derinlik/bütçe/eşzamanlılık) ----
  async function scan(c, hostId, dir, budget, depth) {
    // Bütçe bittiyse klasör hiç okunmaz: eskiden sıradaki alt klasörler yine de readdir edilip sonuç atılıyordu (gerçek makine denemesi, C:/Windows: 8,9 sn → 0,6 sn, çıktı aynı)
    if (budget.left <= 0) return [];
    let list;
    try { list = await call(c.sftp, 'readdir', dir); } catch { return []; }
    const items = [];
    const subs = [];
    for (const e of list) {
      if (budget.left <= 0) break;
      const name = e.filename;
      if (!name || name === '.' || name === '..' || name.includes('/') || name.startsWith(tmpPrefix) || ignoredDirs.has(name)) continue;
      budget.left--;
      const full = dir === '/' ? '/' + name : dir + '/' + name;
      const vp = core.makeRemote(hostId, full);
      let isDir = isDirAttrs(e.attrs);
      if (!isDir && (e.attrs.mode & S_IFMT) === S_IFLNK) {
        try { isDir = isDirAttrs(await call(c.sftp, 'stat', full)); } catch { /* kırık bağ: dosya sayılır */ }
        if (isDir) { items.push({ id: vp, name, path: vp, type: 'folder', isOpen: false, children: [] }); continue; } // bağ içine inilmez (döngü)
      }
      if (isDir) {
        const node = { id: vp, name, path: vp, type: 'folder', isOpen: depth < 1, children: [] };
        items.push(node);
        if (depth < TREE_DEPTH) subs.push(node);
      } else {
        const ext = path.posix.extname(name).toLowerCase().replace('.', '');
        items.push({ id: vp, name, path: vp, type: 'file', language: languageFromExt(ext) });
      }
    }
    let next = 0;
    const worker = async () => { while (next < subs.length) { const n = subs[next++]; n.children = await scan(c, hostId, core.parseRemote(n.path).path, budget, depth + 1); } };
    await Promise.all(Array.from({ length: Math.min(TREE_CONCURRENCY, subs.length) }, worker));
    return items.sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name) : a.type === 'folder' ? -1 : 1));
  }

  // ---- dosya işlemleri (electron-main fs:* işleyicileri uzak yolda buraya yönlenir) ----
  const fsOps = {
    // Uzak klasörde düz metin arama (bütçeli, yalnız etkin klasörün altı; kurallar ssh-search.cjs)
    async searchText(opts) {
      if (!active) return { results: [], truncated: false };
      const c = conns.get(active.hostId);
      if (!c || !opts || typeof opts !== 'object') return { results: [], truncated: false };
      const hostId = active.hostId;
      return searchRemote({ call: (m, ...a) => call(c.sftp, m, ...a), root: active.root, virtualPath: (p) => core.makeRemote(hostId, p), query: opts.query, caseSensitive: !!opts.caseSensitive, wholeWord: !!opts.wholeWord, include: opts.include, exclude: opts.exclude, signal: opts.signal });
    },
    async readDir(p) {
      try {
        const { c, path: rp } = await authorize(p);
        return await scan(c, active.hostId, rp, { left: TREE_BUDGET }, 0);
      } catch { return []; }
    },
    // -> içerik | { success:false, error }
    async readFile(p, opts) {
      const { c, path: rp } = await authorize(p);
      const max = Math.min(MAX_OPEN_BYTES_HARD, Math.max(1024, opts && Number.isFinite(opts.maxBytes) ? opts.maxBytes : MAX_OPEN_BYTES));
      const st = await call(c.sftp, 'stat', rp);
      if ((st.mode & S_IFMT) === S_IFDIR) throw new Error('Bu bir dosya değil.');
      if (st.size > max) return { success: false, error: 'file-too-large', size: st.size };
      const buf = await call(c.sftp, 'readFile', rp);
      const n = Math.min(buf.length, 8000);
      for (let i = 0; i < n; i++) if (buf[i] === 0) return { success: false, error: 'binary-file', size: buf.length };
      const hasBom = buf.length >= 3 && buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF;
      if (hasBom) bom.add(p); else bom.delete(p);
      return buf.toString('utf8', hasBom ? 3 : 0);
    },
    // Görsel görüntüleyici için uzak görsel -> data URL (YALNIZ bellekte, diske geçici dosya yazılmaz). İzinli görsel uzantıları, en çok 16 MB; yol authorize ile etkin klasörde sınanır.
    // SVG yalnız <img> ile gösterilir (görüntüleyici); burada içerik değerlendirilmez, ham bayt olarak taşınır.
    async readDataUrl(p) {
      try {
        const mime = IMAGE_MIME[path.posix.extname(String(p)).slice(1).toLowerCase()];
        if (!mime) return { success: false, error: 'type' };
        const { c, path: rp } = await authorize(p);
        const st = await call(c.sftp, 'stat', rp);
        if ((st.mode & S_IFMT) !== S_IFREG || st.size > MAX_IMAGE_BYTES) return { success: false, error: 'size' };
        const buf = await call(c.sftp, 'readFile', rp);
        if (buf.length > MAX_IMAGE_BYTES) return { success: false, error: 'size' };
        return { success: true, dataUrl: `data:${mime};base64,${buf.toString('base64')}` };
      } catch (e) { return { success: false, error: e && e.sshCode === 'outside' ? 'outside' : 'read' }; }
    },
    async writeFile(p, content) {
      try {
        if (typeof content !== 'string' || Buffer.byteLength(content) > MAX_WRITE_BYTES) return { success: false, error: 'outside' };
        const { c, path: rp } = await authorize(p);
        const data = Buffer.from(bom.has(p) && content.charCodeAt(0) !== 0xFEFF ? '﻿' + content : content, 'utf8');
        let mode;
        try { mode = (await call(c.sftp, 'stat', rp)).mode & 0o777; } catch { /* yeni dosya */ }
        const opts = mode === undefined ? {} : { mode };
        // Atomik: aynı klasörde geçici dosyaya yaz, OpenSSH posix-rename ile değiştir; desteklenmiyorsa doğrudan yaz.
        const tmp = path.posix.join(path.posix.dirname(rp), `${tmpPrefix}${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`);
        let done = false;
        if (typeof c.sftp.ext_openssh_rename === 'function') {
          try {
            await call(c.sftp, 'writeFile', tmp, data, opts);
            await call(c.sftp, 'ext_openssh_rename', tmp, rp);
            done = true;
          } catch { try { await call(c.sftp, 'unlink', tmp); } catch { /* yok */ } }
        }
        if (!done) await call(c.sftp, 'writeFile', rp, data, opts);
        return { success: true };
      } catch (e) { return fail(e); }
    },
    async createFile(p) {
      try {
        const { c, path: rp } = await authorize(p, { allowRoot: false });
        try { await call(c.sftp, 'stat', rp); return { success: true }; } catch { /* yok: oluştur */ }
        await call(c.sftp, 'writeFile', rp, Buffer.alloc(0), { flag: 'wx' });
        return { success: true };
      } catch (e) { return fail(e); }
    },
    async createFolder(p) {
      try {
        const { c, path: rp } = await authorize(p, { allowRoot: false });
        // mkdir -p: üstten alta, olanları atla
        const rel = path.posix.relative(active.root, rp).split('/').filter(Boolean);
        let cur = active.root;
        for (const part of rel) {
          cur = path.posix.join(cur, part);
          try { await call(c.sftp, 'stat', cur); } catch { await call(c.sftp, 'mkdir', cur); }
        }
        return { success: true };
      } catch (e) { return fail(e); }
    },
    async deleteItem(p, opts) {
      try {
        const { c, path: rp } = await authorize(p, { allowRoot: false, followLast: false });
        // Uzak sunucuda çöp kutusu yok: arayüz kalıcı silme için onay alır (trashFailed), sonra permanent:true gelir.
        if (!(opts && opts.permanent === true)) return { success: false, trashFailed: true, error: 'no-trash-remote' };
        const budget = { left: DELETE_MAX_ENTRIES };
        const rm = async (target) => {
          if (budget.left-- <= 0) throw Object.assign(new Error('too-many'), { sshCode: 'too-many' });
          const st = await call(c.sftp, 'lstat', target);
          if ((st.mode & S_IFMT) === S_IFDIR) {
            for (const e of await call(c.sftp, 'readdir', target)) if (e.filename !== '.' && e.filename !== '..') await rm(target + '/' + e.filename);
            await call(c.sftp, 'rmdir', target);
          } else await call(c.sftp, 'unlink', target);
        };
        await rm(rp);
        return { success: true, trashed: false };
      } catch (e) { return fail(e); }
    },
    // Uzakta kopyala: aynı sunucu ve etkin kök içinde; sembolik bağ kopyalanmaz, var olan ezilmez, öğe sayısı ve boyut sınırlı.
    async copyItem(a, b) {
      try {
        const x = await authorize(a, { allowRoot: false, followLast: false });
        const y = await authorize(b, { allowRoot: false, followLast: false });
        if (x.c !== y.c) return { success: false, error: 'outside' };
        if (y.path === x.path || y.path.toLowerCase().startsWith(x.path.toLowerCase() + '/')) return { success: false, error: 'Klasör kendi içine kopyalanamaz.' };
        try { await call(y.c.sftp, 'stat', y.path); return { success: false, error: 'Aynı adlı bir öğe zaten var.' }; } catch { /* yok: sorun değil */ }
        const budget = { entries: COPY_MAX_ENTRIES, bytes: COPY_MAX_BYTES };
        const sftp = x.c.sftp;
        const cp = async (from, to) => {
          if (budget.entries-- <= 0) throw Object.assign(new Error('too-many'), { sshCode: 'too-many' });
          const st = await call(sftp, 'lstat', from);
          if ((st.mode & S_IFMT) === S_IFLNK) throw Object.assign(new Error('symlink'), { sshCode: 'symlink' });
          if ((st.mode & S_IFMT) === S_IFDIR) {
            await call(sftp, 'mkdir', to);
            for (const e of await call(sftp, 'readdir', from)) if (e.filename !== '.' && e.filename !== '..') await cp(from + '/' + e.filename, to + '/' + e.filename);
          } else {
            budget.bytes -= st.size;
            if (budget.bytes < 0) throw Object.assign(new Error('too-big'), { sshCode: 'too-big' });
            await call(sftp, 'writeFile', to, await call(sftp, 'readFile', from), { mode: st.mode & 0o777, flag: 'wx' });
          }
        };
        await cp(x.path, y.path);
        return { success: true };
      } catch (e) { return fail(e); }
    },
    async statItem(p) {
      try {
        const { c, path: rp } = await authorize(p, { allowRoot: false, followLast: false });
        const st = await call(c.sftp, 'lstat', rp);
        const isDir = (st.mode & S_IFMT) === S_IFDIR;
        const out = { success: true, isDir, isLink: (st.mode & S_IFMT) === S_IFLNK, size: st.size, mtimeMs: (st.mtime || 0) * 1000 };
        if (isDir) out.entries = (await call(c.sftp, 'readdir', rp)).filter((e) => e.filename !== '.' && e.filename !== '..').length;
        return out;
      } catch (e) { return fail(e); }
    },
    async renameItem(a, b) {
      try {
        const x = await authorize(a, { allowRoot: false, followLast: false });
        const y = await authorize(b, { allowRoot: false, followLast: false });
        if (y.path.startsWith(x.path + '/')) return { success: false, error: 'Klasör kendi içine taşınamaz.' };
        const same = x.path.toLowerCase() === y.path.toLowerCase() && x.path !== y.path;
        if (!same) { try { await call(x.c.sftp, 'stat', y.path); return { success: false, error: 'Aynı adlı bir öğe zaten var.' }; } catch { /* yok: sorun değil */ } }
        await call(x.c.sftp, 'rename', x.path, y.path);
        return { success: true };
      } catch (e) { return fail(e); }
    }
  };

  // ---- uzak kabuk: electron/terminal/pty.cjs oturumuna köprü ----
  // Dönüş: { success, handle:{ write, resize, kill } } | { success:false, error }
  async function openShell(hostId, { cols, rows, cwd }, onData, onClose) {
    const c = conns.get(hostId);
    if (!c || !active || active.hostId !== hostId) return { success: false, error: 'disconnected' };
    if (c.shells.size >= MAX_SHELLS) return { success: false, error: 'too-many' };
    let startDir = active.root;
    if (cwd) {
      const rp = core.parseRemote(cwd);
      if (!rp || rp.hostId !== hostId || !core.insideRoot(active.root, rp.path, true)) return { success: false, error: 'no-folder' };
      startDir = rp.path;
    }
    return await new Promise((resolve) => {
      c.client.shell({ term: 'xterm-256color', cols, rows }, (err, stream) => {
        if (err) return resolve({ success: false, error: 'shell-failed' });
        const key = crypto.randomBytes(6).toString('hex');
        let closed = false;
        const finish = (code) => { if (closed) return; closed = true; c.shells.delete(key); onClose(code); };
        c.shells.set(key, { close: () => { try { stream.close(); } catch { /* kapalı */ } finish(0); } });
        stream.on('data', (d) => onData(d.toString('utf8')));
        stream.stderr.on('data', (d) => onData(d.toString('utf8')));
        stream.on('close', (code) => finish(typeof code === 'number' ? code : 0));
        stream.write(` cd -- ${core.shellQuote(startDir)}\n`); // baştaki boşluk: bash geçmişine girmez (HISTCONTROL=ignorespace)
        resolve({
          success: true,
          handle: {
            write: (data) => { stream.write(data); },
            resize: (cc, rr) => { try { stream.setWindow(rr, cc, 0, 0); } catch { /* kapalı */ } },
            kill: () => { try { stream.close(); } catch { /* kapalı */ } finish(0); }
          }
        });
      });
    });
  }

  // ---- SFTP aktarımı (yükleme/indirme; dosya + klasör) ----
  const S_IFREG = 0o100000;
  const MAX_DROP = 20;
  const dialogWindow = () => (lastEvent && lastEvent.sender && BrowserWindow.fromWebContents(lastEvent.sender)) || getWindow() || undefined;
  const uploadDest = async (destDir) => {
    if (typeof destDir !== 'string' || !core.isRemote(destDir)) return { error: 'bad-path' };
    const dst = await authorize(destDir);
    if (!isDirAttrs(await call(dst.c.sftp, 'stat', dst.path))) return { error: 'not-a-folder' };
    return { dst };
  };
  const remoteExists = async (c, p) => { try { await call(c.sftp, 'lstat', p); return true; } catch { return false; } };
  const skipErr = (e) => (errCode(e) === 'connect-failed' ? 'transfer-failed' : errCode(e));
  // Tek dosya yükleme: ad doğrulanır, hedef yetkilendirilir (symlink üzerine yazılmaz), var olan dosya korunur.
  async function uploadOne(dst, local, st, started, skipped) {
    const name = path.basename(local);
    if (!safeRemoteName(name, tmpPrefix)) return skipped.push({ name, error: 'bad-name' });
    const target = await authorize(core.makeRemote(active.hostId, path.posix.join(dst.path, name)), { allowRoot: false, followLast: false });
    if (await remoteExists(target.c, target.path)) return skipped.push({ name, error: 'exists' });
    const r = transfers.start({ hostId: active.hostId, wc: originWc, sftp: target.c.sftp, fp: target.c.fp, mtime: st.mtimeMs, dir: 'up', local, remote: target.path, name, total: st.size });
    if (r.ok) started.push(r.id); else skipped.push({ name, error: r.error });
  }
  // Klasör yükleme: önce yerel tarama + kota (aşılırsa hiçbir şey başlamaz), sonra uzakta yeni klasör oluşturup dosyalar sırayla yazılır.
  async function uploadFolder(dst, local, started, skipped) {
    const name = path.basename(local);
    if (!safeRemoteName(name, tmpPrefix)) return skipped.push({ name, error: 'bad-name' });
    const target = await authorize(core.makeRemote(active.hostId, path.posix.join(dst.path, name)), { allowRoot: false, followLast: false });
    if (await remoteExists(target.c, target.path)) return skipped.push({ name, error: 'exists' });
    const plan = await walkLocal(local, tmpPrefix);
    if (plan.error) return skipped.push({ name, error: plan.error });
    const r = folders.start({ dir: 'up', hostId: active.hostId, wc: originWc, sftp: target.c.sftp, fp: target.c.fp, name, local, remote: target.path, plan });
    if (r.ok) started.push(r.id); else skipped.push({ name, error: r.error });
  }
  // locals: yerel yollar YALNIZ ana sürecin diyaloğundan ya da yerel onay penceresinden geçmiş bırakma listesinden gelir.
  async function uploadLocals(destDir, locals) {
    const d = await uploadDest(destDir);
    if (d.error) return { success: false, error: d.error };
    const started = [];
    const skipped = [];
    for (const local of locals.slice(0, MAX_DROP)) {
      const name = path.basename(local);
      try {
        const st = fs.lstatSync(local);
        if (st.isSymbolicLink()) { skipped.push({ name, error: 'link' }); continue; }
        if (st.isDirectory()) await uploadFolder(d.dst, local, started, skipped);
        else if (st.isFile()) await uploadOne(d.dst, local, st, started, skipped);
        else skipped.push({ name, error: 'not-a-file' });
      } catch (e) { skipped.push({ name, error: skipErr(e) }); }
    }
    return { success: started.length > 0 || skipped.length === 0, started, skipped };
  }
  async function uploadFiles(destDir, folderMode) {
    const d = await uploadDest(destDir);
    if (d.error) return { success: false, error: d.error };
    const pick = await dialog.showOpenDialog(dialogWindow(), { title: 'SFTP', properties: folderMode ? ['openDirectory'] : ['openFile', 'multiSelections'] });
    if (pick.canceled || !Array.isArray(pick.filePaths) || !pick.filePaths.length) return { success: false, error: 'cancelled' };
    return uploadLocals(destDir, pick.filePaths);
  }
  // Sürükle-bırak: yolları renderer verir (preload webUtils), bu yüzden bir bozulmuş renderer rastgele yerel dosya yollatabilir.
  // Önlem: yerel, ana süreçte açılan ONAY penceresi (yalnız ad + sayı gösterir); kullanıcı onaylamadan hiçbir şey okunmaz/gönderilmez.
  async function dropUpload(destDir, raw) {
    if (!Array.isArray(raw) || !raw.length) return { success: false, error: 'bad-path' };
    const locals = raw.slice(0, MAX_DROP).filter((x) => typeof x === 'string' && x.length > 0 && x.length <= 4096 && path.isAbsolute(x) && !x.includes('\0') && !x.startsWith('\\\\')).map((x) => path.normalize(x));
    if (!locals.length) return { success: false, error: 'bad-path' };
    const d = await uploadDest(destDir);
    if (d.error) return { success: false, error: d.error };
    const names = locals.slice(0, 5).map((x) => path.basename(x)).join(', ') + (locals.length > 5 ? ` +${locals.length - 5}` : '');
    const host = conns.get(active.hostId);
    const ask = await dialog.showMessageBox(dialogWindow(), {
      type: 'question', buttons: ['SFTP', 'Cancel'], defaultId: 1, cancelId: 1, noLink: true, title: 'SFTP',
      message: `${host ? host.profile.name : 'SSH'} \u2190 ${locals.length}`, detail: names
    });
    if (ask.response !== 0) return { success: false, error: 'cancelled' };
    return uploadLocals(destDir, locals);
  }
  async function downloadFile(remote) {
    if (typeof remote !== 'string' || !core.isRemote(remote)) return { success: false, error: 'bad-path' };
    const src = await authorize(remote, { allowRoot: false });
    const real = await call(src.c.sftp, 'realpath', src.path); // symlink çözülmüş gerçek yol: okuma ondan yapılır, dışarıya kaçış yok
    if (!core.insideRoot(active.realRoot, real, false)) return { success: false, error: 'outside' };
    const st = await call(src.c.sftp, 'stat', real);
    if ((st.mode & S_IFMT) !== S_IFREG) return { success: false, error: 'not-a-file' };
    const name = path.posix.basename(real);
    const pick = await dialog.showSaveDialog(dialogWindow(), { title: 'SFTP', defaultPath: name });
    if (pick.canceled || typeof pick.filePath !== 'string' || !pick.filePath) return { success: false, error: 'cancelled' };
    try { if (fs.statSync(pick.filePath).isDirectory()) return { success: false, error: 'bad-path' }; } catch { /* yeni dosya */ }
    const r = transfers.start({ hostId: active.hostId, wc: originWc, sftp: src.c.sftp, fp: src.c.fp, dir: 'down', local: pick.filePath, remote: real, name, total: st.size });
    return r.ok ? { success: true, id: r.id } : { success: false, error: r.error };
  }
  // Klasör indirme: uzak klasör realpath ile kök içinde sınanır, taranır (bağlar atlanır), kota geçerse hiçbir şey başlamaz; yerel hedef yeni klasör.
  async function downloadFolder(remote) {
    if (typeof remote !== 'string' || !core.isRemote(remote)) return { success: false, error: 'bad-path' };
    const src = await authorize(remote, { allowRoot: false });
    const real = await call(src.c.sftp, 'realpath', src.path);
    if (!core.insideRoot(active.realRoot, real, false)) return { success: false, error: 'outside' };
    if (!isDirAttrs(await call(src.c.sftp, 'stat', real))) return { success: false, error: 'not-a-folder' };
    const name = path.posix.basename(real);
    if (!safeLocalName(name)) return { success: false, error: 'bad-name' };
    const pick = await dialog.showOpenDialog(dialogWindow(), { title: 'SFTP', properties: ['openDirectory', 'createDirectory'] });
    if (pick.canceled || !Array.isArray(pick.filePaths) || typeof pick.filePaths[0] !== 'string') return { success: false, error: 'cancelled' };
    const local = path.join(pick.filePaths[0], name);
    if (fs.existsSync(local)) return { success: false, error: 'exists' };
    const plan = await walkRemote((m, ...a) => call(src.c.sftp, m, ...a), real, tmpPrefix);
    if (plan.error) return { success: false, error: plan.error };
    const r = folders.start({ dir: 'down', hostId: active.hostId, wc: originWc, sftp: src.c.sftp, fp: src.c.fp, name, local, remote: real, plan });
    return r.ok ? { success: true, id: r.id, skipped: plan.skipped } : { success: false, error: r.error };
  }
  // Kesilen aktarımı sürdür: aynı bağlantı + etkin klasör içinde + parmak izi aynı (transfers.resume doğrular: boyut ve önek özeti)
  async function resumeTransfer(id) {
    const t = typeof id === 'string' ? transfers.get(id) : null;
    if (!t) return { success: false, error: 'not-resumable' };
    const c = conns.get(t.hostId);
    if (!c || !active || active.hostId !== t.hostId) return { success: false, error: 'disconnected' };
    const probe = t.dir === 'up' ? path.posix.dirname(t.remote) : t.remote;
    if (!core.insideRoot(active.root, t.remote, false) && !core.insideRoot(active.realRoot, t.remote, false)) return { success: false, error: 'outside' };
    try {
      const real = await call(c.sftp, 'realpath', probe);
      if (!core.insideRoot(active.realRoot, real, t.dir === 'up')) return { success: false, error: 'outside' };
    } catch { return { success: false, error: 'outside' }; }
    t.wc = originWc;
    const r = await transfers.resume(id, { sftp: c.sftp, fp: c.fp });
    return r.ok ? { success: true, id, offset: r.offset } : { success: false, error: r.error };
  }
  const cancelAny = (id) => typeof id === 'string' && (transfers.cancel(id, (() => { const t = transfers.get(id); const c = t && conns.get(t.hostId); return c ? c.sftp : undefined; })()) || folders.cancel(id));

  // ---- çalışma alanı ----
  async function openWorkspace(id, remotePath) {
    const c = conns.get(id);
    if (!c) return { error: 'disconnected' };
    const rp = core.cleanPosix(remotePath || c.profile.root || c.home);
    if (!rp) return { error: 'bad-path' };
    let real;
    try {
      real = await call(c.sftp, 'realpath', rp);
      if (!isDirAttrs(await call(c.sftp, 'stat', real))) return { error: 'not-a-folder' };
    } catch { return { error: 'no-folder' }; }
    active = { hostId: id, root: rp, realRoot: real };
    try { hosts.touch(id, rp); } catch { /* son kullanım kaydı isteğe bağlı */ }
    if (typeof onWorkspaceOpened === 'function') onWorkspaceOpened(); // yerel izleyici durur, yerel çalışma klasörü boşalır
    const rootPath = core.makeRemote(id, rp);
    return {
      rootPath,
      rootName: rp === '/' ? '/' : path.posix.basename(rp),
      remote: { hostId: id, name: c.profile.name },
      trusted: true, // uzak dosyalar yerelde çalıştırılmaz (git kancası/LSP yerelde başlamaz); komutları yalnız kullanıcının uzak terminali çalıştırır
      tree: await scan(c, id, rp, { left: TREE_BUDGET }, 0)
    };
  }

  function disconnectAll() { tunnels.closeAll(); transfers.cancelAll(); folders.cancelAll(); for (const id of [...conns.keys()]) dropConn(id, 'closed'); }
  function leaveWorkspace() { if (active) dropConn(active.hostId, 'closed'); }

  // ---- IPC ----
  // Yalnız ana pencereden gelen çağrılar; hata ayrıntısı sızmaz (yalnız kod). Kanallar doğrudan ipcMain.handle ile kaydedilir (beyin denetimi bu kalıbı tarar).
  const guarded = (fn) => async (e, ...args) => {
    const agent = typeof fromAgent === 'function' && fromAgent(e);
    if (!fromMain(e) && !agent) return { success: false, error: 'forbidden' };
    originWc = e.sender; lastEvent = e;
    try { return await fn(...args); } catch (err) { return { success: false, error: errCode(err) }; }
  };

  function register() {
    // Ajan penceresi için YALNIZ okunur özet: kayıtlı sunucu adı/durumu ve etkin bağlantı. Sunucu adresi, kullanıcı, anahtar yolu ve gizli bilgi dönmez.
    ipcMain.handle('ssh:statusAgent', (e) => {
      if (typeof fromAgent !== 'function' || !fromAgent(e)) return { success: false, error: 'forbidden' };
      return { success: true, available: !!loadSsh2(), hosts: hosts.list().map((h) => ({ id: h.id, name: h.name, connected: conns.has(h.id) })), active: active ? { hostId: active.hostId } : null };
    });
    ipcMain.handle('ssh:status', guarded(() => ({ available: !!loadSsh2(), hosts: hosts.list().map(publicHost).sort((a, b) => b.lastUsed - a.lastUsed), active: active ? { hostId: active.hostId, root: core.makeRemote(active.hostId, active.root) } : null })));
    ipcMain.handle('ssh:hostSave', guarded((raw) => {
      const existing = raw && typeof raw.id === 'string' ? hosts.get(raw.id) : null;
      const keyPath = raw && typeof raw.keyPath === 'string' && raw.keyPath ? raw.keyPath : existing ? existing.keyPath : ''; // düzenlemede anahtar yeniden seçilmediyse eskisi korunur
      const p = core.cleanProfile({ ...raw, keyPath, id: existing ? existing.id : core.newId(), lastUsed: existing && existing.lastUsed, lastRoot: existing && existing.lastRoot }, existing ? existing.id : undefined);
      if (!p) return { success: false, error: 'invalid-host' };
      if (p.auth === 'key' && !pickedKeys.has(p.keyPath) && !(existing && existing.keyPath === p.keyPath)) return { success: false, error: 'key-not-picked' };
      if (existing && conns.has(existing.id) && (existing.host !== p.host || existing.port !== p.port || existing.user !== p.user)) dropConn(existing.id, 'closed');
      if (!hosts.upsert(p)) return { success: false, error: 'too-many' };
      return { success: true, host: publicHost(p) };
    }));
    ipcMain.handle('ssh:hostRemove', guarded((id) => {
      if (typeof id !== 'string') return { success: false };
      dropConn(id, 'closed');
      hosts.remove(id);
      return { success: true };
    }));
    ipcMain.handle('ssh:pickKey', guarded(async () => {
      const w = (lastEvent && lastEvent.sender && BrowserWindow.fromWebContents(lastEvent.sender)) || getWindow();
      const r = await dialog.showOpenDialog(w || undefined, { title: 'SSH', defaultPath: path.join(os.homedir(), '.ssh'), properties: ['openFile', 'showHiddenFiles'] });
      if (r.canceled || !r.filePaths[0]) return { success: false, error: 'cancelled' };
      pickedKeys.add(r.filePaths[0]);
      return { success: true, path: r.filePaths[0], name: path.basename(r.filePaths[0]) };
    }));
    ipcMain.handle('ssh:connect', guarded((id, secret) => (typeof id === 'string' ? connect(id, secret) : { success: false, error: 'unknown-host' })));
    ipcMain.handle('ssh:hostKeyAnswer', guarded((reqId, allow) => {
      const fn = typeof reqId === 'string' ? pendingKeys.get(reqId) : null;
      if (!fn) return { success: false };
      pendingKeys.delete(reqId);
      fn(allow === true);
      return { success: true };
    }));
    ipcMain.handle('ssh:forgetHostKey', guarded((id) => {
      const p = typeof id === 'string' ? hosts.get(id) : null;
      if (!p) return { success: false };
      known.remove(p.host, p.port);
      return { success: true };
    }));
    ipcMain.handle('ssh:disconnect', guarded((id) => { if (typeof id === 'string') dropConn(id, 'closed'); return { success: true }; }));
    // Klasör seçici: yalnız bağlı ana bilgisayarda, yalnız alt klasör adları (dosya içeriği/adı gitmez)
    ipcMain.handle('ssh:browse', guarded(async (id, dir) => {
      const c = typeof id === 'string' ? conns.get(id) : null;
      if (!c) return { success: false, error: 'disconnected' };
      const rp = core.cleanPosix(dir || c.home);
      if (!rp) return { success: false, error: 'bad-path' };
      const list = await call(c.sftp, 'readdir', rp);
      const dirs = [];
      for (const e of list) {
        if (e.filename === '.' || e.filename === '..' || e.filename.includes('/')) continue;
        if (isDirAttrs(e.attrs)) dirs.push(e.filename);
        else if ((e.attrs.mode & S_IFMT) === S_IFLNK) { try { if (isDirAttrs(await call(c.sftp, 'stat', rp === '/' ? '/' + e.filename : rp + '/' + e.filename))) dirs.push(e.filename); } catch { /* kırık bağ */ } }
        if (dirs.length >= 500) break;
      }
      dirs.sort((a, b) => a.localeCompare(b));
      return { success: true, path: rp, parent: rp === '/' ? null : path.posix.dirname(rp), dirs };
    }));
    ipcMain.handle('ssh:open', guarded((id, dir) => {
      if (typeof id !== 'string') return { error: 'unknown-host' };
      const want = typeof dir === 'string' ? dir : '';
      if (want && !core.cleanPosix(want)) return { error: 'bad-path' }; // geçersiz uzak yol sessizce profil köküne düşmesin
      return openWorkspace(id, want);
    }));
    ipcMain.handle('ssh:close', guarded(() => { leaveWorkspace(); return { success: true }; }));
    // SFTP aktarımı: yerel yol YALNIZ ana sürecin diyaloğundan gelir; uzak yollar authorize + realpath ile etkin klasörde sınanır (ayrıntı: remote-ssh.md)
    ipcMain.handle('ssh:transferUpload', guarded((destDir) => uploadFiles(destDir, false)));
    ipcMain.handle('ssh:transferUploadFolder', guarded((destDir) => uploadFiles(destDir, true)));
    ipcMain.handle('ssh:transferDrop', guarded((destDir, paths) => (Array.isArray(paths) ? dropUpload(destDir, paths) : { success: false, error: 'bad-path' })));
    ipcMain.handle('ssh:transferDownloadFolder', guarded((remote) => downloadFolder(remote)));
    ipcMain.handle('ssh:transferResume', guarded((id) => resumeTransfer(id)));
    ipcMain.handle('ssh:transferDownload', guarded((remote) => downloadFile(remote)));
    ipcMain.handle('ssh:transferCancel', guarded((id) => ({ success: !!cancelAny(id) })));
    ipcMain.handle('ssh:transferList', guarded(() => ({ success: true, items: [...transfers.list(), ...folders.list()] })));
    // Port tüneli: bağlı sunucu listesi + açık tüneller (adlar ve portlar; adres/kullanıcı/anahtar dönmez)
    ipcMain.handle('ssh:tunnelList', guarded(() => ({ success: true, hosts: hosts.list().map((h) => ({ id: h.id, name: h.name, connected: conns.has(h.id) })), tunnels: tunnels.list() })));
    ipcMain.handle('ssh:tunnelOpen', guarded((id, spec) => (typeof id === 'string' ? tunnels.open(id, spec) : { success: false, error: 'unknown-host' })));
    ipcMain.handle('ssh:tunnelClose', guarded((id) => { if (typeof id === 'string') tunnels.close(id); return { success: true }; }));
  }

  return {
    register,
    isRemote: core.isRemote,
    fs: fsOps,
    openShell,
    sshProfiles: () => [...conns.values()].map((c) => ({ id: 'ssh:' + c.profile.id, label: 'SSH: ' + c.profile.name })),
    activeHostId: () => (active ? active.hostId : null),
    leaveWorkspace,
    disconnectAll
  };
}

module.exports = { create };
