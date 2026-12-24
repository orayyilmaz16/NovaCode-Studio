// Çalışma alanı ayarı: <kök>/.nova/settings.json (renderer yol vermez; ana süreç yazar/okur). Yalnız açık ve GÜVENİLEN klasör.
// Dosya "yalnız fark" biçimindedir ({ app, kind: 'settings-diff', version, values }); değerler ilkel olmalı. Burada yalnız BİÇİM ve BOYUT
// doğrulanır; şema doğrulaması ve rıza/kimlik/sunucu/anahtar/komut ayarlarının süzülmesi renderer tarafındadır (src/services/workspaceSettings.ts),
// hem yazarken hem okurken. `.nova` gerçek klasör olmalı (sembolik bağ reddedilir), hedef sembolik bağsa yazılmaz/okunmaz,
// yazma atomiktir (geçici dosya + yeniden adlandırma). Veri yerel diskte kalır, ağa gitmez. Test: scripts/tests/workspace-settings.test.cjs
const fs = require('fs');
const path = require('path');

const MAX_BYTES = 64 * 1024;
const MAX_KEYS = 200;
const KEY_RE = /^[A-Za-z][A-Za-z0-9_]{0,63}$/;
const FILE = 'settings.json';

const isPlainDir = (p) => { try { const st = fs.lstatSync(p); return st.isDirectory() && !st.isSymbolicLink(); } catch { return null; } };

/** Metin geçerli bir fark dosyası mı (JSON, doğru tür, ilkel değerler, makul boyut)? Geçerliyse yeniden biçimlendirilmiş metin döner. */
function normalize(text) {
  if (typeof text !== 'string' || !text || Buffer.byteLength(text, 'utf8') > MAX_BYTES || text.includes('\u0000')) return null;
  let j;
  try { j = JSON.parse(text.replace(/^\uFEFF/, '')); } catch { return null; }
  if (!j || typeof j !== 'object' || Array.isArray(j) || j.kind !== 'settings-diff') return null;
  const v = j.values;
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  const keys = Object.keys(v);
  if (keys.length > MAX_KEYS) return null;
  const values = {};
  for (const k of keys) {
    if (!KEY_RE.test(k)) return null;
    const x = v[k];
    if (typeof x === 'string' ? x.length > 500 : !(typeof x === 'boolean' || (typeof x === 'number' && Number.isFinite(x)))) return null;
    values[k] = x;
  }
  return JSON.stringify({ app: 'novacode-studio', kind: 'settings-diff', version: 1, values }, null, 2) + '\n';
}

function novaDir(root, create) {
  const dir = path.join(root, '.nova');
  const st = isPlainDir(dir);
  if (st === null) { if (!create) return null; fs.mkdirSync(dir); } else if (!st) return false;
  const rel = path.relative(fs.realpathSync(root), fs.realpathSync(dir));
  return rel.startsWith('..') || path.isAbsolute(rel) ? false : dir;
}

/** @returns {{ success: true, rel: string, overwritten: boolean } | { success: false, error: string }} */
function writeWorkspaceSettings(req) {
  const root = req && req.root;
  if (!root || typeof root !== 'string') return { success: false, error: 'no-workspace' };
  if (!req.trusted) return { success: false, error: 'untrusted' };
  const body = normalize(req.text);
  if (!body) return { success: false, error: 'bad-text' };
  try {
    const dir = novaDir(root, true);
    if (!dir) return { success: false, error: 'bad-dir' };
    const target = path.join(dir, FILE);
    let exists = false;
    try {
      const st = fs.lstatSync(target);
      if (st.isSymbolicLink() || !st.isFile()) return { success: false, error: 'bad-target' };
      exists = true;
    } catch { /* yok */ }
    if (exists && req.overwrite !== true) return { success: false, error: 'exists' };
    const tmp = path.join(dir, `.${FILE}.${process.pid}.tmp`);
    fs.writeFileSync(tmp, body, { encoding: 'utf8', flag: 'w' });
    try { fs.renameSync(tmp, target); } catch (e) { try { fs.rmSync(tmp, { force: true }); } catch { /* temizlik */ } throw e; }
    return { success: true, rel: `.nova/${FILE}`, overwritten: exists };
  } catch {
    return { success: false, error: 'write-failed' };
  }
}

/** @returns {{ success: true, exists: false } | { success: true, exists: true, text: string } | { success: false, error: string }} */
function readWorkspaceSettings(req) {
  const root = req && req.root;
  if (!root || typeof root !== 'string') return { success: false, error: 'no-workspace' };
  if (!req.trusted) return { success: false, error: 'untrusted' };
  try {
    const dir = novaDir(root, false);
    if (dir === null) return { success: true, exists: false };
    if (!dir) return { success: false, error: 'bad-dir' };
    const target = path.join(dir, FILE);
    let st;
    try { st = fs.lstatSync(target); } catch { return { success: true, exists: false }; }
    if (st.isSymbolicLink() || !st.isFile() || st.size > MAX_BYTES) return { success: false, error: 'bad-target' };
    const text = normalize(fs.readFileSync(target, 'utf8'));
    return text ? { success: true, exists: true, text } : { success: false, error: 'bad-text' };
  } catch {
    return { success: false, error: 'read-failed' };
  }
}

module.exports = { writeWorkspaceSettings, readWorkspaceSettings, normalize, MAX_BYTES };
