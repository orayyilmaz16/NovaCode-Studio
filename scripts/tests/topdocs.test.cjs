// Üst belge senkronu testi (scripts/top-docs.mjs): blok üretimi, idempotentlik, satır sonu koruma, LICENSE dokunulmazlığı, tutarlılık denetimi.
// Her durum geçici bir git deposunda gerçek betikle çalışır. Çalıştırma: node scripts/tests/topdocs.test.cjs
const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const SCRIPT = path.join(__dirname, '..', 'top-docs.mjs');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const run = (cwd, mode) => { const r = spawnSync(process.execPath, [SCRIPT, mode], { cwd, encoding: 'utf8' }); return { code: r.status, out: (r.stdout || '') + (r.stderr || '') }; };
const sh = (cwd, args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();

const README = (v = '0.0.0') => `# X\n\nArayüz 8 dilde (tr, en, de, ru, ar, es, fr, az).\n\n<!-- latest:start -->\neski ${v}\n<!-- latest:end -->\n\nKomut: \`npm run brain\` ve [Güvenlik](SECURITY.md), [Lisans](LICENSE).\n\n<!-- actions:start -->\n<!-- actions:end -->\n\n[MIT](LICENSE)\n\nhttps://github.com/acme/x/releases/latest\n`;
const SECURITY = '# S\n\n<!-- supported:start -->\n<!-- supported:end -->\n\n<!-- supported-en:start -->\n<!-- supported-en:end -->\n\nhttps://github.com/acme/x/security/advisories/new\n';

function repo({ eol = '\n', version = '2.4.1', claudeV = version, agentV = version, extra = {} } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-top-'));
  const w = (f, s) => { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), s.replace(/\n/g, eol)); };
  w('package.json', JSON.stringify({ name: 'x', version, license: 'MIT', scripts: { brain: 'x' }, repository: { url: 'git+https://github.com/acme/x.git' } }, null, 2) + '\n');
  w('README.md', README());
  w('SECURITY.md', SECURITY);
  w('LICENSE', 'MIT License\n\nCopyright (c) 2026 Acme\n');
  w('CLAUDE.md', `# c\n<!-- version:start -->\nGüncel sürüm: **v${claudeV}** (patch, 01.01.2026)\n<!-- version:end -->\n`);
  w('AGENT.md', `# a\n<!-- release:start -->\n**Son sürüm v${agentV}** (patch, 01.01.2026)\n<!-- release:end -->\n`);
  w('docs/brain/actions/alpha.md', '---\naction: alpha\npurpose: İlk aksiyon\nreads: []\nwrites: []\n---\n# a\n');
  w('docs/brain/actions/beta.md', '---\naction: beta\npurpose: İkinci aksiyon\nreads: []\nwrites: []\n---\n# b\n');
  for (const [f, s] of Object.entries(extra)) w(f, s);
  sh(dir, ['init', '-q']); sh(dir, ['config', 'user.email', 't@t.t']); sh(dir, ['config', 'user.name', 't']);
  sh(dir, ['add', '-A']); sh(dir, ['commit', '-qm', 'init']);
  return dir;
}
const rd = (d, f) => fs.readFileSync(path.join(d, f), 'utf8');

// 1) sync: bloklar üretilir, LICENSE'a dokunulmaz
{
  const d = repo();
  const lic = rd(d, 'LICENSE');
  const r = run(d, 'sync');
  ok(r.code === 0 && /güncellendi/.test(r.out), 'sync: çıkış 0 ve güncellendi', r.out);
  ok(rd(d, 'README.md').includes('**v2.4.1** · [sürüm notları](https://github.com/acme/x/releases/latest)'), 'README sürüm bloğu yazıldı; not dosyası yokken son release sayfasına bağlanır (depo adresi package.json\'dan)');
  const readme = rd(d, 'README.md');
  ok(readme.includes('- [`alpha`](docs/brain/actions/alpha.md): İlk aksiyon') && readme.includes('- [`beta`](docs/brain/actions/beta.md): İkinci aksiyon'), 'aksiyon listesi dosyalardan üretildi');
  ok(rd(d, 'SECURITY.md').includes('Güncel sürüm: **v2.4.1**') && rd(d, 'SECURITY.md').includes('Current version: **v2.4.1**'), 'SECURITY TR ve EN blokları yazıldı');
  ok(rd(d, 'LICENSE') === lic, 'LICENSE değişmedi');
  const again = run(d, 'sync');
  ok(/güncel$/m.test(again.out.trim()) && again.code === 0, 'ikinci sync idempotent (değişiklik yok)', again.out);
  ok(run(d, 'check').code === 0, 'check: güncelken çıkış 0');
  ok(run(d, 'lint').code === 0, 'lint: tutarlı depoda temiz', run(d, 'lint').out);
}

