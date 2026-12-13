// Belge gizli bilgi taraması (scripts/doc-secrets.mjs). Sahte anahtarlar ÇALIŞMA ANINDA kurulur (gitleaks kaynakta gerçek kalıp görmesin).
// Çalıştırma: node scripts/tests/doc-secrets.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { pathToFileURL } = require('url');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rep = (s, n) => s.repeat(n);

(async () => {
  const D = await import(pathToFileURL(path.join(root, 'scripts/doc-secrets.mjs')).href);
  const kinds = (t) => D.scanText(t).map((x) => x.kind);

  // anahtar türleri (parçalı kurulur)
  const sk = ['s', 'k', '-'].join('') + rep('a1', 15);
  const gh = ['gh', 'p_'].join('') + rep('Ab1', 12);
  const aws = ['AK', 'IA'].join('') + rep('A1', 8);
  const jwt = ['ey', 'J'].join('') + rep('a', 12) + '.' + ['ey', 'J'].join('') + rep('b', 12) + '.' + rep('c', 12);
  const pk = ['-----BEGIN ', 'RSA PRIVATE', ' KEY-----'].join('');
  ok(kinds(`anahtar: ${sk}`).includes('sk- anahtarı'), 'sk- anahtarı yakalanır');
  ok(kinds(`token ${gh}`).includes('GitHub token'), 'GitHub token yakalanır');
  ok(kinds(`id ${aws}`).includes('AWS anahtarı'), 'AWS anahtarı yakalanır');
  ok(kinds(`jwt ${jwt}`).includes('JWT'), 'JWT yakalanır');
  ok(kinds(pk).includes('özel anahtar'), 'özel anahtar başlığı yakalanır');
  ok(D.scanText(`x ${sk}`).every((f) => f.level === 'hata' && !f.hint.includes(sk.slice(6))), 'anahtar bulgusu "hata" düzeyinde ve değer rapora yazılmaz (yalnız ön ek)');
  ok(kinds('Authorization: Bearer <API_KEY>').length === 0 && kinds('sk-<API_KEY>').length === 0 && kinds('YOUR_API_KEY=xxxx').length === 0, 'yer tutucular (<API_KEY>, YOUR_…) yanlış alarm vermez');

  // IP: genel IP uyarı; yerel/özel/belgeleme/sürüm benzeri atlanır
  const pub = [203, 0, 113, 9].join('.'), real = [45, 33, 32, 156].join('.');
  ok(kinds(`sunucu ${real} adresinde`).includes('IP adresi'), 'genel IP adresi uyarı verir');
  ok(kinds('127.0.0.1 ve 10.0.0.5 ve 192.168.1.5 ve 172.16.0.1 ve 0.0.0.0 ve 169.254.1.1').length === 0, 'yerel/özel ağ IP\'leri atlanır');
  ok(kinds(`belgeleme ${[192, 0, 2, 7].join('.')} ${[198, 51, 100, 3].join('.')} ${pub}`).length === 0, 'RFC 5737 belgeleme IP\'leri atlanır');
  ok(kinds('maske 255.255.255.0 ve sürüm 300.1.2.3 ve v1.2.3.4').length === 0, 'maske, geçersiz sekizli ve "v" ile başlayan sürüm atlanır');
  ok(D.scanText(`sunucu ${real}`)[0].hint === '45.x.x.x', 'IP bulgusu maskelenir (yalnız ilk sekizli)');

  // e-posta
  ok(kinds('yaz: kisi' + '@firma.com.tr').includes('e-posta'), 'e-posta adresi uyarı verir');
  ok(kinds('a@example.com noreply@firma.com 12345+biri@users.noreply.github.com git@github.com @types/node').length === 0, 'örnek alan, noreply ve @paket yazımı yanlış alarm vermez');
  // UUID
  ok(kinds('id 3f2b8c1e-9d4a-4e7b-8a21-5c6d7e8f9a0b').some((k) => k.startsWith('UUID')), 'UUID (kullanıcı kimliği olabilir) uyarı verir');
  // izin işareti ve konum
  ok(kinds(`sunucu ${real} <!-- ${D.ALLOW_MARK} -->`).length === 0, 'izin işaretli satır atlanır');
  const two = D.scanText(`temiz\nsunucu ${real}`);
  ok(two.length === 1 && two[0].line === 2, 'bulgu satır numarasını verir');

  // dosya tarama: kapsam
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-docsec-'));
  const W = (f, t) => { fs.mkdirSync(path.join(tmp, path.dirname(f)), { recursive: true }); fs.writeFileSync(path.join(tmp, f), t); };
  W('README.md', `sunucu ${real}`); W('docs/brain/a.md', `tok ${gh}`); W('durum.d/x.md', 'temiz'); W('src/kod.ts', `// ${sk}`); W('node_modules/p/README.md', `${sk}`); W('docs/brain/decisions/karar-2026-11.md', `${sk}`);
  const r = D.scanDocs(tmp);
  ok(r.map((x) => x.file).sort().join() === 'README.md,docs/brain/a.md', 'kapsam: README ve docs taranır; kod, node_modules ve karar arşivi taranmaz', r.map((x) => x.file).join());
  ok(/README\.md:1/.test(D.toMarkdown(r)) && !D.toMarkdown(r).includes(real) && !D.toMarkdown(r).includes(gh), 'rapor tablosu değeri içermez');
  ok(D.toMarkdown([]) === 'Belgelerde gizli bilgi şüphesi yok.', 'boş rapor');
  // CLI: hata varsa çıkış 1, uyarı yalnızca → 0 (--strict ile 1)
  const cli = (args, dir) => spawnSync(process.execPath, [path.join(root, 'scripts/doc-secrets.mjs'), ...args], { cwd: dir, encoding: 'utf8', timeout: 30000 });
  ok(cli([], root).status === 0, 'süreç: gerçek depoda belge taraması temiz (çıkış 0)', cli([], root).stdout);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm belge gizli bilgi testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
