// electron/security/external-url.cjs: dış bağlantı doğrulaması (yalnız https, kimlik bilgisi yok, ana makine listesi, normalleştirme).
const assert = require('assert');
const { safeHttpsUrl } = require('../../electron/security/external-url.cjs');
const ok = (c, m) => { assert.ok(c, m); console.log('ok   ' + m); };

ok(safeHttpsUrl('https://example.com/a?b=1') === 'https://example.com/a?b=1', 'https adresi kabul, normalleşmiş hâl döner');
ok(safeHttpsUrl('HTTPS://Example.COM') === 'https://example.com/', 'büyük harf normalleşir (ham metin verilmez)');
ok(safeHttpsUrl('http://example.com') === null && safeHttpsUrl('file:///C:/x') === null && safeHttpsUrl('javascript:alert(1)') === null, 'http, file, javascript reddedilir');
ok(safeHttpsUrl('https://kullanici:parola@example.com') === null && safeHttpsUrl('https://github.com@evil.com/') === null, 'kimlik bilgisi içeren adres reddedilir');
ok(safeHttpsUrl('https://example.com/\nx') === null && safeHttpsUrl('https://example.com\\@evil.com') === null && safeHttpsUrl('https://a.com/\u0000') === null, 'satır sonu, ters bölü ve kontrol karakteri reddedilir');
ok(safeHttpsUrl(null) === null && safeHttpsUrl(42) === null && safeHttpsUrl('') === null && safeHttpsUrl('x'.repeat(3000)) === null, 'metin olmayan, boş ve aşırı uzun girdi reddedilir');
const GH = ['github.com', 'docs.github.com', 'github.dev'];
ok(safeHttpsUrl('https://github.com/a/b', GH) === 'https://github.com/a/b' && safeHttpsUrl('https://docs.github.com/x', GH), 'listedeki ana makine kabul');
ok(safeHttpsUrl('https://github.com.evil.com/', GH) === null && safeHttpsUrl('https://evilgithub.com/', GH) === null && safeHttpsUrl('https://gist.github.com/', GH) === null, 'benzer/alt alan adı listede yoksa reddedilir');
console.log('tüm testler geçti');
