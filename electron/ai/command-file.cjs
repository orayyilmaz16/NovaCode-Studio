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

/** `.nova/commands` klasörünü (yalnız gerçek, kök içinde) çözer; yoksa ya da güvensizse null. Sembolik bağ/dosya reddedilir. */
function commandsDir(root) {
  if (!root || typeof root !== 'string') return null;
  try {
    const nova = path.join(root, '.nova');
    const dir = path.join(nova, 'commands');
    if (!isPlainDir(nova) || !isPlainDir(dir)) return null;
    const rel = path.relative(fs.realpathSync(root), fs.realpathSync(dir));
    if (rel.startsWith('..') || path.isAbsolute(rel)) return null;
    return dir;
  } catch { return null; }
}

const LIST_NAME_RE = /^[\w-]{1,40}\.md$/;
const MAX_LIST = 50;

/**
 * Komut yöneticisi listesi: yalnız düz dosyalar (sembolik bağ/aygıt atlanır), en çok 50, her biri en çok MAX_TEXT karakter.
 * `editable` = yazıcının kabul ettiği ad biçimi (küçük harf/rakam/tire/alt çizgi, yerleşik ad değil); değilse yalnız silinebilir.
 * @returns {{ name: string, text: string, editable: boolean, bytes: number }[]}
 */
function listCommandFiles(req) {
  const dir = commandsDir(req && req.root);
  if (!dir) return [];
  const out = [];
  try {
    for (const f of fs.readdirSync(dir).sort()) {
      if (out.length >= MAX_LIST) break;
      if (!LIST_NAME_RE.test(f)) continue;
      const file = path.join(dir, f);
      let st;
      try { st = fs.lstatSync(file); } catch { continue; }
      if (!st.isFile() || st.isSymbolicLink() || st.size > MAX_TEXT * 4) continue;
      let text = '';
      try { text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').trim().slice(0, MAX_TEXT); } catch { continue; }
      const name = f.slice(0, -3);
      out.push({ name, text, editable: NAME_RE.test(name) && !RESERVED.has(name), bytes: st.size });
    }
  } catch { /* klasör okunamadı */ }
  return out;
}

/**
 * Komut dosyasını siler (geri alınamaz; onay renderer'da alınır). Yalnız güvenilen klasör; ad liste biçimine uymalı; hedef gerçek dosya olmalı.
 * @returns {{ success: true, rel: string } | { success: false, error: string }}
 */
function deleteCommandFile(req) {
  const root = req && req.root;
  if (!root || typeof root !== 'string') return { success: false, error: 'no-workspace' };
  if (!req.trusted) return { success: false, error: 'untrusted' };
  const name = typeof req.name === 'string' ? req.name : '';
  if (!LIST_NAME_RE.test(`${name}.md`) || name.length > 37) return { success: false, error: 'bad-name' };
  const dir = commandsDir(root);
  if (!dir) return { success: false, error: 'bad-dir' };
  const target = path.join(dir, `${name}.md`);
  try {
    const st = fs.lstatSync(target);
    if (st.isSymbolicLink() || !st.isFile()) return { success: false, error: 'bad-target' };
    fs.unlinkSync(target);
    return { success: true, rel: `.nova/commands/${name}.md` };
  } catch (e) {
    return { success: false, error: e && e.code === 'ENOENT' ? 'not-found' : 'write-failed' };
  }
}

module.exports = { writeCommandFile, listCommandFiles, deleteCommandFile, NAME_RE, RESERVED, MAX_TEXT };
