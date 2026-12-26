// G2 kalıcılığı: yeniden açılışta geri alma, kök eşleşmesi, kurcalanmış dosya, 7 gün saklama, silme. Çalıştırma: node scripts/tests/checkpoints-persist.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const C = require(path.join(root, 'electron/ai/checkpoints.cjs'));
const { resolveInRoot } = require(path.join(root, 'electron/ai/ai-tools.cjs'));
(async () => {
  const tmp = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'nova-cpp-')));
  const proj = path.join(tmp, 'proje'); fs.mkdirSync(proj); const other = path.join(tmp, 'baska'); fs.mkdirSync(other);
  const dir = path.join(tmp, 'cp');
  let live = proj;
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, 'eski.json'), '{}'); const old = new Date(Date.now() - 8 * 86400000); fs.utimesSync(path.join(dir, 'eski.json'), old, old);
  C.configure({ dir, getRoot: () => live });
  ok(!fs.existsSync(path.join(dir, 'eski.json')), '7 günden eski kayıt açılışta silinir');
  const f = path.join(proj, 'a.txt'); fs.writeFileSync(f, 'A0\n');
  C.record('run-1', proj, 1, f); fs.writeFileSync(f, 'A1\n'); C.seal('run-1', 1);
  ok(fs.existsSync(path.join(dir, 'run-1.json')), 'seal sonrası diske yazılır');
  C._store.clear(); // uygulama yeniden açıldı
  ok(C.list('run-1').length === 1 && C.plan('run-1', 1)[0].before === 'A0\n', 'yeniden açılışta adımlar ve eski içerik yüklenir');
  live = other; C._store.clear();
  ok(C.list('run-1').length === 0, 'başka klasör açıkken kayıt yüklenmez');
  live = proj; C._store.clear();
  // kurcalama: kök dışı dosya yolu
  const evil = JSON.parse(fs.readFileSync(path.join(dir, 'run-1.json'), 'utf8'));
  evil.turns[0][1].push([path.join(other, 'zarar.txt'), { before: 'x', after: 'y', skipped: false }]);
  fs.writeFileSync(path.join(dir, 'run-2.json'), JSON.stringify(evil));
  ok(C.list('run-2')[0].files.join() === 'a.txt', 'kurcalanmış kayıttaki kök dışı yol atılır');
  fs.writeFileSync(path.join(dir, 'run-3.json'), '{bozuk'); ok(C.list('run-3').length === 0 && C.list('../../x').length === 0, 'bozuk dosya ve geçersiz kimlik sessizce boş döner');
  const r = await C.apply('run-1', 1, ['a.txt'], { resolve: resolveInRoot, snap: async () => {} });
  ok(r.restored.join() === 'a.txt' && fs.readFileSync(f, 'utf8') === 'A0\n', 'yüklenen kayıttan geri alma çalışır');
  C._store.clear(); ok(C.list('run-1').length === 0, 'geri alınan adım diskten de düşer');
  C.record('run-4', proj, 1, f); fs.writeFileSync(f, 'A9\n'); C.seal('run-4', 1); C.clear('run-4');
  ok(!fs.existsSync(path.join(dir, 'run-4.json')), 'clear diskteki kaydı da siler');
  C.configure({}); fs.rmSync(tmp, { recursive: true, force: true });
  console.log(fails ? `\n${fails} test başarısız` : '\ncheckpoints-persist testleri geçti');
})();
