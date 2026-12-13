// Sürüm notu parçaları testi (changelog.d/): ayrıştırma, changelog:add, release.mjs plan/prepare entegrasyonu (parça tüketilir),
// iki dalın aynı anda parça eklemesi çakışmaz. Çalıştırma: node scripts/tests/changelog-fragments.test.cjs
const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');

const S = path.join(__dirname, '..');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

(async () => {
  const L = await import(pathToFileURL(path.join(S, 'changelog-lib.mjs')).href);

  const p = L.parseFragment('### tr\n\n- [fix] **A:** a\n  devam\n\n### en\n\n- [fix] **A:** a\nnot\n');
  ok(p.tr.length === 1 && p.tr[0].includes('devam') && p.en.length === 1, 'parça ayrıştırılır (çok satırlı madde, tr/en)');
  ok(L.isFragmentPath('changelog.d/20261211-x.md') && !L.isFragmentPath('changelog.d/README.md') && !L.isFragmentPath('docs/x.md'), 'yol denetimi: README ve başka klasör parça sayılmaz');
  ok(L.parseFragment(L.renderFragment('feat', '**T:** a', '**T:** b')).en[0] === '- [feat] **T:** b', 'renderFragment ↔ parseFragment gidiş-dönüş');

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-frag-'));
  const sh = (...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  const node = (script, ...a) => spawnSync(process.execPath, [path.join(S, script), ...a], { cwd: dir, encoding: 'utf8' });
  const w = (f, s) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), s); };
  w('package.json', '{\n  "name": "x",\n  "version": "1.3.0"\n}\n');
  w('CHANGELOG.md', '# Changelog\n\n## Unreleased\n\n### tr\n\n### en\n\n## 1.3.0 - 01.01.2026\n### Türkçe\n- eski\n');
  w('CLAUDE.md', '# c\n<!-- version:start -->\nx\n<!-- version:end -->\n');
  w('AGENT.md', '# a\n<!-- release:start -->\nx\n<!-- release:end -->\n');
  sh('init', '-q', '-b', 'main'); sh('config', 'user.email', 't@t.t'); sh('config', 'user.name', 't'); sh('config', 'commit.gpgsign', 'false');
  sh('add', '-A'); sh('commit', '-qm', 'init'); sh('tag', 'v1.3.0');

  const bad = node('changelog-add.mjs', '--tag', 'oops', '--tr', 'a', '--en', 'b');
  ok(bad.status === 1, 'changelog:add geçersiz etiketi reddeder');
  const add = node('changelog-add.mjs', '--tag', 'fix', '--slug', 'Deneme Ş', '--tr', '**Hata:** düzeldi', '--en', '**Bug:** fixed');
  const files = fs.readdirSync(path.join(dir, 'changelog.d'));
  ok(add.status === 0 && files.length === 1 && /^\d{8}-\d{6}-deneme-s-[0-9a-f]{4}\.md$/.test(files[0]), 'changelog:add zaman damgalı, güvenli adlı dosya yazar', add.stdout + add.stderr + files);
  ok(!fs.readFileSync(path.join(dir, 'CHANGELOG.md'), 'utf8').includes('Hata'), 'changelog:add CHANGELOG.md\'ye dokunmaz');

  const plan = JSON.parse(node('release.mjs', 'plan').stdout);
  ok(plan.action === 'release' && plan.level === 'patch' && plan.bullets.tr === 1 && plan.bullets.en === 1, 'plan: yalnız parçadan sürüm çıkar (patch)', JSON.stringify(plan));

  const prep = node('release.mjs', 'prepare');
  ok(prep.status === 0, 'prepare başarılı', prep.stdout + prep.stderr);
  const cl = fs.readFileSync(path.join(dir, 'CHANGELOG.md'), 'utf8');
  ok(cl.includes('## 1.3.1') && cl.includes('**Hata:** düzeldi') && cl.includes('**Bug:** fixed'), 'prepare: parça maddeleri sürüm bölümüne girer');
  ok(!fs.existsSync(path.join(dir, 'changelog.d')) || fs.readdirSync(path.join(dir, 'changelog.d')).filter((n) => n !== 'README.md').length === 0, 'prepare: tüketilen parça silinir');

  // iki dal aynı anda parça ekler → birleşirken çakışma yok
  sh('add', '-A'); sh('commit', '-qm', 'rel'); sh('tag', 'v1.3.1');
  sh('checkout', '-qb', 'a'); node('changelog-add.mjs', '--tag', 'fix', '--slug', 'x', '--tr', '**A:** a', '--en', '**A:** a'); sh('add', '-A'); sh('commit', '-qm', 'a');
  sh('checkout', '-q', 'main'); sh('checkout', '-qb', 'b'); node('changelog-add.mjs', '--tag', 'fix', '--slug', 'x', '--tr', '**B:** b', '--en', '**B:** b'); sh('add', '-A'); sh('commit', '-qm', 'b');
  const mg = spawnSync('git', ['merge', '--no-edit', 'a'], { cwd: dir, encoding: 'utf8' });
  const n = fs.readdirSync(path.join(dir, 'changelog.d')).length;
  ok(mg.status === 0 && n === 2, 'iki dalın parçaları çakışmadan birleşir', mg.stdout + mg.stderr);

  // --- Durum parçaları (durum.d/): ekleme, en yeni 10, blok basma, iki dal çakışmaz ---
  const D = path.join(dir, 'durum.d');
  for (let i = 1; i <= 12; i++) {
    const r = spawnSync(process.execPath, [path.join(S, 'durum-add.mjs'), '--slug', 'n' + i, '--text', 'not ' + i], { cwd: dir, encoding: 'utf8' });
    if (r.status !== 0) ok(false, 'durum-add çalışır', r.stderr);
    fs.utimesSync(path.join(D, fs.readdirSync(D).sort().pop()), new Date(), new Date());
  }
  // açık maddeli not budanmaz (DURUM_KEEP üstünde bile); çözülmüş ("Açık: yok") ve açıksız eski notlar budanır; HARD_MAX aşılırsa en eskiler gider
  ok(L.hasOpenItem('- 10.12.2026: iş. Açık: gerçek deneme gerekli <!-- alan: mcp -->') && L.hasOpenItem('x Açık işler: bir şey') && !L.hasOpenItem('iş. Açık: yok (giderildi)') && !L.hasOpenItem('açıksız not') && !L.hasOpenItem('Açık: — ') && !L.hasOpenItem('<!-- Açık: gizli --> bitti'), 'hasOpenItem: açık madde, "yok/—" çözülmüş, yorum içindeki sayılmaz');
  const names = Array.from({ length: 40 }, (_, i) => `2026${String(i).padStart(4, '0')}-n.md`);
  const body = (n) => (n === names[0] ? 'iş. Açık: eski ama açık' : n === names[1] ? 'bitti. Açık: yok' : 'not');
  const pr = L.durumToPrune(names, body);
  ok(!pr.includes(names[0]) && pr.includes(names[1]) && pr.length === 9, 'budama: KEEP (30) üstündeki notlardan yalnız açık maddesizler silinir (açık olan en eski not korunur)', pr.length + ' ' + pr.slice(0, 3));
  const many = Array.from({ length: 80 }, (_, i) => `2026${String(i).padStart(4, '0')}-n.md`);
  const pr2 = L.durumToPrune(many, () => 'iş. Açık: hepsi açık');
  ok(pr2.length === 80 - L.DURUM_HARD_MAX && pr2.includes(many[0]) && !pr2.includes(many[79]), 'budama: hepsi açık olsa da toplam DURUM_HARD_MAX\'ı aşmaz (en eskiler gider)', String(pr2.length));
  const shown = L.readDurum(dir);
  ok(shown.length === 10 && /^- \d{2}\.\d{2}\.\d{4}: not /.test(shown[0]), 'readDurum en yeni 10 notu tarihli satır olarak verir', JSON.stringify(shown.slice(0, 2)));
  ok(spawnSync(process.execPath, [path.join(S, 'durum-add.mjs')], { cwd: dir }).status === 1, 'durum-add metinsiz reddeder');
  sh('add', '-A'); sh('commit', '-qm', 'durum');
  sh('checkout', '-qb', 'da'); spawnSync(process.execPath, [path.join(S, 'durum-add.mjs'), '--slug', 'x', '--text', 'A'], { cwd: dir }); sh('add', '-A'); sh('commit', '-qm', 'da');
  sh('checkout', '-q', 'b'); spawnSync(process.execPath, [path.join(S, 'durum-add.mjs'), '--slug', 'x', '--text', 'B'], { cwd: dir }); sh('add', '-A'); sh('commit', '-qm', 'db');
  const mg2 = spawnSync('git', ['merge', '--no-edit', 'da'], { cwd: dir, encoding: 'utf8' });
  ok(mg2.status === 0, 'iki dalın Durum notları çakışmadan birleşir', mg2.stdout + mg2.stderr);

  fs.rmSync(dir, { recursive: true, force: true });
  console.log(fails ? `\n${fails} denetim başarısız` : '\nTüm changelog-fragments testleri geçti');
})();
