// Git geçmişi: dal/etiket süzgeci, commit arama (güvenli parametreler), iki sürüm farkı, stash yeniden adlandırma/izlenmeyen fark ve bisect rehberi.
// Gerçek (geçici) yerel depoda çalışır; GitHub oturumu ve ağ gerekmez. Çalıştırma: node scripts/tests/git-history.test.cjs
const Module = require('module');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');

const handlers = {};
const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (req === 'electron') return { ipcMain: { handle: (n, fn) => (handlers[n] = fn) } };
  return origLoad.call(this, req, ...rest);
};
const root = path.join(__dirname, '..', '..');
const mod = require(path.join(root, 'electron/git/git.cjs'));
const gparse = require(path.join(root, 'electron/git/git-parse.cjs'));

let fails = 0;
const ok = (c, m, extra) => { console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); if (!c) { fails++; process.exitCode = 1; } };

const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-git-hist-'));
const cfg = path.join(os.tmpdir(), `nova-git-hist-cfg-${process.pid}`);
fs.writeFileSync(cfg, '');
const env = { ...process.env, GIT_AUTHOR_NAME: 'Alice Test', GIT_AUTHOR_EMAIL: 'alice@example.invalid', GIT_COMMITTER_NAME: 'Alice Test', GIT_COMMITTER_EMAIL: 'alice@example.invalid', GIT_CONFIG_GLOBAL: cfg, GIT_CONFIG_NOSYSTEM: '1' };
const git = (...args) => execFileSync('git', args, { cwd: repo, env, encoding: 'utf8' });
const commit = (msg, author) => git('-c', 'commit.gpgsign=false', 'commit', '-q', '-m', msg, ...(author ? ['--author', `${author} <${author.toLowerCase()}@example.invalid>`] : []));
const write = (f, c) => fs.writeFileSync(path.join(repo, f), c);

mod.register({
  runGit: async (args, cwd, opts) => {
    try { return { success: true, stdout: execFileSync('git', args, { cwd, env, encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'pipe'] }), stderr: '' }; }
    catch (e) { return { success: false, stdout: String(e.stdout || ''), stderr: String(e.stderr || e.message) }; }
  },
  github: { isConnected: () => false },
  isValidPath: (p) => p === repo
});
const call = (ch, ...a) => handlers[ch]({}, repo, ...a);

