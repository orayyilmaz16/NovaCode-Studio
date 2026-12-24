// Çakışma çözücü testleri: saf yardımcılar + gerçek git ile uçtan uca (merge, cherry-pick, revert, stash apply).
// Çalıştırma: node scripts/tests/git-conflicts.test.cjs   (Linux/Windows; GitHub oturumu gerekmez)
const Module = require('module');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile, execFileSync } = require('child_process');

const handlers = {};
const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (req === 'electron') return { ipcMain: { handle: (n, fn) => (handlers[n] = fn) } };
  return origLoad.call(this, req, ...rest);
};
const root = path.join(__dirname, '..', '..');
const C = require(path.join(root, 'electron/git/git-conflicts.cjs'));
const P = require(path.join(root, 'electron/git/git-parse.cjs'));

function runGit(args, cwd, { raw = false } = {}) {
  return new Promise((resolve) => {
    execFile('git', args, { cwd, env: { ...process.env, LC_ALL: 'C', GIT_TERMINAL_PROMPT: '0' }, windowsHide: true, maxBuffer: 1e7, encoding: 'utf8' }, (error, stdout, stderr) => {
      resolve({ success: !error, stdout: stdout ? (raw ? stdout : stdout.trim()) : '', stderr: stderr ? stderr.trim() : error ? error.message : '' });
    });
  });
}
require(path.join(root, 'electron/git/git.cjs')).register({ runGit, github: { isConnected: () => false }, isValidPath: (p) => typeof p === 'string' && p.length > 0 && !p.includes('\0') });
const call = (n, ...a) => handlers[n]({}, ...a);
let fails = 0;
const ok = (c, m, extra) => { console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); if (!c) { fails++; process.exitCode = 1; } };

