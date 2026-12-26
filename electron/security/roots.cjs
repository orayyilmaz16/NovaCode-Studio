'use strict';
// Çoklu klasör çalışma alanı (G69): ana klasöre EK kökler. Ek kök yalnız ana süreçte, kullanıcının klasör seçme penceresinden gelen (renderer yol veremez),
// açık onayla eklenir ve GÜVENİLİR olmalıdır. Yol doğrulaması (createGuards) kök kümesine genişler: bir yol ana kökün YA DA bir ek kökün içindeyse geçerlidir.
// Reddedilen kökler: dosya sistemi kökü/sürücü, ev klasörü ve üstleri, ana kökü içeren ya da başka bir kökün içindeki/içeren klasörler. En çok MAX_EXTRA ek kök.
// Kalıcılık: userData/workspace-roots.json (ana kök karmasıyla); yüklenirken her kök yeniden doğrulanır (var mı, klasör mü, hâlâ güvenilir mi).
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { isValidPath, realpathNearest, relInside } = require('./paths.cjs');

const MAX_EXTRA = 8;
const keyOf = (primary) => crypto.createHash('sha1').update(String(primary).toLowerCase()).digest('hex').slice(0, 16);

function create({ dataFile, isTrusted = () => false, fsImpl = fs }) {
  let primary = '';
  let extras = [];
  const real = (p) => { try { return fsImpl.realpathSync(p); } catch { return null; } };
  const isDir = (p) => { try { return fsImpl.statSync(p).isDirectory(); } catch { return false; } };
  const inside = (root, target) => relInside(root, target, true);
  const read = () => { try { return JSON.parse(fsImpl.readFileSync(dataFile, 'utf8')) || {}; } catch { return {}; } };
  const persist = () => {
    if (!primary) return;
    try { const all = read(); all[keyOf(primary)] = extras.slice(); fsImpl.mkdirSync(path.dirname(dataFile), { recursive: true }); fsImpl.writeFileSync(dataFile, JSON.stringify(all)); } catch { /* yazılamadı */ }
  };

  /** Ek kök olarak eklenebilir mi? { ok, path(real) } ya da { ok:false, reason }. */
  function check(dir) {
    if (!primary) return { ok: false, reason: 'no-primary' };
    if (!isValidPath(dir) || !path.isAbsolute(dir)) return { ok: false, reason: 'invalid' };
    const r = real(dir);
    if (!r || !isDir(r)) return { ok: false, reason: 'not-a-folder' };
    if (path.parse(r).root === r) return { ok: false, reason: 'too-broad' };
    const home = real(os.homedir());
    if (home && inside(r, home)) return { ok: false, reason: 'too-broad' }; // ev klasörü ve üstleri
    const p = real(primary);
    if (!p) return { ok: false, reason: 'no-primary' };
    if (inside(r, p)) return { ok: false, reason: 'contains-primary' }; // ana kökün kendisi/üstü
    if (inside(p, r)) return { ok: false, reason: 'inside-primary' };
    for (const e of extras) { if (inside(e, r)) return { ok: false, reason: 'already' }; if (inside(r, e)) return { ok: false, reason: 'contains-root' }; }
    if (extras.length >= MAX_EXTRA) return { ok: false, reason: 'too-many' };
    return { ok: true, path: r };
  }
  function add(dir, { trust } = {}) {
    const c = check(dir);
    if (!c.ok) return c;
    if (!isTrusted(c.path)) { if (typeof trust === 'function' && trust(c.path) && isTrusted(c.path)) { /* güven verildi */ } else return { ok: false, reason: 'untrusted' }; }
    extras.push(c.path); persist();
    return { ok: true, path: c.path };
  }
  function remove(dir) {
    const i = extras.findIndex((e) => (process.platform === 'win32' ? e.toLowerCase() === String(dir).toLowerCase() : e === dir));
    if (i < 0) return { ok: false, reason: 'unknown' };
    extras.splice(i, 1); persist();
    return { ok: true };
  }
  function setPrimary(root) {
    primary = root || '';
    extras = [];
    if (!primary) return;
    const saved = Array.isArray(read()[keyOf(primary)]) ? read()[keyOf(primary)] : [];
    for (const d of saved.slice(0, MAX_EXTRA)) { const c = check(d); if (c.ok && isTrusted(c.path)) extras.push(c.path); } // güveni kalkmış/silinmiş kök sessizce düşer
    if (extras.length !== saved.length) persist();
  }
  /** Yolu içeren kök (ana ya da ek; gerçek yol), yoksa ''. */
  function ownerOf(p) {
    if (!isValidPath(p)) return '';
    const t = realpathNearest(p, true, fsImpl);
    if (!t) return '';
    for (const r of [primary && real(primary), ...extras.map(real)]) if (r && inside(r, t)) return r;
    return '';
  }
  return { check, add, remove, setPrimary, ownerOf, list: () => extras.slice(), primary: () => primary, MAX_EXTRA };
}

module.exports = { create, MAX_EXTRA };
