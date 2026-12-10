// main birleştirme çözücüsü testi (scripts/sync-main.mjs): çakışma ayrıştırma, dosya başına strateji, CHANGELOG birleştirme,
// ve geçici git deposunda gerçek birleştirme (sürüm + CHANGELOG + AGENT.md Durum). Çalıştırma: node scripts/tests/sync-main.test.cjs
const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');

const SCRIPT = path.join(__dirname, '..', 'sync-main.mjs');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

(async () => {
  const M = await import(pathToFileURL(SCRIPT).href);

  // --- ayrıştırma ve strateji ---
  const conf = 'a\n<<<<<<< HEAD\nbizim\n=======\nonların\n>>>>>>> origin/main\nb';
  const parts = M.parseConflicts(conf);
  ok(parts.length === 3 && parts[1].ours[0] === 'bizim' && parts[1].theirs[0] === 'onların', 'çakışma bloğu ayrıştırılır');
  ok(M.resolveText('docs/brain/STATE.md', conf).text === 'a\nonların\nb', 'STATE.md: main alınır');
  ok(M.resolveText('docs/brain/LOG.md', conf).text === 'a\nbizim\nonların\nb', 'LOG.md: iki taraf birleşir');
  ok(M.resolveText('src/App.tsx', conf).unresolved === 1, 'kaynak kod: elle çözüme bırakılır');
  const ver = 'x\n<<<<<<< HEAD\n  "version": "1.2.0",\n=======\n  "version": "1.3.0",\n>>>>>>> origin/main\ny';
  ok(M.resolveText('package.json', ver).text.includes('1.3.0') && !M.resolveText('package.json', ver).text.includes('1.2.0'), 'package.json: yalnız sürüm çakışırsa main');
  const dep = 'x\n<<<<<<< HEAD\n  "react": "^19.0.0",\n=======\n  "react": "^19.1.0",\n>>>>>>> origin/main\ny';
  ok(M.resolveText('package.json', dep).unresolved === 1, 'package.json: bağımlılık çakışması elle');
  const blk = '<!-- version:start -->\n<<<<<<< HEAD\nv1\n=======\nv2\n>>>>>>> origin/main\n<!-- version:end -->';
  ok(M.resolveText('CLAUDE.md', blk).text.includes('v2'), 'işaretli blok: main');
  const outside = 'text\n<<<<<<< HEAD\nA\n=======\nB\n>>>>>>> origin/main';
  ok(M.resolveText('README.md', outside).unresolved === 1, 'README blok dışı çakışma elle');
  ok(M.resolveText('AGENT.md', outside).text === 'text\nA\nB', 'AGENT.md Durum: iki taraf korunur');

  // --- CHANGELOG ---
  const ours = '# Changelog\n\n## Unreleased\n\n### tr\n\n- [fix] **Yeni:** a\n- [feat] **Yayımlanmış:** b\n\n### en\n\n- [fix] **New:** a\n- [feat] **Released:** b\n\n## 1.0.0 - 01.01.2026\n- eski\n';
  const theirs = '# Changelog\n\n## Unreleased\n\n### en\n\n## 1.1.0 - 02.01.2026\n#### Yeni özellikler\n- **Yayımlanmış:** b\n#### New\n- **Released:** b\n\n## 1.0.0 - 01.01.2026\n- eski\n';
  const mc = M.mergeChangelog(ours, theirs);
  ok(mc.includes('- [fix] **Yeni:** a') && mc.includes('- [fix] **New:** a'), 'CHANGELOG: yayımlanmamış maddeler tr+en korunur');
  ok(!mc.includes('[feat] **Yayımlanmış:**') && !mc.includes('[feat] **Released:**'), 'CHANGELOG: main\'in yayımladığı madde çoğalmaz');
  ok(mc.indexOf('### tr') > mc.indexOf('## Unreleased') && mc.indexOf('### tr') < mc.indexOf('## 1.1.0'), 'CHANGELOG: eksik "### tr" Unreleased içinde kurulur');
  ok(mc.includes('## 1.1.0 - 02.01.2026'), 'CHANGELOG: main\'in sürüm bölümü korunur');
  ok(M.mergeChangelog(ours, ours) === ours, 'CHANGELOG: aynı içerik değişmez');

  // --- gerçek git birleştirmesi ---
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-sync-'));
  const sh = (...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const w = (f, s) => fs.writeFileSync(path.join(dir, f), s);
  const base = {
    'package.json': '{\n  "name": "x",\n  "version": "1.0.0"\n}\n',
    'AGENT.md': '# a\n\n## Durum\n- eski\n',
    'CHANGELOG.md': '# Changelog\n\n## Unreleased\n\n### tr\n\n### en\n\n## 1.0.0 - 01.01.2026\n- ilk\n',
    'src.txt': 'k\n'
  };
  sh('init', '-q', '-b', 'main'); sh('config', 'user.email', 't@example.com'); sh('config', 'user.name', 't'); sh('config', 'commit.gpgsign', 'false');
  for (const [f, s] of Object.entries(base)) w(f, s);
  sh('add', '-A'); sh('commit', '-qm', 'base');
  sh('remote', 'add', 'origin', dir); // kendisi: fetch origin main boş işlem
  sh('checkout', '-qb', 'auto/x');
  w('AGENT.md', '# a\n\n## Durum\n- dal notu\n- eski\n');
  w('CHANGELOG.md', base['CHANGELOG.md'].replace('### tr\n', '### tr\n\n- [fix] **Dal maddesi:** a\n').replace('### en\n', '### en\n\n- [fix] **Branch item:** a\n'));
  sh('commit', '-qam', 'dal');
  sh('checkout', '-q', 'main');
  w('package.json', base['package.json'].replace('1.0.0', '1.1.0'));
  w('AGENT.md', '# a\n\n## Durum\n- main notu\n- eski\n');
  w('CHANGELOG.md', '# Changelog\n\n## Unreleased\n\n### tr\n\n### en\n\n## 1.1.0 - 02.01.2026\n- yeni sürüm\n\n## 1.0.0 - 01.01.2026\n- ilk\n');
  sh('commit', '-qam', 'main sürümü');
  sh('checkout', '-q', 'auto/x');
  const r = spawnSync(process.execPath, [SCRIPT], { cwd: dir, encoding: 'utf8' });
  ok(r.status === 0, 'betik çakışmaları çözüp çıkış 0 verir', r.stdout + r.stderr);
  ok(!sh('status', '--porcelain'), 'birleştirme sonrası ağaç temiz');
  const cl = fs.readFileSync(path.join(dir, 'CHANGELOG.md'), 'utf8');
  ok(cl.includes('## 1.1.0 - 02.01.2026') && cl.includes('**Dal maddesi:**') && cl.includes('**Branch item:**'), 'gerçek birleştirme: CHANGELOG main bölümü + dal maddeleri');
  const ag = fs.readFileSync(path.join(dir, 'AGENT.md'), 'utf8');
  ok(ag.includes('dal notu') && ag.includes('main notu'), 'gerçek birleştirme: AGENT.md iki Durum notu');
  ok(/"version": "1.1.0"/.test(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')), 'gerçek birleştirme: sürüm main\'den');
  ok(sh('log', '-1', '--pretty=%P').split(' ').length === 2, 'merge commit atıldı');

  // bilinmeyen çakışma: birleştirme açık kalır, çıkış 2
  sh('checkout', '-q', 'main'); w('src.txt', 'main\n'); sh('commit', '-qam', 'm2');
  sh('checkout', '-q', 'auto/x'); w('src.txt', 'dal\n'); sh('commit', '-qam', 'd2');
  const r2 = spawnSync(process.execPath, [SCRIPT], { cwd: dir, encoding: 'utf8' });
  ok(r2.status === 2 && /src\.txt/.test(r2.stdout), 'bilinmeyen çakışma: elle listelenir, çıkış 2', r2.stdout + r2.stderr);
  ok(fs.existsSync(path.join(dir, '.git', 'MERGE_HEAD')), 'bilinmeyen çakışma: birleştirme açık bırakılır');
  fs.rmSync(dir, { recursive: true, force: true });

  console.log(fails ? `\n${fails} denetim başarısız` : '\nTüm sync-main testleri geçti');
})();
