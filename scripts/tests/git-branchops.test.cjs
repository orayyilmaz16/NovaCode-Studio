// Dalı yayınla, revert ve cherry-pick testleri: gerçek git, geçici dizinler, yerel "uzak" (bare) depo; Electron ipcMain taklit edilir.
// Çalıştırma: node scripts/tests/git-branchops.test.cjs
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

function runGit(args, cwd, { raw = false } = {}) {
  return new Promise((resolve) => {
    execFile('git', args, { cwd, env: { ...process.env, LC_ALL: 'C', GIT_TERMINAL_PROMPT: '0', GIT_EDITOR: 'true' }, windowsHide: true, maxBuffer: 1e8 }, (error, stdout, stderr) => {
      resolve({ success: !error, stdout: stdout ? (raw ? stdout : stdout.trim()) : '', stderr: stderr ? stderr.trim() : error ? error.message : '' });
    });
  });
}
let connected = true;
require(path.join(__dirname, '..', '..', 'electron/git/git.cjs')).register({
  runGit,
  github: { isConnected: () => connected },
  isValidPath: (p) => typeof p === 'string' && p.length > 0 && !p.includes('\0')
});
const call = (n, ...a) => handlers[n]({}, ...a);
const ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) process.exitCode = 1; };

(async () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-bo-'));
  const dir = path.join(base, 'work');
  const remote = path.join(base, 'origin.git');
  fs.mkdirSync(dir);
  execFileSync('git', ['init', '-q', '--bare', '-b', 'main', remote], { windowsHide: true });
  const g = (...a) => execFileSync('git', a, { cwd: dir, windowsHide: true, env: { ...process.env, GIT_EDITOR: 'true' } }).toString().trim();
  const gtry = (...a) => { try { return g(...a); } catch { return null; } };
  const write = (f, t) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); };
  const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
  const commit = (msg) => { g('add', '-A'); g('commit', '-q', '-m', msg); return g('rev-parse', 'HEAD'); };
  g('init', '-q', '-b', 'main'); g('config', 'user.email', 't@example.invalid'); g('config', 'user.name', 'T'); g('config', 'core.autocrlf', 'false');

  // ================= Dalı yayınla =================
  write('a.txt', 'a1\n');
  commit('init');
  let r = await call('git:publishBranch', dir);
  ok(!r.success && r.stderr === 'no-remote', 'uzak depo yokken: no-remote');
  g('remote', 'add', 'origin', remote);
  ok(gtry('rev-parse', '--abbrev-ref', 'main@{u}') === null, 'yayınlamadan önce yukarı akış yok');
  r = await call('git:publishBranch', dir);
  ok(r.success, 'main yayınlandı ' + r.stderr);
  ok(g('rev-parse', '--abbrev-ref', 'main@{u}') === 'origin/main', 'yukarı akış origin/main olarak kuruldu');
  ok(execFileSync('git', ['--git-dir', remote, 'rev-parse', 'refs/heads/main'], { windowsHide: true }).toString().trim() === g('rev-parse', 'HEAD'), 'uzak depodaki main yerel HEAD ile aynı');
  r = await call('git:publishBranch', dir);
  ok(r.success, 'zaten yayınlanmış dalda tekrar çağrı zararsız');

  g('switch', '-q', '-c', 'feature/x');
  write('f.txt', 'f\n'); const fx = commit('feat: f');
  const st0 = await call('git:status', dir);
  ok(st0.hasRemote === true && st0.hasUpstream === false, 'durum: uzak var, yeni dalın yukarı akışı yok (arayüz "Dalı yayınla"yı gösterir)');
  r = await call('git:publishBranch', dir);
  ok(r.success && g('rev-parse', '--abbrev-ref', 'feature/x@{u}') === 'origin/feature/x', 'feature/x yayınlandı, yukarı akış kuruldu');
  const st1 = await call('git:status', dir);
  ok(st1.hasUpstream === true, 'yayınlandıktan sonra durum: yukarı akış var (düğme kaybolur)');

  g('switch', '-q', '--detach', 'HEAD');
  r = await call('git:publishBranch', dir);
  ok(!r.success && r.stderr === 'detached', 'ayrık HEAD: yayınlanacak dal yok (detached)');
  g('switch', '-q', 'main');
  connected = false;
  ok((await call('git:publishBranch', dir)).stderr === 'github-required', 'GitHub bağlı değilken kilit');
  connected = true;

  // ================= Revert =================
  write('a.txt', 'a1\na2\n'); const c2 = commit('feat: a2');
  write('a.txt', 'a1\na2\na3\n'); const c3 = commit('feat: a3');
  const headBefore = g('rev-parse', 'HEAD');
  r = await call('git:revert', dir, c3.slice(0, 7));
  ok(r.success, 'revert (kısa hash) ' + r.stderr);
  ok(read('a.txt') === 'a1\na2\n', 'revert: içerik c3 öncesine döndü');
  ok(/^Revert "feat: a3"/.test(g('log', '-1', '--format=%s')), 'revert: yeni "Revert" commit\'i oluştu');
  ok(g('rev-parse', 'HEAD~1') === headBefore, 'revert: geçmiş yeniden yazılmadı, üstüne commit eklendi');
  ok(g('status', '--porcelain') === '', 'revert sonrası ağaç temiz');

  // Çakışan revert: c2'yi geri al (a3 satırı onun üstüne bindi → çakışma beklenir); otomatik iptal
  write('a.txt', 'a1\nX\n'); const c4 = commit('feat: change a2 line');
  const head4 = g('rev-parse', 'HEAD');
  r = await call('git:revert', dir, c2);
  ok(!r.success && r.stderr === 'conflict', 'çakışan revert: conflict döner');
  ok(g('rev-parse', 'HEAD') === head4 && g('status', '--porcelain') === '' && gtry('rev-parse', '-q', '--verify', 'REVERT_HEAD') === null, 'çakışma sonrası: HEAD aynı, ağaç temiz, yarım kalan revert yok');
  ok(read('a.txt') === 'a1\nX\n', 'çakışma sonrası dosya içeriği korundu');

  // Kirli ağaç
  write('a.txt', 'a1\nY\n');
  r = await call('git:revert', dir, c4);
  ok(!r.success && r.stderr === 'dirty' && read('a.txt') === 'a1\nY\n', 'takip edilen dosyada değişiklik varken: dirty, dosyaya dokunulmadı');
  g('checkout', '-q', '--', 'a.txt');
  write('izlenmeyen.txt', 'u\n'); // izlenmeyen dosya engel değildir
  r = await call('git:revert', dir, c4);
  ok(r.success, 'izlenmeyen dosya revert\'i engellemez ' + r.stderr);
  fs.unlinkSync(path.join(dir, 'izlenmeyen.txt'));

  // Geçersiz hash'ler
  ok((await call('git:revert', dir, '--abort')).stderr === 'invalid-ref', 'revert: -- ile başlayan değer reddedildi');
  ok((await call('git:revert', dir, 'HEAD; rm -rf')).stderr === 'invalid-ref', 'revert: enjeksiyon reddedildi');
  ok((await call('git:revert', dir, 'deadbeef')).stderr === 'invalid-ref', 'revert: olmayan commit reddedildi');
  ok((await call('git:revert', dir, 'main')).stderr === 'invalid-ref', 'revert: dal adı kabul edilmez (yalnız hash)');
  ok((await call('git:revert', dir, 123)).stderr === 'invalid-ref', 'revert: metin olmayan değer reddedildi');

  // Birleştirme commit'i
  g('switch', '-q', '-c', 'side'); write('s.txt', 's\n'); commit('side');
  g('switch', '-q', 'main'); write('m.txt', 'm\n'); commit('main side');
  g('merge', '-q', '--no-ff', '-m', 'merge side', 'side');
  const mergeSha = g('rev-parse', 'HEAD');
  r = await call('git:revert', dir, mergeSha);
  ok(!r.success && r.stderr === 'merge-commit', 'birleştirme commit\'i: merge-commit (desteklenmez)');
  r = await call('git:cherryPick', dir, mergeSha);
  ok(!r.success && r.stderr === 'merge-commit', 'cherry-pick: birleştirme commit\'i reddedildi');

  // ================= Cherry-pick =================
  g('switch', '-q', '-c', 'pick-src', 'main~3'); // eski bir noktadan
  write('p.txt', 'p1\n'); const p1 = commit('feat: p1');
  write('p2.txt', 'p2\n'); const p2 = commit('feat: p2');
  g('switch', '-q', 'main');
  const mainHead = g('rev-parse', 'HEAD');
  r = await call('git:cherryPick', dir, p1);
  ok(r.success, 'cherry-pick ' + r.stderr);
  ok(read('p.txt') === 'p1\n' && !fs.existsSync(path.join(dir, 'p2.txt')), 'cherry-pick: yalnız seçilen commit uygulandı');
  ok(g('log', '-1', '--format=%s') === 'feat: p1' && /cherry picked from commit/.test(g('log', '-1', '--format=%B')), 'cherry-pick: mesaj korundu, kaynak commit (-x) not edildi');
  ok(g('rev-parse', 'HEAD~1') === mainHead && g('status', '--porcelain') === '', 'cherry-pick: üstüne tek commit eklendi, ağaç temiz');

  // Zaten uygulanmış: boş sonuç → iptal
  const headAfter = g('rev-parse', 'HEAD');
  r = await call('git:cherryPick', dir, p1);
  ok(!r.success && r.stderr === 'empty', 'aynı commit tekrar: empty (uygulanacak bir şey yok)');
  ok(g('rev-parse', 'HEAD') === headAfter && g('status', '--porcelain') === '' && gtry('rev-parse', '-q', '--verify', 'CHERRY_PICK_HEAD') === null, 'boş cherry-pick sonrası: HEAD aynı, yarım kalan işlem yok');

  // Çakışan cherry-pick
  g('switch', '-q', '-c', 'conf-src', 'main~1');
  write('p.txt', 'baska\n'); const cc = commit('feat: conflicting p');
  g('switch', '-q', 'main');
  const headC = g('rev-parse', 'HEAD');
  r = await call('git:cherryPick', dir, cc);
  ok(!r.success && r.stderr === 'conflict', 'çakışan cherry-pick: conflict');
  ok(g('rev-parse', 'HEAD') === headC && g('status', '--porcelain') === '' && read('p.txt') === 'p1\n', 'çakışma sonrası: HEAD aynı, ağaç temiz, içerik korundu');

  // Kirli ağaç ve sürmekte olan işlem
  write('p.txt', 'kirli\n');
  ok((await call('git:cherryPick', dir, p2)).stderr === 'dirty', 'cherry-pick: kirli ağaçta reddedildi');
  g('checkout', '-q', '--', 'p.txt');
  fs.writeFileSync(path.join(dir, '.git', 'MERGE_HEAD'), g('rev-parse', 'HEAD') + '\n');
  ok((await call('git:cherryPick', dir, p2)).stderr === 'operation-in-progress', 'sürmekte olan birleştirme varken reddedildi (operation-in-progress)');
  ok((await call('git:revert', dir, c4)).stderr === 'operation-in-progress', 'revert de aynı korumaya uyuyor');
  fs.unlinkSync(path.join(dir, '.git', 'MERGE_HEAD'));
  r = await call('git:cherryPick', dir, p2);
  ok(r.success, 'koruma kalkınca cherry-pick çalışıyor');

  // Yerel işlemlerde GitHub kilidi yok
  connected = false;
  ok((await call('git:revert', dir, 'zzzz')).stderr === 'invalid-ref' && (await call('git:cherryPick', dir, 'zzzz')).stderr === 'invalid-ref', 'revert/cherry-pick: yerel işlem, GitHub bağlı değilken kilit yok (doğrulama çalışır)');
  connected = true;

  // Depo bütünlüğü
  let fsckOk = true;
  try { g('fsck', '--no-dangling'); } catch { fsckOk = false; }
  ok(fsckOk, 'git fsck temiz (depo bozulmadı)');
  fs.rmSync(base, { recursive: true, force: true });
})().catch((e) => { console.error(e); process.exit(1); });
