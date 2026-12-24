'use strict';
// SFTP dosya aktarımı (yükleme/indirme): ana süreçte akışlı, ilerleme olayı + iptal. Electron'dan bağımsız (sahte sftp ile test edilir: scripts/tests/ssh-transfer.test.cjs).
// Güvenlik (ayrıntı: docs/brain/actions/remote-ssh.md):
//  • Yol yetkisi çağıranda (ssh.cjs authorize + realpath) verilir; bu modül yalnız hazır, doğrulanmış yolları taşır.
//  • Yerel yol yalnız ana sürecin diyaloğundan gelir (renderer yol veremez). Renderer'a yalnız dosya ADI, bayt sayıları ve hata KODU gider.
//  • Hedef dosyaya doğrudan yazılmaz: önce aynı klasörde geçici dosya, bitince yeniden adlandırma; iptal/hata/kopmada geçici dosya silinir.
//  • Kimlik bilgisi bu modüle girmez, hiçbir şey diske günlük olarak yazılmaz.
//  • Kopma (kullanıcı kapatmadı) aktarımı 'interrupted' yapar: geçici dosya KALIR. resume() boyutu + ÖNEKİN özetini (sha256) iki uçta doğrular; sunucu parmak izi kayıttakiyle aynı değilse ASLA sürdürmez.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { pipeline } = require('stream');

const MAX_ACTIVE = 3;
const MAX_KEEP = 20;                      // listede tutulan son kayıt (biten dahil)
const MAX_BYTES = 4 * 1024 * 1024 * 1024; // tek dosya üst sınırı
const EMIT_MS = 100;                      // ilerleme olayı en sık bu aralıkla
const PART = '.nova-part';

const baseName = (p) => String(p).split(/[\\/]/).pop();
// Uzak dosya adı: eğik çizgi/denetim karakteri/'.'/'..' yok, uzunluk sınırlı (yerel adı uzak yola gömmeden önce)
function safeRemoteName(name, tmpPrefix) {
  if (typeof name !== 'string' || !name || name.length > 255 || name === '.' || name === '..') return false;
  // eslint-disable-next-line no-control-regex
  if (/[\\/\u0000-\u001f\u007f]/.test(name)) return false;
  return !(tmpPrefix && name.startsWith(tmpPrefix));
}

