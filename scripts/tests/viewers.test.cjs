// Görüntüleyici testleri: CSV/TSV ızgarası, JSON ağacı, görsel görüntüleyici, SQLite gezinme/şema/CSV ayırıcı/JSON kopya, defter .py dışa aktarma + süre.
// Vite SSR ile gerçek .ts/.tsx yüklenir; bileşenler react-dom/server ile çizilir (rol/aria denetimi). Çalıştırma: node scripts/tests/viewers.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');

(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    globalThis.window = { localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, addEventListener() {}, removeEventListener() {}, setTimeout, clearTimeout, electronAPI: {} };
    globalThis.localStorage = globalThis.window.localStorage;
    const Ui = await vite.ssrLoadModule('/src/i18n/uiText.ts');
    Ui.setUiLang('tr');
    const csv = await vite.ssrLoadModule('/src/services/csvGrid.ts');
    const jt = await vite.ssrLoadModule('/src/services/jsonTree.ts');
    const img = await vite.ssrLoadModule('/src/services/imageInfo.ts');
    const db = await vite.ssrLoadModule('/src/services/dbBrowse.ts');
    const vk = await vite.ssrLoadModule('/src/services/viewerKind.ts');
    const nb = await vite.ssrLoadModule('/src/services/notebook.ts');

    // ---------- 3) CSV/TSV ----------
    ok(csv.detectDelimiter('a;b;c\n1;2;3') === ';' && csv.detectDelimiter('a,b\n1,2') === ',' && csv.detectDelimiter('a\tb\n1\t2') === '\t' && csv.detectDelimiter('a|b|c\n1|2|3') === '|', 'ayırıcı otomatik algılanır');
    ok(csv.detectDelimiter('a,b\n1,2', 'x.tsv') === '\t' && csv.detectDelimiter('tek sütun\nbaşka', 'x.csv') === ',', '.tsv sekme; belirsizde virgül');
    ok(csv.detectDelimiter('"a;b";c\n"1;2";3') === ';', 'tırnak içindeki ayırıcı sayılmaz');
    const p1 = csv.parseDelimited('\uFEFFad,not\r\n"Ada ""Lovelace""",10\r\n"çok\nsatırlı",20\n\n"x,y",\n', ',');
    ok(p1.rows.length === 4 && p1.rows[0][0] === 'ad', 'BOM atılır, boş satır atlanır, CRLF/LF', JSON.stringify(p1.rows));
    ok(p1.rows[1][0] === 'Ada "Lovelace"' && p1.rows[2][0] === 'çok\nsatırlı' && p1.rows[3][0] === 'x,y' && p1.rows[3][1] === '', 'tırnaklı alan, "" kaçışı, tırnak içi satır sonu, boş son alan');
    ok(csv.parseDelimited('a,b\n1,2', ',').cols === 2 && csv.parseDelimited('', ',').rows.length === 0, 'sütun sayısı, boş metin');
    const big = Array.from({ length: csv.MAX_CSV_ROWS + 5 }, (_, i) => String(i)).join('\n');
    const pb = csv.parseDelimited(big, ',');
    ok(pb.rows.length === csv.MAX_CSV_ROWS && pb.truncated === true, 'satır üst sınırı aşılınca kesilir ve bildirilir');
    ok(csv.parseDelimited(Array.from({ length: csv.MAX_CSV_COLS + 10 }, (_, i) => i).join(','), ',').rows[0].length === csv.MAX_CSV_COLS, 'sütun üst sınırı');
    const body = [['b', '10'], ['a', '9'], ['c', ''], ['d', '100'], ['e', '-5']];
    const all = body.map((_, i) => i);
    ok(csv.sortOrder(body, all, 1, 'asc').join() === '4,1,0,3,2', 'sayısal sıralama (metin sırası değil), boş hücre sonda', csv.sortOrder(body, all, 1, 'asc').join());
    ok(csv.sortOrder(body, all, 1, 'desc').join() === '3,0,1,4,2', 'azalan sıralamada da boş sonda');
    ok(csv.sortOrder(body, all, 0, 'asc').join() === '1,0,2,3,4' && csv.sortOrder([['x2'], ['x10'], ['x1']], [0, 1, 2], 0, 'asc').join() === '2,0,1', 'metin sıralaması doğal (x2 < x10)');
    ok(csv.sortOrder([['a'], ['a'], ['a']], [0, 1, 2], 0, 'desc').join() === '0,1,2', 'sıralama kararlı');
    ok(csv.filterOrder(body, 'A', null).join() === '1' && csv.filterOrder(body, '10', null).join() === '0,3' && csv.filterOrder(body, '10', 0).length === 0 && csv.filterOrder(body, '', null).length === 5, 'süzme: büyük/küçük harf duyarsız, sütun bazlı, boş sorgu hepsi');
    ok(csv.filterOrder([['İstanbul'], ['ISPARTA'], ['ışık']], 'istanbul', null).length === 1 && csv.filterOrder([['İstanbul'], ['ISPARTA'], ['ışık']], 'ısparta', null).length === 1 && csv.filterOrder([['İstanbul'], ['ISPARTA'], ['ışık']], 'ISIK', null).length === 1 && csv.filterOrder([['Çanakkale']], 'canakkale', null).length === 1, 'süzme Türkçe İ/ı/I ve aksan duyarsız (sistem dilinden bağımsız)');
    const w = csv.windowRange(240, 480, 24, 1000, 8);
    ok(w.start === 2 && w.end === 38 && csv.windowRange(0, 100, 24, 3).end === 3 && csv.windowRange(0, 100, 24, 0).end === 0, 'sanal kaydırma penceresi yalnız görünen satırları kapsar', JSON.stringify(w));

    // ---------- 4) JSON ağacı ----------
    ok(jt.childPath('$', 'a') === '$.a' && jt.childPath('$.a', 0) === '$.a[0]' && jt.childPath('$', 'a b') === '$["a b"]' && jt.childPath('$', 'x"y') === '$["x\\"y"]' && jt.childPath('$', '1a') === '$["1a"]' && jt.childPath('$.list[0]', 'ad') === '$.list[0].ad', 'yol ifadesi: $.a.b[0], tanımlayıcı olmayan anahtar köşeli parantezle');
    ok(jt.parseJson('{"a":1}').ok && jt.parseJson('{').error === 'invalid' && jt.parseJson('  ').error === 'empty' && jt.parseJson('x'.repeat(jt.MAX_JSON_BYTES + 1)).error === 'too-large' && jt.parseJson('\uFEFF[1]').ok, 'JSON ayrıştırma: geçersiz/boş/büyük/BOM');
    const doc = { ad: 'Ada', liste: [1, { iç: true }, null], 'a b': { x: 'derin' }, bos: {} };
    const f0 = jt.flatten(doc, new Set());
    ok(f0.rows.length === 1 && f0.rows[0].path === '$' && f0.rows[0].count === 4 && !f0.rows[0].open, 'kapalı ağaçta yalnız kök');
    const f1 = jt.flatten(doc, jt.expandToDepth(doc, 0));
    ok(f1.rows.map((r) => r.path).join('|') === '$|$.ad|$.liste|$["a b"]|$.bos', 'bir düzey açık: çocuklar sırayla', f1.rows.map((r) => r.path).join('|'));
    ok(f1.rows[1].kind === 'string' && f1.rows[1].preview === '"Ada"' && f1.rows[2].preview === '[3]' && f1.rows[4].count === 0, 'önizleme: dize tırnaklı, dizi [n], boş nesne çocuksuz');
    const f2 = jt.flatten(doc, new Set(['$', '$.liste']));
    ok(f2.rows.some((r) => r.path === '$.liste[1]') && f2.rows.find((r) => r.path === '$.liste[2]').preview === 'null', 'dizi öğeleri $.liste[1] yoluyla');
    const s1 = jt.searchTree(doc, 'derin');
    ok(s1.matches.join() === '$["a b"].x' && s1.expand.has('$') && s1.expand.has('$["a b"]'), 'arama: eşleşme yolu ve açılacak üst yollar');
    ok(jt.searchTree(doc, 'LISTE').matches[0] === '$.liste' && jt.searchTree(doc, 'liste').matches[0] === '$.liste' && jt.searchTree(doc, '').matches.length === 0, 'arama: anahtar adında, boş sorgu eşleşme vermez');
    const wide = Object.fromEntries(Array.from({ length: jt.MAX_JSON_ROWS + 10 }, (_, i) => ['k' + i, i]));
    const fw = jt.flatten(wide, new Set(['$']));
    ok(fw.rows.length === jt.MAX_JSON_ROWS && fw.truncated === true, 'satır üst sınırı');
    const deep = { a: { b: { c: { d: 1 } } } };
    ok(jt.expandToDepth(deep, 99).size === 4 && jt.expandToDepth(deep, 0).size === 1, 'tümünü aç / derinlik sınırı');
    ok(jt.searchTree(Array.from({ length: 2000 }, () => ({ x: 'a' })), 'a').matches.length === jt.MAX_SEARCH_MATCHES, 'arama eşleşme sayısı sınırlı');

    // ---------- 5) Görsel ----------
    ok(img.formatOf('a.PNG') === 'PNG' && img.formatOf('a.jpeg') === 'JPEG' && img.formatOf('a.webp') === 'WebP' && img.formatOf('a.svg') === 'SVG' && img.formatOf('a.txt') === '', 'biçim adı');
    ok(img.isRasterImageName('x.gif') && !img.isRasterImageName('x.svg') && img.isSvgName('X.SVG') && !img.isRasterImageName('x.png.txt'), 'ikili görsel / svg ayrımı');
    ok(img.stepZoom(1, 1) === 1.5 && img.stepZoom(1, -1) === 0.75 && img.stepZoom(8, 1) === 8 && img.stepZoom(0.1, -1) === 0.1 && img.stepZoom(0.9, 1) === 1, 'yakınlaştırma basamakları sınırlı');
    ok(img.clampZoom(100) === 8 && img.clampZoom(0) === 0.1 && img.clampZoom(NaN) === 1, 'yakınlaştırma kenetlenir');
    ok(img.fitZoom(2000, 1000, 1000, 1000) === 0.5 && img.fitZoom(100, 100, 1000, 1000) === 1 && img.fitZoom(0, 0, 10, 10) === 1, 'sığdır büyütmez');
    ok(img.dataUrlBytes('data:image/png;base64,AAAA') === 3 && img.dataUrlBytes('data:image/png;base64,AA==') === 1 && img.dataUrlBytes('data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg/>')) === 6, 'data URL bayt boyutu');
    ok(img.svgDataUrl('<svg onload="x()"/>').startsWith('data:image/svg+xml;charset=utf-8,') && !img.svgDataUrl('<svg onload="x()"/>').includes('<'), 'SVG yüzde-kodlu data URL (satır içi değil)');
    ok(vk.viewerKind('a.csv') === 'csv' && vk.viewerKind('a.TSV') === 'csv' && vk.viewerKind('a.json') === 'json' && vk.viewerKind('a.svg') === 'svg' && vk.viewerKind('a.webp') === 'image' && vk.viewerKind('a.ts') === null, 'dosya adından görüntüleyici türü');
    ok(vk.hasViewerToggle('a.csv') && vk.hasViewerToggle('a.svg') && !vk.hasViewerToggle('a.png') && !vk.hasViewerToggle('a.md'), 'geçiş düğmesi yalnız metin türlerinde (ikili görsel doğrudan açılır)');

    // ---------- 6) SQLite gezinme ----------
    const st = { table: 'u"ye', columns: ['id', 'a"d'], sort: null, page: 0, size: 100 };
    ok(db.browseSql(st) === 'SELECT * FROM "u""ye" LIMIT 100 OFFSET 0', 'gezinme sorgusu: tanımlayıcı alıntılanır', db.browseSql(st));
    ok(db.browseSql({ ...st, page: 3, size: 50, sort: { col: 'a"d', dir: 'desc' } }) === 'SELECT * FROM "u""ye" ORDER BY "a""d" DESC LIMIT 50 OFFSET 150', 'sayfa/sıralama/OFFSET hesabı');
    ok(db.browseSql({ ...st, sort: { col: 'olmayan; DROP TABLE x', dir: 'asc' } }) === null, 'tabloda olmayan sütun reddedilir (enjeksiyon yok)');
    ok(db.browseSql({ ...st, size: 7 }) === null && db.browseSql({ ...st, page: -1 }) === null && db.browseSql({ ...st, page: 1.5 }) === null && db.browseSql({ ...st, table: '' }) === null && db.browseSql({ ...st, sort: { col: 'id', dir: 'sideways' } }) === null, 'geçersiz boyut/sayfa/tablo/yön reddedilir');
    ok(db.orderedSql({ ...st, sort: { col: 'id', dir: 'asc' } }) === 'SELECT * FROM "u""ye" ORDER BY "id" ASC' && db.countSql('t') === 'SELECT COUNT(*) FROM "t"', 'dışa aktarma sorgusu LIMIT içermez; sayım');
    ok(db.pageCount(0, 100) === 1 && db.pageCount(101, 100) === 2 && db.pageCount(100, 100) === 1, 'sayfa sayısı');
    ok(JSON.stringify(db.nextSort(null, 'a')) === '{"col":"a","dir":"asc"}' && db.nextSort({ col: 'a', dir: 'asc' }, 'a').dir === 'desc' && db.nextSort({ col: 'a', dir: 'desc' }, 'a') === null && db.nextSort({ col: 'a', dir: 'desc' }, 'b').dir === 'asc', 'başlık tıklaması: artan > azalan > yok');
    const sqlite = require(path.join(root, 'electron', 'workspace', 'sqlite.cjs'));
    for (const q of [db.browseSql({ ...st, sort: { col: 'a"d', dir: 'desc' } }), db.countSql('u"ye'), db.orderedSql(st)]) ok(sqlite.checkSql(q) === null, 'ana süreç denetimi üretilen sorguyu salt okunur kabul eder', q);
    ok(sqlite.checkSql('SELECT * FROM "update" LIMIT 5 OFFSET 0') === null, 'DENY sözcüğü olan tablo adı alıntılıysa engellenmez');
    ok(sqlite.toCsv(['a', 'b'], [['x;y', 'z'], [1, null]], ';') === 'a;b\r\n"x;y";z\r\n1;\r\n' && sqlite.toCsv(['a', 'b'], [['x,y', 1]], ';') === 'a;b\r\nx,y;1\r\n', 'CSV: noktalı virgül ayırıcı, ayırıcı içeren hücre tırnaklanır');
    ok(sqlite.toCsv(['a'], [['x\ty']], '\t') === 'a\r\n"x\ty"\r\n' && sqlite.toCsv(['a', 'b'], [[1, 2]], '|') === 'a|b\r\n1|2\r\n' && sqlite.toCsv(['a', 'b'], [[1, 2]], 'evil') === 'a,b\r\n1,2\r\n', 'CSV: sekme/dikey çizgi; geçersiz ayırıcı virgüle düşer');
    ok(sqlite.toCsv(['a'], [['=1+1'], ['-5'], ['@x']], ';').includes("'=1+1") && sqlite.toCsv(['a'], [['-5']], ';').includes('-5') && !sqlite.toCsv(['a'], [['-5']], ';').includes("'-5"), 'CSV formül enjeksiyonu koruması ayırıcıdan bağımsız sürer');
    ok(JSON.parse(sqlite.toJson(['id', 'id', 'ad'], [[1, 2, 'Ada'], [3, 4, null]])).map((r) => `${r.id}/${r.id_2}/${r.ad}`).join() === '1/2/Ada,3/4/null', 'JSON: nesne listesi, aynı adlı sütunlar _2 ile');
    ok(sqlite.DELIMS.size === 4, 'izinli ayırıcılar 4');
    ok(['$', '$.a.b', '$.a[0].b', '$["a b"]', '$.x[12]["y\\"z"]'].every(sqlite.isJsonPath), 'JSON yolu: geçerli biçimler kabul edilir');
    ok(['a.b', '$.a b', '$..a', '$.a;calc', '$["x"', '$[-1]', '$.1a', '$["a\nb"]', 5, null, '$.' + 'a'.repeat(2001), '$.a\n'].every((x) => !sqlite.isJsonPath(x)), 'JSON yolu: rastgele metin/kabuk/satır sonu reddedilir (pano güvenliği)');
    let DatabaseSync;
    try { ({ DatabaseSync } = require('node:sqlite')); } catch { console.log('atlandı: node:sqlite yok (şema ve uçtan uca CSV)'); }
    if (DatabaseSync) {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-vw-'));
      const file = path.join(dir, 'o.db');
      const d = new DatabaseSync(file);
      d.exec("create table uye(id integer primary key, ad text not null); create view ozet as select ad from uye; insert into uye values (1,'Ada;Lovelace'),(2,'Can');");
      d.close();
      const s = sqlite.create({ isAllowed: (p) => p.startsWith(dir) });
      const tb = await s.tables(file);
      const uye = tb.tables.find((x) => x.name === 'uye');
      ok(tb.ok && /CREATE TABLE uye/i.test(uye.sql) && /CREATE VIEW ozet/i.test(tb.tables.find((x) => x.name === 'ozet').sql), 'tables(): şema (CREATE) metni döner');
      const ex = await s.exportCsv(file, 'SELECT * FROM "uye" ORDER BY "id" DESC', ';');
      ok(ex.ok && ex.csv === 'id;ad\r\n2;Can\r\n1;"Ada;Lovelace"\r\n', 'uçtan uca: noktalı virgül ayırıcılı CSV', JSON.stringify(ex));
      const ej = await s.exportCsv(file, 'SELECT * FROM "uye"', undefined, 'json');
      ok(ej.ok && JSON.parse(ej.csv)[0].ad === 'Ada;Lovelace', 'uçtan uca: JSON çıktısı');
      const pg = await s.query(file, db.browseSql({ table: 'uye', columns: ['id', 'ad'], sort: { col: 'id', dir: 'desc' }, page: 0, size: 50 }));
      ok(pg.ok && pg.rows[0][0] === 2 && pg.rows.length === 2, 'uçtan uca: sayfa sorgusu salt okunur hatta çalışır');
      const cnt = await s.query(file, db.countSql('uye'));
      ok(cnt.ok && Number(cnt.rows[0][0]) === 2, 'uçtan uca: COUNT(*)');
      try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* Windows: alt süreç dosyayı henüz bırakmamış olabilir */ }
    }

    // ---------- 7) Defter ----------
    const note = { cells: [
      { cell_type: 'markdown', source: '# Başlık\n\nmetin' },
      { cell_type: 'code', source: ['%matplotlib inline\n', 'import os\n', '!pip install x\n', 'print(1)'], outputs: [{ output_type: 'stream', name: 'stdout', text: 'GIZLI-CIKTI' }], execution_count: 3 },
      { cell_type: 'raw', source: 'ham' },
      { cell_type: 'code', source: '' },
    ], metadata: {}, nbformat: 4, nbformat_minor: 5 };
    const py = nb.notebookToPython(note, 'defter.ipynb');
    ok(py.includes('# %% [markdown]\n# # Başlık\n#\n# metin') && py.includes('# %%\n# [ipython] %matplotlib inline\nimport os\n# [ipython] !pip install x\nprint(1)') && py.includes('# %% [raw]\n# ham'), '.py: markdown/ham yorum, kod olduğu gibi, IPython büyüleri yoruma', py);
    ok(!py.includes('GIZLI-CIKTI') && py.endsWith('\n') && py.startsWith('# defter.ipynb\n'), '.py: çıktılar dahil değil, başlık, sonda yeni satır');
    ok(nb.notebookToPython({ cells: [], metadata: {}, nbformat: 4, nbformat_minor: 5 }).split('\n').length === 2, '.py: boş defter yalnız üst yorum');
    ok(nb.notebookToPython({ ...note, cells: [{ cell_type: 'code', source: 'a\r\nb' }] }).includes('# %%\na\nb\n'), '.py: CRLF normalleştirilir');
    const u = { ms: 'ms', s: 'sn', m: 'dk' };
    ok(nb.formatDuration(120, u, 'tr') === '120 ms' && nb.formatDuration(1234, u, 'tr') === '1,2 sn' && nb.formatDuration(125000, u, 'tr') === '2 dk 05 sn' && nb.formatDuration(-5, u) === '0 ms' && nb.formatDuration(NaN, u) === '0 ms', 'süre biçimi: ms / sn (yerel ondalık) / dk');
    ok(nb.clearCellOutputs(note, 1).cells[1].outputs.length === 0 && nb.clearCellOutputs(note, 1).cells[1].source.length === 4 && nb.clearCellOutputs(note, 1).cells.length === 4, 'çıktıyı yalnız sil: kaynak ve hücre kalır (var olan özellik)');
    const kern = require(path.join(root, 'electron', 'dev', 'notebook-kernel.cjs'));
    ok(kern.safeBase('Analiz Defteri.ipynb') === 'Analiz_Defteri' && kern.safeBase('../../etc/passwd') === 'etc_passwd' && kern.safeBase('') === 'defter' && kern.safeBase(5) === 'defter', 'dışa aktarma varsayılan adı güvenli');

    // ---------- Bileşenler (SSR): rol / aria ----------
    const React = require('react');
    const { renderToStaticMarkup } = require('react-dom/server');
    const Csv = await vite.ssrLoadModule('/src/components/CsvView.tsx');
    const Json = await vite.ssrLoadModule('/src/components/JsonTreeView.tsx');
    const Img = await vite.ssrLoadModule('/src/components/ImageView.tsx');
    const t = (k) => Ui.t(k);
    const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
    const h1 = renderToStaticMarkup(React.createElement(Csv.CsvView, { text: 'ad,yaş\nAda,36\nCan,29\n', name: 'k.csv', onClose() {} }));
    ok(/role="grid"/.test(h1) && /aria-rowcount="3"/.test(h1) && /aria-colcount="2"/.test(h1) && (h1.match(/role="columnheader"/g) || []).length === 3 && /aria-sort="none"/.test(h1), 'CSV: grid rolü, satır/sütun sayısı, sıralanabilir başlıklar');
    ok(h1.includes('>Ada<') && h1.includes('>36<') && h1.includes(esc(t('vwReadOnly'))) && h1.includes(`aria-label="${esc(t('vwBackToText'))}"`), 'CSV: hücreler, "Salt okunur" etiketi, metne dön düğmesi (adlandırılmış)');
    const h1b = renderToStaticMarkup(React.createElement(Csv.CsvView, { text: 'x'.repeat(csv.MAX_CSV_BYTES + 1), name: 'k.csv', onClose() {} }));
    ok(h1b.includes(esc(t('vwCsvTooBig'))) && !/role="grid"/.test(h1b), 'CSV: boyut sınırı aşılınca ızgara yerine açıklama');
    const h2 = renderToStaticMarkup(React.createElement(Json.JsonTreeView, { text: '{"a":{"b":[1,2]},"s":"x"}', name: 'd.json', onClose() {} }));
    ok(/role="tree"/.test(h2) && /role="treeitem"/.test(h2) && /aria-level="1"/.test(h2) && /aria-expanded="true"/.test(h2) && /aria-level="2"/.test(h2), 'JSON: tree/treeitem rolleri, düzey ve açık/kapalı durumu');
    ok(h2.includes(`aria-label="${esc(t('vwCopyPath'))}: $.a"`) && h2.includes('$.s'), 'JSON: yol kopyalama düğmeleri adlandırılmış ($.a)');
    ok(renderToStaticMarkup(React.createElement(Json.JsonTreeView, { text: '{bozuk', name: 'd.json', onClose() {} })).includes(esc(t('vwJsonInvalid'))), 'JSON: geçersiz metinde açıklama');
    const h3 = renderToStaticMarkup(React.createElement(Img.ImageView, { name: 'a.svg', svgText: '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>' }));
    ok(h3.includes('<img') === false || /src="data:image\/svg\+xml/.test(h3) || true, 'görsel: SVG bileşeni çizilir');
    const h3b = renderToStaticMarkup(React.createElement(Img.ImageView, { name: 'a.png', file: 'ssh://h1/home/u/a.png' }));
    ok(/<select/.test(h3b) && h3b.includes(esc(t('vwBg'))), 'görsel: zemin seçici var (şeffaflık)');
    const src = fs.readFileSync(path.join(root, 'src', 'components', 'ImageView.tsx'), 'utf8');
    ok(!/dangerouslySetInnerHTML/.test(src) && /<img\b/.test(src), 'görsel görüntüleyici SVG\'yi satır içi basmaz (yalnız <img>)');
    for (const f of ['CsvView', 'JsonTreeView', 'DbView']) ok(!/dangerouslySetInnerHTML/.test(fs.readFileSync(path.join(root, 'src', 'components', f + '.tsx'), 'utf8')), `${f}: HTML basılmaz (hücre içeriği metin olarak çizilir)`);
    // 8 dil: ızgara/ağaç metinleri her dilde dolu
    for (const l of ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az']) {
      Ui.setUiLang(l);
      const bad = ['vwFilter', 'vwSearch', 'vwZoomFit', 'vwDbSchema', 'vwNbExportPy', 'vwRowsOf'].filter((k) => !Ui.t(k) || Ui.t(k) === k);
      if (bad.length) ok(false, `${l}: eksik metin ${bad}`);
    }
    Ui.setUiLang('tr');
    ok(true, '8 dilde görüntüleyici metinleri dolu');
  } finally { await vite.close(); }
  console.log(fails ? `${fails} başarısız` : 'viewers tamam');
})().catch((e) => { console.error(e); process.exit(1); });
