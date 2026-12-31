// Editör: sekme bağlam menüsü (toplu kapatma, yol kopyalama), girinti göstergesi menüsü ve satır/metin dönüştürme komutları.
// Çalıştırma: node scripts/tests/editor-menus.test.cjs
const { appSource } = require('./_app-src.cjs');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const LANGS = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];

(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    // ---- Saf dönüştürücüler
    const X = await vite.ssrLoadModule('/src/services/textTransforms.ts');
    const T = X.transformText;
    ok(T('sortAsc', 'b\nA\na10\na2\nc') === 'A\na2\na10\nb\nc', 'sırala A→Z: doğal sıra (a2 < a10), harf büyüklüğü yok sayılır');
    ok(T('sortAsc', 'b\r\na\r\nc') === 'a\nb\nc', 'sırala: CRLF girdi çözülür, çıktı LF');
    ok(T('sortDesc', 'a\nc\nb') === 'c\nb\na', 'sırala Z→A');
    ok(T('unique', 'a\nb\na\nc\nb') === 'a\nb\nc', 'yinelenenleri sil: ilk görülen kalır, sıra korunur');
    ok(T('reverse', '1\n2\n3') === '3\n2\n1', 'satır sırasını ters çevir');
    ok(T('blank', 'a\n\n  \nb\n') === 'a\nb', 'boş ve yalnız boşluklu satırları sil');
    ok(T('upper', 'abc ıi') === 'ABC II', 'büyük harf');
    ok(T('lower', 'ABC Def') === 'abc def', 'küçük harf');
    ok(T('title', 'hello wORLD\n  foo bar') === 'Hello World\n  Foo Bar', 'başlık biçimi: kelime başları büyür, girinti korunur');
    ok(T('camel', 'foo_bar-baz Qux') === 'fooBarBazQux', 'camelCase');
    ok(T('pascal', 'foo_bar baz') === 'FooBarBaz', 'PascalCase');
    ok(T('snake', 'fooBarBaz') === 'foo_bar_baz' && T('snake', 'HTTPServer') === 'http_server', 'snake_case: büyük harf sınırı ve kısaltma');
    ok(T('kebab', 'FooBar baz') === 'foo-bar-baz', 'kebab-case');
    ok(T('constant', 'fooBar baz') === 'FOO_BAR_BAZ', 'CONSTANT_CASE');
    ok(T('snake', '  fooBar\n\nbazQux  ') === '  foo_bar\n\nbaz_qux  ', 'çok satırda girinti ve boş satır korunur');
    ok(T('camel', 'çok_güzel_ışık') === 'çokGüzelIşık', 'Unicode harfler kelime sayılır');
    ok(T('camel', '') === '' && T('sortAsc', '') === '', 'boş metin hata vermez');
    ok(JSON.stringify(X.splitWords('XMLHttpRequest2go')) === JSON.stringify(['XML', 'Http', 'Request2go']), 'splitWords: kısaltma sonu ve rakam');
    ok(JSON.stringify(X.lineSpan(2, 5, 7)) === '{"from":2,"to":5}', 'lineSpan: seçim satır ortasında biterse o satır dahil');
    ok(JSON.stringify(X.lineSpan(2, 5, 1)) === '{"from":2,"to":4}', 'lineSpan: sonraki satır başında biten (tam satır) seçimde o satır hariç');
    ok(JSON.stringify(X.lineSpan(3, 3, 1)) === '{"from":3,"to":3}', 'lineSpan: tek satır korunur');
    ok(X.LINE_TRANSFORMS.has('sortAsc') && !X.LINE_TRANSFORMS.has('camel'), 'satır işleri ile metin dönüşümleri ayrılır');

    // ---- Sekme menüsü mantığı
    const M = await vite.ssrLoadModule('/src/services/tabMenu.ts');
    const f = (id, o = {}) => ({ id, path: `C:/Proje/src/${id}.ts`, name: id + '.ts', ...o });
    const files = [f('a'), f('b', { isModified: true }), f('c'), f('d', { path: undefined }), f('e'), f('g', { diff: { x: 1 } })];
    const pin = (x) => x.id === 'e';
    ok(JSON.stringify(M.closeTargets(files, 'c', 'others', pin)) === '["a","d","g"]', 'diğerlerini kapat: kirli (b) ve sabit (e) atlanır, fark sekmesi (g) kapanır');
    ok(JSON.stringify(M.closeTargets(files, 'c', 'right', pin)) === '["d","g"]', 'sağdakileri kapat: yalnız sağdakiler, sabit atlanır');
    ok(JSON.stringify(M.closeTargets(files, 'a', 'saved', pin)) === '["a","c","d","g"]', 'kaydedilenleri kapat: bu sekme dahil, kirli ve sabit hariç');
    ok(M.closeTargets(files, 'yok', 'others', pin).length === 0, 'bilinmeyen sekme: boş liste');
    ok(M.closeTargets(files, 'g', 'right', pin).length === 0, 'sonuncu sekmede sağdakileri kapat boş');
    ok(M.tabPathText(f('a'), 'C:/Proje', 'abs') === 'C:/Proje/src/a.ts' && M.tabPathText(f('a'), 'C:\\Proje', 'rel') === 'src/a.ts', 'yol metni: tam ve göreli (ters eğik çizgili kök de çalışır)');
    ok(M.tabPathText(f('a'), null, 'rel') === '' && M.tabPathText(f('a'), 'D:/Baska', 'rel') === '', 'göreli yol: kök yoksa ya da dışındaysa boş');
    ok(M.tabPathText(f('d', { path: undefined }), 'C:/Proje', 'abs') === '' && M.tabPathText(f('g', { diff: {} }), 'C:/Proje', 'abs') === '', 'adsız ve fark sekmesinin yolu yok');

    // ---- Girinti yardımcısı + 8 dilli sözlük
    (await vite.ssrLoadModule('/src/i18n/uiText.ts')).setUiLang('tr'); // etiket denetimi Türkçe: CI'da dil tarayıcı/sistemden en çıkar
    const I = await vite.ssrLoadModule('/src/services/indentTools.ts');
    ok(I.indentLabel({ insertSpaces: true, tabSize: 4 }) === 'Boşluklar: 4' && I.indentLabel({ insertSpaces: false, tabSize: 8 }) === 'Sekme boyutu: 8', 'girinti etiketi (tr)');
    ok(I.INDENT_SIZES.includes(2) && I.INDENT_SIZES.includes(4) && I.INDENT_SIZES.includes(8), 'menüde 2/4/8 genişliği var');
    const D = (await vite.ssrLoadModule('/src/i18n/uiTextEditor.ts')).EDITOR_TEXT;
    const keys = Object.keys(D);
    ok(keys.length >= 25 && keys.every((k) => LANGS.every((l) => typeof D[k][l] === 'string' && D[k][l].trim().length > 0)), `${keys.length} anahtarın tamamında 8 dil dolu`);
    ok(['edxIndSpaces', 'edxIndTabs', 'edxIndWidth'].every((k) => LANGS.every((l) => D[k][l].includes('{n}'))), 'girinti metinleri {n} yer tutucusunu her dilde taşır');
    ok(LANGS.every((l) => D.edxIndTip[l].includes('{k}')), 'girinti ipucu {k} yer tutucusunu her dilde taşır');

    // ---- Komut listesi
    const C = await vite.ssrLoadModule('/src/services/editorToolCommands.ts');
    const cmds = C.editorToolCommands();
    ok(cmds.length === 17 && cmds.some((c) => c.id === 'cmp-disk') && new Set(cmds.map((c) => c.id)).size === 17 && cmds.every((c) => c.label && !c.label.startsWith('edxCmd') && !c.label.startsWith('wf') && !c.label.startsWith('ee') && typeof c.run === 'function'), '13 dönüştürme + diskle karşılaştır + sekme grupları + 2 değişen dosya gezinti komutu: benzersiz kimlik, çevrilmiş etiket');
  } finally {
    await vite.close();
  }

  // ---- Kaynak bağları (bileşen bağlantıları)
  const bridge = rd('src/services/editorBridge.ts');
  ok(/executeEdits\('nova-transform'/.test(bridge) && /m\.updateOptions\(/.test(bridge) && /indentationToSpaces/.test(bridge), 'editorBridge: tek düzenlemeyle dönüştürme, girinti seçenekleri, girinti çevirme');
  ok(/if \(after === before/.test(bridge), 'değişiklik yoksa belgeye dokunulmaz (kirli işaretlenmez)');
  const area = rd('src/components/EditorArea.tsx');
  ok(/onContextMenu=\{\(e\) => \{ e\.preventDefault\(\); onMenu\(/.test(area) && /'ContextMenu'/.test(area) && /shiftKey && e\.key === 'F10'/.test(area), 'sekme: sağ tık, Menü tuşu ve Shift+F10 menüyü açar');
  ok(/<TabContextMenu /.test(area), 'EditorArea sekme menüsünü çizer');
  const menu = rd('src/components/TabContextMenu.tsx');
  ok(/closeTargets\(/.test(menu) && /flushEditorChanges\(\)/.test(menu) && /navigator\.clipboard\.writeText/.test(menu) && /'new-right'/.test(menu), 'menü: toplu kapatma, bekleyen yazımı aktarma, yol kopyalama, sağa bölme');
  ok(/t\('expReveal'\)[^\n]*revealInFolder\(file\.path\)[^\n]*disabled: !file\.path/.test(menu), 'sekme menüsü: "Gezginde göster" yalnız yolu olan dosyada etkin (ED6)');
  ok(/aria-haspopup="menu"/.test(rd('src/components/StatusIndent.tsx')) && /<StatusIndent /.test(appSource()), 'girinti göstergesi düğmedir (aria) ve durum çubuğuna bağlı');
  ok(/editorToolCommands\(\)/.test(rd('src/services/appMenus.ts')), 'komut paleti dönüştürme komutlarını içerir');
  ok(!/localStorage|fetch\(|sendBeacon|XMLHttpRequest/.test(rd('src/services/textTransforms.ts') + rd('src/services/tabMenu.ts') + rd('src/services/indentTools.ts') + rd('src/services/editorToolCommands.ts')), 'KVKK: yeni servisler depolama/ağ kullanmaz');

  if (fails) { console.error(`${fails} denetim BAŞARISIZ`); process.exit(1); }
  console.log('Editör menüleri testleri geçti');
})();
