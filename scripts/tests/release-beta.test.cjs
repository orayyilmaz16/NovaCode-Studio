// Beta (ön sürüm) kanalı testi (scripts/release.mjs --channel beta): vX.Y.Z-beta.N hesabı, kararlı akışın beta etiketlerinden etkilenmemesi,
// parçaların/VERSIONS/CLAUDE bloklarının korunması, etiket kapısı ve CI iş akışı kuralları. Dış etki yok: geçici git depolarında çalışır.
// Çalıştırma: node scripts/tests/release-beta.test.cjs
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const SCRIPT = path.join(ROOT, 'scripts', 'release.mjs');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

const sh = (cwd, cmd, args) => execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const release = (cwd, ...args) => execFileSync(process.execPath, [SCRIPT, ...args], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const fail = (cwd, ...args) => { try { release(cwd, ...args); return 0; } catch (e) { return e.status; } };
const rd = (d, f) => fs.readFileSync(path.join(d, f), 'utf8');
const exists = (d, f) => fs.existsSync(path.join(d, f));

function repo({ tr = ['[fix] **Hata:** düzeltildi'], en = ['[fix] **Bug:** fixed'], version = '1.3.0', tag = 'v1.3.0' } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-beta-'));
  const w = (f, s) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), s); };
  w('package.json', JSON.stringify({ name: 'x', version }, null, 2) + '\n');
  w('package-lock.json', JSON.stringify({ name: 'x', version, packages: { '': { version } } }, null, 2) + '\n');
  w('CHANGELOG.md', `# Changelog\n\n## Unreleased\n\n### tr\n${tr.map((x) => `- ${x}`).join('\n')}\n\n### en\n${en.map((x) => `- ${x}`).join('\n')}\n\n## ${version} - 01.01.2026\n### Türkçe\n- eski\n`);
  w('CLAUDE.md', '# c\n<!-- version:start -->\nx\n<!-- version:end -->\n');
  w('AGENT.md', '# a\n<!-- release:start -->\nx\n<!-- release:end -->\n');
  w('README.md', '# r\n<!-- latest:start -->\neski\n<!-- latest:end -->\n');
  w('SECURITY.md', '# s\n<!-- supported:start -->\neski\n<!-- supported:end -->\n<!-- supported-en:start -->\nold\n<!-- supported-en:end -->\n');
  w('changelog.d/20260101-parca-aaaa.md', '### tr\n\n- [fix] **Parça:** kararlı sürüme kalır\n\n### en\n\n- [fix] **Fragment:** stays for stable\n');
  sh(dir, 'git', ['init', '-q']);
  sh(dir, 'git', ['config', 'user.email', 't@t.t']);
  sh(dir, 'git', ['config', 'user.name', 't']);
  sh(dir, 'git', ['add', '-A']);
  sh(dir, 'git', ['commit', '-qm', 'init']);
  if (tag) sh(dir, 'git', ['tag', tag]);
  return dir;
}
const commitAll = (d, msg) => { sh(d, 'git', ['add', '-A']); sh(d, 'git', ['commit', '-qm', msg]); };
const bplan = (d, ...a) => JSON.parse(release(d, 'plan', '--channel', 'beta', ...a));
const splan = (d, ...a) => JSON.parse(release(d, 'plan', ...a));