(async () => {
  try {
    // ---------- Saf ayrıştırıcı ----------
    const rec = `\x1eabc1234\x1fAda\x1f2 days ago\x1ffeat: x\x1fHEAD -> main, tag: v1\x1f1700000000\x1fdef5678 9999999\n 2 files changed, 5 insertions(+), 1 deletion(-)`;
    const [pc] = gparse.parseLogRecords(rec);
    ok(pc.hash === 'abc1234' && pc.parents.length === 2 && pc.refs.join() === 'main,v1' && pc.added === 5 && pc.deleted === 1 && pc.files === 2 && pc.ts === 1700000000000, 'parseLogRecords: karma, üst commit, ref, istatistik');
    ok(gparse.parseLogRecords('').length === 0 && gparse.parseLogRecords(undefined).length === 0, 'parseLogRecords: boş girdi boş liste');

    const bl = (q) => gparse.parseBisectLog(`git bisect start 'HEAD' 'abc1234'\n# bad: [1234567890abcdef] s6\n# good: [abcdef1234567890] s1\n# skip: [aaaaaaa1] s3\n# first ${q}bad${q} commit: [1234567890abcdef1234567890abcdef12345678] step 4\n`);
    ok(bl("'").first?.subject === 'step 4' && bl('').first?.subject === 'step 4' && bl('').good === 1 && bl('').bad === 1 && bl('').skipped === 1, 'parseBisectLog: eski ve yeni (tırnaklı) "first bad commit" biçimi');
    ok(gparse.parseBisectVars('bisect_rev=x\nbisect_nr=7\nbisect_steps=2\n').left === 6, 'parseBisectVars: kalan commit');

    // ---------- Depo ----------
    git('init', '-q', '-b', 'main');
    write('f.txt', 'one\n'); git('add', '-A'); commit('feat: login page');
    write('f.txt', 'two\n'); git('add', '-A'); commit('fix: crash on start', 'Bob');
    git('tag', 'v1');
    git('checkout', '-q', '-b', 'feature');
    write('g.txt', 'g\n'); git('add', '-A'); commit('feat: search box');
    git('checkout', '-q', 'main');
    const hashB = git('rev-parse', 'v1').trim();

    // ---------- Süzgeç ----------
    const all = await call('git:log', 50, true, 0);
    ok(all.success && all.commits.length === 3, 'tüm dallar: 3 commit', JSON.stringify(all).slice(0, 200));
    const onMain = await call('git:log', 50, false, 0, { ref: 'main' });
    ok(onMain.commits.length === 2 && !onMain.commits.some((c) => c.subject.includes('search')), 'ref=main: feature commit\'i yok');
    const onFeat = await call('git:log', 50, false, 0, { ref: 'feature' });
    ok(onFeat.commits.length === 3 && onFeat.commits[0].subject === 'feat: search box', 'ref=feature: kendi commit\'i en üstte');
    const onTag = await call('git:log', 50, true, 0, { ref: 'v1' });
    ok(onTag.commits.length === 2, 'ref=etiket çalışır (all=true olsa da ref önceliklidir)');
    for (const badRef of ['--output=x', '-x', 'no-such-branch', 'a b', '', 5, {}]) {
      const r = await call('git:log', 50, false, 0, { ref: badRef });
      if (badRef === '') ok(r.success === true, 'boş ref = süzgeç yok');
      else ok(r.success === false && r.stderr === 'invalid-ref', `geçersiz ref reddedilir: ${JSON.stringify(badRef)}`, JSON.stringify(r));
    }

    // ---------- Arama ----------
    const q1 = await call('git:log', 50, true, 0, { query: 'CRASH' });
    ok(q1.success && q1.commits.length === 1 && q1.commits[0].subject === 'fix: crash on start' && q1.search === true, 'mesaj araması büyük/küçük harfe duyarsız');
    const q2 = await call('git:log', 50, true, 0, { query: 'bob' });
    ok(q2.commits.length === 1 && q2.commits[0].author === 'Bob', 'yazar araması');
    const q3 = await call('git:log', 50, true, 0, { query: hashB.slice(0, 8) });
    ok(q3.commits.length === 1 && q3.commits[0].subject === 'fix: crash on start', 'karma öneki araması');
    const q4 = await call('git:log', 50, true, 0, { query: 'feat' });
    ok(q4.commits.length === 2 && q4.commits[0].ts >= q4.commits[1].ts, 'birden çok sonuç yeniden eskiye sıralı');
    const q5 = await call('git:log', 50, true, 0, { query: 'f.*h' });
    ok(q5.success && q5.commits.length === 0, 'regex özel karakterleri düz metin sayılır (eşleşme yok)');
    const q6 = await call('git:log', 50, false, 0, { query: 'feat', ref: 'main' });
    ok(q6.commits.length === 1, 'arama + ref birlikte (main\'de yalnız login)');
    const q7 = await call('git:log', 1, true, 1, { query: 'feat' });
    ok(q7.commits.length === 1, 'arama sayfalama: skip + limit');
    for (const badQ of ['x'.repeat(101), 'a\nb', 'a\u0000b', '  ', 7]) {
      const r = await call('git:log', 50, true, 0, { query: badQ });
      if (typeof badQ === 'string' && !badQ.trim()) ok(r.success === false && r.stderr === 'invalid-query', 'yalnız boşluk sorgusu reddedilir');
      else ok(r.success === false && r.stderr === 'invalid-query', `geçersiz sorgu reddedilir: ${String(JSON.stringify(badQ)).slice(0, 20)}`, JSON.stringify(r));
    }
    const dash = await call('git:log', 50, true, 0, { query: '--all' });
    ok(dash.success && dash.commits.length === 0, '"-" ile başlayan sorgu seçenek olarak yorumlanmaz');
    ok((await handlers['git:log']({}, '/baska', 10, true, 0, { query: 'x' })).stderr === 'invalid-path', 'geçersiz yol reddedilir (arama dahil)');
    const noOpts = await call('git:log', 50, true, 0);
    ok(noOpts.commits.length === 3 && noOpts.search === undefined, 'süzgeçsiz çağrı eskisi gibi');
    ok((await call('git:log', 5000, true, -4, 'x')).commits.length === 3, 'limit/skip/opts kıstırılır, tür hatası çökertmez');

    // ---------- İki sürüm farkı ----------
    const hashA = git('rev-parse', 'HEAD~1').trim();
    const d = await call('git:diffFile', { path: 'f.txt', ref: hashA, ref2: hashB });
    ok(d.success && d.original === 'one\n' && d.modified === 'two\n', 'diffFile ref ↔ ref2: iki sürüm', JSON.stringify(d).slice(0, 200));
    const d2 = await call('git:diffFile', { path: 'f.txt', ref: 'v1', ref2: 'feature' });
    ok(d2.success && d2.original === 'two\n' && d2.modified === 'two\n', 'etiket ↔ dal adı çalışır');
    for (const r2 of ['--output=x', 'yok-boyle-bir-ref', 5]) {
      const r = await call('git:diffFile', { path: 'f.txt', ref: hashA, ref2: r2 });
      ok(r.success === false && r.stderr === 'invalid-ref', `ref2 doğrulanır: ${JSON.stringify(r2)}`, JSON.stringify(r));
    }
    ok((await call('git:diffFile', { path: '../x', ref: hashA, ref2: hashB })).stderr === 'invalid-paths', 'ref2 ile de yol doğrulaması sürer');

    // ---------- Stash: oluştur, yeniden adlandır, izlenmeyen fark ----------
    write('f.txt', 'dirty\n'); write('u.txt', 'untracked\n');
    ok((await call('git:stashPush', 'ilk ad', true)).success, 'stash oluşturuldu (mesajlı, izlenmeyen dahil)');
    let list = await call('git:stashList');
    ok(list.stashes.length === 1 && /ilk ad$/.test(list.stashes[0].message), 'stash listesinde ad var', JSON.stringify(list));
    const ut = await call('git:diffFile', { path: 'u.txt', ref: 'stash@{0}' });
    ok(ut.success && ut.modified === 'untracked\n' && ut.original === '', 'stash\'teki izlenmeyen dosyanın farkı (^3) görünür', JSON.stringify(ut));
    const tr = await call('git:diffFile', { path: 'f.txt', ref: 'stash@{0}' });
    ok(tr.success && tr.original === 'two\n' && tr.modified === 'dirty\n', 'stash\'teki izlenen dosyanın farkı');
    write('h.txt', 'second\n'); git('add', '-A');
    ok((await call('git:stashPush', 'ikinci', false)).success, 'ikinci stash');
    const sha0 = git('rev-parse', 'stash@{1}').trim();
    const rn = await call('git:stashRename', 1, '  yeni   ad ');
    ok(rn.success, 'yeniden adlandırma başarılı', JSON.stringify(rn));
    list = await call('git:stashList');
    ok(list.stashes.length === 2 && /yeni\s+ad$/.test(list.stashes[0].message) && /ikinci$/.test(list.stashes[1].message), 'yeni ad en üstte, diğer stash korunur', JSON.stringify(list));
    ok(git('rev-parse', 'stash@{0}').trim() === sha0, 'aynı commit (içerik korunur)');
    for (const [i, n, code] of [[0, '', 'invalid-name'], [0, 'x'.repeat(201), 'invalid-name'], [0, 'a\nb', 'invalid-name'], [0, 7, 'invalid-name'], [-1, 'ok', 'invalid-stash'], [1000, 'ok', 'invalid-stash'], ['0', 'ok', 'invalid-stash'], [9, 'ok', 'invalid-stash']]) {
      const r = await call('git:stashRename', i, n);
      ok(r.success === false && (r.stderr === code || (i === 9 && /./.test(r.stderr))), `stashRename girdi doğrulaması: ${JSON.stringify([i, String(n).slice(0, 6)])}`, JSON.stringify(r));
    }
    ok((await call('git:stashList')).stashes.length === 2, 'geçersiz yeniden adlandırmalar stash\'i bozmadı');
    ok(gparse.renamedStashMessage('WIP on main: abc subject', 'x') === 'On main: x', 'renamedStashMessage dal bilgisini korur');
    ok((await call('git:stashDrop', 0)).success && (await call('git:stashDrop', 0)).success, 'stash düşürme');
    write('f.txt', 'tek\n'); ok((await call('git:stashPush', 'tek raf', false)).success, 'tek stash');
    const rn1 = await call('git:stashRename', 0, 'tek yeni');
    ok(rn1.success && /On main: tek yeni$/.test((await call('git:stashList')).stashes[0].message) && (await call('git:stashList')).stashes.length === 1, 'tek kayıtlı stash yeniden adlandırılır (log -g tuzağı)', JSON.stringify(rn1));
    ok((await call('git:stashDrop', 0)).success, 'tek stash düşürüldü');
    git('checkout', '-q', '--', '.'); git('reset', '-q', '--hard'); 

    // ---------- Bisect ----------
    const bdir = repo; // aynı depo; temiz çalışma ağacı
    ok((await call('git:bisectState')).active === false, 'bisect başlamadan etkin değil');
    ok((await call('git:bisectMark', 'good')).stderr === 'bisect-inactive', 'etkin değilken işaretleme reddedilir');
    for (let i = 1; i <= 6; i++) { write('bug.txt', i >= 4 ? 'bad\n' : 'ok\n'); write('n.txt', String(i)); git('add', '-A'); commit(`step ${i}`); }
    const log = git('log', '--format=%h %s').trim().split('\n');
    const first = log.find((l) => l.endsWith('step 1')).split(' ')[0];
    const culprit = log.find((l) => l.endsWith('step 4')).split(' ')[0];
    write('n.txt', 'dirty');
    const dirty = await call('git:bisectStart', 'HEAD', first);
    ok(dirty.success === false && dirty.stderr === 'dirty-tree', 'kirli çalışma ağacında bisect başlamaz');
    git('checkout', '-q', '--', 'n.txt');
    for (const [b, g] of [['--x', first], ['HEAD', '--x'], ['HEAD', 'yok-ref'], [5, first]]) {
      const r = await call('git:bisectStart', b, g);
      ok(r.success === false && r.stderr === 'invalid-ref', `bisectStart ref doğrulaması: ${JSON.stringify([b, g])}`);
    }
    let st = await call('git:bisectStart', 'HEAD', first);
    ok(st.success && st.active === true && st.good === 1 && st.bad === 1 && st.current.hash, 'bisect başladı', JSON.stringify(st));
    ok(typeof st.left === 'number' && typeof st.steps === 'number', 'kalan commit/adım tahmini var', JSON.stringify(st));
    ok((await call('git:bisectStart', 'HEAD', first)).stderr === 'bisect-active', 'ikinci başlatma reddedilir');
    ok((await call('git:bisectMark', 'maybe')).stderr === 'invalid-kind' && (await call('git:bisectMark', '--bad')).stderr === 'invalid-kind', 'işaret türü doğrulanır');
    for (let i = 0; i < 8 && !st.first; i++) {
      const bad = fs.readFileSync(path.join(bdir, 'bug.txt'), 'utf8').startsWith('bad');
      st = await call('git:bisectMark', bad ? 'bad' : 'good');
      ok(st.success, `adım ${i + 1} işaretlendi`, JSON.stringify(st));
    }
    ok(st.first && st.first.hash === culprit && st.first.subject === 'step 4', `ilk kötü commit bulundu: ${culprit}`, JSON.stringify(st));
    ok(st.good >= 2 && st.bad >= 2, 'sayaçlar artıyor');
    const rs = await call('git:bisectReset');
    ok(rs.success && rs.active === false, 'bisect sıfırlandı');
    ok(git('rev-parse', '--abbrev-ref', 'HEAD').trim() === 'main', 'ilk dala dönüldü');
    ok((await call('git:bisectState')).active === false, 'sıfırdan sonra etkin değil');
    ok((await call('git:bisectReset')).active === false, 'etkin değilken sıfırlama zararsız');
    // atla
    st = await call('git:bisectStart', 'HEAD', first);
    const sk = await call('git:bisectMark', 'skip');
    ok(sk.success && sk.skips === 1, 'skip sayılır', JSON.stringify(sk));
    await call('git:bisectReset');
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
    fs.rmSync(cfg, { force: true });
  }
  console.log(fails ? `\n${fails} başarısız` : '\nTümü geçti');
})().catch((e) => { console.error(e); process.exit(1); });
