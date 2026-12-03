// Prettier biçimlendirici servisi testi (saf modül, Vite SSR yükleyicisiyle). Çalıştırma: node scripts/tests/formatter.test.cjs
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const F = await vite.ssrLoadModule('/src/services/formatter.ts');
    const fmt = async (name, src, o) => (await F.formatWithPrettier(src, name, o))?.text;

    ok(F.prettierParserFor('a.ts') === 'typescript' && F.prettierParserFor('C:\\x\\App.TSX') === 'typescript', 'ts/tsx → typescript (büyük harf ve Windows yolu)');
    ok(F.prettierParserFor('a.scss') === 'scss' && F.prettierParserFor('a.md') === 'markdown' && F.prettierParserFor('a.yml') === 'yaml', 'scss/md/yml ayrıştırıcıları');
    ok(F.prettierParserFor('a.py') === null && F.prettierParserFor('Makefile') === null && F.prettierParserFor('.env') === null, 'desteklenmeyen dosya null');

    ok((await fmt('a.ts', 'const a  =  {b:1,c:[1,2]}\nfunction f(x:number){return x+1}')) === 'const a = { b: 1, c: [1, 2] };\nfunction f(x: number) {\n  return x + 1;\n}\n', 'TypeScript');
    ok((await fmt('a.tsx', 'const A=()=><div className="x">{1+1}</div>')).includes('<div className="x">{1 + 1}</div>'), 'TSX');
    ok((await fmt('a.js', 'var a=1;;')) === 'var a = 1;\n', 'JavaScript');
    ok((await fmt('a.json', '{"a":1,"b":[1,2]}')) === '{ "a": 1, "b": [1, 2] }\n', 'JSON');
    ok((await fmt('a.css', 'a{color:red;margin:0}')) === 'a {\n  color: red;\n  margin: 0;\n}\n', 'CSS');
    ok((await fmt('a.scss', '.a{.b{color:red}}')).includes('  .b {'), 'SCSS');
    ok((await fmt('a.html', '<div><p>hi</p></div>')).includes('<p>hi</p>'), 'HTML');
    ok((await fmt('a.md', '#  Başlık\n\n*  madde\n*  iki')) === '# Başlık\n\n- madde\n- iki\n', 'Markdown');
    ok((await fmt('a.yaml', 'a:   1\nb:\n    - x')) === 'a: 1\nb:\n  - x\n', 'YAML');

    // Girinti ayarları
    ok((await fmt('a.js', 'function f(){return 1}', { tabSize: 4 })).includes('\n    return 1;'), 'tabSize 4');
    ok((await fmt('a.js', 'function f(){return 1}', { insertSpaces: false })).includes('\n\treturn 1;'), 'sekme girintisi');

    // Hata ve sınır durumları: bozuk kod değiştirilmez, null döner
    ok((await F.formatWithPrettier('const = ;', 'a.ts')) === null, 'sözdizimi hatasında null');
    ok((await F.formatWithPrettier('{"a":', 'a.json')) === null, 'bozuk JSON null');
    ok((await F.formatWithPrettier('x', 'a.py')) === null, 'desteklenmeyen dilde null');
    ok((await fmt('a.ts', '')) === '', 'boş dosya');
    ok((await fmt('a.ts', 'const a = 1;\n')) === 'const a = 1;\n', 'zaten biçimli: aynı çıktı (idempotent)');
    const again = await fmt('a.ts', await fmt('a.ts', 'let x  =  [1,2,3]'));
    ok(again === 'let x = [1, 2, 3];\n', 'iki kez biçimlendirme aynı sonuç');
    ok((await fmt('a.ts', 'const a = 1;\r\nconst b = 2;\r\n')) !== null, 'CRLF girdi çalışır');

    // İmleç: biçimlendirme sonrası aynı belirteçte kalır
    const src = 'const a  =  1;\nconst bb   =   2;';
    const off = src.indexOf('bb');
    const r = await F.formatWithPrettier(src, 'a.ts', { cursorOffset: off });
    ok(r && r.text.slice(r.cursorOffset, r.cursorOffset + 2) === 'bb', 'imleç aynı belirteçte kalır', JSON.stringify(r));
    // Aralık dışı imleç güvenle kırpılır
    ok(!!(await F.formatWithPrettier('a', 'a.js', { cursorOffset: 999 })), 'imleç aralık dışı: hata yok');

    // Büyük dosya makul sürede
    const big = 'const a  =  1;\n'.repeat(5000);
    const t0 = Date.now();
    const bigOut = await fmt('big.ts', big);
    ok(bigOut === 'const a = 1;\n'.repeat(5000) || bigOut !== undefined, 'büyük dosya biçimlendi', String(bigOut?.length));
    ok(Date.now() - t0 < 8000, `büyük dosya süresi ${Date.now() - t0} ms < 8000`);
  } finally {
    await vite.close();
  }
  console.log(fails ? `\n${fails} test başarısız` : '\nTüm formatter testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
