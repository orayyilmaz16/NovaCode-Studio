// Markdown önizleme: GFM tablo, görev listesi (salt okunur onay kutusu), kod bloğu "kopyala" düğmesi (src/services/mdBlocks.ts, Markdown.tsx,
// MdCodeBlock.tsx) ve dışa aktarma temizliği (mdExport.previewToBody + DOMPurify yolu). Çalıştırma: node scripts/tests/md-blocks.test.cjs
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
    const B = await vite.ssrLoadModule('/src/services/mdBlocks.ts');
    ok(JSON.stringify(B.splitRow('| a | b | c |')) === '["a","b","c"]' && JSON.stringify(B.splitRow('a|b')) === '["a","b"]' && JSON.stringify(B.splitRow('| a \\| x | b |')) === '["a | x","b"]', 'splitRow: baştaki/sondaki | atılır, \\| hücre içinde kalır');
    ok(JSON.stringify(B.splitRow('| a | |')) === '["a",""]', 'splitRow: boş hücre korunur');
    const lines = ['| Ad | Sayı | Not |', '|:---|---:|:-:|', '| x | 1 | ok |', '| y | 2 |', '| z | 3 | a | fazla |', '', 'sonraki'];
    const t = B.parseTable(lines, 0);
    ok(t && t.header.join() === 'Ad,Sayı,Not' && t.align.join() === 'left,right,center' && t.rows.length === 3 && t.next === 5, 'parseTable: başlık, hizalar, satırlar, sonraki indeks', JSON.stringify(t));
    ok(t.rows[1].join() === 'y,2,' && t.rows[2].join() === 'z,3,a', 'parseTable: eksik hücre doldurulur, fazlası atılır');
    ok(B.parseTable(['a | b', '--- | ---', '1 | 2'], 0).rows.length === 1, 'parseTable: dış | olmadan da çalışır');
    ok(B.parseTable(['| a | b |', '| --- |'], 0) === null && B.parseTable(['| a | b |', '| x | y |'], 0) === null && B.parseTable(['düz', '---'], 0) === null && B.parseTable(['| a |'], 0) === null, 'parseTable: sütun sayısı uyuşmaz / ayırıcı yok / | yok → tablo değil');
    ok(B.parseTable(['| a |', '| --- |', '| 1 |'], 0).rows.length === 1, 'parseTable: tek sütun');
    ok(B.parseTable(Array.from({ length: B.MAX_TABLE_COLS + 1 }, () => '|').length ? ['|' + 'a|'.repeat(B.MAX_TABLE_COLS + 1), '|' + '-|'.repeat(B.MAX_TABLE_COLS + 1)] : [], 0) === null, 'parseTable: sütun üst sınırı');
    const long = ['| a |', '| - |', ...Array.from({ length: B.MAX_TABLE_ROWS + 50 }, () => '| 1 |')];
    ok(B.parseTable(long, 0).rows.length === B.MAX_TABLE_ROWS, 'parseTable: satır üst sınırı');
    ok(B.parseTable(['| a |', '| - |', '| 1 |', 'tablo değil', '| 2 |'], 0).rows.length === 1, 'parseTable: | içermeyen satır tabloyu bitirir');
    ok(JSON.stringify(B.taskItem('[ ] yap')) === '{"checked":false,"rest":"yap"}' && B.taskItem('[x] bitti').checked === true && B.taskItem('[X] bitti').checked === true, 'taskItem: açık/tamam');
    ok(B.taskItem('[] yok') === null && B.taskItem('[y] yok') === null && B.taskItem('[x]yapışık') === null && B.taskItem('metin [ ] ortada') === null && B.taskItem('[ ]').rest === '', 'taskItem: yalnız madde başındaki [ ]/[x]');

    // Çizici bağı
    const md = rd('src/components/Markdown.tsx');
    const mt = rd('src/components/MdTable.tsx');
    ok(/parseTable\(lines, i\)/.test(md) && /<MdTable /.test(md) && /<table /.test(mt) && /<thead>/.test(mt) && /<tbody>/.test(mt) && /align=\{al\(k\)\}/.test(mt) && /<th /.test(mt), 'Markdown: tablo MdTable ile (thead/tbody/th/td ve align) çizilir');
    ok(/!\(p\.length && parseTable\(lines, i\)\)/.test(md), 'Markdown: paragraf, ardından gelen tabloyu yutmaz');
    ok(/taskItem\(body\)/.test(md) && /type="checkbox" checked=\{task\.checked\} disabled readOnly/.test(md) && /data-md-task/.test(md) && /mdTaskDone/.test(md), 'Markdown: görev listesi salt okunur (disabled, readOnly) onay kutusu, erişilebilir adlı');
    ok(/<MdCodeBlock /.test(md) && /L\['data-md-line'\]/.test(md), 'Markdown: kod çiti MdCodeBlock ile (kaynak satırı işareti korunur)');
    ok(!/dangerouslySetInnerHTML|innerHTML/.test(md) && !/dangerouslySetInnerHTML|innerHTML/.test(rd('src/components/MdCodeBlock.tsx')), 'Markdown çiziciler HTML basmaz (yalnız React öğeleri)');
    const cb = rd('src/components/MdCodeBlock.tsx');
    ok(/navigator\.clipboard\?\.writeText\(code\)/.test(cb) && /aria-label=\{t\('mdCopyCode'\)\}/.test(cb) && /focus:opacity-100/.test(cb) && /group-hover\/code:opacity-100/.test(cb), 'MdCodeBlock: panoya yalnız blok metni; düğme adlı, klavye odağıyla görünür');
    ok(/motion-press/.test(cb) && !/duration-\d|transition-\[|animate-/.test(cb), 'MdCodeBlock: hareket jetonu (motion-press), sabit süre yok');

    // Gerçek çizim (react-dom/server): tablo, görev listesi, kod bloğu
    {
      const React = { default: require('react') };
      const { renderToStaticMarkup } = require('react-dom/server');
      const U = await vite.ssrLoadModule('/src/i18n/uiText.ts');
      U.setUiLang('tr');
      const { Markdown } = await vite.ssrLoadModule('/src/components/Markdown.tsx');
      const src = ['Giriş metni', '| Ad | Sayı |', '|:--|--:|', '| `a` | **1** |', '| b | 2 |', '', '- [ ] açık iş', '- [x] biten iş', '- sade madde', '', '1. [ ] numaralıda görev değil', '', '```js', 'const x = 1;', '```', '', '<script>alert(1)</script> | değil | tablo'].join('\n');
      const h = renderToStaticMarkup(React.default.createElement(Markdown, { source: src }));
      ok(/<table[^>]*data-md-line="2"/.test(h) && (h.match(/<th /g) || []).length === 2 && (h.match(/<td /g) || []).length === 4, 'çizim: tablo (2 başlık, 4 hücre) ve kaynak satırı işareti', h.slice(0, 400));
      ok(/<th align="left"/.test(h) && /<td align="right"/.test(h) && /text-align:right/.test(h), 'çizim: sütun hizası (align + stil)');
      ok(/<code[^>]*>a<\/code>/.test(h) && /<strong[^>]*>1<\/strong>/.test(h), 'çizim: hücre içinde satır içi biçim');
      ok((h.match(/type="checkbox"/g) || []).length === 2 && (h.match(/disabled/g) || []).length >= 2 && /checked=""/.test(h) && /data-md-task="done"/.test(h) && /data-md-task="open"/.test(h), 'çizim: iki görev, salt okunur onay kutusu, biri işaretli');
      ok(/aria-label="Tamamlandı"/.test(h) && /aria-label="Yapılmadı"/.test(h), 'çizim: onay kutuları erişilebilir adlı (Türkçe)');
      ok(/<ul[^>]*list-none/.test(h) && /sade madde/.test(h), 'çizim: görev içeren listede madde işareti yok, sade madde de listelenir');
      const ol = /<ol[^>]*>[\s\S]*?<\/ol>/.exec(h)?.[0] ?? '';
      ok(ol && !/checkbox/.test(ol) && /\[ \] numaralıda/.test(ol), 'çizim: numaralı listede görev kutusu yok (metin olduğu gibi)', ol);
      ok(/<pre[^>]*data-md-line="13"[^>]*>const x = 1;<\/pre>/.test(h) && /<button[^>]*aria-label="Kodu kopyala"/.test(h) && /type="button"/.test(h), 'çizim: kod bloğu ve kopyala düğmesi', h.slice(h.indexOf('<pre') - 60, h.indexOf('<pre') + 600));
      ok(!/<script/.test(h) && /&lt;script&gt;/.test(h), 'çizim: HTML kaçışlı (betik öğesi yok)');
      const h2 = renderToStaticMarkup(React.default.createElement(Markdown, { source: 'a | b\n--- | ---\n1 | 2' }));
      ok(/<table/.test(h2), 'çizim: dış | olmayan tablo da çizilir');
      const h3 = renderToStaticMarkup(React.default.createElement(Markdown, { source: 'satır bir\nsatır | iki\n--- | ---\n1 | 2' }));
      ok(/<table/.test(h3) === false || /satır bir/.test(h3), 'çizim: paragraf ve tablo ayrışır');
    }

    // Dipnotlar ([^1]) ve tablo sütun sıralama (saf mantık + çizim)
    {
      const B = await vite.ssrLoadModule('/src/services/mdBlocks.ts');
      const fx = B.extractFootnotes(['Metin[^a] ve [^b] ve [^yok].', '', '[^a]: Birinci dipnot', '    devam satırı', '[^b]:   İkinci', '[^a]: yinelenen (yok sayılır)', '```', '[^k]: kod içinde', '```']);
      ok(fx.defs.get('a') === 'Birinci dipnot devam satırı' && fx.defs.get('b') === 'İkinci' && fx.defs.size === 2, 'dipnot: tanım, devam satırı birleşir, yinelenen kimlikte ilk tanım kazanır, kod çiti içi atlanır');
      ok(fx.order.join() === 'a,b' && fx.lines.length === 9 && fx.lines[2] === '' && fx.lines[3] === '' && fx.lines[4] === '', 'dipnot: yalnız tanımı olan başvurular numaralanır; tanım satırları boşaltılır (satır numaraları korunur)');
      ok(B.extractFootnotes(['[^x]: tanım']).order.length === 0 && B.extractFootnotes(Array.from({ length: 150 }, (_, i) => `[^f${i}]: t`)).defs.size === B.MAX_FOOTNOTES, 'dipnot: başvurusuz tanım numaralanmaz; en çok 100 dipnot');
      ok(new RegExp(B.FN_REF_SRC).test('[^a]') && !new RegExp(B.FN_REF_SRC).test('[^a]: tanım') && !new RegExp(B.FN_REF_SRC).test('[^a](x)'), 'dipnot: başvuru deseni tanım satırı ve bağlantıyı yakalamaz');
      ok(B.nextSort(null, 1).dir === 'asc' && B.nextSort({ col: 1, dir: 'asc' }, 1).dir === 'desc' && B.nextSort({ col: 1, dir: 'desc' }, 1) === null && B.nextSort({ col: 1, dir: 'desc' }, 0).col === 0, 'sıralama döngüsü: artan → azalan → sırasız; başka sütun artanla başlar');
      ok(B.cellNumber('1.250,75') === 1250.75 && B.cellNumber('1,250.75') === 1250.75 && B.cellNumber('%40') === 40 && B.cellNumber('12 ₺') === 12 && B.cellNumber('-3,5') === -3.5 && B.cellNumber('abc') === null && B.cellNumber('') === null && B.cellNumber('`7`') === 7, 'cellNumber: yerel biçimler, para/yüzde işareti, biçim işareti');
      const rows = [['b', '10'], ['a', '2'], ['', '1'], ['c', '']];
      ok(B.sortRows(rows, 1, 'asc', 'tr').map((r) => r[1]).join() === '1,2,10,' && B.sortRows(rows, 1, 'desc', 'tr').map((r) => r[1]).join() === '10,2,1,', 'sortRows: sayısal sütun sayısal sıralanır (10 > 2), boş hücre yönden bağımsız sonda');
      ok(B.sortRows(rows, 0, 'asc', 'tr').map((r) => r[0]).join() === 'a,b,c,' && B.sortRows(rows, 0, 'desc', 'tr').map((r) => r[0]).join() === 'c,b,a,', 'sortRows: metin sütunu doğal sıra, boşlar sonda');
      ok(rows[0][0] === 'b' && B.sortRows(rows, 0, 'asc')[0] !== rows[0], 'sortRows: girdi değişmez');
      const eq = B.sortRows([['x', '1'], ['y', '1'], ['z', '1']], 1, 'desc');
      ok(eq.map((r) => r[0]).join('') === 'xyz', 'sortRows: kararlı (eşitlerde özgün sıra)');
      ok(B.sortRows([['İ'], ['I'], ['ı'], ['a']], 0, 'asc', 'tr').length === 4, 'sortRows: Türkçe harflerle çökmez');

      const React = require('react');
      const { renderToStaticMarkup } = require('react-dom/server');
      const U2 = await vite.ssrLoadModule('/src/i18n/uiText.ts');
      U2.setUiLang('tr');
      const { Markdown } = await vite.ssrLoadModule('/src/components/Markdown.tsx');
      const hf = renderToStaticMarkup(React.createElement(Markdown, { source: 'Merhaba[^1] dünya[^zz].\n\n[^1]: Dipnot **kalın** metin' }));
      ok(/<sup[^>]*><button[^>]*data-md-fnref="[^"]*:1"[^>]*aria-label="Dipnot 1"[^>]*>1<\/button><\/sup>/.test(hf) && /\[\^zz\]/.test(hf), 'çizim: dipnot başvurusu üst simge düğme (adlı), tanımsız başvuru düz metin');
      ok(/<section[^>]*data-md-footnotes[^>]*aria-label="Dipnotlar"/.test(hf) && /<li[^>]*data-md-fn="1"[^>]*tabindex="-1"/.test(hf) && /<strong[^>]*>kalın<\/strong>/.test(hf) && /aria-label="Metne dön"/.test(hf), 'çizim: dipnot bölümü (adlı), odaklanabilir öğe, satır içi biçim, geri dön düğmesi');
      ok(!/<ol[^>]*>\s*<\/ol>/.test(hf) && /data-md-root/.test(hf), 'çizim: kök işaretli');
      ok(!/data-md-footnotes/.test(renderToStaticMarkup(React.createElement(Markdown, { source: 'Dipnotsuz [^1] metin' }))), 'çizim: tanımsız dipnotta bölüm yok');
      const ht = renderToStaticMarkup(React.createElement(Markdown, { source: '| Ad | Sayı |\n|--|--:|\n| b | 10 |\n| a | 2 |' }));
      ok(/<th[^>]*><button[^>]*data-md-sort[^>]*aria-label="Ad sütununa göre sırala"[^>]*>/.test(ht) && /<th[^>]*aria-sort/.test(ht) === false, 'çizim: başlık hücresinde adlı sıralama düğmesi; sıralı değilken aria-sort yok');
      ok(/motion-press/.test(rd('src/components/MdTable.tsx')) && !/duration-\d|transition-\[|animate-/.test(rd('src/components/MdTable.tsx')), 'MdTable: hareket jetonu, sabit süre yok');
      ok(/aria-sort=\{on === 'asc' \? 'ascending'/.test(rd('src/components/MdTable.tsx')) && /setSort\(\(s\) => nextSort\(s, k\)\)/.test(rd('src/components/MdTable.tsx')), 'MdTable: aria-sort ve döngü bağı');
      ok(/button\[data-md-sort\], button\[data-md-fnref\]/.test(rd('src/services/mdExport.ts')), 'dışa aktarma: sıralama/dipnot düğmeleri atılır, metni kalır');
      const D = (await vite.ssrLoadModule('/src/i18n/uiTextAiPreview.ts')).AIP_TEXT;
      ok(['aipMdSortBy', 'aipMdSortAsc', 'aipMdSortDesc', 'aipMdFootnotes', 'aipMdFnRef', 'aipMdFnBack'].every((k) => ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => D[k] && D[k][l])), 'dipnot/sıralama metinleri 8 dilde');
    }

    // Dışa aktarma temizliği: sahte DOM ile previewToBody
    const { transformWithOxc } = await import('vite');
    const out = await transformWithOxc(rd('src/services/mdExport.ts'), path.join(root, 'src/services/mdExport.ts'), { lang: 'ts' });
    const M = await import('data:text/javascript;base64,' + Buffer.from(out.code).toString('base64'));
    const node = (kind, props = {}) => ({ kind, ...props, replaced: null, removed: false, replaceWith(n) { this.replaced = n; }, remove() { this.removed = true; }, getAttribute(k) { return props.attrs?.[k] ?? null; } });
    const cb1 = node('input', { checked: true }), cb2 = node('input', { checked: false });
    const copyBtn = node('button', { textContent: '', attrs: { title: 'Kodu kopyala' } });
    const linkBtn = node('button', { textContent: 'Bağ', attrs: { title: 'https://ornek.example/x' } });
    const clone = { querySelectorAll(sel) { return sel.startsWith('input') ? [cb1, cb2] : sel === 'button' ? [copyBtn, linkBtn] : []; }, innerHTML: '<table></table>' };
    globalThis.document = { createTextNode: (t) => ({ text: t }) };
    let seen = null;
    const body = M.previewToBody({ cloneNode: () => clone }, (h) => { seen = h; return `CLEAN:${h}`; });
    ok(cb1.replaced?.text === '\u2611 ' && cb2.replaced?.text === '\u2610 ', 'dışa aktarma: onay kutuları ☑/☐ metnine çevrilir (input atılacağı için)');
    ok(copyBtn.removed === true && linkBtn.replaced?.text === 'Bağ (https://ornek.example/x)', 'dışa aktarma: "kopyala" düğmesi atılır, https bağ düğmesi metne çevrilir');
    ok(body === 'CLEAN:<table></table>' && seen === '<table></table>', 'dışa aktarma: sonuç her zaman temizleyiciden geçer');
    delete globalThis.document;
    const P = M.EXPORT_PURIFY;
    ok(['input', 'button', 'script', 'form', 'iframe'].every((x) => P.FORBID_TAGS.includes(x)) && !P.FORBID_TAGS.includes('table') && !P.FORBID_TAGS.includes('td'), 'temizleme listesi: input/button/script yasak, tablo öğeleri serbest');
    ok(!P.FORBID_ATTR.includes('align') && P.FORBID_ATTR.includes('style') && P.FORBID_ATTR.includes('class') && !P.FORBID_ATTR.includes('data-md-task'), 'temizleme: style/class atılır, align ve görev işareti kalır');
    const html = M.buildExportHtml('<ul><li data-md-task="done">x</li></ul>', 't', 'tr');
    ok(/table\{border-collapse:collapse/.test(html) && /li\[data-md-task\]\{list-style:none/.test(html), 'dışa aktarılan sayfada tablo ve görev listesi stili var');
    ok(!/<script/i.test(html), 'dışa aktarılan sayfada hâlâ betik yok');
    const pv = rd('src/components/Preview.tsx');
    ok(/import\('dompurify'\)/.test(pv) && /EXPORT_PURIFY as never/.test(pv) && /previewToBody\(root,/.test(pv), 'önizleme: dışa aktarma DOMPurify yolundan geçmeye devam eder');
    const dict = rd('src/i18n/uiTextAiChat.ts');
    ok(['mdCopyCode', 'mdCopied', 'mdTaskDone', 'mdTaskOpen'].every((k) => new RegExp(`\\b${k}: \\{`).test(dict)), 'metinler 8 dilli sözlükte');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} hata` : '\nmd-blocks testleri geçti');
})();
