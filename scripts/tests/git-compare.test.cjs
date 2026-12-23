// Dal karşılaştırma (git:compare), ortak atadan fark (git:diffFile base) ve commit şablonu (git:commitTemplate) testleri:
// gerçek git, geçici dizinler; Electron ipcMain taklit edilir. Ayrıştırıcılar electron/git/git-extras.cjs'te saf işlevdir.
// Çalıştırma: node scripts/tests/git-compare.test.cjs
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
const root = path.join(__dirname, '..', '..');
require(path.join(root, 'electron/git/git.cjs')).register({ runGit, github: { isConnected: () => connected }, isValidPath: (p) => typeof p === 'string' && p.length > 0 && !p.includes('\0') });
const X = require(path.join(root, 'electron/git/git-extras.cjs'));
const call = (n, ...a) => handlers[n]({}, ...a);
const ok = (c, m) => { console.log(c ? 'ok  ' : 'FAIL', m); if (!c) process.exitCode = 1; };

(async () => {
  // ---- Saf ayrıştırıcılar
  const ns = X.parseNameStatus('M\0a.txt\0A\0dir/b.txt\0D\0c.txt\0R100\0old name.txt\0new name.txt\0');
  ok(ns.files.length === 4 && !ns.truncated, 'name-status: 4 kayıt');
  ok(ns.files[3].status === 'R' && ns.files[3].path === 'new name.txt' && ns.files[3].orig === 'old name.txt', 'yeniden adlandırma: yeni yol path, eski yol orig (boşluklu adlar)');
  ok(ns.files[0].orig === undefined, 'düz kayıtta orig yok');
  const many = Array.from({ length: 5 }, (_, i) => `M\0f${i}\0`).join('');
  const cut = X.parseNameStatus(many, 3);
  ok(cut.files.length === 3 && cut.truncated, 'sınır aşılınca kesilir ve truncated işaretlenir');
  ok(X.parseNameStatus('').files.length === 0 && X.parseNameStatus(null).files.length === 0, 'boş/yok girdi güvenli');
  ok(JSON.stringify(X.parseLeftRight('3\t5\n')) === '{"behind":3,"ahead":5}', 'left-right: sol behind, sağ ahead');
  ok(X.parseLeftRight('').ahead === 0 && X.parseLeftRight('x y').behind === 0, 'left-right: bozuk girdi 0');
  const cs = X.parseCommits('abc1234\x1fAda\x1f2 days ago\x1ffix: a\x1fb\nxyz\x1fBob\x1f1 day ago\x1ffeat: c\n');
  ok(cs.length === 2 && cs[0].subject === 'fix: a\x1fb' && cs[1].author === 'Bob', 'commit satırları ayrıştırılır (konuda ayraç korunur)');
  ok(X.cleanTemplate('# yorum\r\nfeat: x\r\n\r\n# bir daha\r\nGövde\r\n\r\n') === 'feat: x\n\nGövde', 'şablon: # satırları atılır, CRLF düzleşir, uç boşluk kırpılır');
  ok(X.cleanTemplate('a\0b') === '' && X.cleanTemplate('x'.repeat(X.MAX_TEMPLATE + 1)) === '' && X.cleanTemplate(5) === '', 'şablon: NUL, aşırı büyük ve metin olmayan reddedilir');

  // ---- Gerçek depo
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-gc-'));
  const dir = path.join(base, 'work');
  fs.mkdirSync(dir);
  const g = (...a) => execFileSync('git', a, { cwd: dir, windowsHide: true, env: { ...process.env, GIT_EDITOR: 'true' } }).toString().trim();
  const write = (f, t) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), t); };
  const commit = (msg) => { g('add', '-A'); g('commit', '-q', '-m', msg); return g('rev-parse', 'HEAD'); };
  g('init', '-q', '-b', 'main'); g('config', 'user.email', 't@example.invalid'); g('config', 'user.name', 'T'); g('config', 'core.autocrlf', 'false');
  write('a.txt', 'a1\n'); write('keep.txt', 'k\n'); commit('init');
  g('switch', '-q', '-c', 'feature/x');
  write('a.txt', 'a1\na2\n'); write('new dir/n.txt', 'n\n'); commit('feat: add n');
  write('keep.txt', 'k2\n'); commit('fix: tweak keep');
  g('switch', '-q', 'main');
  write('only-main.txt', 'm\n'); commit('chore: main moves on');

  let r = await call('git:compare', dir, 'main', 'feature/x');
  ok(r.success && r.ahead === 2 && r.behind === 1, `ahead/behind (feature/x ↔ main) = ${r.ahead}/${r.behind}`);
  ok(r.commits.length === 2 && r.commits[0].subject === 'fix: tweak keep' && r.commits[1].subject === 'feat: add n', 'commit listesi: yalnız head tarafındakiler, yeniden eskiye');
  const paths = r.files.map((f) => `${f.status}:${f.path}`).sort();
  ok(paths.join('|') === 'A:new dir/n.txt|M:a.txt|M:keep.txt', 'dosyalar: üç noktalı fark (main\'e yalnız main\'de eklenen dosya karışmaz) ' + paths.join('|'));
  ok(!r.commitsTruncated && !r.filesTruncated, 'kesilme işareti yok');

  r = await call('git:compare', dir, 'main', 'main');
  ok(r.success && r.ahead === 0 && r.behind === 0 && r.commits.length === 0 && r.files.length === 0, 'aynı ref: sıfır fark');
  r = await call('git:compare', dir, 'feature/x', 'main');
  ok(r.ahead === 1 && r.behind === 2, 'taraflar değişince ahead/behind yer değiştirir');

  for (const bad of ['--output=/tmp/x', '-p', 'nope/yok', '', 'a b', undefined, 5, 'x\0y']) {
    r = await call('git:compare', dir, bad, 'main');
    ok(!r.success && r.stderr === 'invalid-ref', `geçersiz base reddedilir: ${JSON.stringify(bad)}`);
  }
  r = await call('git:compare', dir, 'main', '--upload-pack=x');
  ok(!r.success && r.stderr === 'invalid-ref', 'seçenek biçimli head reddedilir');
  connected = false;
  r = await call('git:compare', dir, 'main', 'feature/x');
  ok(r.success && r.stderr !== 'github-required', 'oturumsuz: karşılaştırma yerel çalışır');
  r = await call('git:commitTemplate', dir);
  ok(r.stderr !== 'github-required', 'oturumsuz: şablon kanalı da yerel çalışır');
  connected = true;

  // ---- Çok dosyada kesilme
  g('switch', '-q', 'feature/x');
  for (let i = 0; i < 205; i++) write(`many/f${i}.txt`, String(i));
  commit('feat: many');
  r = await call('git:compare', dir, 'main', 'feature/x');
  ok(r.files.length === 200 && r.filesTruncated === true, '200+ dosyada liste kesilir ve işaretlenir');
  g('switch', '-q', 'main');

  // ---- git:diffFile base: sol taraf ortak ata
  r = await call('git:diffFile', dir, { path: 'a.txt', ref: 'feature/x', base: 'main' });
  ok(r.success && r.original === 'a1\n' && r.modified === 'a1\na2\n', 'diffFile base: sol = ortak ata (main\'deki sonraki değişiklikler karışmaz), sağ = head');
  r = await call('git:diffFile', dir, { path: 'new dir/n.txt', ref: 'feature/x', base: 'main' });
  ok(r.success && r.original === '' && r.modified === 'n\n', 'diffFile base: eklenen dosyada sol boş');
  r = await call('git:diffFile', dir, { path: 'a.txt', ref: 'feature/x', base: '--bad' });
  ok(!r.success && r.stderr === 'invalid-ref', 'diffFile base: seçenek biçimli base reddedilir');
  r = await call('git:diffFile', dir, { path: 'a.txt', ref: 'feature/x' });
  ok(r.success && r.original === 'a1\na2\n' && r.modified === 'a1\na2\n', 'base olmadan eski davranış: sol = commit\'in üstü');

  // ---- Commit şablonu
  r = await call('git:commitTemplate', dir);
  ok(r.success && r.template === '', 'ayar yokken boş şablon');
  write('.gitmessage', '# Başlık yazın\nfeat: \n\n# Gövde\nAçıklama\n');
  g('config', 'commit.template', '.gitmessage');
  r = await call('git:commitTemplate', dir);
  ok(r.success && r.template === 'feat: \n\nAçıklama', 'depo içi göreli şablon okunur, # satırları atılır: ' + JSON.stringify(r.template));
  // Depo ve ev klasörü dışındaki sistem dosyası (ayar kötü niyetle oraya çevrilmiş olsa bile) okunmaz
  const sys = process.platform === 'win32' ? path.join(process.env.windir || 'C:\\Windows', 'win.ini') : '/etc/passwd';
  if (fs.existsSync(sys) && path.relative(os.homedir(), sys).startsWith('..')) {
    g('config', 'commit.template', sys);
    r = await call('git:commitTemplate', dir);
    ok(r.success && r.template === '', 'depo ve ev klasörü dışındaki sistem dosyası OKUNMAZ');
  } else ok(true, 'sistem dosyası bulunamadı, bu denetim atlandı');
  const home = path.join(os.homedir(), `.nova-test-gitmessage-${process.pid}`);
  try {
    fs.writeFileSync(home, 'docs: ev klasörü\n');
    g('config', 'commit.template', home);
    r = await call('git:commitTemplate', dir);
    ok(r.success && r.template === 'docs: ev klasörü', 'ev klasöründeki şablon okunur (~/.gitmessage kullanımı)');
  } finally { try { fs.unlinkSync(home); } catch { /* yok */ } }
  write('big.txt', 'x'.repeat(X.MAX_TEMPLATE + 10));
  g('config', 'commit.template', 'big.txt');
  r = await call('git:commitTemplate', dir);
  ok(r.success && r.template === '', '16 KB üstü şablon reddedilir');
  g('config', 'commit.template', 'yok.txt');
  r = await call('git:commitTemplate', dir);
  ok(r.success && r.template === '', 'olmayan dosya: boş, hata yok');

  fs.rmSync(base, { recursive: true, force: true });
})().catch((e) => { console.error(e); process.exitCode = 1; });
