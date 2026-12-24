// Git çalışma ağaçları (worktree): `git worktree list --porcelain` ayrıştırma ve yol doğrulama. Saf işlevler; git çalıştırmaz, dosya yazmaz.
// Kural: docs/brain/actions/git-github.md. IPC kapıları git.cjs içindedir (guard + branchOk); bu dosya yalnız ayrıştırır ve yol denetler.
const path = require('path');

const MAX_PATH = 500;

/** `git worktree list --porcelain` çıktısı → [{ path, head, branch, detached, bare, locked, prunable, isMain }]. İlk kayıt ana çalışma ağacıdır. */
function parseWorktrees(out) {
  const list = [];
  let cur = null;
  const flush = () => { if (cur && cur.path) list.push(cur); cur = null; };
  for (const raw of String(out || '').split('\n')) {
    const line = raw.replace(/\r$/, '');
    if (line === '') { flush(); continue; }
    const sp = line.indexOf(' ');
    const key = sp < 0 ? line : line.slice(0, sp);
    const val = sp < 0 ? '' : line.slice(sp + 1);
    if (key === 'worktree') { flush(); cur = { path: val, head: '', branch: '', detached: false, bare: false, locked: false, prunable: false, isMain: false }; continue; }
    if (!cur) continue;
    if (key === 'HEAD') cur.head = val.slice(0, 7);
    else if (key === 'branch') cur.branch = val.replace(/^refs\/heads\//, '');
    else if (key === 'detached') cur.detached = true;
    else if (key === 'bare') cur.bare = true;
    else if (key === 'locked') cur.locked = true;
    else if (key === 'prunable') cur.prunable = true;
  }
  flush();
  if (list.length) list[0].isMain = true;
  return list;
}

/** Yeni çalışma ağacı klasörü: mutlak, NUL/`..` yok, makul uzunlukta, `.git` içinde değil. */
function validNewDir(dir) {
  if (typeof dir !== 'string' || !dir || dir.length > MAX_PATH || dir.includes('\0')) return false;
  if (!path.isAbsolute(dir)) return false;
  const segs = dir.split(/[\\/]+/);
  if (segs.includes('..') || segs.includes('.git')) return false;
  return true;
}

const norm = (p) => path.resolve(String(p)).replace(/[\\/]+$/, '');
const same = (a, b) => (process.platform === 'win32' || process.platform === 'darwin' ? norm(a).toLowerCase() === norm(b).toLowerCase() : norm(a) === norm(b));

/** Kaldırılacak yol listede var mı ve ana ağaç/kilitli değil mi → { ok, reason }. */
function removable(list, dir) {
  if (typeof dir !== 'string' || !dir || dir.includes('\0')) return { ok: false, reason: 'invalid-worktree' };
  const hit = list.find((w) => same(w.path, dir));
  if (!hit) return { ok: false, reason: 'invalid-worktree' };
  if (hit.isMain) return { ok: false, reason: 'main-worktree' };
  if (hit.locked) return { ok: false, reason: 'locked-worktree' };
  return { ok: true, path: hit.path };
}

module.exports = { parseWorktrees, validNewDir, removable, same, MAX_PATH };
