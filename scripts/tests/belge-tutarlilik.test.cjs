// Üst belgeler tutarlılığı (Dalga 9): README komutları (W3), güvenlik eşleme kataloğu (W4), katkı rehberi (W5), gizlilik sayfası ↔ dış istek envanteri (W6).
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8').replace(/\r\n/g, '\n');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
(async () => {
  const scripts = JSON.parse(rd('package.json')).scripts;
  // W3: README'de anılan her `npm run <ad>` gerçek bir betik; kasa komutlarının tümü README'de
  const readme = rd('README.md');
  const missing = [...new Set([...readme.matchAll(/npm run ([a-z][a-z0-9:-]*)/g)].map((m) => m[1]))].filter((n) => !scripts[n]);
  ok(missing.length === 0, 'W3: README\'deki her "npm run" komutu package.json\'da var', missing.join(', '));
  const must = ['beyin', 'katalog', 'kasa:stil', 'kasa:bekci', 'brain', 'brain:check', 'docs:check', 'egress:check', 'obsidian:check'];
  const absent = must.filter((n) => !readme.includes('npm run ' + n));
  ok(absent.length === 0, 'W3: kasa ve belge komutları README komut tablosunda', absent.join(', '));
  // W4
  const gm = rd('docs/brain/katalog/GUVENLIK-ESLEME.md');
  const m = /(\d+) madde var; (\d+) maddede/.exec(gm);
  ok(m && Number(m[1]) >= 20 && Number(m[2]) >= 3, 'W4: güvenlik eşleme kataloğu SECURITY.md maddelerini ve test eşleşmelerini listeler', m && m[0]);
  const secBullets = (rd('SECURITY.md').split('### Otomatik korumalar')[1] || '').split('\n## English')[0].split('\n').filter((l) => /^- /.test(l)).length;
  ok(m && Number(m[1]) === secBullets, 'W4: katalogdaki madde sayısı SECURITY.md ile aynı', `${m && m[1]} ≠ ${secBullets}`);
  // W5
  const c = rd('CONTRIBUTING.md');
  ok(/### Yeni aksiyon ya da üretilen belge eklemek/.test(c) && /### Adding an action or a generated document/.test(c), 'W5: katkı rehberinde TR + EN "yeni aksiyon/üretilen belge" bölümü var');
  const named = ['vault-hook.mjs', 'doc-sync.mjs', 'vault.mjs', 'kasa-bekci.mjs', 'sync-main.mjs', 'sync-main.test.cjs', 'kasa-split'];
  ok(named.every((f) => c.includes(f)) && ['vault-hook.mjs', 'doc-sync.mjs', 'vault.mjs', 'kasa-bekci.mjs', 'sync-main.mjs'].every((f) => fs.existsSync(path.join(root, 'scripts', f))) && fs.existsSync(path.join(root, 'scripts/tests/sync-main.test.cjs')), 'W5: rehberde anılan kayıt dosyaları gerçekten var');
  // W6
  const E = await import(pathToFileURL(path.join(root, 'scripts/egress-scan.mjs')).href);
  const inv = E.parseInventory(rd('docs/brain/details/security-dis-istekler.md'));
  const hosts = new Set(inv.map((x) => x.host));
  for (const [file, head] of [['docs/wiki/Gizlilik-ve-Guvenlik.md', '## Uygulamanın bağlandığı adresler'], ['docs/wiki/Privacy-and-Security.md', '## Addresses the app connects to']]) {
    const sec = (rd(file).split(head)[1] || '').split('\n## ')[0];
    const named = [...sec.matchAll(/`([a-z0-9.-]+\.[a-z]{2,})`/g)].map((x) => x[1]);
    ok(named.length >= 4, `W6: ${file.split('/').pop()} adres tablosu dolu`);
    ok(named.every((h) => hosts.has(h)), `W6: ${file.split('/').pop()} dış adresleri envanterde var`, named.filter((h) => !hosts.has(h)).join(', '));
    const req = inv.filter((x) => x.kind === 'istek').map((x) => x.host).filter((h) => !named.includes(h));
    ok(req.length === 0, `W6: envanterdeki her "istek" konağı ${file.split('/').pop()} sayfasında anılır`, req.join(', '));
  }
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
