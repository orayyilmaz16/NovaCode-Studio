// Etkileşimli rebase: saf modül (electron/git/rebase.cjs) + gerçek git ile IPC (git:rebaseList / git:rebaseRun).
// Çalışma: node scripts/tests/git-rebase.test.cjs
const Module = require('module');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');
let fails = 0;
const ok = (c, m, extra) => { console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); if (!c) { fails++; process.exitCode = 1; } };
const handlers = {};
const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (req === 'electron') return { ipcMain: { handle: (n, fn) => (handlers[n] = fn) } };
  return origLoad.call(this, req, ...rest);
};
const root = path.join(__dirname, '..', '..');
const R = require(path.join(root, 'electron/git/rebase.cjs'));
const H = (c) => c.repeat(40);

(async () => {
  // ---- Saf işlevler ----
  const win = [H('c'), H('b'), H('a')];
  const P = (hash, action, message) => ({ hash, action, ...(message !== undefined ? { message } : {}) });
  ok(R.validatePlan([P(H('a'), 'pick'), P(H('b'), 'squash'), P(H('c'), 'drop')], win).ok, 'geçerli plan');
  ok(R.validatePlan([P(H('c'), 'pick'), P(H('a'), 'pick'), P(H('b'), 'fixup')], win).ok, 'yeniden sıralama serbest');
  const bad = (plan, reason) => { const r = R.validatePlan(plan, win); return !r.ok && r.reason === reason; };
  ok(bad([P(H('a'), 'pick'), P(H('b'), 'pick')], 'plan-mismatch'), 'eksik commit reddedilir');
  ok(bad([P(H('a'), 'pick'), P(H('b'), 'pick'), P(H('d'), 'pick')], 'plan-mismatch'), 'bilinmeyen commit reddedilir');
  ok(bad([P(H('a'), 'pick'), P(H('a'), 'pick'), P(H('b'), 'pick')], 'plan-mismatch'), 'yinelenen commit reddedilir');
  ok(bad([P(H('a'), 'edit'), P(H('b'), 'pick'), P(H('c'), 'pick')], 'invalid-action'), 'beyaz liste dışı eylem (edit/exec) reddedilir');
  ok(bad([P(H('a'), 'squash'), P(H('b'), 'pick'), P(H('c'), 'pick')], 'first-cannot-squash'), 'ilk satır squash olamaz');
  ok(bad([P(H('a'), 'drop'), P(H('b'), 'fixup'), P(H('c'), 'pick')], 'first-cannot-squash'), 'bırakılan sonrası ilk kalan fixup olamaz');
  ok(bad([P(H('a'), 'drop'), P(H('b'), 'drop'), P(H('c'), 'drop')], 'nothing-left'), 'hepsi bırakılamaz');
  ok(bad([P(H('a'), 'reword', '  '), P(H('b'), 'pick'), P(H('c'), 'pick')], 'empty-message'), 'boş reword iletisi reddedilir');
  ok(bad([P(H('a'), 'pick', 'x\u0000y'), P(H('b'), 'pick'), P(H('c'), 'pick')], 'invalid-message') && bad([P(H('a'), 'pick', 'x'.repeat(5001)), P(H('b'), 'pick'), P(H('c'), 'pick')], 'invalid-message'), 'NUL ve aşırı uzun ileti reddedilir');
  ok(bad('x', 'invalid-plan') && bad([], 'invalid-plan') && bad(null, 'invalid-plan'), 'plan dizi değilse reddedilir');
  const todo = R.buildTodo([P(H('a'), 'pick'), P(H('b'), 'squash', 'Birleşik'), P(H('c'), 'reword', 'Yeni')], (h) => `C:\\t\\${h[0]}.txt`);
  ok(todo.split('\n').filter(Boolean).join('|') === `pick ${H('a')}|squash ${H('b')}|exec git commit --amend -F "C:/t/b.txt"|pick ${H('c')}|exec git commit --amend -F "C:/t/c.txt"`, 'todo: reword = pick + amend; grup sonu iletisi amend; ters bölü → /', todo);
  ok(R.buildTodo([P(H('a'), 'drop'), P(H('b'), 'pick')], () => null) === `drop ${H('a')}\npick ${H('b')}\n`, 'drop ve ileti yoksa yalın todo');
  ok(R.backupName('feat/x y', new Date(2026, 11, 25, 7, 8, 9)) === 'nova-backup/feat-x-y-20261225-070809' && R.backupName('', new Date(2026, 0, 1)).startsWith('nova-backup/head-'), 'yedek dal adı güvenli');
  ok(R.parseLog(`${H('a')}\u001fbir\r\nçöp\n${'z'.repeat(40)}\u001fx\n${H('b')}\u001ficki`).length === 2, 'log ayrıştırma: bozuk satırlar atılır');

  // ---- Gerçek git ----
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-rb-'));
  const repo = path.join(tmp, 'repo');
  fs.mkdirSync(repo);
  const g = (...a) => execFileSync('git', a, { cwd: repo, encoding: 'utf8' }).trim();
  g('init', '-q', '-b', 'main'); g('config', 'user.email', 't@t.t'); g('config', 'user.name', 't'); g('config', 'core.autocrlf', 'false');
  const commit = (f, txt, msg) => { fs.writeFileSync(path.join(repo, f), txt); g('add', '-A'); g('commit', '-q', '-m', msg); };
  commit('base.txt', 'b\n', 'taban');
  commit('a.txt', 'a\n', 'bir'); commit('b.txt', 'b\n', 'iki'); commit('c.txt', 'c\n', 'uc'); commit('d.txt', 'd\n', 'dort');
  const runGit = async (args, cwd, o) => { const r = spawnSync('git', args, { cwd, encoding: 'utf8', timeout: (o && o.timeout) || 60000 }); return { success: r.status === 0, stdout: r.stdout || '', stderr: r.stderr || '' }; };
  require(path.join(root, 'electron/git/git.cjs')).register({ runGit, github: { isConnected: () => false }, isValidPath: (p) => p === repo || p === '/ok' });
  const call = (n, ...a) => handlers[n]({}, ...a);
  ok(typeof handlers['git:rebaseList'] === 'function' && typeof handlers['git:rebaseRun'] === 'function', 'iki IPC kanalı kayıtlı');
  ok((await call('git:rebaseList', '/baska', 3)).stderr === 'invalid-path' && (await call('git:rebaseRun', '/baska', [])).stderr === 'invalid-path', 'geçersiz depo yolu reddedilir');
  ok((await call('git:rebaseList', repo, 1)).stderr === 'invalid-count' && (await call('git:rebaseList', repo, 'x')).stderr === 'invalid-count' && (await call('git:rebaseList', repo, 51)).stderr === 'invalid-count', 'sayı 2..50 tamsayı olmalı');
  ok((await call('git:rebaseList', repo, 9)).stderr === 'too-few-commits', 'yeterli commit yoksa reddedilir');
  ok((await call('git:rebaseList', repo, 5)).stderr === 'root-commit', 'kök commit dahil penceredeyse reddedilir');
  let l = await call('git:rebaseList', repo, 4);
  ok(l.success && l.commits.map((c) => c.subject).join() === 'dort,uc,iki,bir' && l.branch === 'main' && !l.dirty && !l.busy && !l.hasUpstream && l.commits.every((c) => !c.pushed), 'liste: en yeni önce, dal/temiz/yukarı akış yok');
  const old = l.commits.slice().reverse(); // eskiden yeniye: bir, iki, uc, dort
  const before = g('rev-parse', 'HEAD');
  ok((await call('git:rebaseRun', repo, [{ hash: old[0].hash, action: 'pick' }])).stderr === 'invalid-plan', 'tek satırlık plan reddedilir');
  ok((await call('git:rebaseRun', repo, old.slice(0, 3).map((c) => ({ hash: c.hash, action: 'pick' })))).stderr === 'plan-mismatch', 'pencereyle uyuşmayan plan reddedilir');
  fs.writeFileSync(path.join(repo, 'a.txt'), 'kirli\n');
  ok((await call('git:rebaseRun', repo, old.map((c) => ({ hash: c.hash, action: 'pick' })))).stderr === 'dirty-tree' && g('rev-parse', 'HEAD') === before, 'kirli ağaçta çalışmaz');
  g('checkout', '-q', '--', 'a.txt');
  // squash + reword + drop + sıra değişimi: bir (pick), iki (squash → bir ile), uc (reword), dort (drop)
  const plan = [
    { hash: old[0].hash, action: 'pick' }, { hash: old[1].hash, action: 'squash', message: 'bir ve iki birlesti' },
    { hash: old[2].hash, action: 'reword', message: 'uc yeniden adlandi\n\ngovde satiri' }, { hash: old[3].hash, action: 'drop' }
  ];
  const res = await call('git:rebaseRun', repo, plan);
  ok(res.success && /^nova-backup\/main-\d{8}-\d{6}(-\d)?$/.test(res.backup), 'rebase başarılı, yedek dal adı döndü', JSON.stringify(res));
  const subjects = g('log', '--format=%s', '-n', '5').split('\n');
  ok(subjects.join() === 'uc yeniden adlandi,bir ve iki birlesti,taban', 'sonuç: birleşik commit + yeniden adlanan; drop edilen yok', subjects.join());
  ok(g('log', '-n', '1', '--format=%b').includes('govde satiri'), 'reword gövdesi korunur');
  ok(g('rev-parse', res.backup) === before, 'yedek dal eski HEAD\'i gösterir (geri dönüş: git reset --hard <yedek>)');
  ok(fs.existsSync(path.join(repo, 'a.txt')) && fs.existsSync(path.join(repo, 'b.txt')) && fs.existsSync(path.join(repo, 'c.txt')) && !fs.existsSync(path.join(repo, 'd.txt')), 'dosyalar: dort bırakıldı, diğerleri duruyor');
  // yeniden sıralama
  commit('e.txt', 'e\n', 'bes'); commit('f.txt', 'f\n', 'alti');
  l = await call('git:rebaseList', repo, 2);
  const rev = l.commits.slice().reverse();
  const r2 = await call('git:rebaseRun', repo, [{ hash: rev[1].hash, action: 'pick' }, { hash: rev[0].hash, action: 'pick' }]);
  ok(r2.success && g('log', '--format=%s', '-n', '2') === 'bes\nalti', 'sıra değişimi uygulanır (alti, bes)', g('log', '--format=%s', '-n', '2'));
  // çakışma: aynı dosyayı değiştiren iki commit'in sırası değişince
  commit('x.txt', '1\n', 'x1'); commit('x.txt', '2\n', 'x2'); commit('x.txt', '3\n', 'x3');
  l = await call('git:rebaseList', repo, 3);
  const o3 = l.commits.slice().reverse();
  const r3 = await call('git:rebaseRun', repo, [{ hash: o3[2].hash, action: 'pick' }, { hash: o3[0].hash, action: 'pick' }, { hash: o3[1].hash, action: 'pick' }]);
  ok(!r3.success && r3.stderr === 'conflict' && !!r3.backup, 'çakışmada yarıda kalır ve "conflict" bildirir (çözücü sürdürür)', JSON.stringify(r3));
  ok((await call('git:rebaseRun', repo, o3.map((c) => ({ hash: c.hash, action: 'pick' })))).stderr === 'operation-in-progress' && (await call('git:rebaseList', repo, 3)).busy !== undefined, 'işlem sürerken yeni rebase başlatılmaz');
  g('rebase', '--abort');
  ok(g('log', '--format=%s', '-n', '3') === 'x3\nx2\nx1', 'iptalde orijinal sıra geri gelir');
  // birleştirme commit'i
  g('checkout', '-q', '-b', 'yan'); commit('y.txt', 'y\n', 'yan1'); g('checkout', '-q', 'main'); commit('z.txt', 'z\n', 'ana1'); g('merge', '-q', '--no-ff', '-m', 'birlestir', 'yan');
  ok((await call('git:rebaseList', repo, 3)).stderr === 'has-merges', 'pencerede birleştirme commit\'i varsa reddedilir');
  // kaynak denetimi
  const src = fs.readFileSync(path.join(root, 'electron/git/git.cjs'), 'utf8');
  ok(!/'(push|--force|--force-with-lease)'/.test(src.slice(src.indexOf("'git:rebaseList'"), src.indexOf('// ---- Klasörü depo yap'))), 'rebase kanalları itme/zorla itme içermez');
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(fails ? `\n${fails} test başarısız` : '\ngit-rebase testleri geçti');
})();
