// run_command dosya etkileri → kontrol noktası (gerçek git deposu). Çalıştırma: node scripts/tests/cmd-effects.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const FX = require(path.join(root, 'electron/ai/cmd-effects.cjs'));
const CP = require(path.join(root, 'electron/ai/checkpoints.cjs'));
const tools = fs.readFileSync(path.join(root, 'electron/ai/ai-tools.cjs'), 'utf8');
const ai = fs.readFileSync(path.join(root, 'electron/ai/ai.cjs'), 'utf8');
const git = (cwd, ...a) => spawnSync('git', a, { cwd, encoding: 'utf8', windowsHide: true });
(async () => {
  ok(/ctx\.cmdFx\.begin\(root\)/.test(tools) && /ctx\.cmdFx\.finish\(fx\)/.test(tools) && /cmdFx: \{ begin:/.test(ai) && /checkpoints\.recordBefore\(runId, root, run\.cpN/.test(ai), 'run_command, komut öncesi/sonrası cmdFx ile bağlı; etkiler kontrol noktasına yazılır');
  ok(typeof CP.recordBefore === 'function', 'checkpoints.recordBefore var');
  if (git(os.tmpdir(), '--version').status !== 0) { console.log('atlandı  git yok'); return; }
  const tmp = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'nova-fx-')));
  git(tmp, 'init', '-q'); git(tmp, 'config', 'user.email', 'a@b.c'); git(tmp, 'config', 'user.name', 'a'); git(tmp, 'config', 'commit.gpgsign', 'false');
  fs.writeFileSync(path.join(tmp, 'a.txt'), 'A0\n'); fs.writeFileSync(path.join(tmp, 'b.txt'), 'B0\n'); fs.writeFileSync(path.join(tmp, '.gitignore'), 'ign.txt\n');
  git(tmp, 'add', '-A'); git(tmp, 'commit', '-q', '-m', 'ilk');
  fs.writeFileSync(path.join(tmp, 'a.txt'), 'A-kirli\n'); // izlenen + komuttan ÖNCE işlenmemiş değişiklik: geri alma buna dönmeli
  fs.writeFileSync(path.join(tmp, 'u.txt'), 'U0\n'); // izlenmeyen, komutla değişecek
  fs.writeFileSync(path.join(tmp, 'ign.txt'), 'I0\n'); // gitignore: izlenmez
  const st = await FX.begin(tmp);
  ok(st && st.files.has('a.txt') && st.files.has('u.txt') && !st.files.has('ign.txt'), 'durum özeti: izlenen + izlenmeyen var, gitignore yok');
  await new Promise((r) => setTimeout(r, 30));
  fs.writeFileSync(path.join(tmp, 'a.txt'), 'A-komut\n'); fs.writeFileSync(path.join(tmp, 'u.txt'), 'U-komut\n');
  fs.unlinkSync(path.join(tmp, 'b.txt')); fs.writeFileSync(path.join(tmp, 'yeni.txt'), 'Y\n'); fs.writeFileSync(path.join(tmp, 'ign.txt'), 'I1\n');
  fs.writeFileSync(path.join(tmp, 'c.txt'), 'C\n'); git(tmp, 'add', 'c.txt'); git(tmp, 'commit', '-q', '-m', 'komut');
  const recs = [];
  const r = await FX.end(st, (abs, before, skipped) => { recs.push({ rel: path.relative(tmp, abs).replace(/\\/g, '/'), before, skipped }); CP.recordBefore('run-fx', tmp, 1, abs, before, skipped); });
  const by = (n) => recs.find((x) => x.rel === n);
  ok(r.changed.includes('a.txt') && r.changed.includes('u.txt') && r.deleted.includes('b.txt') && r.created.includes('yeni.txt') && !recs.some((x) => x.rel === 'ign.txt'), 'değişen/oluşan/silinen doğru ayrılır; gitignore dosyası izlenmez');
  ok(by('a.txt').before === 'A-kirli\n' && by('u.txt').before === 'U0\n' && by('b.txt').before === 'B0\n' && by('yeni.txt').before === null, 'eski içerikler doğru: işlenmemiş değişiklik, izlenmeyen dosya, silinen dosya, yeni dosya (null)');
  ok(r.headMoved && /\[git\] HEAD/.test(FX.note(r)) && /git reset --soft/.test(FX.note(r)) && /\[komut etkisi\]/.test(FX.note(r)), 'HEAD değişimi raporlanır, otomatik reset yok (yalnız öneri)');
  CP.seal('run-fx', 1);
  const plan = CP.plan('run-fx', 1);
  ok(plan.length >= 4 && plan.find((p) => p.rel === 'yeni.txt').action === 'delete' && plan.find((p) => p.rel === 'a.txt').action === 'restore' && plan.every((p) => !p.userChanged), 'kontrol noktası planı: yeni dosya silinir, diğerleri geri yüklenir, kullanıcı değişikliği yok');
  const res = await CP.apply('run-fx', 1, plan.map((p) => p.rel), { resolve: (rt, rel) => path.join(rt, rel), snap: null });
  ok(res.failed.length === 0 && fs.readFileSync(path.join(tmp, 'a.txt'), 'utf8') === 'A-kirli\n' && fs.readFileSync(path.join(tmp, 'u.txt'), 'utf8') === 'U0\n' && fs.readFileSync(path.join(tmp, 'b.txt'), 'utf8') === 'B0\n' && !fs.existsSync(path.join(tmp, 'yeni.txt')), 'geri alma komut öncesi dosya durumuna döner (b geri gelir, yeni silinir)');
  ok(fs.readFileSync(path.join(tmp, 'ign.txt'), 'utf8') === 'I1\n', 'gitignore dosyasına dokunulmaz');
  const nogit = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'nova-fxn-')));
  ok((await FX.begin(nogit)) === null && FX.note(await FX.end(null, () => {})) === '', 'git deposu değilse izleme yok (null, boş not)');
  const quiet = await FX.begin(tmp); const rq = await FX.end(quiet, () => {});
  ok(!rq.changed.length && !rq.created.length && !rq.deleted.length && FX.note({ ...rq, headMoved: false, branchMoved: false }) === '', 'etkisiz komut: not boş');
  fs.rmSync(tmp, { recursive: true, force: true }); fs.rmSync(nogit, { recursive: true, force: true });
  console.log(fails ? `\n${fails} test başarısız` : '\ncmd-effects testleri geçti');
})();
