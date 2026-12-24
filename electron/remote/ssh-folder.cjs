'use strict';
// SFTP klasör aktarımı (özyinelemeli yükleme/indirme): tarama + kota + sınırlı eşzamanlı alt aktarım. Electron'dan bağımsız (scripts/tests/ssh-folder.test.cjs).
// Güvenlik (ayrıntı: docs/brain/actions/remote-ssh.md):
//  • Sembolik bağlar ve özel dosyalar (aygıt, soket, boru) ATLANIR, hiçbir zaman izlenmez: kök dışına kaçış ve döngü yok.
//  • Kotalar: en çok 5000 dosya, 2000 klasör, 16 düzey derinlik, toplam 2 GB (tek dosya 4 GB sınırı ssh-transfer.cjs'te). Aşılırsa HİÇBİR ŞEY başlamaz (kısmi aktarım yok).
//  • Yüklemede gizli dosyalar (SECRET_FILE: .env, anahtar, kimlik bilgisi) varsayılan ATLANIR ve sayısı bildirilir.
//  • Her ad uzak için (safeRemoteName) ya da yerel için (safeLocalName) doğrulanır; yerel hedef yol kökün dışına taşıyorsa reddedilir.
//  • Hedef klasör zaten varsa başlamaz (var olan dosyaların üzerine yazılmaz). İptal/kopmada bitmiş dosyalar KALIR, yarım dosya silinir.
//  • Renderer'a yalnız ad, bayt/dosya sayıları, durum ve hata KODU gider (yol yok).
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { safeRemoteName, MAX_BYTES } = require('./ssh-transfer.cjs');
const { SECRET_FILE } = require('../security/secret-files.cjs');

const LIMITS = { files: 5000, dirs: 2000, bytes: 2 * 1024 * 1024 * 1024, depth: 16 };
const EMIT_MS = 100;
const S_IFMT = 0o170000;
const S_IFDIR = 0o040000;
const S_IFREG = 0o100000;
const S_IFLNK = 0o120000;
const WIN_RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i;

