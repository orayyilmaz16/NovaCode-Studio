// git:numstat sözleşme testi: dosya başına eklenen/silinen satır, izlenmeyen dosya satır sayısı, gizli dosya ve ikili dosya atlanır.
// Çalıştırma: node scripts/tests/git-numstat.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const Module = require('module');
const { execFileSync } = require('child_process');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };

const handlers = new Map();
const origLoad = Module._load;
Module._load = function (req, ...a) { return req === 'electron' ? { ipcMain: { handle: (ch, fn) => handlers.set(ch, fn) } } : origLoad.call(this, req, ...a); };
const git = require(path.join(__dirname, '..', '..', 'electron/git/git.cjs'));
Module._load = origLoad;

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-numstat-'));
const g = (...args) => execFileSync('git', args, { cwd: dir, stdio: 'pipe' }).toString();
const runGit = async (args, cwd, opt) => {
  try { return { success: true, stdout: execFileSync('git', args, { cwd, stdio: 'pipe', maxBuffer: 1 << 26 }).toString(opt && opt.raw ? 'utf8' : 'utf8'), stderr: '' }; }
  catch (e) { return { success: false, stdout: '', stderr: String(e.message) }; }
};

(async () => {
  try {
    g('init', '-q'); g('config', 'user.email', 't@t.t'); g('config', 'user.name', 't'); g('config', 'commit.gpgsign', 'false');
    fs.writeFileSync(path.join(dir, 'a.txt'), 'one\ntwo\nthree\n');
    fs.writeFileSync(path.join(dir, 'gone.txt'), 'x\ny\n');
    g('add', '.'); g('commit', '-q', '-m', 'init');
    fs.writeFileSync(path.join(dir, 'a.txt'), 'one\nTWO\nthree\nfour\nfive\n'); // +3 -1
    fs.rmSync(path.join(dir, 'gone.txt')); // -2
    fs.writeFileSync(path.join(dir, 'new.txt'), 'a\nb\nc'); // 3 satır (sonda satır sonu yok)
    fs.writeFileSync(path.join(dir, '.env'), 'SECRET=1\n');
    fs.writeFileSync(path.join(dir, 'bin.dat'), Buffer.from([1, 2, 0, 3]));
    fs.writeFileSync(path.join(dir, '.gitignore'), '');

    git.register({ runGit, github: { isConnected: () => true }, isValidPath: () => true });
    const r = await handlers.get('git:numstat')({}, dir);
    ok(r.success === true && r.files, 'numstat sonuç döner');
    ok(r.files['a.txt'] && r.files['a.txt'].add === 3 && r.files['a.txt'].del === 1, 'değişen dosya: +3 −1');
    ok(r.files['gone.txt'] && r.files['gone.txt'].add === 0 && r.files['gone.txt'].del === 2, 'silinen dosya: −2');
    ok(r.files['new.txt'] && r.files['new.txt'].add === 3 && r.files['new.txt'].del === 0, 'izlenmeyen dosya satır sayılır (+3)');
    ok(!('.env' in r.files), 'gizli dosya (.env) sayılmaz');
    ok(r.files['bin.dat'] && r.files['bin.dat'].binary === true && r.files['bin.dat'].add === 0, 'ikili dosya satır vermez');
    ok(r.total && r.total.add === 6 && r.total.del === 3, 'toplam doğru (+6 −3)');
    const locked = await (async () => { handlers.clear(); git.register({ runGit, github: { isConnected: () => false }, isValidPath: () => true }); return handlers.get('git:numstat')({}, dir); })();
    ok(locked.success === false, 'GitHub bağlı değilken veri verilmez');
  } catch (e) {
    ok(false, 'beklenmeyen hata: ' + e.message);
  } finally {
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* geçici klasör */ }
  }
  console.log(fails ? `${fails} test başarısız` : 'git numstat testleri geçti');
})();
