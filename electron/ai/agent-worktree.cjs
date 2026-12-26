'use strict';
// Paralel ajan oturumları: her ajan görevi kendi `git worktree`'sinde (G26). Ajan ana çalışma ağacına DOKUNMAZ; bitince değişiklikler ajan dalına commit edilir,
// kullanıcı fark özetini görür ve "birleştir" ya da "at" der. Birleştirme: ana ağaç temiz + sürmekte olan işlem yok + açık onay; çakışmada mevcut çakışma çözücü devralır;
// "birleştirmeyi geri al" yalnız HEAD hâlâ birleştirme sonucuysa ve ağaç temizse ön-birleştirme commit'ine döner (açık onay). Ağaçlar userData altında (depo dışı),
// kayıt `agent-worktrees.json` (yol, dal, taban SHA, etiket ≤60; istem/içerik yok). Test: scripts/tests/agent-worktree.test.cjs
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ID_RE = /^[A-Za-z0-9-]{4,40}$/;
const MAX_ENTRIES = 30;
const DIFF_CAP = 200 * 1024;
const IDENT = ['-c', 'user.name=NovaCode Agent', '-c', 'user.email=agent@novacode.invalid', '-c', 'commit.gpgsign=false'];
const label = (v) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 60);

function createManager({ runGit, dataDir }) {
  const file = path.join(dataDir, 'agent-worktrees.json');
  const load = () => { try { const j = JSON.parse(fs.readFileSync(file, 'utf8')); return Array.isArray(j) ? j.filter((e) => e && ID_RE.test(String(e.id))) : []; } catch { return []; } };
  const save = (list) => { fs.mkdirSync(dataDir, { recursive: true }); fs.writeFileSync(file, JSON.stringify(list.slice(-MAX_ENTRIES))); };
  const find = (id) => load().find((e) => e.id === String(id));
  const upd = (id, patch) => { const l = load(); const e = l.find((x) => x.id === id); if (e) { Object.assign(e, patch); save(l); } return e; };
  const git = (args, cwd) => runGit(args, cwd);

  /** Depo kökü (yalnız yerel git deposu) ve HEAD SHA; değilse null. */
  async function repoInfo(root) {
    const top = await git(['rev-parse', '--show-toplevel'], root);
    const head = await git(['rev-parse', 'HEAD'], root);
    if (!top.success || !head.success) return null;
    return { top: path.resolve(top.stdout.trim()), head: head.stdout.trim() };
  }

  async function create({ root, id, labelText }) {
    if (!root || !ID_RE.test(String(id))) return { ok: false, error: 'invalid' };
    const info = await repoInfo(root);
    if (!info) return { ok: false, error: 'not-git' };
    const same = (a, b) => (process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b);
    if (!same(path.resolve(root), info.top)) return { ok: false, error: 'not-repo-root' };
    const hash = crypto.createHash('sha1').update(info.top).digest('hex').slice(0, 10);
    const dir = path.join(dataDir, 'agent-worktrees', hash, String(id));
    const branch = `nova-agent/${String(id).toLowerCase()}`;
    fs.mkdirSync(path.dirname(dir), { recursive: true });
    const r = await git(['worktree', 'add', '-b', branch, '--', dir, info.head], info.top);
    if (!r.success) return { ok: false, error: 'add-failed' };
    const entry = { id: String(id), repo: info.top, dir, branch, base: info.head, label: label(labelText), createdAt: Date.now(), state: 'running' };
    const l = load().filter((e) => e.id !== entry.id); l.push(entry); save(l);
    return { ok: true, entry };
  }

  /** Görev bitti: ağaçtaki değişiklikler ajan dalına commit edilir (kimlik sabit, imza kapalı); değişiklik yoksa durum 'empty'. */
  async function finish(id) {
    const e = find(id);
    if (!e) return { ok: false, error: 'unknown' };
    await git(['add', '-A'], e.dir);
    const st = await git(['status', '--porcelain'], e.dir);
    if (st.success && st.stdout.trim()) {
      const c = await git([...IDENT, 'commit', '--no-verify', '-m', `agent: ${e.label || e.id}`], e.dir);
      if (!c.success) { upd(e.id, { state: 'error' }); return { ok: false, error: 'commit-failed' }; }
    }
    const n = await git(['diff', '--name-only', `${e.base}..${e.branch}`], e.repo);
    const files = n.success ? n.stdout.split('\n').filter(Boolean) : [];
    upd(e.id, { state: files.length ? 'ready' : 'empty' });
    return { ok: true, files: files.length };
  }

  async function list() {
    const out = [];
    for (const e of load()) {
      const exists = fs.existsSync(e.dir);
      let files = 0;
      if (exists && (e.state === 'ready' || e.state === 'merged')) { const n = await git(['diff', '--name-only', `${e.base}..${e.branch}`], e.repo); files = n.success ? n.stdout.split('\n').filter(Boolean).length : 0; }
      out.push({ id: e.id, label: e.label, branch: e.branch, state: exists || e.state === 'merged' ? e.state : 'gone', files, createdAt: e.createdAt, repo: path.basename(e.repo) });
    }
    return out;
  }

  /** Fark: dosya listesi + kısa istatistik + (kırpılmış) fark metni. `scrub` sır maskesi. */
  async function preview(id, scrub = (s) => s) {
    const e = find(id);
    if (!e) return { ok: false, error: 'unknown' };
    const stat = await git(['diff', '--stat', `${e.base}..${e.branch}`], e.repo);
    const diff = await git(['diff', '--no-color', `${e.base}..${e.branch}`], e.repo);
    if (!stat.success || !diff.success) return { ok: false, error: 'failed' };
    return { ok: true, stat: scrub(stat.stdout).slice(0, 4000), diff: scrub(diff.stdout).slice(0, DIFF_CAP), truncated: diff.stdout.length > DIFF_CAP };
  }

  async function mainState(repo) {
    const dirty = (await git(['status', '--porcelain', '--untracked-files=no'], repo)).stdout.trim() !== '';
    let busy = false;
    for (const n of ['rebase-merge', 'rebase-apply', 'MERGE_HEAD', 'CHERRY_PICK_HEAD', 'REVERT_HEAD']) {
      const p = (await git(['rev-parse', '--git-path', n], repo)).stdout.trim();
      if (p && fs.existsSync(path.resolve(repo, p))) { busy = true; break; }
    }
    return { dirty, busy };
  }

  /** Birleştir (açık onay gerekir; çağıran doğrular). Çakışmada ana depoda birleştirme durumu kalır → çakışma çözücü. */
  async function merge(id) {
    const e = find(id);
    if (!e || e.state !== 'ready') return { ok: false, error: 'not-ready' };
    const ms = await mainState(e.repo);
    if (ms.dirty) return { ok: false, error: 'main-dirty' };
    if (ms.busy) return { ok: false, error: 'main-busy' };
    const pre = (await git(['rev-parse', 'HEAD'], e.repo)).stdout.trim();
    const m = await git([...IDENT, 'merge', '--no-edit', '--', e.branch], e.repo);
    if (!m.success) {
      if (/CONFLICT|Automatic merge failed/i.test(`${m.stdout}\n${m.stderr}`)) return { ok: false, error: 'merge-conflict' };
      return { ok: false, error: 'merge-failed' };
    }
    const post = (await git(['rev-parse', 'HEAD'], e.repo)).stdout.trim();
    await git(['worktree', 'remove', '--force', '--', e.dir], e.repo);
    upd(e.id, { state: 'merged', pre, post });
    return { ok: true, pre, post };
  }

  /** Birleştirmeyi geri al: yalnız HEAD hâlâ birleştirme sonucuysa ve ağaç temizse ön-birleştirme commit'ine döner. */
  async function undoMerge(id) {
    const e = find(id);
    if (!e || e.state !== 'merged' || !e.pre || !e.post) return { ok: false, error: 'not-merged' };
    const head = (await git(['rev-parse', 'HEAD'], e.repo)).stdout.trim();
    if (head !== e.post) return { ok: false, error: 'head-moved' };
    const ms = await mainState(e.repo);
    if (ms.dirty || ms.busy) return { ok: false, error: 'main-dirty' };
    const r = await git(['reset', '--hard', e.pre], e.repo);
    if (!r.success) return { ok: false, error: 'reset-failed' };
    upd(e.id, { state: 'undone' });
    return { ok: true };
  }

  /** At: ağaç + dal silinir (ajanın kendi geçici çalışması; çağıran onay ister). Birleşmemiş değişiklik kaybolur. */
  async function discard(id) {
    const e = find(id);
    if (!e) return { ok: false, error: 'unknown' };
    if (fs.existsSync(e.dir)) await git(['worktree', 'remove', '--force', '--', e.dir], e.repo);
    await git(['worktree', 'prune'], e.repo);
    if (e.state !== 'merged') await git(['branch', '-D', '--', e.branch], e.repo);
    else await git(['branch', '-d', '--', e.branch], e.repo);
    save(load().filter((x) => x.id !== e.id));
    return { ok: true };
  }

  /** Yarım kalan ağaçların temizliği (açılışta): dizini kaybolmuş kayıt (dal güvenli `-d` ile) ve `maxAgeDays`'ten eski running/error ağaç atılır. ready/merged'a DOKUNULMAZ (kullanıcı kararı bekler). */
  async function sweep(maxAgeDays = 7, now = Date.now()) {
    let removed = 0;
    for (const e of load()) {
      const exists = fs.existsSync(e.dir);
      const old = now - Number(e.createdAt || 0) > maxAgeDays * 86400000;
      if (!exists && e.state !== 'merged') {
        await git(['worktree', 'prune'], e.repo);
        await git(['branch', '-d', '--', e.branch], e.repo); // birleşmemiş işi olan dal korunur (-d reddeder)
        save(load().filter((x) => x.id !== e.id)); removed++;
      } else if (exists && old && (e.state === 'running' || e.state === 'error')) { await discard(e.id); removed++; }
    }
    return removed;
  }

  return { create, finish, list, preview, merge, undoMerge, discard, sweep, _find: find };
}

module.exports = { createManager, ID_RE };