/** Yerel dosya sistemine güvenle yazılabilecek ad mı (Windows dahil). */
function safeLocalName(name) {
  if (typeof name !== 'string' || !name || name.length > 255 || name === '.' || name === '..') return false;
  // eslint-disable-next-line no-control-regex
  if (/[\\/:*?"<>|\u0000-\u001f\u007f]/.test(name)) return false;
  if (/[. ]$/.test(name) || WIN_RESERVED.test(name)) return false;
  return !name.endsWith('.nova-part');
}

const emptySkipped = () => ({ links: 0, special: 0, secret: 0, name: 0 });

/** Yerel klasörü tarar. Dönüş: { dirs:[göreli], files:[{rel,size}], bytes, skipped } | { error } (kota/okuma). */
async function walkLocal(root, tmpPrefix, lim = LIMITS) {
  const out = { dirs: [], files: [], bytes: 0, skipped: emptySkipped() };
  const stack = [{ abs: root, rel: '', depth: 0 }];
  while (stack.length) {
    const cur = stack.pop();
    let ents;
    try { ents = await fs.promises.readdir(cur.abs, { withFileTypes: true }); } catch { return { error: 'read-failed' }; }
    ents.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    for (const e of ents) {
      const rel = cur.rel ? `${cur.rel}/${e.name}` : e.name;
      if (e.isSymbolicLink()) { out.skipped.links++; continue; }
      if (!safeRemoteName(e.name, tmpPrefix)) { out.skipped.name++; continue; }
      if (e.isDirectory()) {
        if (cur.depth + 1 > lim.depth) return { error: 'too-deep' };
        if (out.dirs.length >= lim.dirs) return { error: 'too-many-files' };
        out.dirs.push(rel);
        stack.push({ abs: path.join(cur.abs, e.name), rel, depth: cur.depth + 1 });
      } else if (e.isFile()) {
        if (SECRET_FILE.test(e.name)) { out.skipped.secret++; continue; }
        let size;
        try { size = (await fs.promises.lstat(path.join(cur.abs, e.name))).size; } catch { out.skipped.special++; continue; }
        if (size > MAX_BYTES) return { error: 'too-big' };
        out.files.push({ rel, size });
        out.bytes += size;
        if (out.files.length > lim.files) return { error: 'too-many-files' };
        if (out.bytes > lim.bytes) return { error: 'too-big' };
      } else out.skipped.special++;
    }
  }
  return out;
}

/** Uzak klasörü tarar (`call(yöntem, ...)` = sftp çağrısı sözü). Bağlar/özel dosyalar atlanır; gizli dosya indirme için atlanmaz. */
async function walkRemote(call, root, tmpPrefix, lim = LIMITS) {
  const out = { dirs: [], files: [], bytes: 0, skipped: emptySkipped() };
  const stack = [{ abs: root, rel: '', depth: 0 }];
  while (stack.length) {
    const cur = stack.pop();
    let list;
    try { list = await call('readdir', cur.abs); } catch { return { error: 'read-failed' }; }
    list.sort((a, b) => (a.filename < b.filename ? -1 : a.filename > b.filename ? 1 : 0));
    for (const e of list) {
      const name = e.filename;
      if (!name || name === '.' || name === '..' || name.includes('/') || name.startsWith(tmpPrefix)) continue;
      const kind = e.attrs && typeof e.attrs.mode === 'number' ? e.attrs.mode & S_IFMT : 0;
      if (kind === S_IFLNK) { out.skipped.links++; continue; }
      if (!safeLocalName(name)) { out.skipped.name++; continue; }
      const rel = cur.rel ? `${cur.rel}/${name}` : name;
      if (kind === S_IFDIR) {
        if (cur.depth + 1 > lim.depth) return { error: 'too-deep' };
        if (out.dirs.length >= lim.dirs) return { error: 'too-many-files' };
        out.dirs.push(rel);
        stack.push({ abs: cur.abs === '/' ? `/${name}` : `${cur.abs}/${name}`, rel, depth: cur.depth + 1 });
      } else if (kind === S_IFREG) {
        const size = Number(e.attrs.size);
        if (!Number.isFinite(size) || size < 0 || size > MAX_BYTES) return { error: 'too-big' };
        out.files.push({ rel, size });
        out.bytes += size;
        if (out.files.length > lim.files) return { error: 'too-many-files' };
        if (out.bytes > lim.bytes) return { error: 'too-big' };
      } else out.skipped.special++;
    }
  }
  return out;
}

function createFolderJobs({ send, transfers, concurrency = 2 }) {
  const jobs = new Map();
  const order = [];
  const MAX_KEEP = 10;

  const view = (j) => ({
    id: j.id, dir: j.dir, name: j.name, done: j.done, total: j.total, state: j.state, ...(j.error ? { error: j.error } : {}),
    folder: true, files: j.filesDone, filesTotal: j.plan.files.length, skipped: j.skippedCount
  });
  const emit = (j, force) => {
    const now = Date.now();
    if (!force && now - j.last < EMIT_MS) return;
    j.last = now;
    try { send({ type: 'transfer', ...view(j) }, j.wc); } catch { /* pencere kapanmış */ }
  };
  const finish = (j, state, error) => {
    if (j.state !== 'running') return;
    j.state = state;
    if (error) j.error = error;
    emit(j, true);
    while (order.length > MAX_KEEP) {
      const i = order.findIndex((id) => jobs.get(id) && jobs.get(id).state !== 'running');
      if (i < 0) break;
      jobs.delete(order.splice(i, 1)[0]);
    }
  };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const mkdirRemote = (sftp, p) => new Promise((resolve, reject) => { try { sftp.mkdir(p, (e) => (e ? reject(e) : resolve())); } catch (e) { reject(e); } });
  const insideLocal = (base, p) => { const b = path.resolve(base); const r = path.resolve(p); return r === b || r.startsWith(b + path.sep); };

  /**
   * opts: { dir:'up'|'down', hostId, wc, sftp, fp, name, local (yerel kök klasör: yükleme=kaynak, indirme=OLUŞTURULACAK hedef), remote (uzak kök: yükleme=OLUŞTURULACAK hedef, indirme=kaynak), plan }
   * plan: walkLocal/walkRemote çıktısı (kota geçmiş). Dönüş: { ok:true, id } | { ok:false, error }
   */
  function start(opts) {
    if (!opts || (opts.dir !== 'up' && opts.dir !== 'down') || !opts.sftp || typeof opts.local !== 'string' || typeof opts.remote !== 'string' || !opts.plan || !Array.isArray(opts.plan.files) || !Array.isArray(opts.plan.dirs)) return { ok: false, error: 'invalid' };
    if ([...jobs.values()].filter((j) => j.state === 'running').length >= 2) return { ok: false, error: 'too-many' };
    const sk = opts.plan.skipped || emptySkipped();
    const j = {
      id: crypto.randomBytes(6).toString('hex'), dir: opts.dir, hostId: opts.hostId, wc: opts.wc, name: String(opts.name || '').slice(0, 255), local: opts.local, remote: opts.remote, sftp: opts.sftp, fp: opts.fp,
      plan: opts.plan, done: 0, total: opts.plan.bytes, state: 'running', last: 0, filesDone: 0, failed: 0, running: new Set(), cancelled: false,
      skippedCount: sk.links + sk.special + sk.secret + sk.name
    };
    jobs.set(j.id, j);
    order.push(j.id);
    emit(j, true);
    void run(j);
    return { ok: true, id: j.id };
  }

  async function run(j) {
    const { plan } = j;
    const remotePath = (rel) => path.posix.join(j.remote, rel);
    const localPath = (rel) => path.join(j.local, ...rel.split('/'));
    try {
      if (j.dir === 'up') {
        await mkdirRemote(j.sftp, j.remote);
        for (const d of plan.dirs) { if (j.cancelled) break; await mkdirRemote(j.sftp, remotePath(d)); }
      } else {
        await fs.promises.mkdir(j.local); // var olan klasöre yazılmaz (özyinelemesiz mkdir: varsa hata)
        for (const d of plan.dirs) { if (j.cancelled) break; const p = localPath(d); if (!insideLocal(j.local, p)) throw new Error('outside'); await fs.promises.mkdir(p); }
      }
    } catch (e) { return finish(j, 'error', e && e.code === 'EEXIST' ? 'exists' : 'open-failed'); }
    let next = 0;
    const worker = async () => {
      while (!j.cancelled && next < plan.files.length) {
        const f = plan.files[next++];
        const local = localPath(f.rel);
        if (j.dir === 'down' && !insideLocal(j.local, local)) { j.failed++; continue; }
        const outcome = await new Promise((resolve) => {
          let tries = 0;
          let cb = 0; let ended = false; let id = '';
          const attempt = () => {
            if (j.cancelled) return resolve('cancelled');
            const r = transfers.start({
              hostId: j.hostId, wc: j.wc, sftp: j.sftp, fp: j.fp, dir: j.dir, local, remote: remotePath(f.rel), name: path.posix.basename(f.rel), total: f.size, quiet: true,
              onProgress: (n) => { cb += n; j.done += n; emit(j, false); },
              onEnd: (state) => { ended = true; if (state !== 'done') j.done = Math.max(0, j.done - cb); j.running.delete(id); resolve(state); }
            });
            if (!r.ok) { if (r.error === 'too-many' && tries++ < 600) { void sleep(100).then(attempt); return; } return resolve('error'); }
            id = r.id;
            if (!ended) j.running.add(id);
          };
          attempt();
        });
        if (outcome === 'done') { j.filesDone++; j.done = Math.min(j.done, j.total); emit(j, false); } else if (outcome !== 'cancelled') j.failed++;
      }
    };
    await Promise.all(Array.from({ length: Math.min(concurrency, Math.max(1, plan.files.length)) }, worker));
    if (j.cancelled) return finish(j, 'cancelled');
    if (j.failed > 0) return finish(j, 'error', 'folder-partial');
    j.done = j.total;
    finish(j, 'done');
  }

  function cancel(id) {
    const j = typeof id === 'string' ? jobs.get(id) : null;
    if (!j || j.state !== 'running') return false;
    j.cancelled = true;
    for (const c of [...j.running]) transfers.cancel(c);
    finish(j, 'cancelled');
    return true;
  }
  const cancelForHost = (hostId) => { for (const j of [...jobs.values()]) if (j.hostId === hostId) cancel(j.id); };
  const cancelAll = () => { for (const j of [...jobs.values()]) cancel(j.id); };
  const list = () => order.map((id) => jobs.get(id)).filter(Boolean).map(view);

  return { start, cancel, cancelForHost, cancelAll, list };
}

module.exports = { createFolderJobs, walkLocal, walkRemote, safeLocalName, LIMITS };
