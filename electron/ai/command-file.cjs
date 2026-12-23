// Şablonu çalışma klasörüne komut dosyası olarak yazar: <kök>/.nova/commands/<ad>.md (ana süreç yazar, renderer yol vermez).
// Güvenlik: yalnız açık ve GÜVENİLEN klasör; ad katı biçimde (küçük harf/rakam/tire, yerleşik komut adları yasak); metin boyutu sınırlı;
// `.nova` ve `commands` gerçek klasör olmalı (sembolik bağ/dosya reddedilir), hedef sembolik bağsa yazılmaz; var olan dosyanın üzerine
// yalnız açık `overwrite: true` ile yazılır (önce atomik geçici dosya + yeniden adlandırma). Veri yerel diskte kalır, ağa gitmez.
// Test: scripts/tests/command-file.test.cjs
const fs = require('fs');
const path = require('path');

const NAME_RE = /^[a-z0-9][a-z0-9_-]{0,31}$/;
const RESERVED = new Set(['new', 'ask', 'agent', 'test']);
const MAX_TEXT = 8000;

const isPlainDir = (p) => { try { const st = fs.lstatSync(p); return st.isDirectory() && !st.isSymbolicLink(); } catch { return null; } };

/**
 * @param {{ root: string|null|undefined, trusted: boolean, name: unknown, text: unknown, overwrite?: unknown }} req
 * @returns {{ success: true, rel: string, overwritten: boolean } | { success: false, error: string }}
 */
function writeCommandFile(req) {
  const root = req && req.root;
  if (!root || typeof root !== 'string') return { success: false, error: 'no-workspace' };
  if (!req.trusted) return { success: false, error: 'untrusted' };
  const name = typeof req.name === 'string' ? req.name : '';
  if (!NAME_RE.test(name) || RESERVED.has(name)) return { success: false, error: 'bad-name' };
  const raw = typeof req.text === 'string' ? req.text : '';
  const text = raw.replace(/\r\n/g, '\n').trim();
  if (!text || text.length > MAX_TEXT || text.includes('\u0000')) return { success: false, error: 'bad-text' };
  const overwrite = req.overwrite === true;
  try {
    let dir = root;
    for (const seg of ['.nova', 'commands']) {
      dir = path.join(dir, seg);
      const st = isPlainDir(dir);
      if (st === null) fs.mkdirSync(dir);
      else if (!st) return { success: false, error: 'bad-dir' };
    }
    const real = fs.realpathSync(dir);
    const rootReal = fs.realpathSync(root);
    const rel = path.relative(rootReal, real);
    if (rel.startsWith('..') || path.isAbsolute(rel)) return { success: false, error: 'bad-dir' };
    const target = path.join(dir, `${name}.md`);
    let exists = false;
    try {
      const st = fs.lstatSync(target);
      if (st.isSymbolicLink() || !st.isFile()) return { success: false, error: 'bad-target' };
      exists = true;
    } catch { /* yok */ }
    if (exists && !overwrite) return { success: false, error: 'exists' };
    const body = `${text}\n`;
    if (!exists) fs.writeFileSync(target, body, { encoding: 'utf8', flag: 'wx' });
    else {
      const tmp = path.join(dir, `.${name}.md.${process.pid}.tmp`);
      fs.writeFileSync(tmp, body, { encoding: 'utf8', flag: 'w' });
      try { fs.renameSync(tmp, target); } catch (e) { try { fs.rmSync(tmp, { force: true }); } catch { /* temizlik */ } throw e; }
    }
    return { success: true, rel: `.nova/commands/${name}.md`, overwritten: exists };
  } catch (e) {
    return { success: false, error: e && e.code === 'EEXIST' ? 'exists' : 'write-failed' };
  }
}

module.exports = { writeCommandFile, NAME_RE, RESERVED, MAX_TEXT };
