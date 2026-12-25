// Görüntüleyici ek testleri (24.12.2026, beşinci tur): JSON akışlı model, SQLite sütun süzme (parametreli LIKE), görsel karşılaştırma, "kim nerede" rozeti, CSV dosyaya aktarma.
// Vite SSR ile gerçek .ts/.tsx yüklenir. Çalıştırma: node scripts/tests/viewers-extra.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');

(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const store = new Map();
    globalThis.window = { localStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => { store.set(k, v); }, removeItem: (k) => { store.delete(k); } }, addEventListener() {}, removeEventListener() {}, setTimeout, clearTimeout, electronAPI: {} };
    globalThis.localStorage = globalThis.window.localStorage;
    const Ui = await vite.ssrLoadModule('/src/i18n/uiText.ts');
    Ui.setUiLang('tr');
    await vite.ssrLoadModule('/src/i18n/uiTextViewExtra.ts');
    const js = await vite.ssrLoadModule('/src/services/jsonStream.ts');
    const db = await vite.ssrLoadModule('/src/services/dbBrowse.ts');
    const cmp = await vite.ssrLoadModule('/src/services/imageCompare.ts');
    const cx = await vite.ssrLoadModule('/src/services/csvExport.ts');
    const pr = await vite.ssrLoadModule('/src/services/collabPresence.ts');
    const vk = await vite.ssrLoadModule('/src/services/viewerKind.ts');
    const sqlite = require(path.join(root, 'electron', 'workspace', 'sqlite.cjs'));

    // ---------- 1) JSON akışlı model ----------
    const root0 = { path: '$', start: 0, end: 100, kind: 'object', count: 3 };
    const kidsRoot = { items: [
      { i: 0, key: 'liste', kind: 'array', start: 10, end: 40, count: 2 },
      { i: 1, key: 'a b', kind: 'object', start: 41, end: 60, count: 1 },
      { i: 2, key: 'ad', kind: 'string', start: 61, end: 70, count: 0, preview: 'Ayşe "İ"' },
    ], hasMore: true, total: 3 };
    const kids = new Map([['$', kidsRoot], ['$.liste', { items: [{ i: 0, kind: 'number', start: 11, end: 12, count: 0, preview: '7' }, { i: 1, kind: 'null', start: 14, end: 18, count: 0, preview: 'null' }], hasMore: false, total: 2 }]]);
    const v1 = js.streamRows(root0, kids, new Set(['$']));
    ok(v1.rows.length === 5 && v1.rows[0].type === 'node' && v1.rows[0].open && v1.rows[1].path === '$.liste' && v1.rows[2].path === '$["a b"]' && v1.rows[3].preview === '"Ayşe \\"İ\\""', 'akış satırları: kök açık, çocuklar yol ($.a, $["a b"]) ve önizleme ile', JSON.stringify(v1.rows.map((r) => r.path)));
    ok(v1.rows.at(-1).type === 'more' && v1.rows.at(-1).loaded === 3 && v1.rows.at(-1).total === 3 && v1.rows.at(-1).depth === 1, '"daha fazla" satırı yüklenen/toplam sayıyı taşır');
    const v2 = js.streamRows(root0, kids, new Set(['$', '$.liste']));
    ok(v2.rows.filter((r) => r.type === 'node').map((r) => r.path).includes('$.liste[1]') && v2.rows.find((r) => r.path === '$.liste[0]').depth === 2 && v2.rows.find((r) => r.path === '$.liste[0]').key === '0', 'dizi çocukları indeksle adlanır ($.liste[1]), derinlik artar');
    const v3 = js.streamRows(root0, new Map(), new Set(['$']));
    ok(v3.rows.length === 1 && v3.rows[0].open === true, 'çocuklar henüz yüklenmediyse yalnız kök satırı (yükleme sürerken boş)');
    const huge = { items: Array.from({ length: 60000 }, (_, i) => ({ i, kind: 'number', start: i, end: i + 1, count: 0, preview: String(i) })), hasMore: false, total: 60000 };
    const v4 = js.streamRows({ path: '$', start: 0, end: 9, kind: 'array', count: 60000 }, new Map([['$', huge]]), new Set(['$']));
    ok(v4.truncated && v4.rows.length === js.STREAM_MAX_ROWS, 'görünür satır üst sınırı (50.000) aşılınca kesilir ve bildirilir');
    ok(js.previewOf({ kind: 'string', preview: 'uzun', more: true, count: 0 }).endsWith('…"') && js.previewOf({ kind: 'object', count: 4 }) === '{4}' && js.previewOf({ kind: 'array', count: 0 }) === '[0]' && js.previewOf({ kind: 'boolean', preview: 'true', count: 0 }) === 'true' && js.previewOf({ kind: 'string', preview: 'a\nb', count: 0 }) === '"a b"', 'önizleme: kırpılmış dize …, kapsayıcı sayısı, boolean, satır sonu boşluğa');
    ok(js.streamErrorKey('invalid') === 'vxJsErrInvalid' && js.streamErrorKey('bad-range') === 'vxJsErrInvalid' && js.streamErrorKey('too-large') === 'vxJsErrTooLarge' && js.streamErrorKey('changed') === 'vxJsErrChanged' && js.streamErrorKey('outside') === 'vxJsErrOutside' && js.streamErrorKey('forbidden') === 'vxJsErrOutside' && js.streamErrorKey('zzz') === 'vxJsErrRead' && js.streamErrorKey(undefined) === 'vxJsErrRead', 'ana süreç hata kodları metin anahtarına eşlenir; bilinmeyen kod genel hata');
    ok(js.sizeLabel(512) === '512 B' && js.sizeLabel(2048) === '2.0 KB' && js.sizeLabel(56 * 1048576) === '56.0 MB', 'boyut etiketi');

    // ---------- 2) SQLite sütun süzme ----------
    const st = { table: 'uye', columns: ['id', 'a"d', 'not'], sort: null, page: 0, size: 100, filter: { col: 'a"d', text: 'Ada' } };
    const q1 = db.browseQuery(st);
    ok(q1 && q1.sql === 'SELECT * FROM "uye" WHERE "a""d" LIKE ? ESCAPE \'\\\' LIMIT 100 OFFSET 0' && q1.params.length === 1 && q1.params[0] === '%Ada%', 'süzgeçli sayfa sorgusu: alıntılı sütun + LIKE ? + parametre', JSON.stringify(q1));
    const q2 = db.browseQuery({ ...st, sort: { col: 'id', dir: 'desc' }, page: 2, size: 50 });
    ok(q2 && q2.sql === 'SELECT * FROM "uye" WHERE "a""d" LIKE ? ESCAPE \'\\\' ORDER BY "id" DESC LIMIT 50 OFFSET 100', 'süzme + sıralama + sayfalama birleşir (WHERE, ORDER BY, LIMIT sırasıyla)', q2 && q2.sql);
    const q3 = db.orderedQuery(st);
    ok(q3 && !/LIMIT/.test(q3.sql) && q3.params[0] === '%Ada%' && db.orderedSql(st) === q3.sql, 'dışa aktarma sorgusu LIMIT\'siz, aynı parametre');
    const c1 = db.countQuery(st);
    ok(c1 && c1.sql === 'SELECT COUNT(*) FROM "uye" WHERE "a""d" LIKE ? ESCAPE \'\\\'' && c1.params[0] === '%Ada%' && db.countQuery({ ...st, filter: null }).sql === db.countSql('uye') && db.countQuery({ ...st, filter: { col: 'id', text: '' } }).params.length === 0, 'süzgeçli COUNT; süzgeç yok/boş metin = eski sorgu');
    ok(db.escapeLike('50%_a\\b') === '50\\%\\_a\\\\b' && db.browseQuery({ ...st, filter: { col: 'a"d', text: '50%_' } }).params[0] === '%50\\%\\_%', 'LIKE özel karakterleri (% _ \\) kaçışlanır: kullanıcı yazdığı düz karakter sayılır');
    ok(db.browseQuery({ ...st, filter: { col: 'olmayan; DROP TABLE x', text: 'a' } }) === null && db.browseQuery({ ...st, filter: { col: 'a"d', text: 'x'.repeat(db.MAX_FILTER_CHARS + 1) } }) === null && db.countQuery({ ...st, filter: { col: 'zzz', text: 'a' } }) === null && db.orderedQuery({ ...st, filter: { col: 5, text: 'a' } }) === null, 'sütun gerçek listede değilse / metin çok uzunsa / tür bozuksa sorgu üretilmez (enjeksiyon yok)');
    const inj = db.browseQuery({ ...st, filter: { col: 'a"d', text: "x'; DROP TABLE uye; --" } });
    ok(inj && !/DROP/i.test(inj.sql) && inj.params[0].includes('DROP'), 'metin SQL\'e gömülmez, yalnız parametre olur');
    for (const q of [q1, q2, q3, c1]) ok(sqlite.checkSql(q.sql) === null, 'ana süreç denetimi süzgeçli sorguyu salt okunur kabul eder', q.sql);
    ok(JSON.stringify(sqlite.normParams(['a', 2])) === '["a",2]' && sqlite.normParams(undefined).length === 0 && sqlite.normParams('x') === null && sqlite.normParams(new Array(17).fill('a')) === null && sqlite.normParams([{}]) === null && sqlite.normParams([NaN]) === null && sqlite.normParams(['x'.repeat(1001)]) === null && sqlite.normParams([null]) === null, 'parametre doğrulaması: ≤16, metin ≤1000 ya da sonlu sayı');

    let DatabaseSync;
    try { ({ DatabaseSync } = require('node:sqlite')); } catch { console.log('atlandı: node:sqlite yok'); }
    if (DatabaseSync) {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-vx-'));
      const file = path.join(dir, 'o.db');
      const d = new DatabaseSync(file);
      d.exec(`create table uye(id integer primary key, "a""d" text, puan integer); create table dokunma(x text);
        insert into uye values (1,'Ada Lovelace',50),(2,'ada kral',7),(3,'100% emin',9),(4,'a_b',4),(5,'Can',50),(6,'çay İstanbul',3),(7,'x''; DROP TABLE uye; --',1),(8,null,2),(9,'back\\slash',8);
        insert into dokunma values ('a');`);
      for (let i = 10; i < 700; i++) d.prepare('insert into uye values (?,?,?)').run(i, 'toplu' + i, i % 5);
      d.close();
      const before = fs.statSync(file).size;
      const s = sqlite.create({ isAllowed: (p) => p.startsWith(dir) });
      const run = async (state) => { const q = db.browseQuery(state); return s.query(file, q.sql, q.params); };
      const base = { table: 'uye', columns: ['id', 'a"d', 'puan'], sort: null, page: 0, size: 100 };
      const r1 = await run({ ...base, filter: { col: 'a"d', text: 'ada' } });
      ok(r1.ok && r1.rows.map((r) => r[0]).join() === '1,2', 'ASCII büyük/küçük harf duyarsız eşleşme (Ada / ada)', JSON.stringify(r1.rows));
      const r2 = await run({ ...base, filter: { col: 'a"d', text: '%' } });
      ok(r2.ok && r2.rows.map((r) => r[0]).join() === '3', '"%" aranınca yalnız gerçek % içeren satır gelir (joker değil)', JSON.stringify(r2.rows));
      const r3 = await run({ ...base, filter: { col: 'a"d', text: '_' } });
      ok(r3.ok && r3.rows.map((r) => r[0]).join() === '4', '"_" aranınca yalnız gerçek alt çizgili satır gelir', JSON.stringify(r3.rows));
      const r4 = await run({ ...base, filter: { col: 'a"d', text: '\\' } });
      ok(r4.ok && r4.rows.map((r) => r[0]).join() === '9', 'ters bölü düz karakter olarak aranır', JSON.stringify(r4.rows));
      const r5 = await run({ ...base, filter: { col: 'a"d', text: "x'; DROP TABLE uye; --" } });
      ok(r5.ok && r5.rows.length === 1 && r5.rows[0][0] === 7, 'enjeksiyon denemesi metni olduğu gibi aranır (veri korunur)');
      const still = await s.query(file, 'select count(*) from uye');
      ok(still.ok && Number(still.rows[0][0]) === 699 && fs.statSync(file).size === before, 'tablo silinmedi, dosya boyutu değişmedi (salt okunur)');
      const r6 = await run({ ...base, filter: { col: 'puan', text: '50' } });
      ok(r6.ok && r6.rows.map((r) => r[0]).join() === '1,5', 'sayısal sütunda metin eşleşmesi (LIKE sayıyı metne çevirir)');
      const r7 = await run({ ...base, filter: { col: 'a"d', text: 'toplu' }, sort: { col: 'id', dir: 'desc' }, page: 1, size: 50 });
      ok(r7.ok && r7.rows.length === 50 && r7.rows[0][0] === 699 - 50 && r7.rows[0][0] > r7.rows[1][0], 'süzme + azalan sıralama + 2. sayfa birlikte çalışır', JSON.stringify(r7.rows && r7.rows[0]));
      const cn = db.countQuery({ ...base, filter: { col: 'a"d', text: 'toplu' } });
      const rc = await s.query(file, cn.sql, cn.params);
      ok(rc.ok && Number(rc.rows[0][0]) === 690, 'süzülmüş toplam (COUNT) 690', JSON.stringify(rc));
      const rn = await run({ ...base, filter: { col: 'a"d', text: 'bulunmayan-metin' } });
      ok(rn.ok && rn.rows.length === 0, 'eşleşme yoksa boş sonuç');
      const ex = await s.exportCsv(file, db.orderedQuery({ ...base, filter: { col: 'a"d', text: 'ada' }, sort: { col: 'id', dir: 'desc' } }).sql, ',', 'csv', ['%ada%']);
      ok(ex.ok && ex.csv === 'id,"a""d",puan\r\n2,ada kral,7\r\n1,Ada Lovelace,50\r\n', 'CSV dışa aktarma süzgeci ve sıralamayı korur', JSON.stringify(ex));
      const bad1 = await s.query(file, 'select * from uye where id = ?', new Array(17).fill('a'));
      const bad2 = await s.query(file, 'select * from uye where id = ?', [{ a: 1 }]);
      const bad3 = await s.query(file, 'select * from uye where id = ?', 'x');
      ok(!bad1.ok && !bad2.ok && !bad3.ok, 'geçersiz parametre listesi reddedilir');
      const wr = await s.query(file, 'delete from uye where a = ?', ['1']);
      const wr2 = await s.query(file, 'select * from uye where id = ?; delete from uye', [1]);
      const wr3 = await s.query(file, 'select * from uye where "a""d" like ? union select 1,2,3 where 1=1; attach database ? as z', ['a', 'b']);
      ok(!wr.ok && wr.error === 'not-select' && !wr2.ok && wr2.error === 'multi' && !wr3.ok, 'parametre varken de yazma/çoklu ifade/ATTACH reddedilir');
      const ex1 = await s.query(file, 'select count(*) from uye where id = ?', [1, 2]);
      ok(!ex1.ok, 'yer tutucu sayısıyla uyuşmayan parametre güvenle hata verir (çökmez)');
      try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* Windows: alt süreç dosyayı henüz bırakmamış olabilir */ }
    }

    // ---------- 3) Görsel karşılaştırma ----------
    ok(cmp.clampSlider(-5) === 0 && cmp.clampSlider(150) === 100 && cmp.clampSlider(33.6) === 34 && cmp.clampSlider(NaN) === 50 && cmp.clampSlider(Infinity) === 50, 'kaydırıcı yüzdesi 0-100 tam sayı, geçersizde %50');
    ok(cmp.stepSlider(50, 1) === 51 && cmp.stepSlider(50, -1, true) === 40 && cmp.stepSlider(99, 1, true) === 100 && cmp.stepSlider(0, -1) === 0, 'klavye adımı 1 / Shift ile 10, sınırda durur');
    ok(cmp.mapScroll(50, 100, 400) === 200 && cmp.mapScroll(100, 100, 40) === 40 && cmp.mapScroll(0, 100, 400) === 0 && cmp.mapScroll(30, 0, 400) === 0 && cmp.mapScroll(30, 100, 0) === 0 && cmp.mapScroll(500, 100, 200) === 200 && cmp.mapScroll(-4, 100, 200) === 0 && cmp.mapScroll(NaN, 10, 10) === 0, 'eşli kaydırma konumu oranla taşınır; sıfır/aşırı/geçersiz değerde güvenli');
    ok(cmp.sharedFit({ w: 2000, h: 1000 }, { w: 1000, h: 500 }, 1000, 600, 'overlay') === 0.5 && cmp.sharedFit({ w: 100, h: 100 }, { w: 80, h: 80 }, 1000, 600, 'overlay') === 1 && cmp.sharedFit({ w: 1000, h: 100 }, { w: 10, h: 10 }, 1000, 600, 'side') === 0.5 && cmp.sharedFit(null, { w: 1, h: 1 }, 10, 10, 'side') === 1, 'ortak sığdırma: büyük kenar kutuya sığar, büyütmez, yan yana genişlik yarım');
    ok(JSON.stringify(cmp.overlaySize({ w: 100, h: 50 }, { w: 80, h: 90 }, 2)) === '{"w":200,"h":180}' && cmp.sameDims({ w: 1, h: 2 }, { w: 1, h: 2 }) && !cmp.sameDims({ w: 1, h: 2 }, { w: 2, h: 1 }) && !cmp.sameDims(null, null), 'üst üste alan = iki görselin en büyük ölçüsü × yakınlaştırma; aynı boyut denetimi');
    const tabs = [{ id: '1', name: 'a.png', path: '/w/a.png' }, { id: '2', name: 'b.SVG', path: '/w/b.svg' }, { id: '3', name: 'c.txt', path: '/w/c.txt' }, { id: '4', name: 'd.webp' }, { id: '5', name: 'e.jpg', path: '/w/e.jpg' }];
    ok(JSON.stringify(vk.comparableImages(tabs, '1')) === JSON.stringify([{ name: 'b.SVG', path: '/w/b.svg' }, { name: 'e.jpg', path: '/w/e.jpg' }]), 'adaylar: açık sekmelerdeki öteki görseller (yolu olan raster/SVG, kendisi ve metin hariç)');
    ok(vk.comparableImages(Array.from({ length: 80 }, (_, i) => ({ id: 'i' + i, name: i + '.png', path: '/p/' + i + '.png' })), 'x').length === 30, 'aday listesi en çok 30');

    // ---------- 4) CSV dışa aktarma verisi ----------
    const body = [['b', '2'], ['a'], ['c', '3', 'fazla'], ['=x', '-1']];
    const exv = cx.buildExport(body, [1, 0], ['k', 'v'], 'view');
    ok(JSON.stringify(exv) === '{"columns":["k","v"],"rows":[["a",""],["b","2"]]}', 'görünen satırlar: süzme/sıralama sırası, eksik hücre boş, fazla hücre atılır');
    const exa = cx.buildExport(body, [1, 0], ['k', 'v'], 'all');
    ok(exa.rows.length === 4 && exa.rows[0][0] === 'b' && exa.rows[2][1] === '3' && exa.rows[3][0] === '=x', 'tüm satırlar: dosyadaki sıra; hücre verisine dokunulmaz (formül önlemi ana süreçte)');
    ok(cx.buildExport([], [], ['k'], 'all').rows.length === 0 && cx.buildExport(body, [99, -1, 0], ['k'], 'view').rows.length === 1, 'boş/geçersiz sıra indeksi güvenle atlanır');
    ok(cx.exportErrorKey('cancelled') === null && cx.exportErrorKey('export') === 'vxCsvFail' && cx.exportErrorKey(undefined) === 'vxCsvFail', 'iptal sessiz, öteki hatalar bildirilir');
    const IO = require(path.join(root, 'electron', 'workspace', 'viewer-io.cjs'));
    ok(cx.EXPORT_MAX_ROWS === IO.MAX_ROWS, 'renderer ve ana süreç satır sınırı aynı');

    // ---------- 5) "Kim nerede" ----------
    let ticks = 0;
    const off = pr.subscribePresence(() => { ticks++; });
    ok(pr.peersAt(pr.getPresence(), '/w/a.ts').length === 0, 'başlangıçta kimse yok');
    pr.publishPresence('ga', 'C:\\Proje\\Src\\A.ts', [{ name: 'ayse', color: '#f87171' }, { name: 'Misafir', color: '#fb923c' }]);
    ok(ticks === 1 && pr.peersAt(pr.getPresence(), 'c:/proje/src/a.ts').length === 2 && pr.peersAt(pr.getPresence(), 'C:\\Proje\\Src\\A.ts')[0].name === 'ayse', 'katılımcılar yolu ayraç/harf duyarsız eşleşir (Windows yolu)');
    pr.publishPresence('ga', 'C:\\Proje\\Src\\A.ts', [{ name: 'ayse', color: '#f87171' }, { name: 'Misafir', color: '#fb923c' }]);
    ok(ticks === 1, 'aynı içerik yeniden yayımlanınca abonelere haber gitmez');
    pr.publishPresence('gb', 'C:\\Proje\\Src\\A.ts', [{ name: 'can', color: '#34d399' }]);
    ok(pr.peersAt(pr.getPresence(), 'c:/proje/src/a.ts').length === 3, 'iki grup aynı dosyada: katılımcılar birleşir');
    pr.publishPresence('gb', null, []);
    ok(pr.peersAt(pr.getPresence(), 'c:/proje/src/a.ts').length === 2, 'grup temizlenince yalnız onun katılımcıları gider');
    ok(pr.peerNames([{ name: 'a', color: '' }, { name: 'b', color: '' }]) === 'a, b' && pr.peerNames(Array.from({ length: 9 }, (_, i) => ({ name: 'p' + i, color: '' })), 3) === 'p0, p1, p2 +6', 'rozet metni: en çok 6 ad + kalan sayı');
    pr.publishPresence('gc', '/w/x.ts', Array.from({ length: 80 }, (_, i) => ({ name: 'n'.repeat(100) + i, color: 'c'.repeat(50) })));
    const big = pr.peersAt(pr.getPresence(), '/w/x.ts');
    ok(big.length === 50 && big[0].name.length === 40 && big[0].color.length === 16, 'katılımcı sayısı 50, ad 40, renk 16 karakterle sınırlanır');
    pr.clearPresence();
    ok(pr.peersAt(pr.getPresence(), '/w/x.ts').length === 0 && pr.peersAt(pr.getPresence(), 'c:/proje/src/a.ts').length === 0 && pr.peersAt(pr.getPresence(), undefined).length === 0, 'oturum bitince hepsi silinir');
    off();
    const psrc = rd('src/services/collabPresence.ts').replace(/\/\/.*$/gm, '');
    ok(!/localStorage|sessionStorage|indexedDB|electronAPI|fetch\(|WebSocket|writeFile/.test(psrc), 'varlık hizmeti diske/ağa yazmaz (yalnız bellek; KVKK)');
    const ed = rd('src/components/EditorArea.tsx');
    ok(/publishPresence\(`g\$\{groupId\}`, activePath, peers\)/.test(ed) && /publishPresence\(`g\$\{groupId\}`, null, \[\]\)/.test(ed), 'EditorArea: awareness\'tan yayımlar, bağlantı kapanınca temizler');
    ok(!/setLocalStateField\('(?!user)/.test(ed) && (ed.match(/setLocalStateField\(/g) || []).length === 1, 'awareness\'a yeni alan yazılmaz (yalnız mevcut "user")');
    const ft = rd('src/components/FileTree.tsx');
    ok(/<PresenceBadge peers=\{peersAt\(item\.path\)\} \/>/.test(ft) && /useFilePresence\(\)/.test(ft), 'gezgin satırı rozeti bağlı');

    // ---------- Bileşenler (SSR) ----------
    const React = require('react');
    const { renderToStaticMarkup } = require('react-dom/server');
    const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
    const t = (k) => Ui.t(k);
    const PB = await vite.ssrLoadModule('/src/components/PresenceBadge.tsx');
    const hb = renderToStaticMarkup(React.createElement(PB.PresenceBadge, { peers: [{ name: 'ayse', color: '#f87171' }, { name: 'can', color: '#34d399' }, { name: 'x', color: '#111' }, { name: 'y', color: '#222' }] }));
    ok(hb.includes(esc(t('vxPresenceIn').replace('{names}', 'ayse, can, x, y'))) && /class="sr-only"/.test(hb) && /aria-hidden="true"/.test(hb) && hb.includes('+1') && renderToStaticMarkup(React.createElement(PB.PresenceBadge, { peers: [] })) === '', 'rozet: başlık + ekran okuyucu metni, noktalar gizli, 3 üstü +n; boşsa hiçbir şey çizilmez');
    const Cmp = await vite.ssrLoadModule('/src/components/ImageCompare.tsx');
    const hc = renderToStaticMarkup(React.createElement(Cmp.ImageCompare, { a: { name: 'a.png', file: '/w/a.png' }, b: { name: 'b.png', file: '/w/b.png' }, onClose() {} }));
    ok(hc.includes(`aria-label="${esc(t('vxCmpMode'))}"`) && (hc.match(/aria-pressed=/g) || []).length >= 3 && hc.includes(esc(t('vxCmpSide'))) && hc.includes(esc(t('vxCmpOverlay'))) && hc.includes(`aria-label="${esc(t('vxCmpClose'))}"`) && hc.includes(esc(t('vxCmpSync'))), 'karşılaştırma: kip grubu (aria-pressed), kapat ve eşleme notu adlandırılmış');
    ok((hc.match(/role="region"/g) || []).length === 2 && hc.includes(`aria-label="${esc(t('vxCmpImgA'))}: a.png"`) && !/dangerouslySetInnerHTML/.test(hc), 'yan yana: iki kaydırılabilir bölge adlı ve odaklanabilir');
    const csrc = rd('src/components/ImageCompare.tsx');
    ok(!/dangerouslySetInnerHTML|innerHTML/.test(csrc) && /<img\b/.test(csrc) && /type="range"/.test(csrc) && /aria-label=\{t\('vxCmpSlider'\)\}/.test(csrc) && /svgDataUrl/.test(csrc) && !/<iframe|<object|<embed/.test(csrc), 'karşılaştırma: SVG yalnız <img>, kaydırıcı adlı (range), satır içi HTML yok');
    const Img = await vite.ssrLoadModule('/src/components/ImageView.tsx');
    const hi = renderToStaticMarkup(React.createElement(Img.ImageView, { name: 'a.png', file: '/w/a.png', images: [{ name: 'b.png', path: '/w/b.png' }] }));
    ok(hi.includes(`aria-label="${esc(t('vxCmpOpen'))}"`) && /aria-pressed="false"[^>]*title="[^"]*"[^>]*aria-label="[^"]*"/.test(hi) || hi.includes(esc(t('vxCmpOpen'))), 'görsel görüntüleyici: karşılaştır düğmesi adlandırılmış');
    const DV = await vite.ssrLoadModule('/src/components/DataViewer.tsx');
    const hs = renderToStaticMarkup(React.createElement(DV.DataViewer, { kind: 'json', name: 'b.json', file: '/w/b.json', stream: true, text: '' }));
    ok(hs.includes(esc(t('vxJsOpening'))) && hs.includes('aria-live="polite"') && !/role="status"|role="alert"/.test(hs), 'DataViewer: stream=true → akışlı görüntüleyici (taranıyor metni, canlı bölge role olmadan)');
    const ht = renderToStaticMarkup(React.createElement(DV.DataViewer, { kind: 'json', name: 'b.json', file: '/w/b.json', text: '{"a":1}' }));
    ok(/role="tree"/.test(ht) && !ht.includes(esc(t('vxJsOpening'))), 'DataViewer: küçük JSON eski ağaç görüntüleyicide kalır');
    const hbig = renderToStaticMarkup(React.createElement(DV.DataViewer, { kind: 'json', name: 'b.json', file: '/w/b.json', text: 'x'.repeat(2 * 1024 * 1024 + 1) }));
    ok(hbig.includes(esc(t('vxJsOpening'))), 'DataViewer: 2 MB\'ı aşan metin + dosya yolu → akışlı görüntüleyiciye geçer');
    const hbig2 = renderToStaticMarkup(React.createElement(DV.DataViewer, { kind: 'json', name: 'b.json', text: 'x'.repeat(2 * 1024 * 1024 + 1) }));
    ok(hbig2.includes(esc(t('vwJsonTooBig'))), 'DataViewer: dosya yolu yoksa eski "çok büyük" açıklaması');
    const Csv = await vite.ssrLoadModule('/src/components/CsvView.tsx');
    const hv = renderToStaticMarkup(React.createElement(Csv.CsvView, { text: 'ad,yas\nayse,3\n', name: 'k.csv', onClose() {} }));
    ok(hv.includes(`aria-label="${esc(t('vxCsvExport'))}"`) && /aria-expanded="false"/.test(hv), 'CSV: dışa aktar düğmesi adlandırılmış, panel kapalı başlar');

    // Kaynak denetimleri: yeni kod yolları güvenlik kurallarına uyar
    const jsv = rd('src/components/JsonStreamView.tsx');
    ok(!/readFile|JSON\.parse\(|dangerouslySetInnerHTML/.test(jsv) && /jsonOpen/.test(jsv) && /jsonChildren/.test(jsv) && /jsonValue/.test(jsv), 'akış görüntüleyici dosyayı ya da JSON metnini renderer\'da ayrıştırmaz (yalnız ana süreç dizini)');
    const csvSrc = rd('src/components/CsvView.tsx');
    const expFn = csvSrc.slice(csvSrc.indexOf('const exportFile'), csvSrc.indexOf('const cycle'));
    ok(/viewer\?\.exportCsv/.test(expFn) && !/rowsToDelimited|quoteCell|Blob|createObjectURL|download/.test(expFn), 'CSV dışa aktarma: CSV metnini renderer üretmez, ana sürece tablo verisi gider (diyalog + formül önlemi orada)');
    const dbv = rd('src/components/DbView.tsx');
    ok(/api\.query\(file, q\.sql|api\.query\(file, c\.sql|api\.query\(file, q, params/.test(dbv) && /orderedQuery\(browse\)/.test(dbv) && !/LIKE/.test(dbv.replace(/t\('vxDbFilterNote'\)/g, '')), 'SQLite arayüzü SQL metni üretmez: sorgu ve parametre dbBrowse.ts\'ten gelir');
    const dbs = rd('src/services/dbBrowse.ts');
    ok(!/\$\{f\.text\}|\+ *f\.text|\$\{s\.filter/.test(dbs.replace(/escapeLike\(f\.text\)/g, '')) && /LIKE \? ESCAPE/.test(dbs), 'süzgeç metni SQL\'e eklenmez; yalnız parametre (LIKE ? ESCAPE)');
    const prl = rd('electron-preload.cjs');
    ok(/exportCsv: \(name, columns, rows, delim\) => ipcRenderer\.invoke\('viewer:exportCsv'/.test(prl), 'preload: CSV dışa aktarma köprüsü');

    // ---------- 8 dil ----------
    const X = await vite.ssrLoadModule('/src/i18n/uiTextViewExtra.ts');
    const keys = Object.keys(X.VIEWEXTRA_TEXT);
    const LANGS = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];
    let badLang = '';
    for (const k of keys) for (const l of LANGS) if (typeof X.VIEWEXTRA_TEXT[k][l] !== 'string' || !X.VIEWEXTRA_TEXT[k][l].trim()) badLang += `${k}/${l} `;
    ok(!badLang && keys.length >= 35, `${keys.length} anahtar x 8 dil dolu`, badLang);
    const ph = (s) => (String(s).match(/\{\w+\}/g) || []).sort().join(',');
    ok(keys.every((k) => LANGS.every((l) => ph(X.VIEWEXTRA_TEXT[k][l]) === ph(X.VIEWEXTRA_TEXT[k].en))), 'yer tutucular tüm dillerde aynı');
    const allSrc = ['JsonStreamView', 'ImageCompare', 'ImageView', 'CsvView', 'DbView', 'CollabPeerList', 'PresenceBadge', 'ParquetView', 'CastView', 'CpuProfileView'].map((f) => rd(`src/components/${f}.tsx`)).join('\n') + rd('src/services/jsonStream.ts') + rd('src/services/csvExport.ts');
    const unused = keys.filter((k) => !allSrc.includes(k));
    ok(unused.length === 0, 'her anahtar arayüzde kullanılıyor', unused.join());
    for (const l of LANGS) {
      Ui.setUiLang(l);
      const miss = keys.filter((k) => !Ui.t(k) || Ui.t(k) === k);
      if (miss.length) ok(false, `${l}: t() eksik ${miss.slice(0, 3)}`);
    }
    Ui.setUiLang('tr');
    ok(true, 't() her dilde çözülür');
  } finally { await vite.close(); }
  console.log(fails ? `${fails} başarısız` : 'viewers-extra tamam');
})().catch((e) => { console.error(e); process.exit(1); });