// 2) check yazmaz ve bayat belgede 1 döner
{
  const d = repo();
  const before = rd(d, 'README.md');
  const r = run(d, 'check');
  ok(r.code === 1 && /güncel değil/.test(r.out), 'check: bayat belgede çıkış 1');
  ok(rd(d, 'README.md') === before, 'check dosyaya yazmadı');
  const l = run(d, 'lint');
  ok(l.code === 1 && /güncel değil/.test(l.out), 'lint: bayat bloğu hata sayar');
}

// 2b) Sürüm notu dosyası varsa bağlantı depodaki dosyaya gider (etiket yokken ölü bağlantı olmaz) ve lint onu doğrular
{
  const d = repo({ extra: { 'release-notes/v2.4.1.md': '# notlar\n' } });
  run(d, 'sync');
  ok(rd(d, 'README.md').includes('[sürüm notları](release-notes/v2.4.1.md)') && !rd(d, 'README.md').includes('releases/tag'), 'sürüm notu dosyası varken bağlantı yerel dosyaya gider, etiket adresi yok');
  ok(run(d, 'lint').code === 0, 'yerel sürüm notu bağlantısı lint\'ten geçer', run(d, 'lint').out);
  fs.unlinkSync(path.join(d, 'release-notes', 'v2.4.1.md'));
  const r = run(d, 'lint');
  ok(/bağlantı hedefi yok: release-notes\/v2\.4\.1\.md/.test(r.out) && /güncel değil/.test(r.out), 'not dosyası silinirse lint ölü bağlantıyı ve bayat bloğu yakalar', r.out);
}

// 2c) Çökme sessiz geçmez: lint "HATA:" satırıyla ve çıkış 1 ile biter (brain:check bunu okur)
{
  const d = repo();
  fs.unlinkSync(path.join(d, 'package.json'));
  const r = run(d, 'lint');
  ok(r.code === 1 && /^HATA: top-docs çöktü:/m.test(r.out), 'package.json yoksa lint çöker ama HATA satırı ve çıkış 1 verir', r.out);
}

// 3) CRLF korunur
{
  const d = repo({ eol: '\r\n' });
  run(d, 'sync');
  const s = rd(d, 'README.md');
  ok(!/[^\r]\n/.test(s), 'CRLF dosyada karışık satır sonu oluşmadı');
  ok(run(d, 'check').code === 0, 'CRLF dosyada ikinci tur değişiklik görmez');
}

