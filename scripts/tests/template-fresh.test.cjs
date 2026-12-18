// Şablon güncelliği (scripts/template-fresh.mjs): saf aralık kontrolü ve ayrıştırıcılar; gerçek şablonlar ayrıştırılabilir. Ağ yok.
// Çalıştırma: node scripts/tests/template-fresh.test.cjs
const path = require('path');
const { pathToFileURL } = require('url');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');

(async () => {
  const { satisfiesPip, parseRequirements, parsePipVersions } = await import(pathToFileURL(path.join(ROOT, 'scripts', 'template-fresh.mjs')).href);
  ok(satisfiesPip('>=3.1,<4', '3.1.0') && satisfiesPip('>=3.1,<4', '3.9.9'), 'Flask aralığı: 3.1.0 ve 3.9.9 karşılar');
  ok(!satisfiesPip('>=3.1,<4', '3.0.3') && !satisfiesPip('>=3.1,<4', '4.0.0'), 'alt ve üst sınırın dışı karşılamaz (4.0.0 hariç)');
  ok(satisfiesPip('==2.0.1', '2.0.1') && !satisfiesPip('==2.0.1', '2.0.2'), '== tam eşleşme');
  ok(satisfiesPip('~=3.1', '3.5.0') && !satisfiesPip('~=3.1', '4.0.0') && satisfiesPip('~=3.1.2', '3.1.9') && !satisfiesPip('~=3.1.2', '3.2.0'), '~= uyumlu sürüm kuralı');
  ok(!satisfiesPip('>=3.1,!=3.2', '3.3.0') && !satisfiesPip('abc', '1.0.0') && !satisfiesPip('>=1', 'x'), 'bilinmeyen operatör/bozuk sürüm güvenli tarafta (false)');
  const req = parseRequirements('# yorum\nFlask>=3.1,<4\n\nrequests == 2.32.0  # not\nsatir-yok\n');
  ok(req.Flask === '>=3.1,<4' && req.requests === '==2.32.0' && Object.keys(req).length === 2, 'requirements.txt ayrıştırma');
  ok(parsePipVersions('Flask (3.1.2)\nAvailable versions: 3.1.2, 3.1.1, 3.0.3, 3.2.0rc1\n').join() === '3.1.2,3.1.1,3.0.3', 'pip index çıktısı: ön sürümler elenir');
  ok(parsePipVersions('hata').length === 0, 'çıktı beklenmedikse boş liste');
  // gerçek şablonlar
  const { TEMPLATES } = require(path.join(ROOT, 'electron', 'workspace', 'templates.cjs'));
  const fl = TEMPLATES.find((t) => t.id === 'flask');
  ok(parseRequirements(fl.files['requirements.txt']).Flask === '>=3.1,<4', 'flask şablonu: requirements.txt ayrıştırılır');
  const rj = JSON.parse(TEMPLATES.find((t) => t.id === 'react').files['package.json'].replace(/\{\{name\}\}/g, 'x'));
  ok(Object.keys({ ...rj.dependencies, ...rj.devDependencies }).length === 4, 'react şablonu: 4 bağımlılık aralığı okunur');
  console.log(fails ? `\n${fails} hata` : '\ntemplate-fresh testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
