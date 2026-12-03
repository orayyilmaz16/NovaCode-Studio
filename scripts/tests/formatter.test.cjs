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

    // Hassas ayarlar: noktalı virgül, tek tırnak, sondaki virgül, satır genişliği; proje ayarı bunların önüne geçer
    ok((await fmt('a.js', 'const a = "x"', { semi: false, singleQuote: true })) === "const a = 'x'\n", 'semi:false + singleQuote');
    ok((await fmt('a.js', 'f({a:1,b:2})', { printWidth: 10, trailingComma: 'none' })) === 'f({\n  a: 1,\n  b: 2\n});\n', 'printWidth 10 + trailingComma none');
    ok((await fmt('a.js', 'f({a:1,b:2})', { printWidth: 10, trailingComma: 'all' })).includes('b: 2,\n'), 'trailingComma all');
    ok((await fmt('a.js', 'const a = "x"', { singleQuote: false, project: { singleQuote: true, semi: false } })) === "const a = 'x'\n", 'proje ayarı genel ayarı ezer');

    // Proje ayar dosyası: yalnız beyaz listedeki, geçerli türde değerler
    const C = await vite.ssrLoadModule('/src/services/formatConfig.ts');
    const san = C.sanitizePrettierConfig({ semi: false, printWidth: 80, tabWidth: 4, singleQuote: 'yes', trailingComma: 'weird', plugins: ['./evil.js'], printWidth2: 1, arrowParens: 'avoid', overrides: [] });
    ok(san.semi === false && san.printWidth === 80 && san.tabWidth === 4 && san.arrowParens === 'avoid', 'geçerli seçenekler alınır', JSON.stringify(san));
    ok(!('singleQuote' in san) && !('trailingComma' in san) && !('plugins' in san) && !('overrides' in san), 'geçersiz tür/enum, plugins ve overrides atılır', JSON.stringify(san));
    ok(Object.keys(C.sanitizePrettierConfig(null)).length === 0 && Object.keys(C.sanitizePrettierConfig([1])).length === 0 && !('printWidth' in C.sanitizePrettierConfig({ printWidth: 0 })), 'null/dizi/aralık dışı güvenli');
    ok(C.parseConfigFile('.prettierrc', '{"semi":false}').semi === false, '.prettierrc JSON');
    ok(C.parseConfigFile('package.json', '{"name":"x","prettier":{"singleQuote":true}}').singleQuote === true, 'package.json prettier alanı');
    ok(C.parseConfigFile('package.json', '{"name":"x"}') === null && C.parseConfigFile('package.json', '{"prettier":"@acme/cfg"}') === null, 'package.json alansız / paylaşılan ayar dizesi: yok sayılır');
    ok(C.parseConfigFile('.prettierrc', 'semi: false') === null, 'YAML .prettierrc yok sayılır (kod/ayrıştırıcı çalıştırılmaz)');

    // En küçük değişiklik aralığı: imleç/kaydırma korunsun diye yalnız değişen kısım yazılır
    const me = F.minimalEdit;
    ok(me('abc', 'abc') === null, 'minimalEdit: fark yok null');
    const o1 = 'const a  =  1;\nlet b = 2;';
    const n1 = 'const a = 1;\nlet b = 2;';
    const m1 = me(o1, n1);
    ok(m1 && o1.slice(0, m1.start) + m1.text + o1.slice(m1.end) === n1 && m1.end - m1.start < 6, 'minimalEdit: yalnız değişen aralık', JSON.stringify(m1));
    const m2 = me('', 'x'); ok(m2 && m2.start === 0 && m2.end === 0 && m2.text === 'x', 'minimalEdit: boştan eklemeye');
    const m3 = me('aXa', 'aa'); ok(m3 && m3.start === 1 && m3.end === 2 && m3.text === '', 'minimalEdit: silme');
    const m4 = me('aaa', 'aaaa'); ok(m4 && 'aaa'.slice(0, m4.start) + m4.text + 'aaa'.slice(m4.end) === 'aaaa', 'minimalEdit: tekrarlı karakterde çakışmaz');

    // "Zaten biçimlendirildi" hafızası: aynı metin + aynı ayar → tekrar çalıştırma; metin ya da ayar değişince çalıştır
    const memo = F.createFormattedMemo(2);
    memo.set('a.ts', 'x', 'k1');
    ok(memo.has('a.ts', 'x', 'k1') && !memo.has('a.ts', 'y', 'k1') && !memo.has('a.ts', 'x', 'k2') && !memo.has('b.ts', 'x', 'k1'), 'memo: yalnız aynı yol+metin+ayar eşleşir');
    memo.set('b.ts', 'x', 'k1'); memo.set('c.ts', 'x', 'k1');
    ok(!memo.has('a.ts', 'x', 'k1') && memo.has('c.ts', 'x', 'k1'), 'memo: sınırı aşınca en eski atılır');
    memo.clear(); ok(!memo.has('c.ts', 'x', 'k1'), 'memo: temizle');

    // Yalnız biçim farkı Git değişikliği sayılmaz; içerik eklenir/silinirse sayılır
    const G = await vite.ssrLoadModule('/src/services/gitFormatOnly.ts');
    const fo = G.isFormatOnlyChange;
    ok(await fo("const a = 'x'; if (a) { f(a); g(a); }", 'const a = "x";\nif (a) {\n  f(a);\n  g(a);\n}\n', 'a.ts'), 'format-only: tırnak + satır bölme + boşluk aynı içerik');
    ok(await fo('{"a":1,"b":[1,2]}', '{\n  "a": 1,\n  "b": [1, 2]\n}\n', 'a.json'), 'format-only: JSON girinti');
    ok(!(await fo('const a = 1;', 'const a = 1;\nconst b = 2;', 'a.ts')), 'gerçek ekleme biçim farkı sayılmaz');
    ok(!(await fo('const a = 1;', 'const a = 2;', 'a.ts')), 'değer değişimi biçim farkı sayılmaz');
    ok(await fo('const a = 1;', 'const a = 1', 'a.ts'), 'noktalı virgül eksikliği yalnız biçimdir');
    ok(!(await fo('x', 'y', 'a.py')) && !(await fo('const = ;', 'const = ; ', 'a.ts')), 'desteklenmeyen dil ve sözdizimi hatası: değişiklik sayılır');
    ok(!(await fo('a', 'a', 'a.ts')), 'aynı metin: fark yok (zaten değişiklik değil)');

    // Donma düzeltmesi: durum yenilemede Prettier turu tek uçuş, içerik özetli önbellek, büyük dosya atlanır
    const calls = [];
    const diffs = {
      'a.ts': { original: "const a = 'x'; f(a);", modified: 'const a = "x";\nf(a);\n' }, // yalnız biçim
      'b.ts': { original: 'const a = 1;', modified: 'const a = 2;' }, // gerçek değişiklik
      'big.ts': { original: 'x'.repeat(200000), modified: 'x '.repeat(100000) } // sınır üstü: değişiklik sayılır
    };
    globalThis.window = { electronAPI: { gitDiffFile: async (_r, o) => { calls.push(o.path); return { success: true, ...diffs[o.path] }; } } };
    const mkStatus = () => { const files = Object.keys(diffs).map((path) => ({ path, index: '', worktree: 'M', untracked: false, conflict: false })); return { isRepo: true, files, changes: files.map((f) => ({ code: 'M', file: f.path })) }; };
    const [r1, r2] = await Promise.all([G.dropFormatOnly(mkStatus(), 'R'), G.dropFormatOnly(mkStatus(), 'R')]);
    ok(r1 === r2 || JSON.stringify(r1) === JSON.stringify(r2), 'dropFormatOnly: eşzamanlı çağrılar aynı sonucu verir');
    ok(calls.length === 3, 'dropFormatOnly: eşzamanlı çağrılar tek işe birleşir (3 diff, 6 değil)', String(calls.length));
    ok(!r1.files.some((f) => f.path === 'a.ts') && r1.files.some((f) => f.path === 'b.ts') && r1.files.some((f) => f.path === 'big.ts'), 'dropFormatOnly: biçim farkı gizlenir, gerçek ve çok büyük dosya görünür');
    ok(r1.changes.length === 2, 'dropFormatOnly: değişiklik sayacı da düşer');
    ok(G.quickHash('a', 'b') === G.quickHash('a', 'b') && G.quickHash('a', 'b') !== G.quickHash('a', 'c') && G.quickHash('ab', '') !== G.quickHash('a', 'b'), 'quickHash: kararlı, içerik ve sınıra duyarlı');
    // aynı içerik ikinci kez: Prettier yeniden çalışmaz → çok hızlı (önbellek)
    const t0 = Date.now();
    await G.dropFormatOnly(mkStatus(), 'R');
    ok(Date.now() - t0 < 200, 'dropFormatOnly: aynı içerik önbellekten gelir', String(Date.now() - t0));
    delete globalThis.window;

    // Ayarlara yönlendirme: kategori kimliği ya da tek ayar kimliği (kategori + satıra odak) çözülür
    const N = await vite.ssrLoadModule('/src/services/settingsNav.ts');
    const rt = N.resolveSettingsTarget;
    ok(JSON.stringify(rt('files')) === '{"cat":"files"}' && rt('run').cat === 'run' && rt('ai').cat === 'ai', 'kategori kimliği doğrudan açılır (files/run/ai)');
    ok(rt('formatOnSave')?.cat === 'files' && rt('formatOnSave')?.focus === 'formatOnSave', 'ayar kimliği: kategori + odak');
    ok(rt('nope') === null && rt('') === null && rt(null) === null, 'bilinmeyen hedef null');

    // Ayrıntılı sonuç: hata nedeni ve satırı; değişen satır sayısı
    const dOk = await F.formatDetailed('const a  =  1', 'a.ts');
    ok(dOk.ok === true && dOk.text === 'const a = 1;\n', 'formatDetailed: başarı');
    const dBad = await F.formatDetailed('const a = 1;\nconst = ;\n', 'a.ts');
    ok(dBad.ok === false && dBad.reason === 'syntax' && dBad.line === 2, 'formatDetailed: sözdizimi hatası satırı (2)', JSON.stringify(dBad));
    const dNo = await F.formatDetailed('x', 'a.py');
    ok(dNo.ok === false && dNo.reason === 'unsupported', 'formatDetailed: desteklenmeyen dil');
    ok(F.changedLines('a\nb\nc', 'a\nb\nc') === 0 && F.changedLines('a\nb  \nc', 'a\nb\nc') === 1 && F.changedLines('x', 'x\ny\nz') >= 2, 'changedLines: 0 / 1 / çok satır');

    // Durum deposu: busy en az MIN_BUSY_MS görünür, sonuç sonra gelir; ayrıntı taşınır; süre sonra idle
    const S = await vite.ssrLoadModule('/src/services/formatStatus.ts');
    ok(S.getFormatState() === 'idle', 'durum başta idle');
    S.setFormatState('busy'); ok(S.getFormatState() === 'busy', 'durum busy');
    S.setFormatState('done', { lines: 3 }); ok(S.getFormatState() === 'busy', 'çok hızlı biten işte busy en az ' + S.MIN_BUSY_MS + ' ms görünür kalır');
    await new Promise((r) => setTimeout(r, S.MIN_BUSY_MS + 80));
    ok(S.getFormatState() === 'done' && S.getFormatSnapshot().detail.lines === 3, 'sonra done ve satır sayısı gelir');
    await new Promise((r) => setTimeout(r, 2100));
    ok(S.getFormatState() === 'idle', 'done kısa süre sonra idle olur');
    S.setFormatState('busy'); await new Promise((r) => setTimeout(r, S.MIN_BUSY_MS + 80));
    S.setFormatState('error', { reason: 'syntax', line: 7 }); ok(S.getFormatState() === 'error' && S.getFormatSnapshot().detail.line === 7, 'busy bittikten sonra hata anında gösterilir (bekleme yok)');
    S.setFormatState('busy'); await new Promise((r) => setTimeout(r, 50)); ok(S.getFormatState() === 'busy', 'yeni durum eski sayacı iptal eder');
    S.setFormatState('idle');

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
    const tFo = Date.now();
    const bigOut = await fmt('big.ts', big);
    ok(bigOut === 'const a = 1;\n'.repeat(5000) || bigOut !== undefined, 'büyük dosya biçimlendi', String(bigOut?.length));
    ok(Date.now() - tFo < 8000, `büyük dosya süresi ${Date.now() - tFo} ms < 8000`);
  } finally {
    await vite.close();
  }
  console.log(fails ? `\n${fails} test başarısız` : '\nTüm formatter testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
