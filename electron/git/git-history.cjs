// Git geçmişi: süzgeçli/aramalı log, stash yeniden adlandırma ve bisect rehberi (ana süreç). Yalnız YEREL işlemler: GitHub oturumu istemez.
// Tüm komutlar execFile ile argüman dizisidir (kabuk yok). Renderer'dan gelen her değer burada doğrulanır; ham metin hiçbir zaman git seçeneği olarak geçmez
// ("--grep=<metin>" tek argümandır, "-" ile başlayan ref reddedilir). Veri cihazdan çıkmaz.
const gparse = require('./git-parse.cjs');

const MAX_LOG = 200; // tek istekte en çok commit
const MAX_SKIP = 20000; // sayfalamada en çok atlanan commit (arayüz belleği: useGitHistoryPages.HISTORY_MAX ile aynı)
const SHORT_HASH = /^[0-9a-f]{4,40}$/i;

/** Güvenli log: dal/etiket süzgeci (`ref`) ve arama (`query`: mesaj, yazar ya da karma). Salt okunur. */
function createHistory({ runGit, refOk, bad }) {
  const clampN = (v) => Math.max(1, Math.min(MAX_LOG, Number.isInteger(v) ? v : 30));
  const clampSkip = (v) => (Number.isInteger(v) && v > 0 ? Math.min(v, MAX_SKIP) : 0);

  async function log(repoPath, limit, all, skip, opts) {
    const n = clampN(limit);
    const sk = clampSkip(skip);
    const o = opts && typeof opts === 'object' ? opts : {};
    let ref = null;
    if (o.ref !== undefined && o.ref !== null && o.ref !== '') {
      if (!(await refOk(repoPath, o.ref))) return bad('invalid-ref');
      ref = o.ref;
    }
    const scope = ref ? [ref] : all === true ? ['--all'] : [];
    const order = ref || all === true ? ['--topo-order'] : [];
    if (o.query !== undefined && o.query !== null && o.query !== '') {
      const q = gparse.cleanQuery(o.query);
      if (!q) return bad('invalid-query');
      return search(repoPath, q, scope, n, sk);
    }
    const res = await runGit(['log', '-n', String(n), ...(sk ? ['--skip=' + sk] : []), ...scope, ...order, '--shortstat', gparse.LOG_FORMAT, '--'], repoPath);
    if (!res.success) return { success: true, commits: [] }; // henüz commit yok
    return { success: true, commits: gparse.parseLogRecords(res.stdout) };
  }

  // Arama: mesaj + yazar (+ tam/kısa karma) sonuçları birleştirilir; sayfalama birleşik listede yapılır.
  async function search(repoPath, q, scope, n, sk) {
    const take = String(Math.min(MAX_SKIP + MAX_LOG, sk + n));
    const base = ['log', '-n', take, '--fixed-strings', '--regexp-ignore-case'];
    const tail = [...scope, '--shortstat', gparse.LOG_FORMAT, '--'];
    const lists = [];
    for (const flag of [`--grep=${q}`, `--author=${q}`]) {
      const r = await runGit([...base, flag, ...tail], repoPath);
      if (r.success) lists.push(gparse.parseLogRecords(r.stdout));
    }
    if (SHORT_HASH.test(q)) {
      const rp = await runGit(['rev-parse', '--verify', '--quiet', `${q}^{commit}`], repoPath);
      const full = rp.success ? rp.stdout.trim() : '';
      if (SHORT_HASH.test(full)) {
        const r = await runGit(['log', '-n', '1', '--shortstat', gparse.LOG_FORMAT, full, '--'], repoPath);
        if (r.success) lists.push(gparse.parseLogRecords(r.stdout));
      }
    }
    const merged = gparse.mergeSearchResults(lists, sk + n).slice(sk);
    return { success: true, commits: merged, search: true };
  }

  return { log };
}