try {
  // --- Plan ---
  let d = repo();
  let p = bplan(d);
  ok(p.action === 'release' && p.next === '1.3.1-beta.1' && p.base === '1.3.1' && p.n === 1, 'beta planı: taban kararlı planın sonraki sürümü, N=1', JSON.stringify(p));

  // --- Kuru koşu hiçbir şey yazmaz ---
  const before = rd(d, 'package.json');
  const dry = JSON.parse(release(d, 'prepare', '--channel', 'beta', '--dry-run'));
  ok(dry.dryRun === true && dry.next === '1.3.1-beta.1' && rd(d, 'package.json') === before && !exists(d, 'release-notes'), 'beta prepare --dry-run dosya yazmaz');
  const sdry = JSON.parse(release(d, 'prepare', '--dry-run'));
  ok(sdry.dryRun === true && sdry.action === 'release' && rd(d, 'package.json') === before && exists(d, 'changelog.d/20260101-parca-aaaa.md'), 'kararlı prepare --dry-run da dosya yazmaz');

  // --- Beta prepare: yalnız package.json(+lock) ve release-notes ---
  const clBefore = rd(d, 'CHANGELOG.md');
  release(d, 'prepare', '--channel', 'beta');
  const pkg = JSON.parse(rd(d, 'package.json'));
  const lock = JSON.parse(rd(d, 'package-lock.json'));
  ok(pkg.version === '1.3.1-beta.1' && lock.version === '1.3.1-beta.1' && lock.packages[''].version === '1.3.1-beta.1', 'package.json ve lock 1.3.1-beta.1 olur');
  const notes = rd(d, 'release-notes/v1.3.1-beta.1.md');
  ok(/# NovaCode Studio v1\.3\.1-beta\.1/.test(notes) && /## Türkçe/.test(notes) && /## English/.test(notes) && /pre-release/.test(notes) && !/\[fix\]/.test(notes), 'release-notes/v1.3.1-beta.1.md TR+EN, ön sürüm uyarısı, etiket sızmaz');
  ok(/Parça/.test(notes) && /Hata/.test(notes), 'notlar Unreleased maddelerini ve parçaları içerir');
  ok(rd(d, 'CHANGELOG.md') === clBefore, 'CHANGELOG.md değişmez (beta sürüm bölümü yazmaz)');
  ok(exists(d, 'changelog.d/20260101-parca-aaaa.md'), 'changelog.d parçaları TÜKETİLMEZ (kararlı sürüme kalır)');
  ok(!exists(d, 'docs/brain/VERSIONS.md'), 'VERSIONS.md beta ile yazılmaz');
  ok(rd(d, 'CLAUDE.md').includes('\nx\n') && rd(d, 'AGENT.md').includes('\nx\n') && rd(d, 'README.md').includes('eski') && rd(d, 'SECURITY.md').includes('eski'), 'CLAUDE/AGENT/README/SECURITY sürüm blokları (kararlı) bozulmaz');

  // --- Bekleyen beta: bindirilmez ---
  p = bplan(d);
  ok(p.action === 'pending', 'etiketlenmemiş hazır beta varken yenisi bindirilmez', JSON.stringify(p));
  release(d, 'prepare', '--channel', 'beta');
  ok(JSON.parse(rd(d, 'package.json')).version === '1.3.1-beta.1', 'bekleyen betada prepare sürümü değiştirmez');

  // --- Kararlı akış beta package.json'dan etkilenmez ---
  p = splan(d);
  ok(p.action === 'release' && p.next === '1.3.1' && p.last === 'v1.3.0'.slice(1) && p.current === '1.3.1-beta.1', 'kararlı plan: package.json beta olsa da "bekleyen" sayılmaz, sonraki 1.3.1', JSON.stringify(p));

  // --- tag kipi ---
  let t = release(d, 'tag');
  ok(/release=false/.test(t) && /ön sürüm/.test(t) && /prerelease=true/.test(t), 'kararlı tag: beta sürümünü ASLA etiketlemez (release=false)', t);
  t = release(d, 'tag', '--channel', 'beta');
  ok(/release=true/.test(t) && /version=1\.3\.1-beta\.1/.test(t) && /channel=beta/.test(t) && /tag_message_file=release-notes\/v1\.3\.1-beta\.1\.md/.test(t), 'beta tag: etiket yok + notlar var → release=true', t);
  commitAll(d, 'beta 1');
  sh(d, 'git', ['tag', '-a', 'v1.3.1-beta.1', '-F', 'release-notes/v1.3.1-beta.1.md']);
  t = release(d, 'tag', '--channel', 'beta');
  ok(/release=false/.test(t) && /zaten var/.test(t), 'beta tag: etiket varsa release=false', t);

  // --- Beta etiketi kararlı tabanı/düzeyi değiştirmez ---
  p = splan(d);
  ok(p.last === '1.3.0' && p.next === '1.3.1' && p.action === 'release', 'kararlı "son etiket" beta etiketini görmez (hâlâ 1.3.0 → 1.3.1)', JSON.stringify(p));
  p = bplan(d);
  ok(p.action === 'release' && p.next === '1.3.1-beta.2', 'sonraki beta N+1 olur (1.3.1-beta.2)', JSON.stringify(p));
  sh(d, 'git', ['tag', 'v1.4.0-beta.7']); // başka tabanın betası
  p = bplan(d);
  ok(p.next === '1.3.1-beta.2', 'başka tabanın beta etiketi N hesabını karıştırmaz', JSON.stringify(p));

  // --- Kararlı prepare beta package.json'dan çıkar, beta'ya dokunmaz ---
  release(d, 'prepare');
  ok(JSON.parse(rd(d, 'package.json')).version === '1.3.1', 'kararlı prepare beta package.json üstüne yazar: 1.3.1');
  const ver = rd(d, 'docs/brain/VERSIONS.md');
  ok(/\| v1\.3\.1 \|/.test(ver) && !/beta/.test(ver), 'VERSIONS.md kararlı satırı yazar, beta etiketleri satır olmaz');
  ok(!exists(d, 'changelog.d/20260101-parca-aaaa.md') && /Güncel sürüm: \*\*v1\.3\.1\*\*/.test(rd(d, 'CLAUDE.md')), 'kararlı prepare parçaları tüketir ve CLAUDE.md bloğunu günceller');
  release(d, 'history');
  ok(!/beta/.test(rd(d, 'docs/brain/VERSIONS.md')), 'history beta etiketlerini VERSIONS.md\'ye eklemez');

  // --- Kapılar ---
  const e1 = repo({ tr: [], en: [] });
  fs.rmSync(path.join(e1, 'changelog.d'), { recursive: true, force: true });
  commitAll(e1, 'no fragments');
  p = bplan(e1);
  ok(p.action === 'none', 'madde yoksa beta çıkmaz', JSON.stringify(p));
  p = bplan(e1, '--base', '1.3.0');
  ok(p.action === 'none' && /büyük olmalı/.test(p.reason), '--base son kararlı etiketten büyük olmalı', JSON.stringify(p));
  p = bplan(repo(), '--base', '2.0.0');
  ok(p.action === 'release' && p.next === '2.0.0-beta.1', '--base ile taban seçilebilir (2.0.0-beta.1)', JSON.stringify(p));
  ok(fail(repo(), 'plan', '--channel', 'nightly') === 2, 'bilinmeyen kanal reddedilir');
  const dn = repo({ version: '1.3.0' });
  fs.writeFileSync(path.join(dn, 'package.json'), JSON.stringify({ name: 'x', version: '1.3.1' }));
  t = release(dn, 'tag', '--channel', 'beta');
  ok(/release=false/.test(t) && /beta biçiminde değil/.test(t), 'beta tag: kararlı sürüm numarasını beta olarak etiketlemez', t);

  // --- Yardımcı betikler ---
  const dc = fs.readFileSync(path.join(ROOT, 'scripts', 'dep-changelog.mjs'), 'utf8');
  ok(/"--exclude", "v\*-\*"/.test(dc), 'dep-changelog son kararlı etiketi bulurken beta etiketlerini dışlar');
  const td = fs.readFileSync(path.join(ROOT, 'scripts', 'top-docs.mjs'), 'utf8');
  ok(/rawVer/.test(td) && /stableFromVersions/.test(td), 'top-docs ön sürümde kararlı sürümü gösterir');

  // --- CI iş akışları ---
  const ci = fs.readFileSync(path.join(ROOT, '.github', 'workflows', 'ci-cd.yml'), 'utf8');
  ok(/prerelease: \$\{\{ contains\(env\.RELEASE_TAG, '-'\) \}\}/.test(ci) && /make_latest: \$\{\{ contains\(env\.RELEASE_TAG, '-'\) && 'false' \|\| 'legacy' \}\}/.test(ci), 'ci-cd: etiketi "-" içeren sürüm pre-release olur ve latest olmaz');
  ok((ci.match(/release\/beta\*\.yml/g) || []).length === 2, 'ci-cd: beta*.yml güncelleme dosyaları artefakt ve Release\'e yüklenir');
  ok(/release\/latest\*\.yml/.test(ci), 'ci-cd: kararlı latest*.yml yüklemesi korunur');
  const rb = fs.readFileSync(path.join(ROOT, '.github', 'workflows', 'release-beta.yml'), 'utf8');
  const onBlock = /\non:\n([\s\S]*?)\n\w/.exec(rb)?.[1] || '';
  ok(/workflow_dispatch:/.test(onBlock) && !/schedule:|push:|pull_request/.test(onBlock), 'release-beta.yml yalnız elle (workflow_dispatch) çalışır');
  ok(/tag --channel beta/.test(rb) && /default: true/.test(rb) && /"\$REF_NAME" = "main"/.test(rb), 'release-beta.yml: kuru koşu varsayılan, main reddedilir, beta kanalı kullanır');
  const fin = fs.readFileSync(path.join(ROOT, '.github', 'workflows', 'release-finalize.yml'), 'utf8');
  ok(/scripts\/release\.mjs tag\n/.test(fin) && !/channel beta/.test(fin), 'release-finalize ve ci-cd version işi kararlı kanalda kalır');
  const bf = fs.readFileSync(path.join(ROOT, '.github', 'workflows', 'backfill-desktop.yml'), 'utf8');
  ok(/\^v\[0-9\]\+\\\.\[0-9\]\+\\\.\[0-9\]\+\(-\[0-9\]\+\)\?\$/.test(bf), 'backfill-desktop beta etiketlerini eşlemez');
  // YAML tuzağı: `run: echo "a: b"` (satır içi, `: ` içeren) geçersiz YAML'dır; GitHub dosyayı "workflow file issue" diye reddeder (23.12.2026, release-beta.yml)
  for (const f of fs.readdirSync(path.join(ROOT, '.github', 'workflows')).filter((x) => /\.ya?ml$/.test(x))) {
    const bad = fs.readFileSync(path.join(ROOT, '.github', 'workflows', f), 'utf8').split(/\r?\n/).filter((l) => /^\s+(- )?run: [^|>'"].*: /.test(l));
    ok(bad.length === 0, `${f}: satır içi run komutunda ": " yok (blok | kullan)`, bad.join(' // '));
  }
  // Beta sürüm notu kasa grafiğine girmez (beta.1 CI'da 'erişilemeyen not' diye kırmızı çıkmıştı, 23.12.2026)
  const vsrc = fs.readFileSync(path.join(ROOT, 'scripts', 'vault.mjs'), 'utf8');
  ok(/BETA_NOTE\.test\(f\)/.test(vsrc) && /const BETA_NOTE = \/\^release-notes/.test(vsrc), 'vault.listNotes beta sürüm notlarını dışarıda bırakır');
  const cic = fs.readFileSync(path.join(ROOT, '.github', 'workflows', 'ci-cd.yml'), 'utf8');
  ok(/Ön sürüm güncelleme dosyaları \(kanal kopyası\)/.test(cic) && /if: contains\(env\.RELEASE_TAG, '-'\)/.test(cic) && /cp "\$f" "release\/\$\{CH\}\$\{f##release\/latest\}"/.test(cic), 'ön sürümde latest*.yml kanal adıyla (beta*.yml) kopyalanır, kararlıda atlanır');
} finally {
  // geçici depolar işletim sistemi temizliğine bırakılır
}
console.log(fails ? `\n${fails} test başarısız` : '\ntüm testler geçti');
process.exit(fails ? 1 : 0);