(async () => {
  // ---------- Saf yardımcılar ----------
  const Z = String.fromCharCode(0);
  const um = C.parseUnmerged(['100644 ' + 'a'.repeat(40) + ' 1\tf.txt', '100644 ' + 'b'.repeat(40) + ' 2\tf.txt', '100644 ' + 'c'.repeat(40) + ' 3\tf.txt', '100644 ' + 'd'.repeat(40) + ' 2\tsub dir/g ç.txt', 'garip', ''].join(Z));
  ok(um.size === 2 && um.get('f.txt')[3].sha === 'c'.repeat(40) && um.has('sub dir/g ç.txt'), 'parseUnmerged: üç aşama, boşluk/Unicode yol, bozuk kayıt atlanır');
  ok(C.kindOfStages(um.get('f.txt')) === 'text' && C.kindOfStages(um.get('sub dir/g ç.txt')) === 'deleted-by-them', 'kindOfStages: metin / onlarca silinmiş');
  ok(C.kindOfStages({ 3: { mode: '100644' } }) === 'deleted-by-us' && C.kindOfStages({ 2: { mode: '160000' }, 3: { mode: '160000' } }) === 'special', 'kindOfStages: bizce silinmiş / alt modül özel');
  const segs = P.parseConflictText('a\n<<<<<<< HEAD\nx\n||||||| base\nb\n=======\ny\n>>>>>>> dal\nz\n').segments;
  const desc = C.describeConflicts(segs);
  ok(desc.length === 1 && desc[0].ours[0] === 'x' && desc[0].base[0] === 'b' && desc[0].theirs[0] === 'y' && desc[0].before[0] === 'a' && desc[0].line === 2, 'describeConflicts: blok, taban, bağlam, satır no');
  ok(C.validateChoices(segs, ['base']) && !C.validateChoices(segs, ['x']) && !C.validateChoices(segs, []) && C.validateChoices(segs, [null]), 'validateChoices: base yalnız tabanı olan blokta; boş/uzunluk uyuşmaz reddedilir');
  const segs2 = P.parseConflictText('<<<<<<< a\nx\n=======\ny\n>>>>>>> b\n').segments;
  ok(!C.validateChoices(segs2, ['base']), 'validateChoices: tabansız blokta base reddedilir');
  ok(P.renderConflicts(segs2, C.allChoices(segs2, 'both')).text === 'x\ny\n', 'allChoices both → ikisi');

  // ---------- Gerçek git ----------
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-conf-'));
  const g = (...a) => execFileSync('git', a, { cwd: dir, windowsHide: true, encoding: 'utf8' });
  const gTry = (...a) => { try { return g(...a); } catch (e) { return (e.stdout || '') + (e.stderr || ''); } };
  const w = (f, t) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); };
  const r = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
  const unmergedNames = () => [...new Set(g('ls-files', '-u', '-z').split(String.fromCharCode(0)).filter(Boolean).map((l) => l.split('\t')[1]))];
  g('init', '-b', 'main'); g('config', 'user.email', 't@example.invalid'); g('config', 'user.name', 'T'); g('config', 'core.autocrlf', 'false'); g('config', 'commit.gpgsign', 'false');
  const base = ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', 'a9'].join('\n') + '\n';
  w('f.txt', base); w('sub dir/g ç.txt', 'one\ntwo\n'); w('gone.txt', 'keep\n'); w('del.txt', 'x\n'); w('.env', 'TOKEN=base\n');
  fs.writeFileSync(path.join(dir, 'bin.dat'), Buffer.from([0, 1, 2, 3, 4]));
  g('add', '.'); g('commit', '-qm', 'base');
  g('checkout', '-qb', 'feat');
  w('f.txt', base.replace('a2', 'FEAT2').replace('a8', 'FEAT8')); w('sub dir/g ç.txt', 'one\nFEAT\n'); w('del.txt', 'x\nfeat\n'); w('.env', 'TOKEN=feat\n');
  fs.writeFileSync(path.join(dir, 'bin.dat'), Buffer.from([0, 9, 9, 9, 9])); g('rm', '-q', 'gone.txt');
  g('commit', '-qam', 'feat');
  g('checkout', '-q', 'main');
  w('f.txt', base.replace('a2', 'MAIN2').replace('a8', 'MAIN8')); w('sub dir/g ç.txt', 'one\nMAIN\n'); g('rm', '-q', 'del.txt'); w('.env', 'TOKEN=main\n');
  fs.writeFileSync(path.join(dir, 'bin.dat'), Buffer.from([0, 7, 7, 7, 7])); w('gone.txt', 'keep\nmain edit\n');
  g('commit', '-qam', 'main');

  // Çakışma yokken
  let L = await call('git:conflictList', dir);
  ok(L.success && L.operation === null && L.files.length === 0 && L.resolved.length === 0, 'çakışma yokken liste boş, işlem yok', JSON.stringify(L));

  gTry('merge', 'feat');
  L = await call('git:conflictList', dir);
  const kinds = Object.fromEntries(L.files.map((f) => [f.path, f.kind]));
  ok(L.success && L.operation === 'merge', 'merge sonrası işlem = merge', JSON.stringify(L));
  ok(kinds['f.txt'] === 'text' && kinds['sub dir/g ç.txt'] === 'text' && kinds['bin.dat'] === 'binary' && kinds['gone.txt'] === 'deleted-by-them' && kinds['del.txt'] === 'deleted-by-us' && kinds['.env'] === 'secret', 'dosya türleri: metin, ikili, silinmiş (iki yön), gizli', JSON.stringify(kinds));
  ok(L.files.find((f) => f.path === 'f.txt').blocks === 2, 'f.txt: 2 çakışma bloğu');

  // Oku
  let R = await call('git:conflictRead', dir, { path: 'f.txt' });
  ok(R.success && R.kind === 'text' && R.conflicts.length === 2 && R.conflicts[0].ours[0] === 'MAIN2' && R.conflicts[0].theirs[0] === 'FEAT2' && typeof R.stamp === 'string' && R.stamp.length === 64, 'okuma: bloklar, bizimki/onlarınki, damga', JSON.stringify(R).slice(0, 300));
  ok(R.three.ours.includes('MAIN2') && R.three.theirs.includes('FEAT2') && R.three.base === base, 'üç yönlü: base/ours/theirs (git show :1/:2/:3)');
  const rs = await call('git:conflictRead', dir, { path: '.env' });
  ok(rs.kind === 'secret' && rs.conflicts === undefined && rs.three === undefined && !JSON.stringify(rs).includes('TOKEN'), 'gizli dosya: içerik arayüze gitmez');
  ok((await call('git:conflictRead', dir, { path: '../x' })).stderr === 'invalid-paths' && (await call('git:conflictRead', dir, { path: 'base.txt' })).stderr === 'not-conflicted', 'yol geçişi reddedilir; çakışmasız dosya reddedilir');
  ok((await call('git:conflictRead', '/bad\0', { path: 'f.txt' })).stderr === 'invalid-path', 'geçersiz depo yolu reddedilir');

  // Girdi doğrulama
  ok((await call('git:conflictResolve', dir, null)).stderr === 'invalid-paths', 'boş istek reddedilir');
  ok((await call('git:conflictResolve', dir, { path: 'f.txt', action: 'rm -rf' })).stderr === 'invalid-action', 'geçersiz eylem reddedilir');
  ok((await call('git:conflictResolve', dir, { path: 'f.txt', action: 'blocks', choices: ['ours'], stamp: R.stamp })).stderr === 'invalid-choices', 'blok sayısı uyuşmayan seçim reddedilir');
  ok((await call('git:conflictResolve', dir, { path: 'f.txt', action: 'blocks', choices: ['ours', 'x'], stamp: R.stamp })).stderr === 'invalid-choices', 'bilinmeyen seçim reddedilir');
  ok((await call('git:conflictResolve', dir, { path: 'f.txt', action: 'blocks', choices: ['ours', 'ours'] })).stderr === 'stale', 'damgasız blok çözümü reddedilir');
  ok((await call('git:conflictResolve', dir, { path: 'f.txt', action: 'blocks', choices: ['ours', 'ours'], stamp: 'x'.repeat(64) })).stderr === 'stale', 'eski damga reddedilir, dosyaya dokunulmaz');
  ok(r('f.txt').includes('<<<<<<<'), 'eski damgada dosya değişmedi');
  ok((await call('git:conflictResolve', dir, { path: 'bin.dat', action: 'both' })).stderr === 'unsupported-action' && (await call('git:conflictResolve', dir, { path: '.env', action: 'blocks', choices: [], stamp: 'x' })).stderr === 'unsupported-action', 'ikili ve gizli dosyada yalnız bizimki/onlarınki');

  // Kısmi çözüm: tek blok, sahnelenmez; yedek yazılır
  let res = await call('git:conflictResolve', dir, { path: 'f.txt', action: 'blocks', choices: ['theirs', null], stamp: R.stamp, stage: true });
  ok(res.success && res.unresolved === 1 && res.staged === false, 'kısmi çözüm: 1 blok açık, sahnelenmedi', JSON.stringify(res));
  ok(r('f.txt').includes('FEAT2') && !r('f.txt').includes('MAIN2') && r('f.txt').includes('<<<<<<<') && r('f.txt').includes('MAIN8') && r('f.txt').includes('FEAT8'), 'kısmi çözüm: ilk blok onlarınki, ikinci blok işaretli kaldı');
  ok(unmergedNames().includes('f.txt'), 'kısmi çözümde dosya hâlâ çözülmemiş');
  const gd = g('rev-parse', '--absolute-git-dir').trim();
  ok(fs.existsSync(path.join(gd, C.BACKUP_DIR)) && fs.readdirSync(path.join(gd, C.BACKUP_DIR)).some((f) => f.endsWith('.bak')), 'yedek .git içinde (nova-conflict-backup)');
  // Çakışma işareti kalmış dosya sahnelenmez (git:stage koruması)
  const st = await call('git:stage', dir, ['f.txt']);
  ok(!st.success && st.stderr === 'markers-left' && unmergedNames().includes('f.txt'), 'işaret kalan dosya git:stage ile sahnelenmez (markers-left)', JSON.stringify(st));
  // Kalan blok: yeni damga ile
  R = await call('git:conflictRead', dir, { path: 'f.txt' });
  ok(R.conflicts.length === 1, 'kalan blok sayısı 1');
  res = await call('git:conflictResolve', dir, { path: 'f.txt', action: 'blocks', choices: ['both'], stamp: R.stamp, stage: true });
  ok(res.success && res.staged === true && res.unresolved === 0, 'son blok: ikisi, sahnelendi', JSON.stringify(res));
  ok(r('f.txt') === base.replace('a2', 'FEAT2').replace('a8', 'MAIN8\nFEAT8'), 'sonuç içerik doğru (blok1 onlarınki, blok2 ikisi)', JSON.stringify(r('f.txt')));
  ok(!unmergedNames().includes('f.txt'), 'f.txt artık çözülmüş');

  // Tüm dosya: ikili onlarınki, gizli bizimki, silinmiş
  res = await call('git:conflictResolve', dir, { path: 'bin.dat', action: 'theirs' });
  ok(res.success && res.staged && Buffer.compare(fs.readFileSync(path.join(dir, 'bin.dat')), Buffer.from([0, 9, 9, 9, 9])) === 0, 'ikili: onlarınki (bayt bayt)', JSON.stringify(res));
  res = await call('git:conflictResolve', dir, { path: '.env', action: 'ours' });
  ok(res.success && r('.env') === 'TOKEN=main\n', 'gizli dosya: bizimki');
  res = await call('git:conflictResolve', dir, { path: 'gone.txt', action: 'theirs' });
  ok(res.success && res.removed === true && !fs.existsSync(path.join(dir, 'gone.txt')), 'onlarınki silmişse dosya silinir (çözüm = silme)', JSON.stringify(res));
  res = await call('git:conflictResolve', dir, { path: 'del.txt', action: 'theirs' });
  ok(res.success && r('del.txt') === 'x\nfeat\n', 'bizce silinmiş: onlarınki dosyayı geri getirir');

  // Üçüncü dosya: ikisi (tüm bloklar) ve sahnelenmeden kaydet
  R = await call('git:conflictRead', dir, { path: 'sub dir/g ç.txt' });
  ok(R.success && R.conflicts.length === 1, 'boşluk/Unicode yollu dosya okunur');
  res = await call('git:conflictResolve', dir, { path: 'sub dir/g ç.txt', action: 'both', stamp: R.stamp, stage: false });
  ok(res.success && res.staged === false && r('sub dir/g ç.txt') === 'one\nMAIN\nFEAT\n' && unmergedNames().includes('sub dir/g ç.txt'), 'ikisi: kaydedildi, sahnelenmedi (stage:false)', JSON.stringify(res) + JSON.stringify(r('sub dir/g ç.txt')) + unmergedNames());
  L = await call('git:conflictList', dir);
  ok(L.files.length === 1 && L.files[0].path === 'sub dir/g ç.txt' && L.files[0].blocks === 0, 'işaretsiz ama sahnelenmemiş dosya listede kalır (blocks 0)', JSON.stringify(L.files));
  ok(L.resolved.includes('f.txt') && L.resolved.includes('bin.dat') && L.resolved.includes('gone.txt'), 'çözülenler "geri alınabilir" listesinde', JSON.stringify(L.resolved));
  ok((await call('git:conflictContinue', dir)).stderr === 'conflicts', 'çözülmemiş dosya varken sürdür reddedilir');

  // Geri al: bir dosya
  res = await call('git:conflictUndo', dir, { paths: ['bin.dat'] });
  ok(res.restored && res.restored.includes('bin.dat') && unmergedNames().includes('bin.dat'), 'tek dosya geri alındı: yeniden çakışmalı', JSON.stringify(res) + g('ls-files', '-u'));
  // Tümünü geri al
  res = await call('git:conflictUndo', dir);
  const after = unmergedNames();
  ok(res.success && ['f.txt', 'gone.txt', 'del.txt', '.env'].every((f) => after.includes(f)), 'tümünü geri al: çözülenler yeniden çakışmalı', JSON.stringify(res) + after.join());
  ok(r('f.txt').includes('<<<<<<<') && r('f.txt').includes('MAIN2') && r('f.txt').includes('FEAT2'), 'geri al: özgün çakışma işaretleri geri geldi');
  ok(r('.env').includes('TOKEN=') && r('gone.txt') === 'keep\nmain edit\n' && r('del.txt') === 'x\nfeat\n', 'geri al: silinme çakışmalarında çalışma ağacı özgün durumda (kalan taraf diskte)');
  ok((await call('git:conflictUndo', dir, { paths: ['../x'] })).stderr === 'invalid-paths', 'geri al: yol geçişi reddedilir');

  // Hepsini çöz (bizimki) → sürdür
  for (const f of (await call('git:conflictList', dir)).files) {
    const x = await call('git:conflictResolve', dir, { path: f.path, action: 'ours' });
    if (!x.success) ok(false, `${f.path}: bizimki çözümü`, JSON.stringify(x));
  }
  ok(unmergedNames().length === 0, 'hepsi bizimki ile çözüldü');
  res = await call('git:conflictContinue', dir);
  ok(res.success && !fs.existsSync(path.join(gd, 'MERGE_HEAD')), 'merge sürdürüldü (commit atıldı)', JSON.stringify(res));
  L = await call('git:conflictList', dir);
  ok(L.operation === null && L.files.length === 0 && !fs.existsSync(path.join(gd, C.BACKUP_DIR)), 'işlem bitince yedekler temizlenir', JSON.stringify(L));
  ok((await call('git:conflictUndo', dir)).stderr === 'no-session', 'işlem bittikten sonra geri al yapılamaz (commit edilmiş dosya ezilmez)');
  ok((await call('git:conflictContinue', dir)).stderr === 'no-operation' && (await call('git:conflictAbort', dir)).stderr === 'no-operation', 'işlem yokken sürdür/iptal reddedilir');

  // ---------- Merge iptali ----------
  g('checkout', '-q', 'feat'); w('only.txt', 'feat\n'); g('add', '.'); g('commit', '-qm', 'f2');
  g('checkout', '-q', 'main'); w('only.txt', 'main\n'); g('add', '.'); g('commit', '-qm', 'm2');
  gTry('merge', 'feat');
  L = await call('git:conflictList', dir);
  ok(L.operation === 'merge' && L.files.length === 1 && L.files[0].path === 'only.txt', 'ikinci merge çakışması listelendi');
  res = await call('git:conflictAbort', dir);
  ok(res.success && unmergedNames().length === 0 && r('only.txt') === 'main\n', 'merge iptal edildi, dosya geri geldi', JSON.stringify(res));

  // ---------- cherry-pick: keepConflicts ile çakışma açık kalır ----------
  const featHash = g('rev-parse', 'feat').trim();
  res = await call('git:cherryPick', dir, featHash);
  ok(!res.success && res.stderr === 'conflict', 'cherry-pick (varsayılan): çakışmada otomatik iptal (eski davranış korunur)');
  ok(unmergedNames().length === 0, 'eski davranış: yarım işlem bırakılmadı');
  res = await call('git:cherryPick', dir, featHash, { keepConflicts: true });
  ok(!res.success && res.stderr === 'conflict-open', 'cherry-pick keepConflicts: işlem açık kaldı', JSON.stringify(res));
  L = await call('git:conflictList', dir);
  ok(L.operation === 'cherry-pick' && L.files.some((f) => f.path === 'only.txt'), 'cherry-pick çakışması listelendi');
  R = await call('git:conflictRead', dir, { path: 'only.txt' });
  res = await call('git:conflictResolve', dir, { path: 'only.txt', action: 'both', stamp: R.stamp, stage: true });
  ok(res.success && res.staged && r('only.txt') === 'main\nfeat\n', 'cherry-pick: ikisi, sahnelendi');
  res = await call('git:conflictContinue', dir);
  ok(res.success && g('log', '-1', '--format=%s').trim() === 'f2' && !fs.existsSync(path.join(gd, 'CHERRY_PICK_HEAD')), 'cherry-pick sürdürüldü', JSON.stringify(res));

  // ---------- revert: keepConflicts + iptal ----------
  const bad2 = g('rev-parse', 'HEAD~1').trim(); // 'm2' (only.txt: main)
  res = await call('git:revert', dir, bad2, { keepConflicts: true });
  ok(!res.success && (res.stderr === 'conflict-open' || res.stderr === 'conflict'), 'revert keepConflicts çakışması', JSON.stringify(res));
  if (res.stderr === 'conflict-open') {
    L = await call('git:conflictList', dir);
    ok(L.operation === 'revert' && L.files.length === 1, 'revert çakışması listelendi');
    res = await call('git:conflictAbort', dir);
    ok(res.success && unmergedNames().length === 0 && !fs.existsSync(path.join(gd, 'REVERT_HEAD')), 'revert iptal edildi');
  }

  // ---------- stash apply çakışması ----------
  w('stash.txt', 'v1\n'); g('add', '.'); g('commit', '-qm', 's1');
  w('stash.txt', 'stash edit\n'); g('stash', 'push', '-q', '-m', 'ts');
  w('stash.txt', 'head edit\n'); g('commit', '-qam', 's2');
  const sa = await call('git:stashApply', dir, 0);
  L = await call('git:conflictList', dir);
  ok(!sa.success && L.operation === 'other' && L.files.some((f) => f.path === 'stash.txt'), 'stash apply çakışması "other" işlem olarak listelenir', JSON.stringify(L));
  R = await call('git:conflictRead', dir, { path: 'stash.txt' });
  res = await call('git:conflictResolve', dir, { path: 'stash.txt', action: 'blocks', choices: ['theirs'], stamp: R.stamp, stage: true });
  ok(res.success && res.staged && r('stash.txt') === 'stash edit\n', 'stash çakışması: onlarınki (stash) seçildi, sahnelendi');
  ok((await call('git:conflictContinue', dir)).stderr === 'no-operation', 'stash çakışmasında sürdür/iptal yok (no-operation)');

  // ---------- CRLF korunur ----------
  g('reset', '-q', '--hard', 'HEAD'); g('checkout', '-qb', 'crlf-a');
  fs.writeFileSync(path.join(dir, 'crlf.txt'), 'a\r\nb\r\nc\r\n'); g('add', '.'); g('commit', '-qm', 'c0');
  g('checkout', '-qb', 'crlf-b'); fs.writeFileSync(path.join(dir, 'crlf.txt'), 'a\r\nB-theirs\r\nc\r\n'); g('commit', '-qam', 'c-b');
  g('checkout', '-q', 'crlf-a'); fs.writeFileSync(path.join(dir, 'crlf.txt'), 'a\r\nB-ours\r\nc\r\n'); g('commit', '-qam', 'c-a');
  gTry('merge', 'crlf-b');
  R = await call('git:conflictRead', dir, { path: 'crlf.txt' });
  res = await call('git:conflictResolve', dir, { path: 'crlf.txt', action: 'both', stamp: R.stamp, stage: true });
  ok(res.success && r('crlf.txt') === 'a\r\nB-ours\r\nB-theirs\r\nc\r\n', 'CRLF satır sonları korunur', JSON.stringify(r('crlf.txt')));
  g('merge', '--abort');

  // ---------- Sembolik bağ: içerik yedeklenmez/okunmaz (yalnız Linux/macOS) ----------
  if (process.platform !== 'win32') {
    g('reset', '-q', '--hard', 'HEAD');
    const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-outside-'));
    fs.writeFileSync(path.join(outside, 'secret.txt'), 'DIŞ\n');
    g('checkout', '-qb', 'ln-a'); fs.symlinkSync(path.join(outside, 'secret.txt'), path.join(dir, 'ln')); g('add', '.'); g('commit', '-qm', 'ln-a');
    g('checkout', '-qb', 'ln-b', 'HEAD~1'); w('ln', 'normal\n'); g('add', '.'); g('commit', '-qm', 'ln-b');
    gTry('merge', 'ln-a');
    const rl = await call('git:conflictRead', dir, { path: 'ln' });
    ok(rl.success && rl.kind !== 'text' && !JSON.stringify(rl).includes('DIŞ'), 'sembolik bağ: içerik okunmaz', JSON.stringify(rl).slice(0, 200));
    g('merge', '--abort');
    fs.rmSync(outside, { recursive: true, force: true });
  }

  fs.rmSync(dir, { recursive: true, force: true });
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nÇakışma çözücü testlerinin hepsi geçti');
})().catch((e) => { console.error('HATA', e); process.exit(1); });
