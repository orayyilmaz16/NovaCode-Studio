// Git işlemleri (ana süreç). Tüm komutlar execFile ile argüman dizisi olarak çalışır; kabuk yoktur.
// Yerel işlemler (durum, sahneleme, commit, dal, fark, geçmiş, stash, blame) GitHub oturumu GEREKTİRMEZ (23.12.2026 kurucu kararı).
// Yalnız uzak/kimlik doğrulamalı işlemler (push, pull, fetch, sync, dalı yayınla, etiket gönder) GitHub bağlantısı ister: `remote()` kilidi.
const { ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');
const hunks = require('./git-hunks.cjs');
const lineSel = require('./git-lines.cjs');
const extras = require('./git-extras.cjs');
const conflictsMod = require('./git-conflicts.cjs');
const gparse = require('./git-parse.cjs');
const subm = require('./git-submodules.cjs');
const { SECRET_FILE } = require('../security/secret-files.cjs');
const { parseNumstat } = require('../ai/ai-commit.cjs');

const BRANCH_RE = /^(?!-)(?!.*\.\.)(?!.*\/\/)(?!.*\.lock(\/|$))[A-Za-z0-9._\/-]{1,100}(?<![\/.])$/;
const MAX_PATHS = 500;
const MAX_LINES_PER_HUNK = 400; // satır seçimi arayüzünde bir bloğun gösterilecek en çok satırı

function register({ runGit, github, isValidPath }) {
  const LOCKED = { success: false, stdout: '', stderr: 'github-required' };
  // Yerel kanal: yalnız yol doğrulaması (workspace trust `runGit` içinde `gateGit` ile sürer).
  const guard = (fn) => async (event, repoPath, ...rest) => {
    if (!isValidPath(repoPath)) return { success: false, stdout: '', stderr: 'invalid-path' };
    return fn(repoPath, ...rest);
  };
  // Uzak kanal: `{ auth: true }` ile GitHub kimliği kullanan işlemler; oturum yoksa hiçbir git süreci başlatılmaz.
  const remote = (fn) => async (event, repoPath, ...rest) => {
    if (!github.isConnected()) return LOCKED;
    return guard(fn)(event, repoPath, ...rest);
  };

  // Renderer'dan gelen göreli yolları depo içinde mi diye doğrula (path traversal koruması).
  function safeRelPaths(repoPath, paths) {
    if (!Array.isArray(paths) || paths.length === 0 || paths.length > MAX_PATHS) return null;
    const root = path.resolve(repoPath);
    const out = [];
    for (const p of paths) {
      if (typeof p !== 'string' || !p || p.includes('\0') || p.startsWith('-')) return null;
      const abs = path.resolve(root, p);
      const rel = path.relative(root, abs);
      if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) return null;
      out.push(rel.split(path.sep).join('/'));
    }
    return out;
  }

  // ---- Durum: sahnelenmiş / sahnelenmemiş ayrımı (porcelain v2 + dal başlığı, NUL ayrımlı) ----
  // Tek `git status` dal/yukarı akış/ahead-behind/dosyaları birlikte verir (eskiden 7 süreç; şimdi 3: status, remote, MERGE_HEAD).
  // Aynı depo için eşzamanlı çağrılar tek sonuca birleştirilir (GitPanel yoklaması + izleyici olayları üst üste binmesin).
  const statusInflight = new Map();
  async function readStatus(repoPath) {
    const [statusRes, remoteRes, mergeRes, prefixRes] = await Promise.all([
      runGit(['status', '--porcelain=v2', '--branch', '-z', '--untracked-files=normal'], repoPath, { raw: true }),
      runGit(['remote', 'get-url', 'origin'], repoPath),
      runGit(['rev-parse', '-q', '--verify', 'MERGE_HEAD'], repoPath),
      runGit(['rev-parse', '--show-prefix'], repoPath) // çalışma klasörü depo kökünün alt klasörüyse "alt/klasör/" (yollar depo köküne görelidir)
    ]);
    if (!statusRes.success) return { isRepo: false, changes: [], files: [] }; // depo değil / erişilemiyor

    const files = [];
    let head = '';
    let oid = '';
    let hasUpstream = false;
    let ahead = 0;
    let behind = 0;
    const dot = (c) => (c === '.' || c === ' ' ? '' : c);
    const parts = (statusRes.stdout || '').split('\0');
    for (let i = 0; i < parts.length; i++) {
      const rec = parts[i];
      if (!rec) continue;
      if (rec.startsWith('# ')) {
        const m = /^# (\S+) ?(.*)$/.exec(rec);
        if (!m) continue;
        if (m[1] === 'branch.head') head = m[2];
        else if (m[1] === 'branch.oid') oid = m[2];
        else if (m[1] === 'branch.upstream') hasUpstream = true;
        else if (m[1] === 'branch.ab') {
          const ab = /^\+(\d+) -(\d+)$/.exec(m[2]);
          if (ab) { ahead = Number(ab[1]); behind = Number(ab[2]); }
        }
        continue;
      }
      const type = rec[0];
      if (type === '?') {
        files.push({ path: rec.slice(2), index: '', worktree: 'U', untracked: true, conflict: false });
      } else if (type === '1' || type === '2' || type === 'u') {
        // 1: 8 alan + yol · 2: 9 alan + yol (+ sonraki kayıtta eski yol) · u: 10 alan + yol
        const skip = type === '1' ? 8 : type === '2' ? 9 : 10;
        const f = rec.split(' ');
        if (f.length <= skip) continue;
        const xy = f[1] || '..';
        const file = f.slice(skip).join(' ');
        let orig;
        if (type === '2') orig = parts[++i]; // yeniden adlandırmada eski ad sonraki alandadır
        files.push({ path: file, orig, index: dot(xy[0]), worktree: dot(xy[1]), untracked: false, conflict: type === 'u' });
      }
    }

    const detached = head === '(detached)';
    const hasCommit = oid && oid !== '(initial)';
    return {
      isRepo: true,
      branch: !detached && head && head !== '(unknown)' ? head : hasCommit ? `HEAD@${oid.slice(0, 7)}` : 'main',
      detached,
      ahead,
      behind,
      hasUpstream: hasUpstream && !!head && !detached,
      hasRemote: remoteRes.success,
      merging: mergeRes.success,
      prefix: prefixRes.success ? (prefixRes.stdout || '').trim().replace(/\\/g, '/') : '',
      files,
      // Eski arayüzle uyum: tek liste
      changes: files.map((f) => ({ code: f.untracked ? '??' : `${f.index || ' '}${f.worktree || ' '}`.trim(), file: f.path }))
    };
  }

  ipcMain.handle('git:status', async (_e, repoPath) => {
    if (!isValidPath(repoPath)) return { isRepo: false, changes: [], files: [] };
    const key = path.resolve(repoPath);
    let p = statusInflight.get(key);
    if (!p) {
      p = readStatus(repoPath).finally(() => statusInflight.delete(key));
      statusInflight.set(key, p);
    }
    return p;
  });

  // ---- Sahneleme ----
  // Çakışma çözücü (git-conflicts.cjs): git:conflictList/Read/Resolve/Undo/Continue/Abort kanalları orada kayıtlıdır.
  const conflicts = conflictsMod.register({ ipcMain, runGit, guard, bad: (code) => ({ success: false, stdout: '', stderr: code }), safeRelPaths });

  ipcMain.handle('git:stage', guard(async (repoPath, paths) => {
    const rel = safeRelPaths(repoPath, paths);
    if (!rel) return { success: false, stdout: '', stderr: 'invalid-paths' };
    // Çözülmemiş çakışma işareti kalan dosya sahnelenmez ("çözüldü" diye commit edilmesin)
    if ((await conflicts.markersIn(repoPath, rel)).length > 0) return { success: false, stdout: '', stderr: 'markers-left' };
    return runGit(['add', '--', ...rel], repoPath);
  }));

  ipcMain.handle('git:stageAll', guard(async (repoPath) => runGit(['add', '-A'], repoPath)));

  ipcMain.handle('git:unstage', guard(async (repoPath, paths) => {
    const rel = safeRelPaths(repoPath, paths);
    if (!rel) return { success: false, stdout: '', stderr: 'invalid-paths' };
    // HEAD yoksa (ilk commit öncesi) restore --staged çalışmaz; rm --cached kullan.
    const hasHead = (await runGit(['rev-parse', '--verify', 'HEAD'], repoPath)).success;
    return hasHead
      ? runGit(['restore', '--staged', '--', ...rel], repoPath)
      : runGit(['rm', '--cached', '-r', '--', ...rel], repoPath);
  }));

  // Geri alınamaz: arayüz onay ister. İzlenmeyen dosyalar silinir, izlenenler HEAD'e döner.
  ipcMain.handle('git:discard', guard(async (repoPath, files) => {
    if (!Array.isArray(files)) return { success: false, stdout: '', stderr: 'invalid-paths' };
    const tracked = safeRelPaths(repoPath, files.filter((f) => f && !f.untracked).map((f) => f.path));
    const untracked = safeRelPaths(repoPath, files.filter((f) => f && f.untracked).map((f) => f.path));
    let last = { success: true, stdout: '', stderr: '' };
    if (tracked) last = await runGit(['restore', '--source=HEAD', '--staged', '--worktree', '--', ...tracked], repoPath);
    if (last.success && untracked) last = await runGit(['clean', '-f', '--', ...untracked], repoPath);
    return last;
  }));

  // ---- Commit: yalnız sahnelenmiş değişiklikler ----
  ipcMain.handle('git:commit', guard(async (repoPath, message) => {
    if (typeof message !== 'string' || !message.trim() || message.length > 2000) {
      return { success: false, stdout: '', stderr: 'invalid-message' };
    }
    return runGit(['commit', '-m', message.trim()], repoPath);
  }));

  // ---- Sahnelemeden commit ("akıllı commit"): sahne boşken tüm değişiklikleri sahneler ve commit eder ----
  // Güvenlik: yalnız sahne BOŞKEN (karışık commit olmasın) ve çakışma yokken çalışır; gizli dosyalar (SECRET_FILE) sahnelenmez
  // ve atlananlar bildirilir; commit başarısız olursa (hook, kimlik vb.) dizin sahnelemeden önceki haline (boş) geri alınır.
  const stagedNames = async (repoPath) => {
    const r = await runGit(['diff', '--cached', '--name-only', '-z'], repoPath, { raw: true });
    return r.success ? r.stdout.split('\0').filter(Boolean) : null;
  };
  const resetIndex = async (repoPath) => {
    const hasHead = (await runGit(['rev-parse', '--verify', 'HEAD'], repoPath)).success;
    return hasHead ? runGit(['reset', '-q'], repoPath) : runGit(['rm', '--cached', '-r', '-q', '--ignore-unmatch', '.'], repoPath);
  };
  ipcMain.handle('git:commitAll', guard(async (repoPath, message) => {
    if (typeof message !== 'string' || !message.trim() || message.length > 2000) return bad('invalid-message');
    // Çakışma önce bakılır: `diff --cached` çözülmemiş dosyaları da listeler, yanlış nedenle "has-staged" dönerdi
    const unmerged = await runGit(['ls-files', '-u', '-z'], repoPath, { raw: true });
    if (!unmerged.success) return bad('git');
    if (unmerged.stdout.length > 0) return bad('conflicts'); // çözülmemiş çakışmayı "çözüldü" diye sahneleme
    const already = await stagedNames(repoPath);
    if (already === null) return bad('git');
    if (already.length > 0) return bad('has-staged'); // arayüz yalnız sahne boşken çağırır; karışık commit yapma

    // Takip edilenler (değişiklik + silme) → add -u; izlenmeyenler → gizli olmayanlar parça parça
    let r = await runGit(['add', '-u'], repoPath);
    if (!r.success) { await resetIndex(repoPath); return r; }
    const others = await runGit(['ls-files', '--others', '--exclude-standard', '-z'], repoPath, { raw: true });
    if (!others.success) { await resetIndex(repoPath); return bad('git'); }
    const all = others.stdout.split('\0').filter(Boolean);
    const skipped = all.filter((p) => SECRET_FILE.test(p));
    const add = all.filter((p) => !SECRET_FILE.test(p));
    for (let i = 0; i < add.length; i += 200) {
      const chunk = safeRelPaths(repoPath, add.slice(i, i + 200));
      if (!chunk) { await resetIndex(repoPath); return bad('invalid-paths'); }
      r = await runGit(['add', '--', ...chunk], repoPath);
      if (!r.success) { await resetIndex(repoPath); return r; }
    }
    const now = await stagedNames(repoPath);
    if (!now || now.length === 0) { await resetIndex(repoPath); return { ...bad('nothing-to-commit'), skipped: skipped.slice(0, 50) }; }
    const c = await runGit(['commit', '-m', message.trim()], repoPath);
    if (!c.success) { await resetIndex(repoPath); return c; }
    return { ...c, skipped: skipped.slice(0, 50), committed: now.length };
  }));

  // ---- Dalı yayınla: geçerli dalı `origin`e gönderir ve yukarı akışı (upstream) kurar ----
  // Push zaten ilk seferde yukarı akışı kurardı ama dal yayınlanmamış olduğu görünmüyordu; bu kanal açık bir eylemdir.
  ipcMain.handle('git:publishBranch', remote(async (repoPath) => {
    const cur = await runGit(['symbolic-ref', '--short', '-q', 'HEAD'], repoPath);
    if (!cur.success || !cur.stdout) return bad('detached'); // ayrık HEAD'de yayınlanacak dal yok
    if (!(await branchOk(repoPath, cur.stdout))) return bad('invalid-branch');
    if (!(await runGit(['remote', 'get-url', 'origin'], repoPath)).success) return bad('no-remote');
    return runGit(['push', '--set-upstream', 'origin', cur.stdout], repoPath, { auth: true });
  }));

  // ---- Revert / cherry-pick: bir commit'i geri al ya da bu dala uygula ----
  // İkisi de YENİ commit üretir, geçmişi yeniden yazmaz. Güvenlik: yalnız tam commit hash'i, başka işlem sürmüyorken, takip edilen
  // dosyalarda değişiklik yokken ve birleştirme (merge) commit'i değilken çalışır. Çakışma ya da boş sonuç çıkarsa işlem otomatik
  // iptal edilir (`--abort`) ve çalışma ağacı eski haline döner; yarım kalmış bir durum bırakılmaz.
  const inProgress = async (repoPath) => {
    for (const ref of ['MERGE_HEAD', 'REVERT_HEAD', 'CHERRY_PICK_HEAD', 'REBASE_HEAD']) {
      if ((await runGit(['rev-parse', '-q', '--verify', ref], repoPath)).success) return true;
    }
    return false;
  };
  // opts.keepConflicts === true: çakışmada işlem iptal EDİLMEZ; çakışma çözücüde çözülüp sürdürülür ('conflict-open' döner).
  const applyCommit = async (kind, repoPath, hash, opts) => {
    if (typeof hash !== 'string' || !/^[0-9a-f]{4,40}$/i.test(hash)) return bad('invalid-ref');
    const full = await runGit(['rev-parse', '--verify', '--quiet', hash + '^{commit}'], repoPath);
    if (!full.success || !/^[0-9a-f]{40,64}$/.test(full.stdout)) return bad('invalid-ref');
    if (!(await runGit(['rev-parse', '--verify', '--quiet', 'HEAD'], repoPath)).success) return bad('no-commits');
    if (await inProgress(repoPath)) return bad('operation-in-progress');
    const parents = await runGit(['rev-list', '--parents', '-n', '1', full.stdout], repoPath);
    if (!parents.success) return bad('git');
    if (parents.stdout.trim().split(/\s+/).length > 2) return bad('merge-commit'); // -m gerektirir; belirsiz, desteklenmez
    const dirty = await runGit(['status', '--porcelain=v1', '-uno'], repoPath);
    if (!dirty.success) return bad('git');
    if (dirty.stdout.trim()) return bad('dirty');
    const args = kind === 'revert' ? ['revert', '--no-edit', full.stdout] : ['cherry-pick', '-x', full.stdout];
    const r = await runGit(args, repoPath);
    if (r.success) return r;
    // Başarısız: çakışma ya da boş sonuç yarım kalan bir işlem bırakır; geri al
    const marker = kind === 'revert' ? 'REVERT_HEAD' : 'CHERRY_PICK_HEAD';
    if ((await runGit(['rev-parse', '-q', '--verify', marker], repoPath)).success) {
      const empty = /empty|nothing to commit/i.test(`${r.stderr}\n${r.stdout}`);
      if (!empty && opts && opts.keepConflicts === true) return bad('conflict-open');
      await runGit([kind, '--abort'], repoPath);
      return bad(empty ? 'empty' : 'conflict');
    }
    return r;
  };
  ipcMain.handle('git:revert', guard((repoPath, hash, opts) => applyCommit('revert', repoPath, hash, opts)));
  ipcMain.handle('git:cherryPick', guard((repoPath, hash, opts) => applyCommit('cherry-pick', repoPath, hash, opts)));

  // ---- Uzak depo: push / pull / fetch / sync ----
  const push = async (repoPath) => {
    const res = await runGit(['push'], repoPath, { auth: true });
    if (!res.success && /no upstream branch|has no upstream/i.test(res.stderr)) {
      return runGit(['push', '--set-upstream', 'origin', 'HEAD'], repoPath, { auth: true });
    }
    return res;
  };
  ipcMain.handle('git:push', remote(push));
  ipcMain.handle('git:fetch', remote((repoPath) => runGit(['fetch', '--prune'], repoPath, { auth: true, timeout: 30000 })));
  ipcMain.handle('git:pull', remote((repoPath) => runGit(['pull', '--ff-only'], repoPath, { auth: true })));

  // Eşzamanla: fetch → (gerideyse) fast-forward pull → (ilerideyse/upstream yoksa) push.
  ipcMain.handle('git:sync', remote(async (repoPath) => {
    const fetched = await runGit(['fetch', '--prune'], repoPath, { auth: true, timeout: 60000 });
    if (!fetched.success) return { ...fetched, step: 'fetch' };
    const ab = await runGit(['rev-list', '--left-right', '--count', '@{upstream}...HEAD'], repoPath);
    let behind = 0;
    let ahead = 0;
    if (ab.success) {
      [behind, ahead] = ab.stdout.split(/\s+/).map((n) => Number(n) || 0);
    }
    if (behind > 0 && ahead > 0) {
      return { success: false, stdout: '', stderr: 'diverged', step: 'pull' }; // sessizce birleştirme/yeniden yazma yapma
    }
    if (behind > 0) {
      const pulled = await runGit(['pull', '--ff-only'], repoPath, { auth: true });
      if (!pulled.success) return { ...pulled, step: 'pull' };
    }
    if (ahead > 0 || !ab.success) {
      const pushed = await push(repoPath);
      if (!pushed.success) return { ...pushed, step: 'push' };
    }
    return { success: true, stdout: '', stderr: '', step: 'done', pulled: behind, pushed: ahead };
  }));

  // ---- Dallar ----
  ipcMain.handle('git:branches', guard(async (repoPath) => {
    const res = await runGit(['for-each-ref', '--format=%(refname:short)|%(HEAD)', 'refs/heads'], repoPath);
    if (!res.success) return { success: false, branches: [], current: '' };
    const branches = [];
    let current = '';
    for (const line of res.stdout.split('\n').filter(Boolean)) {
      const [name, head] = line.split('|');
      branches.push(name);
      if (head === '*') current = name;
    }
    return { success: true, branches, current };
  }));

  const branchOk = async (repoPath, name) => {
    if (typeof name !== 'string' || !BRANCH_RE.test(name)) return false;
    return (await runGit(['check-ref-format', '--branch', name], repoPath)).success;
  };

  ipcMain.handle('git:checkout', guard(async (repoPath, name) => {
    if (!(await branchOk(repoPath, name))) return { success: false, stdout: '', stderr: 'invalid-branch' };
    return runGit(['switch', name], repoPath);
  }));

  ipcMain.handle('git:createBranch', guard(async (repoPath, name) => {
    if (!(await branchOk(repoPath, name))) return { success: false, stdout: '', stderr: 'invalid-branch' };
    return runGit(['switch', '-c', name], repoPath);
  }));

  // ---- Dosya başına eklenen/silinen satır (HEAD'e göre; izlenmeyen dosyalar satır sayılır) ----
  // Yalnız sayı döner (içerik değil); gizli dosya adları ve 1 MB üstü/ikili dosyalar sayılmaz. Yalnız okur.
  const EMPTY_TREE = '4b825dc642cb6eb9a060e54bf8d69288fbee4904'; // git'in boş ağaç nesnesi
  const NUM_UNTRACKED_MAX = 200;
  const NUM_FILE_MAX = 1 << 20;
  ipcMain.handle('git:numstat', guard(async (repoPath) => {
    const base = ['--no-color', '--no-ext-diff', '--no-textconv', '--no-renames'];
    let r = await runGit(['diff', 'HEAD', '--numstat', '-z', ...base], repoPath, { raw: true });
    // Henüz commit yok: boş ağaca göre çalışma ağacındaki tüm izlenen değişiklikler (yalnız sahnelenmiş olanlar değil); olmazsa sahne alanı
    if (!r.success) r = await runGit(['diff', EMPTY_TREE, '--numstat', '-z', ...base], repoPath, { raw: true });
    if (!r.success) r = await runGit(['diff', '--cached', '--numstat', '-z', ...base], repoPath, { raw: true });
    const files = new Map(); // `__proto__` gibi adlar düz nesnede ezilir; Map ile saklanır, sonda Object.fromEntries ile (own anahtar) döner
    if (r.success) for (const [p, v] of parseNumstat(r.stdout)) files.set(p, { add: v.add, del: v.del, binary: v.binary });
    const un = await runGit(['ls-files', '--others', '--exclude-standard', '-z'], repoPath, { raw: true });
    if (un.success) {
      const root = path.resolve(repoPath);
      const list = un.stdout.split('\0').filter(Boolean).slice(0, NUM_UNTRACKED_MAX);
      for (const rel of list) {
        if (SECRET_FILE.test(rel)) continue;
        const abs = path.resolve(root, rel);
        const back = path.relative(root, abs);
        if (back === '..' || back.startsWith('..' + path.sep) || path.isAbsolute(back)) continue; // `..notes.txt` gibi geçerli adlar atlanmaz
        try {
          const st = await fs.promises.stat(abs);
          if (!st.isFile() || st.size > NUM_FILE_MAX) { files.set(rel, { add: 0, del: 0, binary: st.isFile() }); continue; }
          const buf = await fs.promises.readFile(abs);
          if (buf.subarray(0, 8000).includes(0)) { files.set(rel, { add: 0, del: 0, binary: true }); continue; }
          let n = 0;
          for (let i = 0; i < buf.length; i++) if (buf[i] === 10) n++;
          if (buf.length && buf[buf.length - 1] !== 10) n++;
          files.set(rel, { add: n, del: 0, binary: false });
        } catch { /* okunamadı: sayı verilmez */ }
      }
    }
    let add = 0, del = 0;
    for (const v of files.values()) { add += v.add; del += v.del; }
    return { success: true, files: Object.fromEntries(files), total: { files: files.size, add, del } };
  }));

  // ---- Geçmiş ----
  // ---- Satır blame (durum çubuğu): yalnız tek satır, salt okunur; yol depo içinde olmalı, satır numarası tamsayı ----
  // Çıktı porcelain: "<hash> <orig> <final> [n]" ardından author / author-time / summary. Sahnelenmemiş satır: hash tamamen sıfır.
  ipcMain.handle('git:blameLine', guard(async (repoPath, relPath, line) => {
    const rel = safeRelPaths(repoPath, [relPath]);
    if (!rel) return bad('invalid-paths');
    if (!Number.isInteger(line) || line < 1 || line > 10000000) return bad('invalid-line');
    const res = await runGit(['blame', '-L', `${line},${line}`, '--porcelain', '--', rel[0]], repoPath);
    if (!res.success) return { success: true, none: true }; // izlenmeyen dosya / henüz commit yok / satır dosya dışı
    const text = res.stdout;
    const head = /^([0-9a-f]{40}) /m.exec(text);
    if (!head) return { success: true, none: true };
    const field = (name) => { const m = new RegExp('^' + name + ' (.*)$', 'm').exec(text); return m ? m[1] : ''; };
    const hash = head[1];
    if (/^0+$/.test(hash)) return { success: true, uncommitted: true };
    return { success: true, hash: hash.slice(0, 8), author: field('author').slice(0, 80), ts: (Number(field('author-time')) || 0) * 1000 || undefined, summary: field('summary').slice(0, 200) };
  }));

  // ---- Ref (dal / etiket / commit) doğrulama: git'e yalnız var olan, "-" ile başlamayan adlar gider ----
  const REF_RE = /^[A-Za-z0-9._\/@{}~^-]{1,200}$/;
  const SHA_RE = /^[0-9a-f]{4,40}$/i;
  const refOk = async (repoPath, ref) => {
    if (typeof ref !== 'string' || ref.startsWith('-') || !REF_RE.test(ref)) return false;
    return (await runGit(['rev-parse', '--verify', '--quiet', `${ref}^{commit}`], repoPath)).success;
  };
  const tagOk = async (repoPath, name) =>
    typeof name === 'string' && /^[A-Za-z0-9._\/-]{1,100}$/.test(name) && !name.startsWith('-') &&
    (await runGit(['check-ref-format', `refs/tags/${name}`], repoPath)).success;
  const stashRef = (i) => (Number.isInteger(i) && i >= 0 && i < 1000 ? `stash@{${i}}` : null);
  const bad = (code) => ({ success: false, stdout: '', stderr: code });
  // Süzgeç (`opts.ref`: dal/etiket) ve arama (`opts.query`: mesaj/yazar/karma) git-history.cjs içinde doğrulanır; yoksa düz log.
  const history = require('./git-history.cjs').createHistory({ runGit, refOk, bad });
  ipcMain.handle('git:log', guard((repoPath, limit, all, skip, opts) => history.log(repoPath, limit, all, skip, opts)));
  require('./git-history.cjs').registerLocal({ ipcMain, guard, runGit, refOk, bad, stashRef });

  // ---- Sohbet bağlamı: çalışma ağacı farkı (HEAD'e göre), gizli dosya blokları atılır, 60 KB ile sınırlı ----
  ipcMain.handle('git:diffText', guard(async (repoPath) => {
    const base = ['diff', '--no-color', '--no-ext-diff', '--no-textconv', '--unified=2'];
    let r = await runGit([...base, 'HEAD'], repoPath, { raw: true });
    if (!r.success) r = await runGit(base, repoPath, { raw: true }); // henüz commit yoksa yalnız çalışma ağacı
    if (!r.success) return bad('diff-failed');
    return { success: true, ...require('./diff-text.cjs').filterDiff(r.stdout, SECRET_FILE) };
  }));

  // ---- Commit öncesi gizli bilgi taraması (GV3): sahnelenmiş eklenen satırlar, yerel; yanıtta DEĞER yok (yalnız dosya/satır/kural) ----
  ipcMain.handle('git:secretScan', guard(async (repoPath, opts) => {
    // opts.all: sahne boşken "hepsini commit et" yolu: izlenen dosyaların HEAD'e göre farkı + yeni (izlenmeyen) dosyalar (gizli dosya adları hariç, commitAll ile aynı kural)
    const all = typeof opts === 'object' && opts !== null && opts.all === true; // yalnız boolean bayrak kabul edilir
    const scan = require('../security/secret-scan.cjs');
    const base = ['diff', '--no-color', '--no-ext-diff', '--no-textconv', '--unified=0'];
    let r = await runGit(all ? [...base, 'HEAD'] : [...base, '--cached'], repoPath, { raw: true });
    if (!r.success && all) r = await runGit(base, repoPath, { raw: true }); // henüz commit yoksa yalnız çalışma ağacı
    if (!r.success) return bad('diff-failed');
    let text = r.stdout;
    if (all) {
      const ls = await runGit(['ls-files', '--others', '--exclude-standard', '-z'], repoPath, { raw: true });
      if (ls.success) {
        const root = path.resolve(repoPath);
        let budget = 2 * 1024 * 1024; // toplam okunacak en çok 2 MB, en çok 300 dosya
        for (const rel of String(ls.stdout).split('\0').filter(Boolean).slice(0, 300)) {
          if (SECRET_FILE.test(rel) || path.isAbsolute(rel) || rel.split(/[\\/]/).includes('..')) continue;
          const full = path.resolve(root, rel);
          if (!full.startsWith(root + path.sep)) continue;
          try {
            const st = fs.lstatSync(full);
            if (!st.isFile() || st.size > 512 * 1024 || st.size > budget) continue; // sembolik bağ/büyük dosya atlanır
            budget -= st.size;
            text += scan.syntheticAddedDiff(rel.replace(/\\/g, '/'), fs.readFileSync(full, 'utf8'));
          } catch { /* okunamayan dosya atlanır */ }
        }
      }
    }
    return { success: true, findings: scan.scanDiff(text) };
  }));

  // ---- Fark: bir dosyanın iki sürümü (arayüz Monaco DiffEditor'da gösterir) ----
  // staged: HEAD ↔ index · unstaged: index ↔ çalışma ağacı · commit: üst ↔ commit. Metin dışı/çok büyük dosya içerik taşımaz.
  const MAX_DIFF = 2 * 1024 * 1024;
  ipcMain.handle('git:diffFile', guard(async (repoPath, opts) => {
    const o = opts && typeof opts === 'object' ? opts : {};
    const rel = safeRelPaths(repoPath, [o.path]);
    if (!rel) return bad('invalid-paths');
    const orig = o.orig ? safeRelPaths(repoPath, [o.orig]) : null;
    const base = (orig && orig[0]) || rel[0];
    const show = async (spec) => {
      const r = await runGit(['show', '--no-ext-diff', '--no-textconv', spec], repoPath, { raw: true });
      return r.success ? r.stdout : null;
    };
    let original = '';
    let modified = '';
    // Çalışma ağacındaki dosya (silinmişse boş); sembolik bağ ile depo dışına çıkış reddedilir. null → çok büyük.
    const readWork = () => {
      const abs = path.resolve(repoPath, rel[0]);
      try {
        const real = fs.realpathSync(abs);
        const root = fs.realpathSync(repoPath);
        const inside = path.relative(root, real);
        if (inside.startsWith('..') || path.isAbsolute(inside)) return { bad: true };
        const st = fs.statSync(real);
        if (st.isFile()) {
          if (st.size > MAX_DIFF) return { tooLarge: true };
          return { text: fs.readFileSync(real, 'utf8') };
        }
      } catch { /* silinmiş dosya: sağ taraf boş */ }
      return { text: '' };
    };
    if (o.ref !== undefined) {
      if (!(typeof o.ref === 'string' && (SHA_RE.test(o.ref) || (await refOk(repoPath, o.ref))))) return bad('invalid-ref');
      if (o.worktree === true) {
        // Seçili sürüm (ref) ↔ çalışma ağacındaki güncel dosya: "Git HEAD ile karşılaştır" ve dosya geçmişinden karşılaştırma
        original = (await show(`${o.ref}:${base}`)) ?? '';
        const w = readWork();
        if (w.bad) return bad('invalid-paths');
        if (w.tooLarge) return { success: true, original: '', modified: '', tooLarge: true };
        modified = w.text;
      } else if (o.base !== undefined) {
        // Dal karşılaştırma: ortak atadan (merge-base) o.ref'e; üç noktalı karşılaştırmayla aynı sol taraf
        if (!(await refOk(repoPath, o.base))) return bad('invalid-ref');
        const mb = await runGit(['merge-base', o.base, o.ref], repoPath);
        const mbHash = mb.success ? mb.stdout.trim() : '';
        if (!SHA_RE.test(mbHash)) return bad('no-merge-base');
        original = (await show(`${mbHash}:${base}`)) ?? '';
        modified = (await show(`${o.ref}:${rel[0]}`)) ?? '';
      } else if (o.ref2 !== undefined) {
        // İki rastgele sürüm: ref (sol) ↔ ref2 (sağ); ikisi de doğrulanır (dosya geçmişinde iki satır seçilince)
        if (!(typeof o.ref2 === 'string' && (SHA_RE.test(o.ref2) || (await refOk(repoPath, o.ref2))))) return bad('invalid-ref');
        original = (await show(`${o.ref}:${base}`)) ?? '';
        modified = (await show(`${o.ref2}:${rel[0]}`)) ?? '';
      } else {
        original = (await show(`${o.ref}^:${base}`)) ?? '';
        modified = (await show(`${o.ref}:${rel[0]}`)) ?? '';
        // Stash'te izlenmeyen dosyalar üçüncü üst commit'te durur (git stash --include-untracked)
        if (modified === '' && /^stash@\{\d{1,3}\}$/.test(o.ref)) modified = (await show(`${o.ref}^3:${rel[0]}`)) ?? '';
      }
    } else if (o.staged) {
      original = (await show(`HEAD:${base}`)) ?? '';
      modified = (await show(`:${rel[0]}`)) ?? '';
    } else {
      original = (await show(`:${rel[0]}`)) ?? '';
      const w = readWork();
      if (w.bad) return bad('invalid-paths');
      if (w.tooLarge) return { success: true, original: '', modified: '', tooLarge: true };
      modified = w.text;
    }
    if (original.length > MAX_DIFF || modified.length > MAX_DIFF) return { success: true, original: '', modified: '', tooLarge: true };
    if (original.slice(0, 8000).includes('\0') || modified.slice(0, 8000).includes('\0')) return { success: true, original: '', modified: '', binary: true };
    return { success: true, original, modified };
  }));

  // ---- Blok (hunk) bazlı sahneleme ----
  // Renderer yama göndermez: bloklar burada `git diff -U0` çıktısından üretilir, istemciden yalnız blok numaraları ve
  // listelendiği andaki damga (stamp) gelir. Damga uyuşmazsa ('stale') hiçbir şey yazılmaz. İndeks, yeni bir blob + `update-index`
  // ile güncellenir; çalışma ağacı dosyasına dokunulmaz.
  const hunkDiff = (repoPath, rel, staged) =>
    runGit(['diff', '--no-color', '--no-ext-diff', '--no-textconv', '--no-renames', '-U0', ...(staged ? ['--cached'] : []), '--', rel], repoPath, { raw: true });
  const stampOf = (text) => crypto.createHash('sha256').update(text).digest('hex');

  // İzlenmeyen tek dosyanın metni (satır seçimi için sanal "yeni dosya" bloğu). Dizin, sembolik bağ, büyük/depo dışı dosya → null.
  async function untrackedText(repoPath, rel) {
    const ls = await runGit(['ls-files', '--others', '--exclude-standard', '-z', '--', rel], repoPath, { raw: true });
    const names = ls.success ? ls.stdout.split('\0').filter(Boolean) : [];
    if (names.length !== 1 || names[0] !== rel) return null;
    try {
      const abs = path.resolve(repoPath, rel);
      if (!fs.lstatSync(abs).isFile()) return null;
      const real = fs.realpathSync(abs);
      const inside = path.relative(fs.realpathSync(repoPath), real);
      if (inside.startsWith('..') || path.isAbsolute(inside)) return null;
      if (fs.statSync(real).size > 2 * 1024 * 1024) return null;
      return fs.readFileSync(real, 'utf8');
    } catch { return null; }
  }
  // Blok durumu: değişen, yeni, silinen ya da izlenmeyen dosya. Damga yalnız kaynağa bağlıdır (iki kanal aynı değeri üretir).
  async function readHunkState(repoPath, rel, staged) {
    const d = await hunkDiff(repoPath, rel, staged);
    if (!d.success) return { error: 'git' };
    if (!staged && d.stdout.trim() === '') {
      const u = await untrackedText(repoPath, rel);
      if (u !== null) return { parsed: lineSel.synthesizeNewFile(u), stamp: stampOf('untracked\0' + u), untracked: true };
    }
    return { parsed: hunks.parseHunks(d.stdout, { whole: true }), stamp: stampOf(d.stdout) };
  }
  // Satır sonu uyarısı: karışık ya da indeks/çalışma ağacı uyuşmazlığı (autocrlf). Yalnız bilgi; işlemi engellemez.
  async function eolWarningOf(repoPath, rel) {
    const r = await runGit(['ls-files', '--eol', '--', rel], repoPath);
    return r.success ? gparse.eolWarning(gparse.parseEol(r.stdout)) : '';
  }
  const blobLines = async (repoPath, spec) => {
    const b = await runGit(['cat-file', 'blob', spec], repoPath, { raw: true });
    if (!b.success) return null;
    if (b.stdout.includes('\0') || b.stdout.includes('\uFFFD') || b.stdout.length > 2 * 1024 * 1024) return null;
    return hunks.splitLines(b.stdout);
  };

  ipcMain.handle('git:hunks', guard(async (repoPath, opts) => {
    const o = opts && typeof opts === 'object' ? opts : {};
    const rel = safeRelPaths(repoPath, [o.path]);
    if (!rel) return bad('invalid-paths');
    const staged = o.staged === true;
    const st = await readHunkState(repoPath, rel[0], staged);
    if (st.error) return { success: false, supported: false, reason: 'git', hunks: [], stamp: '' };
    const parsed = st.parsed;
    // lines: true → satır bazlı seçim için satırlar da gelir (yalnız görüntü; yama yine ana süreçte üretilir). Büyük bloklarda satır verilmez.
    const withLines = o.lines === true;
    return {
      success: true,
      supported: parsed.supported,
      reason: parsed.reason,
      kind: parsed.kind || 'modify', // new | deleted | modify: yeni/silinen/izlenmeyen dosyada yalnız satır seçimi (blok sahnelemesi değil)
      hunks: parsed.hunks.map((h) => ({
        ...hunks.summarize(h),
        ...(withLines && h.removed.length + h.added.length <= MAX_LINES_PER_HUNK
          ? { removedLines: h.removed.map((l) => l.slice(0, 300)), addedLines: h.added.map((l) => l.slice(0, 300)) }
          : {})
      })),
      stamp: st.stamp
    };
  }));

  // Büyük blok (MAX_LINES_PER_HUNK üstü) için sayfalı satır listesi: yalnız görüntü. Sıra: önce kaldırılan, sonra eklenen satırlar.
  // Damga uyuşmazsa 'stale'. Sayfa boyutu en çok 200; satırlar 300 karaktere kırpılır. Seçim yine (blok, satır no) ile yapılır.
  ipcMain.handle('git:hunkLines', guard(async (repoPath, opts) => {
    const o = opts && typeof opts === 'object' ? opts : {};
    const rel = safeRelPaths(repoPath, [o.path]);
    if (!rel) return bad('invalid-paths');
    if (!Number.isInteger(o.h) || o.h < 0 || !Number.isInteger(o.offset) || o.offset < 0 || !Number.isInteger(o.limit) || o.limit < 1) return bad('invalid-page');
    if (typeof o.stamp !== 'string' || o.stamp.length !== 64) return bad('stale');
    const st = await readHunkState(repoPath, rel[0], o.staged === true);
    if (st.error) return bad('git');
    if (st.stamp !== o.stamp) return bad('stale');
    if (!st.parsed.supported) return bad(st.parsed.reason || 'unsupported');
    const h = st.parsed.hunks[o.h];
    if (!h) return bad('invalid-page');
    const total = h.removed.length + h.added.length;
    const end = Math.min(total, o.offset + Math.min(o.limit, 200));
    const items = [];
    for (let i = o.offset; i < end; i++) {
      const isR = i < h.removed.length;
      items.push({ k: isR ? 'r' : 'a', n: isR ? i : i - h.removed.length, text: (isR ? h.removed[i] : h.added[i - h.removed.length]).slice(0, 300) });
    }
    return { success: true, stdout: '', stderr: '', total, offset: o.offset, items };
  }));

  // ---- Satır bazlı sahneleme / sahneden çıkarma / geri alma ----
  // İstemciden yalnız (blok, satır numaraları) seçimi ve damga gelir. Yama burada üretilir (git-lines.cjs), geçici dosyaya yazılır,
  // `git apply --check` geçerse uygulanır; geçmezse hiçbir şey değişmez. 'discard' çalışma ağacını değiştirir (geri alınamaz; arayüz onay ister).
  // Yeni / silinen / izlenmeyen dosyada satır seçimi: indeks girdisi yama yerine doğrudan blob olarak yazılır (git-lines.cjs wholeFileResult).
  // Çalışma ağacına dokunulmaz; 'discard' desteklenmez. Gizli dosyalar (SECRET_FILE) sahnelenmez.
  // Yeni (izlenmeyen) dosyanın indeks kipi: yürütme biti varsa 100755. Windows'ta ve core.fileMode=false iken dosya sisteminin kip biti anlamsızdır → 100644.
  async function newFileMode(repoPath, rel) {
    if (process.platform === 'win32') return '100644';
    const cfg = await runGit(['config', '--get', 'core.fileMode'], repoPath);
    if (cfg.success && /^false$/i.test(cfg.stdout.trim())) return '100644';
    try { return fs.statSync(path.resolve(repoPath, rel)).mode & 0o111 ? '100755' : '100644'; } catch { return '100644'; }
  }
  async function applyWhole(repoPath, rel, o, parsed, untracked) {
    if (o.mode === 'discard') return bad('unsupported-discard');
    if (o.mode === 'stage' && SECRET_FILE.test(rel)) return bad('secret-file');
    const hunk = parsed.hunks[0];
    if (!hunk) return bad('unsupported');
    const ls = await runGit(['ls-files', '-s', '-z', '--', rel], repoPath, { raw: true });
    const entries = ls.success ? ls.stdout.split('\0').filter(Boolean) : [];
    const m = entries.length === 1 ? /^(\d{6}) ([0-9a-f]{40,64}) 0\t/.exec(entries[0]) : null;
    if (entries.length > 1 || (entries.length === 1 && (!m || m[1] === '120000' || m[1] === '160000'))) return bad('unsupported');
    let mode = m ? m[1] : await newFileMode(repoPath, rel); // izlenen/intent-to-add girdide mevcut kip korunur; yeni dosyada yürütme biti diskten
    let baseLines = null;
    if (parsed.kind === 'deleted' && o.mode === 'unstage') {
      // Dosya indekste yok; blok HEAD içeriğidir
      if (m) return bad('stale');
      const t = await runGit(['ls-tree', '-z', 'HEAD', '--', rel], repoPath, { raw: true });
      const tm = /^(\d{6}) blob [0-9a-f]{40,64}\t/.exec(t.success ? t.stdout.split('\0')[0] : '');
      if (!tm || tm[1] === '120000') return bad('unsupported');
      mode = tm[1];
      baseLines = await blobLines(repoPath, 'HEAD:' + rel);
      if (!baseLines) return bad('noEol');
    } else if (parsed.kind === 'deleted' || (parsed.kind === 'new' && o.mode === 'unstage')) {
      if (!m) return bad('stale');
      baseLines = await blobLines(repoPath, ':' + rel);
      if (!baseLines) return bad('noEol');
    } else if (!untracked && !m) {
      return bad('stale');
    }
    const res = lineSel.wholeFileResult(parsed.kind, o.mode, hunk, o.selection, baseLines);
    if (!res.ok) return bad(res.error);
    const eol = await eolWarningOf(repoPath, rel);
    if (res.remove) {
      const rm = await runGit(['update-index', '--force-remove', '--', rel], repoPath);
      return rm.success ? { success: true, stdout: '', stderr: '', lines: res.selected, ...(eol ? { eol } : {}) } : bad('git');
    }
    let dir = '';
    try {
      dir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'nova-whole-'));
      const tmp = path.join(dir, 'blob');
      await fs.promises.writeFile(tmp, res.lines.map((l) => l + '\n').join(''), { encoding: 'utf8', mode: 0o600 });
      const ho = await runGit(['hash-object', '-w', '--no-filters', '--', tmp], repoPath);
      if (!ho.success || !/^[0-9a-f]{40,64}$/.test(ho.stdout)) return bad('git');
      const up = await runGit(['update-index', '--add', '--cacheinfo', mode, ho.stdout, rel], repoPath);
      return up.success ? { success: true, stdout: '', stderr: '', lines: res.selected, ...(eol ? { eol } : {}) } : bad('git');
    } catch {
      return bad('git');
    } finally {
      try { if (dir) await fs.promises.rm(dir, { recursive: true, force: true }); } catch { /* geçici dizin */ }
    }
  }

  ipcMain.handle('git:applyLines', guard(async (repoPath, opts) => {
    const o = opts && typeof opts === 'object' ? opts : {};
    const rel = safeRelPaths(repoPath, [o.path]);
    if (!rel) return bad('invalid-paths');
    if (o.mode !== 'stage' && o.mode !== 'unstage' && o.mode !== 'discard') return bad('invalid-mode');
    if (typeof o.stamp !== 'string' || o.stamp.length !== 64) return bad('stale');
    const st = await readHunkState(repoPath, rel[0], o.mode === 'unstage');
    if (st.error) return bad('git');
    if (st.stamp !== o.stamp) return bad('stale');
    const parsed = st.parsed;
    if (!parsed.supported) return bad(parsed.reason || 'unsupported');
    if (parsed.kind === 'new' || parsed.kind === 'deleted') return applyWhole(repoPath, rel[0], o, parsed, st.untracked === true);
    const eol = await eolWarningOf(repoPath, rel[0]);
    const built = lineSel.buildLinePatch(rel[0], parsed.hunks, o.selection, o.mode);
    if (!built.ok) return bad(built.error);
    // Sembolik bağ / alt modül / çakışmalı dosyada satır yaması yapılmaz
    const ls = await runGit(['ls-files', '-s', '-z', '--', rel[0]], repoPath, { raw: true });
    const entries = ls.success ? ls.stdout.split('\0').filter(Boolean) : [];
    const m = entries.length === 1 ? /^(\d{6}) ([0-9a-f]{40,64}) 0\t/.exec(entries[0]) : null;
    if (!m || m[1] === '120000' || m[1] === '160000') return bad('unsupported');
    if (o.mode === 'discard') {
      try {
        const real = fs.realpathSync(path.resolve(repoPath, rel[0]));
        const inside = path.relative(fs.realpathSync(repoPath), real);
        if (inside.startsWith('..') || path.isAbsolute(inside) || !fs.statSync(real).isFile()) return bad('invalid-paths');
      } catch { return bad('invalid-paths'); }
    }
    let dir = '';
    try {
      dir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'nova-lines-'));
      const tmp = path.join(dir, 'sel.patch');
      await fs.promises.writeFile(tmp, built.patch, { encoding: 'utf8', mode: 0o600 });
      const base = ['apply', '--unidiff-zero', '--whitespace=nowarn', ...(o.mode === 'stage' ? [] : ['-R']), ...(o.mode === 'discard' ? [] : ['--cached'])];
      const check = await runGit([...base, '--check', tmp], repoPath);
      if (!check.success) return bad('patch-check');
      const res = await runGit([...base, tmp], repoPath);
      return res.success ? { success: true, stdout: '', stderr: '', lines: built.lines, ...(eol ? { eol } : {}) } : bad('git');
    } catch {
      return bad('git');
    } finally {
      try { if (dir) await fs.promises.rm(dir, { recursive: true, force: true }); } catch { /* geçici dizin */ }
    }
  }));

  ipcMain.handle('git:applyHunks', guard(async (repoPath, opts) => {
    const o = opts && typeof opts === 'object' ? opts : {};
    const rel = safeRelPaths(repoPath, [o.path]);
    if (!rel) return bad('invalid-paths');
    if (typeof o.stamp !== 'string' || o.stamp.length !== 64) return bad('stale');
    const staged = o.staged === true;
    const d = await hunkDiff(repoPath, rel[0], staged);
    if (!d.success) return bad('git');
    if (stampOf(d.stdout) !== o.stamp) return bad('stale');
    const parsed = hunks.parseHunks(d.stdout);
    if (!parsed.supported) return bad(parsed.reason || 'unsupported');
    // İndeks girdisi: tek ve 0. aşamada olmalı (çakışmalı dosyada bloklama yapılmaz)
    const ls = await runGit(['ls-files', '-s', '-z', '--', rel[0]], repoPath, { raw: true });
    const entries = ls.success ? ls.stdout.split('\0').filter(Boolean) : [];
    const m = entries.length === 1 ? /^(\d{6}) ([0-9a-f]{40,64}) 0\t/.exec(entries[0]) : null;
    if (!m || m[1] === '120000' || m[1] === '160000') return bad('unsupported'); // sembolik bağ / alt modül
    const blob = await runGit(['cat-file', 'blob', ':' + rel[0]], repoPath, { raw: true });
    if (!blob.success || blob.stdout.includes('�')) return bad('encoding');
    const res = hunks.applyHunks(blob.stdout, parsed.hunks, o.indices, staged ? 'unstage' : 'stage');
    if (!res.ok) return bad(res.error);
    let dir = '';
    try {
      dir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'nova-hunk-'));
      const tmp = path.join(dir, 'blob');
      await fs.promises.writeFile(tmp, res.text, { encoding: 'utf8', mode: 0o600 });
      const ho = await runGit(['hash-object', '-w', '--no-filters', '--', tmp], repoPath);
      if (!ho.success || !/^[0-9a-f]{40,64}$/.test(ho.stdout)) return bad('git');
      const up = await runGit(['update-index', '--cacheinfo', m[1], ho.stdout, rel[0]], repoPath);
      return up.success ? { success: true, stdout: '', stderr: '' } : up;
    } catch {
      return bad('git');
    } finally {
      try { if (dir) await fs.promises.rm(dir, { recursive: true, force: true }); } catch { /* geçici dizin */ }
    }
  }));

  // Bir commit'in değiştirdiği dosyalar (geçmişte genişletince listelenir)
  ipcMain.handle('git:commitFiles', guard(async (repoPath, hash) => {
    if (typeof hash !== 'string' || !SHA_RE.test(hash)) return { success: false, files: [] };
    const res = await runGit(['diff-tree', '--no-commit-id', '--name-status', '-r', '-M', '--root', '-z', hash], repoPath, { raw: true });
    if (!res.success) return { success: false, files: [] };
    const parts = res.stdout.split('\0').filter((x) => x !== '');
    const files = [];
    for (let i = 0; i < parts.length; i++) {
      const code = parts[i][0];
      if (code === 'R' || code === 'C') {
        files.push({ status: code, orig: parts[i + 1], path: parts[i + 2] });
        i += 2;
      } else {
        files.push({ status: code, path: parts[i + 1] });
        i += 1;
      }
    }
    // Dosya başına eklenen/silinen satır (numstat); ikili dosyada '-' gelir, sayı verilmez
    const stat = new Map();
    const ns = await runGit(['diff-tree', '--no-commit-id', '--numstat', '-r', '-M', '--root', '-z', hash], repoPath, { raw: true });
    if (ns.success) {
      const q = ns.stdout.split('\0');
      for (let i = 0; i < q.length; i++) {
        const m = /^(\d+|-)	(\d+|-)	(.*)$/s.exec(q[i]);
        if (!m) continue;
        let file = m[3];
        if (file === '') { file = q[i + 2]; i += 2; } // yeniden adlandırma: boş yol, ardından eski ve yeni ad
        if (file) stat.set(file, m[1] === '-' ? { binary: true } : { added: Number(m[1]), deleted: Number(m[2]) });
      }
    }
    return { success: true, files: files.filter((f) => f.path).map((f) => ({ ...f, ...(stat.get(f.path) || {}) })) };
  }));

  // ---- Dal karşılaştırma (salt okunur): head'de olup base'de olmayan commit'ler ve ortak atadan beri değişen dosyalar ----
  ipcMain.handle('git:compare', guard(async (repoPath, base, head) => {
    if (!(await refOk(repoPath, base)) || !(await refOk(repoPath, head))) return bad('invalid-ref');
    const [cnt, log, diff] = await Promise.all([
      runGit(['rev-list', '--left-right', '--count', `${base}...${head}`, '--'], repoPath),
      runGit(['log', '--no-color', '-n', String(extras.MAX_COMMITS + 1), '--pretty=format:%h%x1f%an%x1f%ar%x1f%s', `${base}..${head}`, '--'], repoPath),
      runGit(['diff', '--name-status', '-z', '-M', '--no-ext-diff', '--no-textconv', `${base}...${head}`, '--'], repoPath, { raw: true })
    ]);
    if (!cnt.success) return bad('compare-failed');
    const { ahead, behind } = extras.parseLeftRight(cnt.stdout);
    const rawCommits = log.success ? extras.parseCommits(log.stdout, extras.MAX_COMMITS + 1) : [];
    const { files, truncated } = diff.success ? extras.parseNameStatus(diff.stdout) : { files: [], truncated: false };
    return { success: true, ahead, behind, commits: rawCommits.slice(0, extras.MAX_COMMITS), commitsTruncated: rawCommits.length > extras.MAX_COMMITS, files, filesTruncated: truncated };
  }));

  // ---- Commit şablonu: `commit.template` ayarındaki dosya (yalnız okunur). Yol depo ya da ev klasörü içinde olmalı, 16 KB sınırı ----
  ipcMain.handle('git:commitTemplate', guard(async (repoPath) => {
    const cfg = await runGit(['config', '--type=path', '--get', 'commit.template'], repoPath);
    const raw = cfg.success ? cfg.stdout.trim() : '';
    if (!raw || raw.includes('\0')) return { success: true, template: '' };
    try {
      const real = fs.realpathSync(path.resolve(repoPath, raw));
      const inside = (root) => { const r = path.relative(fs.realpathSync(root), real); return !!r && !r.startsWith('..') && !path.isAbsolute(r); };
      if (!inside(repoPath) && !inside(os.homedir())) return { success: true, template: '' };
      const st = fs.statSync(real);
      if (!st.isFile() || st.size > extras.MAX_TEMPLATE) return { success: true, template: '' };
      return { success: true, template: extras.cleanTemplate(fs.readFileSync(real, 'utf8')) };
    } catch { return { success: true, template: '' }; }
  }));

  // ---- Dallar, uzak dallar, etiketler ----
  ipcMain.handle('git:refs', guard(async (repoPath) => {
    const res = await runGit(['for-each-ref', '--sort=-committerdate', '--format=%(refname)%1f%(refname:short)%1f%(objectname:short)%1f%(HEAD)%1f%(upstream:short)%1f%(subject)', 'refs/heads', 'refs/remotes', 'refs/tags'], repoPath);
    if (!res.success) return { success: false, local: [], remote: [], tags: [] };
    const local = [];
    const remote = [];
    const tags = [];
    for (const line of res.stdout.split('\n').filter(Boolean)) {
      const [full, name, hash, head, upstream, subject] = line.split('\x1f');
      if (full.startsWith('refs/heads/')) local.push({ name, hash, current: head === '*', upstream: upstream || undefined, subject });
      else if (full.startsWith('refs/remotes/')) { if (!full.endsWith('/HEAD')) remote.push({ name, hash, subject }); }
      else if (full.startsWith('refs/tags/')) tags.push({ name, hash, subject });
    }
    return { success: true, local, remote, tags };
  }));

  // Dal / uzak dal / etiket / commit'e geç. Etiket ve commit "detached HEAD"dir; uzak dal yerel izleyici dal oluşturur.
  ipcMain.handle('git:checkoutRef', guard(async (repoPath, ref) => {
    if (typeof ref !== 'string' || ref.startsWith('-') || !REF_RE.test(ref)) return bad('invalid-branch');
    const has = async (full) => (await runGit(['show-ref', '--verify', '--quiet', full], repoPath)).success;
    if (await has(`refs/heads/${ref}`)) return runGit(['switch', ref], repoPath);
    if (await has(`refs/remotes/${ref}`)) {
      const short = ref.slice(ref.indexOf('/') + 1);
      if (await has(`refs/heads/${short}`)) return runGit(['switch', short], repoPath);
      return runGit(['switch', '--track', ref], repoPath);
    }
    if ((await has(`refs/tags/${ref}`)) || SHA_RE.test(ref)) {
      if (!(await refOk(repoPath, ref))) return bad('invalid-ref');
      return runGit(['switch', '--detach', ref], repoPath);
    }
    return bad('invalid-ref');
  }));

  ipcMain.handle('git:createBranchFrom', guard(async (repoPath, name, from) => {
    if (!(await branchOk(repoPath, name))) return bad('invalid-branch');
    if (!(await refOk(repoPath, from))) return bad('invalid-ref');
    return runGit(['switch', '-c', name, from], repoPath);
  }));

  ipcMain.handle('git:deleteBranch', guard(async (repoPath, name, force) => {
    if (!(await branchOk(repoPath, name))) return bad('invalid-branch');
    const res = await runGit(['branch', force === true ? '-D' : '-d', name], repoPath);
    if (!res.success && /not fully merged/i.test(res.stderr)) return { ...res, stderr: 'not-merged' };
    return res;
  }));

  // ---- Birleştirme (merge): çakışırsa durum "merging" olur; arayüz çözümü ve iptali yönetir ----
  ipcMain.handle('git:merge', guard(async (repoPath, ref) => {
    if (!(await refOk(repoPath, ref))) return bad('invalid-ref');
    const res = await runGit(['merge', '--no-edit', ref], repoPath);
    if (!res.success && /CONFLICT|Automatic merge failed/i.test(`${res.stdout}\n${res.stderr}`)) return { ...res, stderr: 'merge-conflict' };
    return res;
  }));
  ipcMain.handle('git:mergeAbort', guard(async (repoPath) => runGit(['merge', '--abort'], repoPath)));
  ipcMain.handle('git:mergeContinue', guard(async (repoPath) => runGit(['commit', '--no-edit'], repoPath)));
  // Çakışan dosyada bir tarafı seç ("bizimki" / "onlarınki") ve sahneye al
  ipcMain.handle('git:resolve', guard(async (repoPath, file, side) => {
    const rel = safeRelPaths(repoPath, [file]);
    if (!rel || (side !== 'ours' && side !== 'theirs')) return bad('invalid-paths');
    const co = await runGit(['checkout', `--${side}`, '--', rel[0]], repoPath);
    if (!co.success) return co;
    return runGit(['add', '--', rel[0]], repoPath);
  }));

  // ---- Commit düzeltme / geri alma ----
  ipcMain.handle('git:amend', guard(async (repoPath, message) => {
    if (message !== undefined && message !== '' && (typeof message !== 'string' || message.length > 2000)) return bad('invalid-message');
    return runGit(message && message.trim() ? ['commit', '--amend', '-m', message.trim()] : ['commit', '--amend', '--no-edit'], repoPath);
  }));
  // Soft reset: değişiklikler silinmez, sahnede kalır
  ipcMain.handle('git:undoCommit', guard(async (repoPath) => {
    if (!(await runGit(['rev-parse', '--verify', '--quiet', 'HEAD~1'], repoPath)).success) return bad('no-parent');
    return runGit(['reset', '--soft', 'HEAD~1'], repoPath);
  }));

  // ---- Etiketler ----
  ipcMain.handle('git:createTag', guard(async (repoPath, name, message, ref) => {
    if (!(await tagOk(repoPath, name))) return bad('invalid-tag');
    if (ref !== undefined && ref !== '' && !(await refOk(repoPath, ref))) return bad('invalid-ref');
    if (message !== undefined && typeof message !== 'string') return bad('invalid-message');
    const args = message && message.trim() ? ['tag', '-a', name, '-m', message.trim().slice(0, 500)] : ['tag', name];
    if (ref) args.push(ref);
    return runGit(args, repoPath);
  }));
  ipcMain.handle('git:deleteTag', guard(async (repoPath, name) => {
    if (!(await tagOk(repoPath, name))) return bad('invalid-tag');
    return runGit(['tag', '-d', name], repoPath);
  }));
  ipcMain.handle('git:pushTag', remote(async (repoPath, name) => {
    if (!(await tagOk(repoPath, name))) return bad('invalid-tag');
    return runGit(['push', 'origin', `refs/tags/${name}`], repoPath, { auth: true });
  }));

  // ---- Stash (rafa kaldır) ----
  ipcMain.handle('git:stashList', guard(async (repoPath) => {
    const res = await runGit(['stash', 'list', '--format=%gs%x1f%cr'], repoPath);
    if (!res.success) return { success: true, stashes: [] };
    return { success: true, stashes: res.stdout.split('\n').filter(Boolean).map((l, index) => { const [msg, when] = l.split('\x1f'); return { index, message: msg, when }; }) };
  }));
  // Stash önizlemesi: stash'in dokunduğu dosyalar ve durum harfi (salt okunur). Eski git --include-untracked bilmezse onsuz yeniden denenir.
  ipcMain.handle('git:stashFiles', guard(async (repoPath, index) => {
    if (typeof index !== 'number') return bad('invalid-stash');
    const ref = stashRef(index);
    if (!ref) return bad('invalid-stash');
    let res = await runGit(['stash', 'show', '--name-status', '--include-untracked', ref], repoPath);
    if (!res.success) res = await runGit(['stash', 'show', '--name-status', ref], repoPath);
    if (!res.success) return { success: true, files: [] };
    const files = res.stdout.split('\n').filter(Boolean).slice(0, 200).map((l) => { const [st, ...p] = l.split('\t'); return { status: (st || '?').slice(0, 1), path: p[p.length - 1] || '' }; }).filter((f) => f.path);
    return { success: true, files };
  }));

  // Dosya geçmişi: o dosyayı değiştiren commit'ler (yeniden adlandırmaları izler). Salt okunur; yol depo içinde olmalı.
  // Git kancaları görünümü (GT8): yalnız salt okunur LİSTE (ad, boyut, çalıştırılabilir mi); kanca dosyası açılmaz/çalıştırılmaz, yol döndürülmez.
  // Bilinen kanca adları dışındaki dosyalar (ve .sample) atlanır. Güvenilmeyen klasörde kancalar zaten çalışmaz (restricted), arayüz bunu ayrıca bildirir.
  const KNOWN_HOOKS = new Set(['applypatch-msg', 'pre-applypatch', 'post-applypatch', 'pre-commit', 'pre-merge-commit', 'prepare-commit-msg', 'commit-msg', 'post-commit', 'pre-rebase', 'post-checkout', 'post-merge', 'pre-push', 'pre-auto-gc', 'post-rewrite', 'push-to-checkout', 'post-update', 'pre-receive', 'update', 'post-receive', 'reference-transaction', 'sendemail-validate', 'proc-receive', 'fsmonitor-watchman']);
  ipcMain.handle('git:hooks', guard(async (repoPath) => {
    const res = await runGit(['rev-parse', '--git-path', 'hooks'], repoPath);
    if (!res.success) return { success: true, hooks: [] };
    const dir = path.resolve(repoPath, res.stdout.trim().split('\n')[0] || '');
    let names = [];
    try { names = fs.readdirSync(dir); } catch { return { success: true, hooks: [] }; }
    const hooks = [];
    for (const name of names.slice(0, 200)) {
      if (!KNOWN_HOOKS.has(name)) continue;
      try {
        const st = fs.lstatSync(path.join(dir, name));
        if (!st.isFile()) continue;
        hooks.push({ name, size: st.size, executable: process.platform === 'win32' ? true : (st.mode & 0o111) !== 0 });
      } catch { /* okunamayan kanca atlanır */ }
    }
    hooks.sort((x, y) => x.name.localeCompare(y.name));
    return { success: true, hooks };
  }));

  // Alt modül ve LFS görünürlüğü (GT9, salt okunur): sabit komutlar, kabuk yok; .gitattributes en çok 64 KB okunur
  ipcMain.handle('git:submodules', guard(async (repoPath) => {
    const st = await runGit(['submodule', 'status'], repoPath);
    const submodules = st.success ? subm.parseSubmoduleStatus(st.stdout) : [];
    let patterns = [];
    try {
      const fd = fs.openSync(path.join(repoPath, '.gitattributes'), 'r');
      try { const buf = Buffer.alloc(65536); const n = fs.readSync(fd, buf, 0, buf.length, 0); patterns = subm.parseLfsPatterns(buf.slice(0, n).toString('utf8')); } finally { fs.closeSync(fd); }
    } catch { /* .gitattributes yok */ }
    let installed = null;
    if (patterns.length) { const v = await runGit(['lfs', 'version'], repoPath); installed = v.success; }
    return { success: true, submodules, lfs: { patterns, installed } };
  }));

  // Sürüm notu taslağı (GT12): son etiketten (yoksa ilk commit'ten) HEAD'e commit konuları; salt okunur, en çok 300 konu
  ipcMain.handle('git:releaseDraft', guard(async (repoPath) => {
    const tag = await runGit(['describe', '--tags', '--abbrev=0'], repoPath);
    const last = tag.success ? tag.stdout.trim().split('\n')[0] : '';
    if (last && !/^[A-Za-z0-9._\/+-]{1,100}$/.test(last)) return { success: true, tag: '', subjects: [] };
    const args = ['log', '--no-merges', '-n', '300', '--pretty=format:%s'];
    if (last) args.push(`${last}..HEAD`);
    const res = await runGit(args, repoPath);
    if (!res.success) return { success: true, tag: last, subjects: [] };
    return { success: true, tag: last, subjects: res.stdout.split('\n').filter(Boolean) };
  }));

  ipcMain.handle('git:fileLog', guard(async (repoPath, relPath, limit) => {
    const rel = safeRelPaths(repoPath, [relPath]);
    if (!rel) return bad('invalid-paths');
    const n = Math.max(1, Math.min(50, Number.isInteger(limit) ? limit : 30));
    const res = await runGit(['log', '--follow', '-n', String(n), '--pretty=format:%h%x1f%an%x1f%ar%x1f%s', '--', rel[0]], repoPath);
    if (!res.success) return { success: true, commits: [] };
    return { success: true, commits: res.stdout.split('\n').filter(Boolean).map((l) => { const [hash, author, when, subject] = l.split('\x1f'); return { hash, author, when, subject }; }) };
  }));

  ipcMain.handle('git:stashPush', guard(async (repoPath, message, includeUntracked, paths) => {
    if (message !== undefined && typeof message !== 'string') return bad('invalid-message');
    // Parça seçmeli stash (GT4): yalnız verilen dosyalar; yol doğrulaması diğer dosya işlemleriyle aynı (depo dışı/`-` ile başlayan reddedilir)
    let rel = null;
    if (paths !== undefined) { rel = safeRelPaths(repoPath, paths); if (!rel) return bad('invalid-paths'); }
    const args = ['stash', 'push'];
    if (includeUntracked !== false) args.push('--include-untracked');
    if (message && message.trim()) args.push('-m', message.trim().slice(0, 200));
    if (rel) args.push('--', ...rel);
    return runGit(args, repoPath);
  }));
  const stashDo = (act) => async (repoPath, index) => {
    const ref = stashRef(index);
    return ref ? runGit(['stash', act, ref], repoPath) : bad('invalid-stash');
  };
  ipcMain.handle('git:stashApply', guard(stashDo('apply')));
  ipcMain.handle('git:stashPop', guard(stashDo('pop')));
  ipcMain.handle('git:stashDrop', guard(stashDo('drop')));

  // ---- Çalışma ağaçları (worktree): listele / ekle / kaldır. Kaldırma zorlamasızdır (kirli ağaçta git reddeder), ana ağaç ve kilitli ağaç kaldırılmaz ----
  const wt = require('./worktree.cjs');
  const wtList = async (repoPath) => {
    const res = await runGit(['worktree', 'list', '--porcelain'], repoPath);
    return res.success ? wt.parseWorktrees(res.stdout) : null;
  };
  ipcMain.handle('git:worktreeList', guard(async (repoPath) => {
    const list = await wtList(repoPath);
    return list ? { success: true, worktrees: list } : { success: true, worktrees: [] };
  }));
  ipcMain.handle('git:worktreeAdd', guard(async (repoPath, dir, branch, create) => {
    if (!wt.validNewDir(dir)) return bad('invalid-path');
    if (!(await branchOk(repoPath, branch))) return bad('invalid-branch');
    if (typeof create !== 'boolean') return bad('invalid-args');
    if (fs.existsSync(dir) && (!fs.statSync(dir).isDirectory() || fs.readdirSync(dir).length > 0)) return bad('dir-not-empty');
    return create ? runGit(['worktree', 'add', '-b', branch, '--', dir], repoPath) : runGit(['worktree', 'add', '--', dir, branch], repoPath);
  }));
  ipcMain.handle('git:worktreeRemove', guard(async (repoPath, dir) => {
    const list = await wtList(repoPath);
    if (!list) return bad('invalid-worktree');
    const chk = wt.removable(list, dir);
    if (!chk.ok) return bad(chk.reason);
    return runGit(['worktree', 'remove', '--', chk.path], repoPath);
  }));

  // ---- Etkileşimli rebase: son N commit'i sırala / birleştir (squash, fixup) / ileti değiştir (reword) / bırak (drop) ----
  // Güvenlik: yalnız yerel dal, temiz çalışma ağacı, devam eden işlem yok, birleştirme commit'i yok; işlemden önce yedek dal (nova-backup/...) açılır.
  // Çakışmada rebase yarıda kalır (çakışma çözücü sürdürür/iptal eder); zorla itme bu IPC'de yoktur. Düzenleyici git yapılandırmasıyla (`cp`) verilir, kabuk dizesine kullanıcı verisi girmez.
  const rb = require('./rebase.cjs');
  const rbState = async (repoPath) => {
    const branch = (await runGit(['branch', '--show-current'], repoPath)).stdout.trim();
    const dirty = (await runGit(['status', '--porcelain', '--untracked-files=no'], repoPath)).stdout.trim() !== '';
    let busy = false;
    for (const n of ['rebase-merge', 'rebase-apply', 'MERGE_HEAD', 'CHERRY_PICK_HEAD', 'REVERT_HEAD']) {
      const p = (await runGit(['rev-parse', '--git-path', n], repoPath)).stdout.trim();
      if (p && fs.existsSync(path.resolve(repoPath, p))) { busy = true; break; }
    }
    return { branch, dirty, busy };
  };
  const rbWindow = async (repoPath, count) => {
    if (!Number.isInteger(count) || count < 2 || count > rb.MAX_COMMITS) return { error: 'invalid-count' };
    const merges = await runGit(['log', '-n', String(count), '--merges', '--format=%H'], repoPath);
    if (merges.success && merges.stdout.trim()) return { error: 'has-merges' };
    const log = await runGit(['log', '-n', String(count), '--format=%H%x1f%s'], repoPath);
    const commits = log.success ? rb.parseLog(log.stdout) : [];
    if (commits.length < count) return { error: 'too-few-commits' };
    if (!(await runGit(['rev-parse', '--verify', '-q', `${commits[commits.length - 1].hash}^`], repoPath)).success) return { error: 'root-commit' };
    return { commits };
  };
  ipcMain.handle('git:rebaseList', guard(async (repoPath, count) => {
    const w = await rbWindow(repoPath, count);
    if (w.error) return bad(w.error);
    const st = await rbState(repoPath);
    const local = await runGit(['rev-list', '@{u}..HEAD'], repoPath);
    const localSet = new Set(local.success ? local.stdout.split('\n').map((x) => x.trim()).filter(Boolean) : []);
    const hasUpstream = local.success;
    return { success: true, branch: st.branch, dirty: st.dirty, busy: st.busy, hasUpstream, commits: w.commits.map((c) => ({ hash: c.hash, short: c.hash.slice(0, 7), subject: c.subject, pushed: hasUpstream && !localSet.has(c.hash) })) };
  }));
  ipcMain.handle('git:rebaseRun', guard(async (repoPath, plan) => {
    if (!Array.isArray(plan) || plan.length < 2 || plan.length > rb.MAX_COMMITS) return bad('invalid-plan');
    const st = await rbState(repoPath);
    if (st.busy) return bad('operation-in-progress');
    if (!st.branch) return bad('detached');
    if (st.dirty) return bad('dirty-tree');
    const w = await rbWindow(repoPath, plan.length);
    if (w.error) return bad(w.error);
    const chk = rb.validatePlan(plan, w.commits.map((c) => c.hash));
    if (!chk.ok) return bad(chk.reason);
    // Aynı saniyede ikinci işlem aynı adı üretebilir: ad doluysa -2, -3... eklenir
    const stem = rb.backupName(st.branch, new Date());
    let backup = '';
    for (let n = 1; n <= 9 && !backup; n++) {
      const name = n === 1 ? stem : `${stem}-${n}`;
      if (!(await branchOk(repoPath, name))) return bad('invalid-branch');
      if ((await runGit(['branch', name, 'HEAD'], repoPath)).success) backup = name;
    }
    if (!backup) return bad('backup-failed');
    const dir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'nova-rebase-'));
    const msgFiles = new Map();
    for (const p of plan) { if (typeof p.message === 'string' && p.message.trim()) { const f = path.join(dir, `m-${msgFiles.size}.txt`); await fs.promises.writeFile(f, p.message.replace(/\r\n?/g, '\n').trimEnd() + '\n', 'utf8'); msgFiles.set(p.hash, f); } }
    const todo = path.join(dir, 'todo.txt');
    await fs.promises.writeFile(todo, rb.buildTodo(plan, (h) => msgFiles.get(h) || null), 'utf8');
    const base = `${w.commits[w.commits.length - 1].hash}^`;
    const fwd = (p) => p.split('\\').join('/');
    const res = await runGit(['-c', `sequence.editor=cp "${fwd(todo)}"`, '-c', 'core.editor=true', 'rebase', '-i', base], repoPath, { timeout: 300000 });
    const after = await rbState(repoPath);
    if (res.success) { void fs.promises.rm(dir, { recursive: true, force: true }).catch(() => undefined); return { ...res, backup }; }
    if (after.busy) return { success: false, stdout: res.stdout, stderr: 'conflict', backup }; // yarıda: ileti dosyaları sürdürme için saklanır
    void fs.promises.rm(dir, { recursive: true, force: true }).catch(() => undefined);
    return { success: false, stdout: res.stdout, stderr: String(res.stderr || 'failed').slice(0, 300), backup };
  }));

  // ---- Klasörü depo yap ----
  ipcMain.handle('git:init', guard(async (repoPath) => {
    if (!fs.existsSync(repoPath)) return { success: false, stdout: '', stderr: 'invalid-path' };
    return runGit(['init', '-b', 'main'], repoPath);
  }));
}

// Uzak (GitHub oturumu isteyen) kanallar: sınıflandırma testi (scripts/tests/git-scope.test.cjs) bu listeyi kilitler.
const REMOTE_CHANNELS = ['git:publishBranch', 'git:push', 'git:fetch', 'git:pull', 'git:sync', 'git:pushTag'];

module.exports = { register, BRANCH_RE, REMOTE_CHANNELS };
