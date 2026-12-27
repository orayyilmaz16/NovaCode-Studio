// "Seçimi snippet'e dönüştür": saf işlevler (src/services/snippetFromSelection.ts), ana süreç doğrulayıcısından geçiş ve arayüz bağı.
// Çalışma: node scripts/tests/snippet-from-selection.test.cjs
const { appSource } = require('./_app-src.cjs');
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const S = await vite.ssrLoadModule('/src/services/snippetFromSelection.ts');
    ok(S.escapeBody('a$b\\c}d') === 'a\\$b\\\\c\\}d', 'gövde kaçışı: $ \\ } kaçırılır');
    ok(S.derivePrefix('function add(a, b) {') === 'function' && S.derivePrefix('  123 !!') === 'snip' && S.derivePrefix('AbstractSingletonProxyFactoryBean') === 'abstractsing', 'önek: ilk sözcük, küçük harf, en çok 12, yoksa snip');
    ok(S.deriveName('\n\n  const x = 1;\nfoo') === 'const x = 1;' && S.deriveName('x'.repeat(80)).length === 32 && S.deriveName('  \n ') === 'Snippet', 'ad: ilk dolu satır, 32 karakter, boşsa Snippet');
    ok(S.buildSnippet('', 'ts') === null && S.buildSnippet('  \n\t', 'ts') === null && S.buildSnippet('x'.repeat(S.MAX_SELECTION + 1), 'ts') === null, 'boş ya da çok büyük seçimde taslak yok');
    const b = S.buildSnippet('if (a) {\r\n  log("${x}");\r\n}\r\n\r\n', 'typescript');
    ok(b && b.entry.body.length === 3 && b.entry.body[1] === '  log("\\${x\\}");' && b.entry.language === 'typescript' && b.entry.prefix === 'if', 'CRLF normalleşir, sondaki boş satırlar atılır, girinti ve kaçış korunur', JSON.stringify(b));
    ok(!('language' in S.buildSnippet('x', 'plaintext').entry) && !('language' in S.buildSnippet('x', 'bad lang!').entry), 'plaintext/geçersiz dil snippet\'e yazılmaz');
    const m1 = S.mergeDraft('', 'Log', b.entry);
    ok(Object.keys(JSON.parse(m1)).join() === 'Log' && m1.endsWith('\n'), 'boş metne tek girdi eklenir');
    const m2 = S.mergeDraft(m1, 'Log', b.entry);
    const m3 = S.mergeDraft(m2, 'Log', b.entry);
    ok(Object.keys(JSON.parse(m3)).join() === 'Log,Log 2,Log 3', 'ad çakışmasında " 2", " 3" eklenir; mevcut girdiler korunur');
    ok(Object.keys(JSON.parse(S.mergeDraft('{bozuk', 'A', b.entry))).join() === 'A' && Object.keys(JSON.parse(S.mergeDraft('[1]', 'A', b.entry))).join() === 'A', 'geçersiz/dizi metinde yalnız yeni girdi');
    ok(Object.keys(JSON.parse(S.mergeDraft('ÖRNEK', 'A', b.entry, 'ÖRNEK'))).join() === 'A', 'örnek metin taslağa karışmaz');
    ok(Object.keys(JSON.parse(S.mergeDraft('{"__proto__":{"x":1}}', '__proto__', b.entry))).length >= 1, 'prototip adlarıyla çakışma güvenli');
    // Ana süreç doğrulayıcısı bu çıktıyı kabul etmeli
    const sn = require('../../electron/workspace/snippets.cjs');
    const r1 = sn.parseSnippets(m1), r3 = sn.parseSnippets(m3);
    ok(r1.errors.length === 0 && r1.snippets.length === 1 && r1.snippets[0].prefix[0] === 'if', 'üretilen taslak ana süreç doğrulayıcısından geçer (1 parça, 0 hata)', JSON.stringify(r1).slice(0, 200));
    ok(r3.errors.length === 0 && r3.snippets.length === 3, 'çakışma ekli 3 girdi de geçerli');
    const sec = S.buildSnippet('x = 1\ny = 2', 'python');
    ok(sn.parseSnippets(S.mergeDraft('', sec.name, sec.entry)).errors.length === 0, 'python seçimi de geçerli');
    // Arayüz bağı
    const ea = rd('src/components/EditorArea.tsx');
    ok(/nova\.snippetFromSelection/.test(ea) && /precondition: 'editorHasSelection'/.test(ea) && /requestSnippetDraft\(m\.getValueInRange\(sel\)/.test(ea), 'EditorArea: bağlam menüsü eylemi yalnız seçim varken, seçimi taslağa gönderir');
    ok(/useSnippetDraft\(openSnDlg\)/.test(appSource()) && /draft=\{snDraft\.draft\}/.test(appSource()), 'App: taslak dinlenir ve Snippet penceresine verilir');
    ok(/mergeDraft\(base, draft\.name, draft\.entry, SAMPLE\)/.test(rd('src/components/SnippetsEditor.tsx')), 'SnippetsEditor: taslak mevcut parçalara eklenir (kaydetmeden yazılmaz)');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\nsnippet-from-selection testleri geçti');
})();
