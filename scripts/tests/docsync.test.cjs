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
  w('CHANGELOG.md', CL([])); w('README.md', '# r\n'); w('AGENT.md', '# a\n## Durum\n'); w('src/a.ts', 'export const a = 1;\n'); w('docs/brain/actions/ui-design.md', '---\naction: ui-design\n---\n');
  sh(d, ['init', '-q']); sh(d, ['config', 'user.email', 't@t.t']); sh(d, ['config', 'user.name', 't']);
  sh(d, ['add', '-A']); sh(d, ['commit', '-qm', 'init']);
  return { d, w };
}
const touchCode = ({ d, w }) => { w('src/a.ts', 'export const a = 2;\n'); w('docs/brain/actions/ui-design.md', '---\naction: ui-design\n---\nguncel\n'); w('AGENT.md', '# a\n## Durum\n- not\n'); };

{
  const r = repo(); touchCode(r); r.w('CHANGELOG.md', CL(['[feat] **Yeni:** ayrıntı']));
  const c = check(r.d);
  ok(c.code === 1 && c.eksik.some((x) => x.startsWith('README.md')), '[feat] eklendi, README değişmedi → README bekleniyor', c.raw);
  r.w('README.md', '# r\nyeni özellik\n');
  const c2 = check(r.d);
  ok(!c2.eksik.some((x) => x.startsWith('README.md')), 'README de değişince README kapısı kapanır', c2.raw);
  ok(c2.eksik.some((x) => x.startsWith('docs/wiki/')), '[feat] eklendi, wiki değişmedi → wiki bekleniyor', c2.raw);
  r.w('docs/wiki/Home.md', '# w\n');
  const c3 = check(r.d);
  ok(c3.code === 0 && c3.eksik.length === 0, 'README + wiki değişince kapı kapanır', c3.raw);
}
{
  const r = repo(); touchCode(r); r.w('CHANGELOG.md', CL(['[fix] **Hata:** düzeltildi', '[improve] hızlandı']));
  const c = check(r.d);
  ok(!c.eksik.some((x) => x.startsWith('README.md') || x.startsWith('docs/wiki/')) && c.code === 0, '[fix]/[improve] README ve wiki beklemez (gürültü yok)', c.raw);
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

// Kasa kapısı (stop): brain:check hata verirse tur BİR KEZ durdurulur; ikinci seferde (stop_hook_active) durdurmaz; kapatılabilir.
// Geçici depoda sahte scripts/brain.mjs kullanılır; auto-commit.mjs yoktur, yani hiçbir şey commit/push edilmez.
{
  const stop = (cwd, input, extra = {}) => { const r = spawnSync(process.execPath, [SCRIPT, 'stop'], { cwd, input: JSON.stringify(input), encoding: 'utf8', env: { ...env, ...extra } }); let j = null; try { j = JSON.parse(r.stdout); } catch { /* engel yok */ } return { j, raw: r.stdout + r.stderr }; };
  const stub = (r, failing) => { r.w('scripts/brain.mjs', `const a = process.argv.slice(2);\nif (a.includes('--check') && ${failing}) { console.log('HATA: kasa: kırık referans: docs/x.md → [[yok]]'); console.log('HATA: kasa: yetim not (hiç bağlantı yok): y.md'); process.exit(1); }\n`);
    sh(r.d, ['add', '-A']); sh(r.d, ['commit', '-qm', 'stub']); // sahte betik değişiklik sayılmasın
  };
  const bad = repo(); stub(bad, true);
  const s1 = stop(bad.d, {});
  ok(s1.j && s1.j.decision === 'block' && /brain:check\) 2 hata/.test(s1.j.reason) && /kırık referans/.test(s1.j.reason), 'kasa kapısı: brain:check hatası tur sonunda bir kez engellenir ve hata satırları iletilir', s1.raw);
  const s2 = stop(bad.d, { stop_hook_active: true });
  ok(!s2.j || s2.j.decision !== 'block', 'kasa kapısı: ikinci seferde engellemez (döngü yok)', s2.raw);
  const s3 = stop(bad.d, {}, { NOVA_BRAINGATE: 'off' });
  ok(!s3.j || s3.j.decision !== 'block', 'kasa kapısı: NOVA_BRAINGATE=off ile kapanır', s3.raw);
  const good = repo(); stub(good, false);
  ok(!(stop(good.d, {}).j || {}).decision, 'kasa kapısı: temiz kasada engellemez');
  const none = repo();
  ok(!(stop(none.d, {}).j || {}).decision, 'kasa kapısı: scripts/brain.mjs olmayan depoda atlanır');
}

console.log(fails ? `\n${fails} test başarısız` : '\ntüm testler geçti');
{
  const r = repo(); r.w('src/a.ts', 'export const a = 3;\n'); r.w('docs/brain/actions/ui-design.md', '---\naction: ui-design\n---\nguncel\n');
  const c = check(r.d);
  ok(c.code === 1 && c.eksik.some((x) => x.startsWith('AGENT.md')), 'kod değişti, AGENT.md değişmedi → Durum notu bekleniyor', c.raw);
  r.w('AGENT.md', '# a\n## Durum\n- yeni not\n');
  ok(!check(r.d).eksik.some((x) => x.startsWith('AGENT.md')), 'AGENT.md güncellenince kapı kapanır');
}
