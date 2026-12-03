// doc-sync README kapısı testi (scripts/doc-sync.mjs check): CHANGELOG'a [feat]/[breaking]/[security] maddesi eklenince README.md de beklenir;
// [fix]/[improve] beklemez; README değişmişse kapı kapanır. Geçici git deposunda gerçek betikle çalışır. Çalıştırma: node scripts/tests/docsync.test.cjs
const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const SCRIPT = path.join(__dirname, '..', 'doc-sync.mjs');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const sh = (cwd, args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const env = { ...process.env }; delete env.NOVA_DOCSYNC;
const check = (cwd) => { const r = spawnSync(process.execPath, [SCRIPT, 'check'], { cwd, encoding: 'utf8', env }); let j = {}; try { j = JSON.parse(r.stdout); } catch { /* çıktı JSON değil */ } return { code: r.status, eksik: j.eksik || [], raw: r.stdout + r.stderr }; };

const CL = (tr) => `# Changelog\n\n## Unreleased\n\n### tr\n${tr.map((x) => `- ${x}`).join('\n')}\n\n### en\n\n`;
function repo() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-ds-'));
  const w = (f, s) => { fs.mkdirSync(path.dirname(path.join(d, f)), { recursive: true }); fs.writeFileSync(path.join(d, f), s); };
  w('CHANGELOG.md', CL([])); w('README.md', '# r\n'); w('src/a.ts', 'export const a = 1;\n'); w('docs/brain/actions/ui-design.md', '---\naction: ui-design\n---\n');
  sh(d, ['init', '-q']); sh(d, ['config', 'user.email', 't@t.t']); sh(d, ['config', 'user.name', 't']);
  sh(d, ['add', '-A']); sh(d, ['commit', '-qm', 'init']);
  return { d, w };
}
const touchCode = ({ d, w }) => { w('src/a.ts', 'export const a = 2;\n'); w('docs/brain/actions/ui-design.md', '---\naction: ui-design\n---\nguncel\n'); };

{
  const r = repo(); touchCode(r); r.w('CHANGELOG.md', CL(['[feat] **Yeni:** ayrıntı']));
  const c = check(r.d);
  ok(c.code === 1 && c.eksik.some((x) => x.startsWith('README.md')), '[feat] eklendi, README değişmedi → README bekleniyor', c.raw);
  r.w('README.md', '# r\nyeni özellik\n');
  const c2 = check(r.d);
  ok(!c2.eksik.some((x) => x.startsWith('README.md')) && c2.code === 0, 'README de değişince kapı kapanır', c2.raw);
}
{
  const r = repo(); touchCode(r); r.w('CHANGELOG.md', CL(['[fix] **Hata:** düzeltildi', '[improve] hızlandı']));
  const c = check(r.d);
  ok(!c.eksik.some((x) => x.startsWith('README.md')) && c.code === 0, '[fix]/[improve] README beklemez (gürültü yok)', c.raw);
}
{
  const r = repo(); touchCode(r); r.w('CHANGELOG.md', CL(['[security] **Koruma:** eklendi']));
  ok(check(r.d).eksik.some((x) => x.startsWith('README.md')), '[security] maddesi de README bekler');
}
{
  const r = repo(); touchCode(r); r.w('CHANGELOG.md', CL(['[breaking] **Kırıcı:** değişti']));
  ok(check(r.d).eksik.some((x) => x.startsWith('README.md')), '[breaking] maddesi de README bekler');
}
{
  const r = repo(); r.w('CHANGELOG.md', CL(['[feat] **Yalnız belge turu:** x']));
  const c = check(r.d);
  ok(c.eksik.some((x) => x.startsWith('README.md')), 'CHANGELOG [feat] varsa kod olmasa da README beklenir (özellik notu README\'siz kalmaz)', c.raw);
}

console.log(fails ? `\n${fails} test başarısız` : '\ntüm testler geçti');
