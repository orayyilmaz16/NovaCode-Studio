// Markdown → HTML dışa aktarma (src/services/mdExport.ts): dosya adı, sayfa sarmalayıcı (CSP, kaçış, betik yok), temizleme ayarı, arayüz bağı, 8 dil.
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
(async () => {
  const file = path.join(ROOT, 'src', 'services', 'mdExport.ts');
  const { transformWithOxc } = await import('vite');
  const out = await transformWithOxc(rd('src/services/mdExport.ts'), file, { lang: 'ts' });
  const m = await import('data:text/javascript;base64,' + Buffer.from(out.code).toString('base64'));
  ok(m.exportFileName('README.md') === 'README.html' && m.exportFileName('C:\\x\\Notlar.markdown') === 'Notlar.html' && m.exportFileName('a/b/c.MD') === 'c.html', 'dosya adı: uzantı html olur, yol atılır');
  ok(m.exportFileName('a<b>:c?.md') === 'a_b__c_.html' && m.exportFileName('') === 'document.html' && m.exportFileName(undefined) === 'document.html', 'dosya adı: yasak karakterler _ olur, boşsa document');
  ok(m.exportFileName('x'.repeat(200) + '.md').length <= 85, 'dosya adı: uzunluk sınırlı');
  const html = m.buildExportHtml('<p>x</p>', '<img src=x onerror=1>"&', 'tr');
  ok(/<title>&lt;img src=x onerror=1&gt;&quot;&amp;<\/title>/.test(html), 'başlık HTML olarak kaçışlanır');
  ok(html.includes(`content="${m.EXPORT_CSP}"`) && /default-src 'none'/.test(m.EXPORT_CSP) && !/script-src|connect-src/.test(m.EXPORT_CSP), "CSP: default-src 'none', betik ve ağ yok");
  ok(!/<script/i.test(html) && /<html lang="tr">/.test(html) && /<html lang="en">/.test(m.buildExportHtml('', 't', 'zz;"')), 'sayfada betik yok; dil kodu doğrulanır');
  const P = m.EXPORT_PURIFY;
  ok(['script', 'iframe', 'form', 'button', 'foreignObject', 'base', 'meta'].every((x) => P.FORBID_TAGS.includes(x)), 'temizleme: betik, çerçeve, form, düğme, foreignObject, base/meta yasak');
  ok(P.ALLOWED_URI_REGEXP.test('https://a.example') && P.ALLOWED_URI_REGEXP.test('data:image/png;base64,AA') && !P.ALLOWED_URI_REGEXP.test('http://a.example') && !P.ALLOWED_URI_REGEXP.test('javascript:alert(1)') && !P.ALLOWED_URI_REGEXP.test('data:text/html,x'), 'temizleme: yalnız https ve data:image bağlantısı');
  const pv = rd('src/components/Preview.tsx');
  ok(/kind === 'md' && !urlMode && \(/.test(pv) && /exportMd/.test(pv) && /import\('dompurify'\)/.test(pv) && /ref=\{mdRef\}/.test(pv), 'önizleme: düğme yalnız Markdown önizlemesinde, DOMPurify tembel yüklenir');
  const tx = /pvExportHtml: \{([\s\S]*?)\n  \},/.exec(rd('src/i18n/uiTextTheme.ts'));
  ok(tx && ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}: "`).test(tx[1])), 'pvExportHtml 8 dilde');
  console.log(fails ? `\n${fails} hata` : '\nmd-export testleri geçti');
})();