/** Stash yeniden adlandırma + bisect IPC kanalları. `guard`: yol doğrulamalı yerel kanal sarmalayıcısı. */
function registerLocal({ ipcMain, guard, runGit, refOk, bad, stashRef }) {
  // ---- Stash yeniden adlandır: aynı commit yeni iletiyle yeniden kaydedilir (en üste girer); hata olursa eski ileti geri yazılır ----
  ipcMain.handle('git:stashRename', guard(async (repoPath, index, name) => {
    if (typeof name !== 'string') return bad('invalid-name');
    const ref = stashRef(index);
    const clean = gparse.cleanStashName(name);
    if (!ref) return bad('invalid-stash');
    if (!clean) return bad('invalid-name');
    const sha = await runGit(['rev-parse', '--verify', '--quiet', ref], repoPath);
    const hash = sha.success ? sha.stdout.trim() : '';
    if (!/^[0-9a-f]{40,64}$/.test(hash)) return bad('invalid-stash');
    // Eski ileti: `stash list` satırı (tek kayıtlı rafta `log -g stash@{0}` hata verir)
    const lst = await runGit(['stash', 'list', '--format=%gs'], repoPath);
    const oldMsg = lst.success ? lst.stdout.split('\n')[index] || '' : '';
    const msg = gparse.renamedStashMessage(oldMsg.trim(), clean);
    if (!msg) return bad('invalid-name');
    // Önce düşür, sonra yeni iletiyle ekle (aynı karma en üstteyken `stash store` hiçbir şey yapmaz). Ekleme başarısız olursa eski ileti geri yazılır.
    const dropped = await runGit(['stash', 'drop', ref], repoPath);
    if (!dropped.success) return dropped;
    const stored = await runGit(['stash', 'store', '-m', msg, hash], repoPath);
    if (!stored.success) {
      await runGit(['stash', 'store', '-m', oldMsg.trim() || 'WIP', hash], repoPath);
      return stored;
    }
    return { success: true, stdout: '', stderr: '' };
  }));

  // ---- Bisect: yalnız yerel; çalışma ağacı kirliyse başlamaz ----
  async function state(repoPath) {
    const lg = await runGit(['bisect', 'log'], repoPath);
    const p = lg.success ? gparse.parseBisectLog(lg.stdout) : null;
    if (!p || !p.started) return { success: true, active: false };
    const head = await runGit(['log', '-n', '1', '--pretty=format:%h%x1f%s'], repoPath);
    const [hash, subject] = head.success ? head.stdout.split('\x1f') : ['', ''];
    let left = null;
    let steps = null;
    if (p.good > 0 && p.bad > 0 && !p.first) {
      const gl = await runGit(['for-each-ref', '--format=%(refname)', 'refs/bisect/good-*'], repoPath);
      const goods = gl.success ? gl.stdout.split('\n').map((s) => s.trim()).filter((s) => /^refs\/bisect\/good-[0-9a-f]+$/.test(s)) : [];
      if (goods.length) {
        const rl = await runGit(['rev-list', '--bisect-vars', 'refs/bisect/bad', '--not', ...goods], repoPath);
        if (rl.success) ({ left, steps } = gparse.parseBisectVars(rl.stdout));
      }
    }
    return { success: true, active: true, good: p.good, bad: p.bad, skips: p.skipped, first: p.first ? { hash: p.first.hash.slice(0, 7), subject: p.first.subject } : null, current: { hash: hash || '', subject: (subject || '').slice(0, 200) }, left, steps };
  }
  ipcMain.handle('git:bisectState', guard((repoPath) => state(repoPath)));

  ipcMain.handle('git:bisectStart', guard(async (repoPath, badRef, goodRef) => {
    if (!(await refOk(repoPath, badRef)) || !(await refOk(repoPath, goodRef))) return bad('invalid-ref');
    if ((await state(repoPath)).active) return bad('bisect-active');
    const dirty = await runGit(['status', '--porcelain', '--untracked-files=no'], repoPath);
    if (!dirty.success) return bad('git-failed');
    if (dirty.stdout.trim()) return bad('dirty-tree'); // bisect dosyaları değiştirir: kaydedilmemiş iş kaybolmasın
    const r = await runGit(['bisect', 'start', badRef, goodRef, '--'], repoPath);
    if (!r.success) return r;
    return state(repoPath);
  }));

  ipcMain.handle('git:bisectMark', guard(async (repoPath, kind) => {
    if (typeof kind !== 'string' || !['good', 'bad', 'skip'].includes(kind)) return bad('invalid-kind');
    if (!(await state(repoPath)).active) return bad('bisect-inactive');
    const r = await runGit(['bisect', kind], repoPath);
    if (!r.success) return r;
    return state(repoPath);
  }));

  ipcMain.handle('git:bisectReset', guard(async (repoPath) => {
    if (!(await state(repoPath)).active) return { success: true, active: false };
    const r = await runGit(['bisect', 'reset'], repoPath);
    if (!r.success) return r;
    return { success: true, active: false };
  }));
}

module.exports = { createHistory, registerLocal, MAX_LOG, MAX_SKIP };