function createTransfers({ send, tmpPrefix = '.nova-tmp-', maxActive = MAX_ACTIVE }) {
  const items = new Map(); // id -> kayıt
  const order = [];

  const view = (t) => ({ id: t.id, dir: t.dir, name: t.name, done: t.done, total: t.total, state: t.state, ...(t.error ? { error: t.error } : {}), ...(t.state === 'interrupted' && t.resumable ? { resumable: true } : {}) });
  const emit = (t, force) => {
    const now = Date.now();
    if (!force && now - t.last < EMIT_MS) return;
    t.last = now;
    if (t.quiet) return;
    try { send({ type: 'transfer', ...view(t) }, t.wc); } catch { /* pencere kapanmış */ }
  };
  const active = () => [...items.values()].filter((t) => t.state === 'running').length;
  const trim = () => {
    while (order.length > MAX_KEEP) {
      const i = order.findIndex((id) => items.get(id) && items.get(id).state !== 'running');
      if (i < 0) break;
      items.delete(order.splice(i, 1)[0]);
    }
  };
  const finish = (t, state, error) => {
    if (t.state !== 'running') return;
    t.state = state;
    if (error) t.error = error;
    if (state === 'done') t.done = t.total;
    emit(t, true);
    trim();
    if (t.onEnd) { const f = t.onEnd; t.onEnd = null; try { f(state, error); } catch { /* işlev */ } }
  };
  const rmQuiet = (fn) => { try { fn(); } catch { /* yok */ } };

  // [0,n) aralığının sha256 özeti (akışlı; iptalde akış yok edilir ve söz reddedilir)
  const hashRange = (t, open) => new Promise((resolve, reject) => {
    let rs;
    try { rs = open(); } catch (e) { return reject(e); }
    t.streams.push(rs);
    const h = crypto.createHash('sha256');
    rs.on('data', (c) => h.update(c));
    rs.on('error', reject);
    rs.on('close', () => (t.state === 'running' ? undefined : reject(new Error('cancelled'))));
    rs.on('end', () => resolve(h.digest('hex')));
  });

  // Akışları kurar ve boru hattını çalıştırır. offset > 0: kaldığı yerden (yazma ucu eklenir / 'r+' + start).
  function run(t, sftp, offset) {
    let rs; let ws; let finalize;
    try {
      if (t.dir === 'up') {
        rs = fs.createReadStream(t.local, offset ? { start: offset } : undefined);
        ws = sftp.createWriteStream(t.tmp, offset ? { flags: 'r+', start: offset, mode: 0o644 } : { flags: 'wx', mode: 0o644 });
        finalize = () => new Promise((resolve, reject) => {
          const done = (e) => (e ? reject(e) : resolve());
          const plain = () => sftp.rename(t.tmp, t.remote, done);
          if (typeof sftp.ext_openssh_rename !== 'function') return plain();
          try { sftp.ext_openssh_rename(t.tmp, t.remote, (e) => (e ? plain() : done())); } catch { plain(); } // sunucu uzantıyı desteklemiyorsa düz yeniden adlandırma
        });
      } else {
        rs = sftp.createReadStream(t.remote, offset ? { start: offset } : undefined);
        ws = fs.createWriteStream(t.tmp, { flags: offset ? 'a' : 'w', mode: 0o600 });
        finalize = () => fs.promises.rename(t.tmp, t.local);
      }
    } catch {
      finish(t, 'error', 'open-failed');
      return;
    }
    t.sftp = sftp;
    t.streams = [rs, ws];
    t.done = offset;
    rs.on('data', (c) => { t.done += c.length; if (t.onProgress) t.onProgress(c.length); emit(t, false); });
    emit(t, true);
    function cleanup() {
      if (t.dir === 'down') rmQuiet(() => fs.unlinkSync(t.tmp));
      else if (t.tmp) { try { t.sftp.unlink(t.tmp, () => {}); } catch { /* bağlantı yok */ } }
    }
    t.cleanup = cleanup;
    pipeline(rs, ws, (err) => {
      if (t.state !== 'running') return t.state === 'cancelled' ? cleanup() : undefined; // iptal: geçici dosya silinir; kopma ('interrupted'): KALIR (sürdürmek için)
      if (err) { if (/^(ENOENT|EACCES|EPERM|EISDIR|EBUSY)$/.test(String(err.code))) t.resumable = false; /* yerel dosya sorunu: sürdürmek anlamsız */ if (!t.resumable) cleanup(); return finish(t, 'error', 'transfer-failed'); } // sürdürülebilirse yarım dosya kalır (kullanıcı sürdürür ya da iptal edip siler)
      finalize().then(() => finish(t, 'done')).catch(() => { cleanup(); finish(t, 'error', 'finalize-failed'); });
    });
  }

  /**
   * Aktarımı başlatır. opts: { hostId, wc, sftp, dir:'up'|'down', local, remote, name, total, fp?, mtime?, quiet?, onEnd?, onProgress? }
   *  up:   local (yerel dosya, diyalogdan) -> remote (doğrulanmış uzak hedef yolu; aynı klasörde geçici dosya + yeniden adlandırma)
   *  down: remote (doğrulanmış gerçek uzak yol) -> local (kayıt diyaloğundan; '.nova-part' + yeniden adlandırma)
   *  fp: bağlantının sunucu parmak izi (sürdürmede aynı olmalı). quiet: klasör işinin alt aktarımı (arayüze ayrı olay gitmez).
   * Dönüş: { ok:true, id } | { ok:false, error }
   */
  function start(opts) {
    if (!opts || (opts.dir !== 'up' && opts.dir !== 'down') || !opts.sftp || typeof opts.local !== 'string' || typeof opts.remote !== 'string') return { ok: false, error: 'invalid' };
    const total = Number(opts.total);
    if (!Number.isFinite(total) || total < 0) return { ok: false, error: 'invalid' };
    if (total > MAX_BYTES) return { ok: false, error: 'too-big' };
    if (active() >= maxActive) return { ok: false, error: 'too-many' };
    const t = {
      id: crypto.randomBytes(6).toString('hex'), hostId: opts.hostId, wc: opts.wc, dir: opts.dir, local: opts.local, remote: opts.remote,
      name: String(opts.name || baseName(opts.dir === 'up' ? opts.local : opts.remote)).slice(0, 255), done: 0, total, state: 'running', last: 0, streams: [], tmp: '',
      fp: typeof opts.fp === 'string' ? opts.fp : '', mtime: Number.isFinite(opts.mtime) ? opts.mtime : 0, quiet: opts.quiet === true,
      onEnd: typeof opts.onEnd === 'function' ? opts.onEnd : null, onProgress: typeof opts.onProgress === 'function' ? opts.onProgress : null, resumable: false
    };
    t.tmp = t.dir === 'up' ? path.posix.join(path.posix.dirname(opts.remote), `${tmpPrefix}${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`) : opts.local + PART;
    items.set(t.id, t);
    order.push(t.id);
    t.resumable = !t.quiet && t.total > 0;
    run(t, opts.sftp, 0);
    return { ok: true, id: t.id };
  }

  /**
   * Kesilen aktarımı kaldığı yerden sürdürür (yalnız 'interrupted'/'error' + resumable kayıtlar).
   * opts: { sftp, fp }  fp = ŞİMDİKİ bağlantının sunucu parmak izi; kayıttakiyle aynı DEĞİLSE ASLA sürdürülmez ('fingerprint-changed').
   * Doğrulama: kaynağın boyutu/zamanı (yükleme: yerel dosya; indirme: uzak dosya boyutu) değişmediyse ve yarım dosyanın ÖNEKİ (sha256) iki uçta aynıysa devam; değilse 'resume-mismatch' (yarım dosya silinir, baştan başlatılabilir).
   * Dönüş: Promise<{ ok:true, offset } | { ok:false, error }>
   */
  async function resume(id, opts) {
    const t = typeof id === 'string' ? items.get(id) : null;
    if (!t || !opts || !opts.sftp || (t.state !== 'interrupted' && t.state !== 'error') || !t.resumable) return { ok: false, error: 'not-resumable' };
    if (!t.fp || typeof opts.fp !== 'string' || t.fp !== opts.fp) return { ok: false, error: 'fingerprint-changed' }; // parmak izi değiştiyse ya da bilinmiyorsa asla
    if (active() >= maxActive) return { ok: false, error: 'too-many' };
    const sftp = opts.sftp;
    const statP = (p) => new Promise((resolve) => { try { sftp.stat(p, (e, st) => resolve(e ? null : st)); } catch { resolve(null); } });
    t.state = 'running'; t.error = ''; t.last = 0; t.streams = [];
    const bail = (error) => {
      if (t.state === 'running') { t.state = 'error'; t.error = error; }
      emit(t, true);
      return { ok: false, error };
    };
    const reset = async () => { // eşleşmeyen yarım dosya silinir; baştan başlatma kullanıcıya bırakılır
      t.resumable = false;
      if (t.dir === 'down') rmQuiet(() => fs.unlinkSync(t.tmp)); else await new Promise((r) => { try { sftp.unlink(t.tmp, () => r()); } catch { r(); } });
    };
    try {
      let offset = 0;
      if (t.dir === 'up') {
        const st = fs.statSync(t.local);
        if (!st.isFile() || st.size !== t.total || (t.mtime && Math.floor(st.mtimeMs) !== Math.floor(t.mtime))) { await reset(); return bail('resume-mismatch'); }
        const rst = await statP(t.tmp);
        if (rst && rst.size > 0) {
          if (rst.size > t.total) { await reset(); return bail('resume-mismatch'); }
          const n = rst.size;
          const [a, b] = await Promise.all([hashRange(t, () => fs.createReadStream(t.local, { start: 0, end: n - 1 })), hashRange(t, () => sftp.createReadStream(t.tmp, { start: 0, end: n - 1 }))]);
          if (t.state !== 'running') return { ok: false, error: 'cancelled' };
          if (a !== b) { await reset(); return bail('resume-mismatch'); }
          offset = n;
        } else if (rst) { await reset(); t.resumable = true; }
      } else {
        const rst = await statP(t.remote);
        if (!rst || rst.size !== t.total) { await reset(); return bail('resume-mismatch'); }
        let n = 0;
        try { n = fs.statSync(t.tmp).size; } catch { n = 0; }
        if (n > t.total) { await reset(); return bail('resume-mismatch'); }
        if (n > 0) {
          const [a, b] = await Promise.all([hashRange(t, () => fs.createReadStream(t.tmp, { start: 0, end: n - 1 })), hashRange(t, () => sftp.createReadStream(t.remote, { start: 0, end: n - 1 }))]);
          if (t.state !== 'running') return { ok: false, error: 'cancelled' };
          if (a !== b) { await reset(); return bail('resume-mismatch'); }
        }
        offset = n;
      }
      if (t.state !== 'running') return { ok: false, error: 'cancelled' };
      if (offset >= t.total && t.total > 0) { // yarım dosya zaten tam: yalnız son adım
        t.done = t.total; t.sftp = sftp;
        const fin = t.dir === 'up' ? new Promise((resolve, reject) => sftp.rename(t.tmp, t.remote, (e) => (e ? reject(e) : resolve()))) : fs.promises.rename(t.tmp, t.local);
        await fin; finish(t, 'done'); return { ok: true, offset };
      }
      run(t, sftp, offset);
      return { ok: true, offset };
    } catch {
      return bail('transfer-failed');
    }
  }

  function cancel(id, sftp) {
    const t = typeof id === 'string' ? items.get(id) : null;
    if (!t || (t.state !== 'running' && t.state !== 'interrupted' && !(t.state === 'error' && t.resumable))) return false;
    const wasRunning = t.state === 'running';
    if (!wasRunning) { t.state = 'running'; } // finish() yalnız çalışanı bitirir
    finish(t, 'cancelled');
    for (const s of t.streams) { try { s.destroy(); } catch { /* kapalı */ } }
    if (sftp) t.sftp = sftp;
    if (t.cleanup) setTimeout(t.cleanup, 0); // akışlar kapandıktan sonra geçici dosyayı sil
    return true;
  }

  // Bağlantı koptu (kullanıcı kapatmadı): sürdürülebilir aktarımlar 'interrupted' olur, geçici dosyalar KALIR; diğerleri iptal.
  function interruptForHost(hostId) {
    for (const t of [...items.values()]) {
      if (t.hostId !== hostId || t.state !== 'running') continue;
      if (!t.resumable) { cancel(t.id); continue; }
      t.state = 'interrupted'; t.error = 'interrupted';
      for (const s of t.streams) { try { s.destroy(); } catch { /* kapalı */ } }
      emit(t, true);
      if (t.onEnd) { const f = t.onEnd; t.onEnd = null; try { f('interrupted'); } catch { /* işlev */ } }
    }
  }
  const cancelForHost = (hostId) => { for (const t of [...items.values()]) if (t.hostId === hostId) cancel(t.id); };
  const cancelAll = () => { for (const t of [...items.values()]) cancel(t.id); };
  const list = () => order.map((id) => items.get(id)).filter((t) => t && !t.quiet).map(view);

  return { start, resume, cancel, cancelForHost, interruptForHost, cancelAll, list, get: (id) => items.get(id) };
}

module.exports = { createTransfers, safeRemoteName, MAX_BYTES, PART };
