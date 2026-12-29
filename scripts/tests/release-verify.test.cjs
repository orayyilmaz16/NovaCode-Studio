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
  const real = ['latest-linux.yml', 'latest-mac.yml', 'latest.yml', 'NovaCode-Studio-1.44.7-linux-amd64.deb', 'NovaCode-Studio-1.44.7-linux-x86_64.AppImage', 'NovaCode-Studio-1.44.7-mac-arm64.dmg', 'NovaCode-Studio-1.44.7-mac-x64.dmg', 'NovaCode-Studio-Setup-1.44.7.exe', 'NovaCode-Studio-Setup-1.44.7.exe.blockmap', 'sbom.cdx.json'];
  ok(M.missingAssets('1.44.7', real).length === 0, 'zorunlu dosyalar: v1.44.7 gerçek listesi eksiksiz');
  const v6 = real.filter((n) => !n.includes('mac-x64'));
  ok(M.missingAssets('1.44.7', v6).join() === 'NovaCode-Studio-1.44.7-mac-x64.dmg', "zorunlu dosyalar: v1.44.6'daki gibi Intel .dmg eksikse yakalanır");
  console.log(fails ? `${fails} hata` : 'Tüm testler geçti');
  process.exit(fails ? 1 : 0);
})();
