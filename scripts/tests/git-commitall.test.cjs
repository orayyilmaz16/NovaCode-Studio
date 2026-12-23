// Sahnelemeden commit (git:commitAll) testleri: gerçek git (geçici dizin); Electron ipcMain taklit edilir.
// Çalıştırma: node scripts/tests/git-commitall.test.cjs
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
    execFile('git', args, { cwd, env: { ...process.env, LC_ALL: 'C', GIT_TERMINAL_PROMPT: '0' }, windowsHide: true, maxBuffer: 1e8 }, (error, stdout, stderr) => {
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-ca-'));
  const g = (...a) => execFileSync('git', a, { cwd: dir, windowsHide: true }).toString().trim();
  const write = (f, t) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); };
  const exists = (f) => fs.existsSync(path.join(dir, f));
  const stagedList = () => g('diff', '--cached', '--name-only').split('\n').filter(Boolean);
  g('init', '-b', 'main'); g('config', 'user.email', 't@example.invalid'); g('config', 'user.name', 'T'); g('config', 'core.autocrlf', 'false');

  // ---- İlk commit (HEAD yok): yalnız izlenmeyen dosyalar ----
  write('a.txt', 'a\n');
  write('.env', 'API_KEY=gizli\n');
  write('ünicode klasör/boşluklu ad.txt', 'u\n');
  let r = await call('git:commitAll', dir, 'feat: first');
  ok(r.success, 'HEAD yokken ilk commit atıldı ' + r.stderr);
  ok(g('-c', 'core.quotepath=false', 'show', '--name-only', '--format=', 'HEAD').split('\n').sort().join(',') === 'a.txt,ünicode klasör/boşluklu ad.txt','commit gizli olmayan izlenmeyenleri içeriyor (unicode/boşluklu ad dahil)');
  ok(Array.isArray(r.skipped) && r.skipped.includes('.env'), '.env atlandı ve bildirildi');
  ok(exists('.env') && g('status', '--porcelain', '--', '.env').startsWith('??'), '.env hâlâ izlenmeyen, sahnelenmedi');

  // ---- Değişen + silinen + yeni dosya ----
  write('a.txt', 'a değişti\n');
  fs.unlinkSync(path.join(dir, 'ünicode klasör', 'boşluklu ad.txt'));
  write('yeni.js', 'x\n');
  write('.env.local', 'T=1\n');
  r = await call('git:commitAll', dir, 'chore: all');
  ok(r.success && r.committed === 3, 'değişiklik + silme + yeni dosya birlikte commit edildi (committed=' + r.committed + ')');
  const files = g('show', '--name-status', '--format=', 'HEAD').split('\n').sort().join('|');
  ok(/M\ta\.txt/.test(files) && /D\t"?ünicode|D\t"?\\/.test(files) && /A\tyeni\.js/.test(files), 'durum harfleri M/D/A doğru: ' + files);
  ok(r.skipped.includes('.env.local') && !g('ls-files').includes('.env'), 'gizli dosyalar commit\'e girmedi');

  // ---- Değişiklik yok ----
  const before = g('rev-parse', 'HEAD');
  r = await call('git:commitAll', dir, 'chore: nothing');
  ok(!r.success && r.stderr === 'nothing-to-commit' && g('rev-parse', 'HEAD') === before, 'değişiklik yok: boş commit atılmadı');

  // ---- Yalnız gizli dosya var: commit yok, dizin temiz ----
  ok(stagedList().length === 0, 'dizin temiz kaldı');

  // ---- Sahnede zaten bir şey varsa reddet (karışık commit olmasın) ----
  write('b.txt', 'b\n'); g('add', 'b.txt');
  write('c.txt', 'c\n');
  r = await call('git:commitAll', dir, 'chore: mixed');
  ok(!r.success && r.stderr === 'has-staged' && g('rev-parse', 'HEAD') === before, 'sahne doluyken reddedildi (has-staged)');
  ok(stagedList().join() === 'b.txt', 'sahne olduğu gibi kaldı');
  g('reset', '-q'); fs.unlinkSync(path.join(dir, 'b.txt')); fs.unlinkSync(path.join(dir, 'c.txt'));

  // ---- Çakışma varsa reddet ----
  g('checkout', '-q', '-b', 'x'); write('a.txt', 'x tarafı\n'); g('commit', '-qam', 'x');
  g('checkout', '-q', 'main'); write('a.txt', 'main tarafı\n'); g('commit', '-qam', 'm');
  try { g('merge', 'x'); } catch { /* çakışma beklenir */ }
  const head = g('rev-parse', 'HEAD');
  r = await call('git:commitAll', dir, 'chore: conflict');
  ok(!r.success && r.stderr === 'conflicts' && g('rev-parse', 'HEAD') === head, 'çözülmemiş çakışmada reddedildi');
  ok(g('ls-files', '-u').length > 0, 'çakışma durumu bozulmadı (sahnelenip "çözüldü" yapılmadı)');
  g('merge', '--abort');

  // ---- Commit başarısız olursa dizin eski haline döner (hook reddeder) ----
  write('d.txt', 'd\n'); write('a.txt', 'hook testi\n');
  const hook = path.join(dir, '.git', 'hooks', 'pre-commit');
  fs.writeFileSync(hook, '#!/bin/sh\necho "reddedildi" >&2\nexit 1\n', { mode: 0o755 });
  const head2 = g('rev-parse', 'HEAD');
  r = await call('git:commitAll', dir, 'chore: hook');
  ok(!r.success && g('rev-parse', 'HEAD') === head2, 'hook reddetti: commit yok');
  ok(stagedList().length === 0, 'hook sonrası dizin geri alındı (sahne boş)');
  ok(read('a.txt') === 'hook testi\n' && exists('d.txt'), 'çalışma ağacı dosyalarına dokunulmadı');
  fs.unlinkSync(hook);
  r = await call('git:commitAll', dir, 'chore: hook sonrası');
  ok(r.success, 'hook kalkınca aynı değişiklikler commit edildi');

  // ---- Çok sayıda izlenmeyen dosya (200\'lük parçalar) ----
  for (let i = 0; i < 650; i++) write(`bulk/f${i}.txt`, String(i));
  r = await call('git:commitAll', dir, 'chore: bulk');
  ok(r.success && r.committed === 650, '650 izlenmeyen dosya parça parça eklendi (' + r.committed + ')');

  // ---- Girdi doğrulama ve kilit ----
  write('z.txt', 'z\n');
  ok((await call('git:commitAll', dir, '   ')).stderr === 'invalid-message', 'boş mesaj reddedildi');
  ok((await call('git:commitAll', dir, 'x'.repeat(2001))).stderr === 'invalid-message', 'çok uzun mesaj reddedildi');
  ok((await call('git:commitAll', dir, 42)).stderr === 'invalid-message', 'metin olmayan mesaj reddedildi');
  connected = false;
  ok((await call('git:commitAll', dir, 42)).stderr === 'invalid-message', 'yerel işlem: GitHub bağlı değilken kilit yok (doğrulama çalışır)');
  connected = true;
  ok(exists('z.txt') && g('status', '--porcelain').includes('z.txt'), 'reddedilen çağrılar dosyaya dokunmadı');

  function read(f) { return fs.readFileSync(path.join(dir, f), 'utf8'); }
  fs.rmSync(dir, { recursive: true, force: true });
})().catch((e) => { console.error(e); process.exit(1); });
