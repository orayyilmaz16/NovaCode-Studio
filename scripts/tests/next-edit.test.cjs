// Sonraki düzenleme tahmini (G32): örüntü çıkarma, aday bulma, gürültü eşiği, Monaco bağlantısı, ayar, 8 dil. Çalıştırma: node scripts/tests/next-edit.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true } });
  try {
    const N = await vite.ssrLoadModule('/src/services/nextEdit.ts');
    let p = N.derivePattern('const userName = a;', 'const userId = a;');
    ok(p && p.oldFrag === 'userName' && p.newFrag === 'userId', 'tanımlayıcı ortasındaki değişiklik kelimenin tamamına genişler', JSON.stringify(p));
    p = N.derivePattern('foo(a, b)', 'bar(a, b)');
    ok(p && p.oldFrag === 'foo' && p.newFrag === 'bar', 'çağrı adı değişimi');
    ok(N.derivePattern('x = 1', 'x = 1') === null, 'değişiklik yoksa örüntü yok');
    ok(N.derivePattern('a', 'ab') === null, 'çok kısa eski parça (<2) elenir');
    ok(N.derivePattern('foo', 'foo, bar') === null || N.derivePattern('foo', 'foo, bar').oldFrag !== '', 'yalnız ekleme gürültü üretmez');
    ok(N.derivePattern('let x = 1;', 'let x = 1;\n') === null && N.derivePattern('a\nb', 'a\nc') === null, 'çok satırlı değişiklik elenir');
    ok(N.derivePattern('call(foo)', 'call()') === null, 'silme (boş yeni parça) elenir');
    ok(N.derivePattern('(  )', '(;;)') === null, 'yalnız noktalama/boşluk elenir');
    ok(N.derivePattern('x'.repeat(70), 'y'.repeat(70)) === null, 'çok uzun parça elenir');
    const lines = ['const userName = 1;', 'log(userName);', 'const username2 = userNameX;', 'return userName + 1;', 'userName'];
    let c = N.findNext(lines, { oldFrag: 'userName', newFrag: 'userId' }, 1);
    ok(c && c.line === 2 && c.start === 4 && c.end === 12 && c.left === 3, 'sonraki aday, tam kelime eşleşir (userNameX/username2 atlanır)', JSON.stringify(c));
    c = N.findNext(lines, { oldFrag: 'userName', newFrag: 'userId' }, 4);
    ok(c && c.line === 5, 'düzenlenen satırdan sonraki en yakın aday');
    c = N.findNext(lines, { oldFrag: 'userName', newFrag: 'userId' }, 5);
    ok(c && c.line === 1, 'sona gelince başa döner');
    ok(N.findNext(['abc'], { oldFrag: 'zzz', newFrag: 'y' }, 1) === null, 'aday yoksa null');
    ok(N.findNext(['foo', 'foo, bar'], { oldFrag: 'foo', newFrag: 'foo, bar' }, 1) === null, 'zaten uygulanmış yer (yeni parça eskisini içerir) tekrar önerilmez');
    ok(N.findNext(Array.from({ length: 80 }, () => 'userName'), { oldFrag: 'userName', newFrag: 'u' }, 1) === null, 'çok belirsizse (>50 yer) öneri yok');
    ok(N.findNext(['a.b', 'a_b', 'a.b'], { oldFrag: 'a.b', newFrag: 'c' }, 1).line === 3, 'noktalı parça düz metin olarak eşleşir (regex enjeksiyonu yok)');
    ok(N.findNext(['(x+', '(x+'], { oldFrag: '(x+', newFrag: 'y' }, 1).line === 2, 'regex özel karakterleri kaçışlanır');
  } finally { await vite.close(); }
  const mon = rd('src/services/nextEditMonaco.ts');
  ok(/getItem\(NEXT_EDIT_KEY\) === '1'/.test(mon) && /if \(!enabled\(\)/.test(mon), 'varsayılan kapalı; her hesapta ayar denetlenir');
  ok(/e\.isUndoing \|\| e\.isRedoing/.test(mon) && /if \(cur !== c\.oldFrag\) return clear\(\)/.test(mon), 'geri alma/yineleme tetiklemez; belge değiştiyse uygulanmaz');
  ok(/!suggestWidgetVisible && !inlineSuggestionVisible && !inSnippetMode/.test(mon), 'Tab yalnız öneri/snippet yokken devralınır');
  ok(!/fetch|electronAPI|ipc/i.test(mon + rd('src/services/nextEdit.ts')), 'ağ/IPC/model çağrısı yok (veri cihazdan çıkmaz)');
  ok(/attachNextEdit\(ed, mon\)/.test(rd('src/components/EditorArea.tsx')) && /nova-next-edit/.test(rd('src/style.css')), 'editöre bağlı ve stili var');
  const txt = rd('src/i18n/uiTextAiPreview.ts');
  ok(['neTitle', 'neDesc', 'neToggle', 'neHover'].every((k) => { const i = txt.indexOf(`  ${k}: {`); return i > 0 && ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((x) => new RegExp(`\\b${x}:`).test(txt.slice(i, txt.indexOf('\n  },', i)))); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\nnext-edit testleri geçti');
})();
