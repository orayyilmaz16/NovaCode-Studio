// G26: yarım kalan ağaçların temizliği (sweep). Gerçek geçici git deposu. Çalıştırma: node scripts/tests/agent-worktree-sweep.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile } = require('child_process');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const { createManager } = require(path.join(__dirname, '..', '..', 'electron/ai/agent-worktree.cjs'));
const runGit = (args, cwd) => new Promise((res) => execFile('git', ['-c', 'core.autocrlf=false', ...args], { cwd }, (e, stdout, stderr) => res({ success: !e, stdout: (stdout || '').toString(), stderr: (stderr || '').toString() })));
(async () => {
  const tmp = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'nova-sweep-')));
  const repo = path.join(tmp, 'repo'); fs.mkdirSync(repo);
  const g = (a) => runGit(['-c', 'user.name=T', '-c', 'user.email=t@t.invalid', '-c', 'commit.gpgsign=false', ...a], repo);
  await g(['init', '-q']); fs.writeFileSync(path.join(repo, 'a.txt'), 'x\n'); await g(['add', '-A']); await g(['commit', '-q', '-m', 'ilk']);
  const dataDir = path.join(tmp, 'data'); const m = createManager({ runGit, dataDir });
  const mk = async (id) => (await m.create({ root: repo, id, labelText: id })).entry;
  const eNew = await mk('run-new1'); const eOld = await mk('run-old1'); const eGone = await mk('run-gone'); const eReady = await mk('run-redy');
  fs.writeFileSync(path.join(eReady.dir, 'r.txt'), 'iş\n'); await m.finish('run-redy');
  // eski kayıt: createdAt 8 gün önce; gone: dizin elle silinmiş
  const file = path.join(dataDir, 'agent-worktrees.json'); const l = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const e of l) { if (e.id === 'run-old1' || e.id === 'run-redy') e.createdAt = Date.now() - 8 * 86400000; }
  fs.writeFileSync(file, JSON.stringify(l));
  fs.rmSync(eGone.dir, { recursive: true, force: true });
  const n = await m.sweep(7);
  const left = JSON.parse(fs.readFileSync(file, 'utf8')).map((e) => e.id).sort();
  ok(n === 2, '2 kayıt temizlendi (eski running + dizini kayıp)', String(n));
  ok(!left.includes('run-old1') && !fs.existsSync(eOld.dir), 'eski running ağaç atıldı');
  ok(!left.includes('run-gone'), 'dizini kaybolan kayıt düştü');
  ok(left.includes('run-new1') && fs.existsSync(eNew.dir), 'yeni running ağaca dokunulmadı');
  ok(left.includes('run-redy') && fs.existsSync(eReady.dir), 'ready ağaç yaşlı olsa da korunur (kullanıcı kararı)');
  await m.discard('run-new1'); await m.discard('run-redy');
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(fails ? `\n${fails} test başarısız` : '\nagent-worktree-sweep testleri geçti');
})();
