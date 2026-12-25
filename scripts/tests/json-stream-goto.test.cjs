// Akışlı JSON "yola git" (src/services/jsonStream.ts parseJumpPath/findChild) ve JsonStreamView bağlantıları.
// Çalışma: node scripts/tests/json-stream-goto.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const J = await vite.ssrLoadModule('/src/services/jsonStream.ts');
    const P = (s) => JSON.stringify(J.parseJumpPath(s));
    ok(P('$.a.b[3]') === '["a","b",3]' && P('$["x y"][0].z') === '["x y",0,"z"]' && P("$['k']") === '["k"]', 'anahtar + sıra adımları ayrıştırılır');
    ok(P('$') === '"empty"' || P('$') === '[]', 'yalnız kök: boş adım listesi ya da empty');
    ok(P('') === '"empty"' && P('   ') === '"empty"', 'boş ifade → empty');
    ok(['$.a[*]', '$..a', '$.a[?(@.x==1)]', '$.a[-1]', 'a b', '$.[', '$.a[1'].every((s) => P(s) === '"unsupported"'), 'joker, derin, süzgeç, negatif sıra, bozuk yazım → unsupported');
    ok(P('$' + '.a'.repeat(65)) === '"unsupported"', '64 adımdan uzun yol reddedilir');
    const items = [{ i: 0, key: 'a', kind: 'object', start: 1, end: 2, count: 1 }, { i: 1, key: '0', kind: 'number', start: 3, end: 4, count: 0 }, { i: 2, key: 'constructor', kind: 'string', start: 5, end: 6, count: 0 }];
    ok(J.findChild(items, 'a').i === 0 && J.findChild(items, '0').i === 1 && J.findChild(items, 0) === null, 'nesnede "0" anahtarı ile 0 sırası karışmaz');
    ok(J.findChild(items, 'toString') === null && J.findChild(items, 'constructor').i === 2 && J.findChild(items, '__proto__') === null, 'prototip adları yalnız gerçek anahtarsa bulunur');
    const arr = [{ i: 0, kind: 'number', start: 1, end: 2, count: 0 }, { i: 1, kind: 'number', start: 3, end: 4, count: 0 }];
    ok(J.findChild(arr, 1).start === 3 && J.findChild(arr, 'x') === null && J.findChild(arr, 5) === null, 'dizide sıra ile bulunur');
    const v = fs.readFileSync(path.join(root, 'src/components/JsonStreamView.tsx'), 'utf8');
    ok(/data-json-goto/.test(v) && /parseJumpPath\(gq\)/.test(v) && /pages\+\+ < 200/.test(v) && /aria-label=\{t\('vxJsGoto'\)\}/.test(v), 'görünüm: giriş kutusu adlı, sayfa sınırı 200, ayrıştırıcıya bağlı');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\njson-stream-goto testleri geçti');
})();
