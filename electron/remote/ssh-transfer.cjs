'use strict';
// SFTP dosya aktarımı (yükleme/indirme): ana süreçte akışlı, ilerleme olayı + iptal. Electron'dan bağımsız (sahte sftp ile test edilir: scripts/tests/ssh-transfer.test.cjs).
// Güvenlik (ayrıntı: docs/brain/actions/remote-ssh.md):
//  • Yol yetkisi çağıranda (ssh.cjs authorize + realpath) verilir; bu modül yalnız hazır, doğrulanmış yolları taşır.
//  • Yerel yol yalnız ana sürecin diyaloğundan gelir (renderer yol veremez). Renderer'a yalnız dosya ADI, bayt sayıları ve hata KODU gider.
//  • Hedef dosyaya doğrudan yazılmaz: önce aynı klasörde geçici dosya, bitince yeniden adlandırma; iptal/hata/kopmada geçici dosya silinir.
//  • Kimlik bilgisi bu modüle girmez, hiçbir şey diske günlük olarak yazılmaz.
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

  const view = (t) => ({ id: t.id, dir: t.dir, name: t.name, done: t.done, total: t.total, state: t.state, ...(t.error ? { error: t.error } : {}) });
  const emit = (t, force) => {
    const now = Date.now();
    if (!force && now - t.last < EMIT_MS) return;
    t.last = now;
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
  };
  const rmQuiet = (fn) => { try { fn(); } catch { /* yok */ } };

  /**
   * Aktarımı başlatır. opts: { hostId, wc, sftp, dir:'up'|'down', local, remote, name, total }
   *  up:   local (yerel dosya, diyalogdan) -> remote (doğrulanmış uzak hedef yolu; aynı klasörde geçici dosya + yeniden adlandırma)
   *  down: remote (doğrulanmış gerçek uzak yol) -> local (kayıt diyaloğundan; '.nova-part' + yeniden adlandırma)
   * Dönüş: { ok:true, id } | { ok:false, error }
   */
  function start(opts) {
    if (!opts || (opts.dir !== 'up' && opts.dir !== 'down') || !opts.sftp || typeof opts.local !== 'string' || typeof opts.remote !== 'string') return { ok: false, error: 'invalid' };
    const total = Number(opts.total);
    if (!Number.isFinite(total) || total < 0) return { ok: false, error: 'invalid' };
    if (total > MAX_BYTES) return { ok: false, error: 'too-big' };
    if (active() >= maxActive) return { ok: false, error: 'too-many' };
    const t = { id: crypto.randomBytes(6).toString('hex'), hostId: opts.hostId, wc: opts.wc, dir: opts.dir, name: String(opts.name || baseName(opts.dir === 'up' ? opts.local : opts.remote)).slice(0, 255), done: 0, total, state: 'running', last: 0, streams: [], tmp: '' };
    items.set(t.id, t);
    order.push(t.id);
    const sftp = opts.sftp;
    let rs; let ws;
    let finalize;
    try {
      if (t.dir === 'up') {
        t.tmp = path.posix.join(path.posix.dirname(opts.remote), `${tmpPrefix}${Date.now().toString(36)}-${crypto.randomBytes(3).toString('hex')}`);
        rs = fs.createReadStream(opts.local);
        ws = sftp.createWriteStream(t.tmp, { flags: 'wx', mode: 0o644 });
        finalize = () => new Promise((resolve, reject) => {
          const done = (e) => (e ? reject(e) : resolve());
          const plain = () => sftp.rename(t.tmp, opts.remote, done);
          if (typeof sftp.ext_openssh_rename !== 'function') return plain();
          try { sftp.ext_openssh_rename(t.tmp, opts.remote, (e) => (e ? plain() : done())); } catch { plain(); } // sunucu uzantıyı desteklemiyorsa düz yeniden adlandırma
        });
      } else {
        t.tmp = opts.local + PART;
        rs = sftp.createReadStream(opts.remote);
        ws = fs.createWriteStream(t.tmp, { flags: 'w', mode: 0o600 });
        finalize = () => fs.promises.rename(t.tmp, opts.local);
      }
    } catch {
      finish(t, 'error', 'open-failed');
      return { ok: true, id: t.id };
    }
    t.streams = [rs, ws];
    rs.on('data', (c) => { t.done += c.length; emit(t, false); });
    emit(t, true);
    pipeline(rs, ws, (err) => {
      if (t.state !== 'running') return cleanup(); // iptal edilmiş
      if (err) { cleanup(); return finish(t, 'error', 'transfer-failed'); }
      finalize().then(() => finish(t, 'done')).catch(() => { cleanup(); finish(t, 'error', 'finalize-failed'); });
    });
    function cleanup() {
      if (t.dir === 'down') rmQuiet(() => fs.unlinkSync(t.tmp));
      else if (t.tmp) { try { sftp.unlink(t.tmp, () => {}); } catch { /* bağlantı yok */ } }
    }
    t.cleanup = cleanup;
    return { ok: true, id: t.id };
  }

  function cancel(id) {
    const t = typeof id === 'string' ? items.get(id) : null;
    if (!t || t.state !== 'running') return false;
    finish(t, 'cancelled');
    for (const s of t.streams) { try { s.destroy(); } catch { /* kapalı */ } }
    if (t.cleanup) setTimeout(t.cleanup, 0); // akışlar kapandıktan sonra geçici dosyayı sil
    return true;
  }
  const cancelForHost = (hostId) => { for (const t of [...items.values()]) if (t.hostId === hostId) cancel(t.id); };
  const cancelAll = () => { for (const t of [...items.values()]) cancel(t.id); };
  const list = () => order.map((id) => items.get(id)).filter(Boolean).map(view);

  return { start, cancel, cancelForHost, cancelAll, list };
}

module.exports = { createTransfers, safeRemoteName, MAX_BYTES, PART };
