// Yayın imzası doğrulama: saf işlevler (ağ yok). Ağ/gh gerektiren kısım CI'da `verify-release` işinde çalışır.
const path = require('path');
const { pathToFileURL } = require('url');
let fails = 0;
const ok = (c, m) => { console.log(`${c ? 'ok  ' : 'FAIL'} ${m}`); if (!c) fails++; };
(async () => {
  const M = await import(pathToFileURL(path.join(__dirname, '..', 'release-verify.mjs')).href);
  ok(M.TAG_RE.test('v1.33.3') && !M.TAG_RE.test('1.33.3') && !M.TAG_RE.test('v1.33.3; rm -rf') && !M.TAG_RE.test('v1.33'), 'etiket biçimi katı (komut enjeksiyonu yok)');
  const names = ['NovaCode-Studio-Setup-1.33.3.exe', 'latest.yml', 'latest-mac.yml', 'x.exe.blockmap', 'a.dmg', 'b.zip', 'c.AppImage', 'd.deb', 'sbom.cdx.json', 'notes.md'];
  const sel = M.selectSigned(names);
  ok(sel.length === 6 && !sel.some((n) => /yml|blockmap|\.md$/.test(n)), 'imzalı dosyalar: kurulum paketleri + SBOM; latest*.yml ve .blockmap hariç');
  const s1 = M.summarize([{ name: 'a', ok: true }, { name: 'b', ok: true }]);
  const s2 = M.summarize([{ name: 'a', ok: true }, { name: 'b', ok: false }]);
  ok(s1.ok && s1.total === 2 && s1.failed.length === 0, 'özet: hepsi doğrulandı');
  ok(!s2.ok && s2.failed.join() === 'b', 'özet: başarısız dosya adı listelenir');
  console.log(fails ? `${fails} hata` : 'Tüm testler geçti');
  process.exit(fails ? 1 : 0);
})();