// 4) lint hataları
{
  const d = repo({ claudeV: '1.0.0' }); run(d, 'sync');
  const r = run(d, 'lint');
  ok(r.code === 1 && /CLAUDE\.md sürüm bloğu \(1\.0\.0\)/.test(r.out), 'lint: CLAUDE.md sürüm uyuşmazlığı', r.out);
}
{
  const d = repo({ agentV: '9.9.9' }); run(d, 'sync');
  ok(/AGENT\.md sürüm bloğu \(9\.9\.9\)/.test(run(d, 'lint').out), 'lint: AGENT.md sürüm uyuşmazlığı');
}
{
  const d = repo(); run(d, 'sync');
  fs.writeFileSync(path.join(d, 'README.md'), rd(d, 'README.md') + '\n[kırık](docs/yok.md) ve `npm run olmayan-komut`\n');
  const r = run(d, 'lint');
  ok(r.code === 1 && /bağlantı hedefi yok: docs\/yok\.md/.test(r.out), 'lint: kırık yerel bağlantı');
  ok(/'npm run olmayan-komut' package\.json'da yok/.test(r.out), 'lint: olmayan npm komutu');
}
{
  // Regresyon: `npm ${b}\b` template içinde backspace'e dönüşüyordu, denetim hiç çalışmıyordu
  const d = repo(); run(d, 'sync');
  fs.writeFileSync(path.join(d, 'README.md'), rd(d, 'README.md') + '\nTestler: `npm test`.\n');
  const r = run(d, 'lint');
  ok(r.code === 1 && /'npm test' anılıyor ama package\.json'da tanımlı değil/.test(r.out), 'lint: tanımsız npm test anılırsa yakalanır', r.out);
  fs.writeFileSync(path.join(d, 'README.md'), rd(d, 'README.md').replace('`npm test`', '`npm testing-x`'));
  ok(!/'npm test' anılıyor/.test(run(d, 'lint').out), 'lint: kelime sınırı (npm testing-x eşleşmez)');
}
{
  const d = repo(); run(d, 'sync');
  fs.writeFileSync(path.join(d, 'README.md'), rd(d, 'README.md').replace('(tr, en, de, ru, ar, es, fr, az)', '(tr, en)'));
  ok(/dil listesi/.test(run(d, 'lint').out), 'lint: eksik dil listesi');
}
{
  const d = repo(); run(d, 'sync');
  fs.writeFileSync(path.join(d, 'SECURITY.md'), rd(d, 'SECURITY.md').replace('acme/x/security', 'baska/depo/security'));
  ok(/depo adresi README\.md ile uyuşmuyor/.test(run(d, 'lint').out), 'lint: SECURITY ve README depo adresi farklı');
}
{
  const d = repo(); run(d, 'sync');
  fs.writeFileSync(path.join(d, 'SECURITY.md'), rd(d, 'SECURITY.md').replace('<!-- supported-en:start -->', '').replace('<!-- supported-en:end -->', ''));
  ok(/supported-en:start\/end --> işareti yok/.test(run(d, 'lint').out), 'lint: eksik işaret hata');
  ok(run(d, 'sync').code === 0, 'sync: işaret yoksa çökmez ve dokunmaz');
}
{
  const d = repo(); run(d, 'sync');
  fs.writeFileSync(path.join(d, 'LICENSE'), 'Apache License\n');
  ok(/LICENSE metni package\.json lisansı \(MIT\)/.test(run(d, 'lint').out), 'lint: LICENSE türü package.json ile uyuşmuyor');
}

// 5) LICENSE değişirse uyarı (hata değil); betik yine yazmaz
{
  const d = repo(); run(d, 'sync');
  sh(d, ['add', '-A']); sh(d, ['commit', '-qm', 'sync']);
  fs.writeFileSync(path.join(d, 'LICENSE'), 'MIT License\n\nCopyright (c) 2027 Acme\n');
  const r = run(d, 'lint');
  ok(r.code === 0 && /uyarı: LICENSE değişmiş/.test(r.out), 'lint: LICENSE değişince yalnız uyarı, çıkış 0', r.out);
  run(d, 'sync');
  ok(rd(d, 'LICENSE').includes('2027'), 'sync LICENSE\'ı geri almadı ve değiştirmedi');
}

// 6) Gerçek depo: yalnız okuma (yazmaz), tutarlı olmalı
{
  const root = path.join(__dirname, '..', '..');
  const r = spawnSync(process.execPath, [SCRIPT, 'lint'], { cwd: root, encoding: 'utf8' });
  ok(r.status === 0, 'gerçek depo: üst belgeler tutarlı', (r.stdout || '') + (r.stderr || ''));
}

console.log(fails ? `\n${fails} test başarısız` : '\ntüm testler geçti');
