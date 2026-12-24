// Görüntüleyici araçları testleri: CSV kopyalama/dışa aktarma, JSONPath, JPEG EXIF (GPS ayrı), renk HEX, defter Markdown/HTML, IPC girdi sınırları, 8 dil.
// Çalıştırma: node scripts/tests/viewer-tools.test.cjs
const fs = require('fs');
const path = require('path');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

// Sentetik JPEG: SOI + APP1(Exif, little-endian TIFF) ; IFD0: Make, Model, ExifIFD, GPS IFD
function buildJpeg({ gps } = {}) {
  const tiff = [];
  const w16 = (a, v) => a.push(v & 255, v >> 8 & 255);
  const w32 = (a, v) => a.push(v & 255, v >> 8 & 255, v >> 16 & 255, v >>> 24 & 255);
  const make = Buffer.from('NovaCam\0'); const model = Buffer.from('X1\0\0'); // 4 bayt: satır içi
  // düzen: header(8) | IFD0 | veri alanı
  const ifd0Entries = gps ? 4 : 3;
  const ifd0Size = 2 + ifd0Entries * 12 + 4;
  const exifOff = 8 + ifd0Size; // ExifIFD: 3 giriş
  const exifSize = 2 + 3 * 12 + 4;
  const gpsOff = exifOff + exifSize;
  const gpsSize = 2 + 4 * 12 + 4;
  const data0 = gpsOff + gpsSize; // veri alanı başlangıcı
  const makeAt = data0; const dateAt = makeAt + make.length; const latAt = dateAt + 20; const lonAt = latAt + 24; const expAt = lonAt + 24;
  tiff.push(0x49, 0x49, 42, 0); w32(tiff, 8);
  w16(tiff, ifd0Entries);
  const ent = (tag, type, count, val) => { w16(tiff, tag); w16(tiff, type); w32(tiff, count); w32(tiff, val); };
  ent(0x010F, 2, make.length, makeAt); ent(0x0110, 2, 3, model.readUInt32LE(0)); ent(0x8769, 4, 1, exifOff); if (gps) ent(0x8825, 4, 1, gpsOff);
  w32(tiff, 0);
  w16(tiff, 3); ent(0x829A, 5, 1, expAt); ent(0x8827, 3, 1, 200); ent(0x9003, 2, 20, dateAt); w32(tiff, 0);
  if (gps) { w16(tiff, 4); ent(1, 2, 2, Buffer.from('N\0\0\0').readUInt32LE(0)); ent(2, 5, 3, latAt); ent(3, 2, 2, Buffer.from('E\0\0\0').readUInt32LE(0)); ent(4, 5, 3, lonAt); w32(tiff, 0); }
  else { w16(tiff, 0); w32(tiff, 0); w16(tiff, 0); w32(tiff, 0); w16(tiff, 0); w16(tiff, 0); w16(tiff, 0); w16(tiff, 0); w16(tiff, 0); w16(tiff, 0); w16(tiff, 0); w16(tiff, 0); w16(tiff, 0); w16(tiff, 0); w16(tiff, 0); w16(tiff, 0); }
  while (tiff.length < gpsOff + gpsSize) tiff.push(0);
  tiff.length = gpsOff + gpsSize;
  tiff.push(...make, ...Buffer.from('2026:12:24 10:00:00\0'));
  const rat = (n, d) => { w32(tiff, n); w32(tiff, d); };
  rat(41, 1); rat(24, 1); rat(0, 1); rat(28, 1); rat(58, 1); rat(0, 1); // 41°24'0" , 28°58'
  rat(1, 250);
  const exif = [...Buffer.from('Exif\0\0'), ...tiff];
  const len = exif.length + 2;
  return Uint8Array.from([0xFF, 0xD8, 0xFF, 0xE1, len >> 8, len & 255, ...exif, 0xFF, 0xD9]);
}

(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    globalThis.window = { localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, addEventListener() {}, removeEventListener() {}, setTimeout, clearTimeout, electronAPI: {} };
    globalThis.localStorage = globalThis.window.localStorage;
    const Ui = await vite.ssrLoadModule('/src/i18n/uiText.ts');
    Ui.setUiLang('tr');
    const vt = await vite.ssrLoadModule('/src/services/viewerTools.ts');
    const nbm = await vite.ssrLoadModule('/src/services/notebook.ts');
    const dict = await vite.ssrLoadModule('/src/i18n/uiTextViewTools.ts');

    // ---------- CSV ----------
    ok(vt.quoteCell('a,b', ',') === '"a,b"' && vt.quoteCell('x"y', ',') === '"x""y"' && vt.quoteCell('düz', ',') === 'düz' && vt.quoteCell('a;b', ',') === 'a;b' && vt.quoteCell('a;b', ';') === '"a;b"' && vt.quoteCell('s1\ns2', ',') === '"s1\ns2"', 'hücre tırnaklama (ayırıcı, ", satır sonu)');
    ok(vt.rowsToDelimited([['1', 'a,b'], ['2', '']], ['id', 'ad'], ',') === 'id,ad\n1,"a,b"\n2,', 'satırlar başlıkla CSV olur');
    ok(vt.rowsToDelimited([['1']], null, ';') === '1' && vt.rowsToDelimited([], null, ',') === '', 'başlıksız / boş');
    ok(vt.rowsToDelimited([['1'], ['2'], ['3']], null, ',', 2) === '1\n2', 'satır üst sınırı');
    ok(vt.columnText([['a', '1'], ['b', '2'], ['c']], [2, 0], 1) === '\n1', 'sütun kopyası sıraya uyar, eksik hücre boş');
    ok(vt.clampColW(10) === vt.MIN_COL_W && vt.clampColW(9999) === vt.MAX_COL_W && vt.clampColW(NaN) === 168 && vt.clampColW(200.4) === 200, 'sütun genişliği sınırlı aralıkta');

    // ---------- JSONPath ----------
    const doc = { store: { book: [{ ad: 'A', fiyat: 8, etiket: { k: 'x' } }, { ad: 'B', fiyat: 12 }, { ad: 'C', fiyat: 30 }], 'a b': 1 }, n: null, '__proto__x': 2 };
    const q = (e) => vt.jsonPathQuery(doc, e);
    ok(q('$.store.book[0].ad').hits[0].value === 'A' && q('$.store.book[0].ad').hits[0].path === '$.store.book[0].ad', 'anahtar + dizin');
    ok(q('$.store.book[*].ad').hits.map((h) => h.value).join() === 'A,B,C', 'dizi joker');
    ok(q('$.store.book[-1].ad').hits[0].value === 'C', 'negatif dizin');
    ok(q('$.store["a b"]').hits[0].value === 1 && q("$.store['a b']").hits[0].path === '$.store["a b"]', 'tırnaklı anahtar, yol biçimi korunur');
    ok(q('$..ad').hits.length === 3 && q('$..k').hits[0].value === 'x', 'özyinelemeli arama');
    ok(q('$.store.book[?(@.fiyat<20)].ad').hits.map((h) => h.value).join() === 'A,B', 'süzgeç <');
    ok(q("$.store.book[?(@.ad=='C')].fiyat").hits[0].value === 30 && q('$.store.book[?(@.etiket)].ad').hits.length === 1 && q('$.store.book[?(@.etiket.k=="x")]').hits.length === 1, 'süzgeç == ve varlık');
    ok(q('$.store.book[?(@.fiyat>=12)]').hits.length === 2 && q('$.store.book[?(@.ad!="A")]').hits.length === 2, 'süzgeç >=, !=');
    ok(q('$.yok').hits.length === 0 && q('$.n.x').hits.length === 0 && q('$').hits[0].value === doc, 'olmayan yol boş; kök');
    ok(q('$.constructor').hits.length === 0 && q('$.__proto__').hits.length === 0 && q('$..toString').hits.length === 0, 'prototip özellikleri okunmaz');
    ok(q('').error === 'empty' && q('a.b').error === 'syntax' && q('$.store.').error === 'syntax' && q('$[?(@.x ~ 1)]').error === 'syntax' && q('$.' + 'a'.repeat(600)).error === 'too-long' && q('$[abc]').error === 'syntax', 'geçersiz ifadeler hata kodu verir');
    const bigArr = { l: Array.from({ length: 5000 }, (_, i) => i) };
    const br = vt.jsonPathQuery(bigArr, '$.l[*]');
    ok(br.hits.length === vt.MAX_PATH_RESULTS && br.truncated === true, 'sonuç üst sınırı');
    const keyed = { 'a"b\n': 5 };
    ok(vt.jsonPathQuery(keyed, '$["a\\"b\\n"]').hits[0]?.value === 5, 'JSON kaçışlı anahtar yolu (düğüm yoluyla aynı biçim)');
    ok(vt.valueToText('düz') === 'düz' && vt.valueToText({ a: 1 }) === '{\n  "a": 1\n}' && vt.valueToText(null) === 'null' && vt.valueToText(5) === '5', 'değer metni');

    // ---------- Renk ----------
    ok(vt.toHex(255, 0, 128) === '#FF0080' && vt.toHex(0, 0, 0) === '#000000' && vt.toHex(300, -5, 1.4) === '#FF0001', 'HEX biçimi ve sınırlama');

    // ---------- EXIF ----------
    const ex = vt.parseExif(buildJpeg({ gps: true }));
    ok(ex && ex.make === 'NovaCam' && ex.model === 'X1' && ex.date === '2026:12:24 10:00:00' && ex.iso === 200 && ex.exposure === '1/250', 'EXIF: cihaz, tarih, ISO, pozlama', JSON.stringify(ex));
    ok(ex && ex.hasGps === true && ex.gps && Math.abs(ex.gps.lat - 41.4) < 1e-6 && Math.abs(ex.gps.lon - 28.966667) < 1e-4, 'EXIF: GPS işaretlenir ve koordinat ayrı alanda', JSON.stringify(ex && ex.gps));
    const ex2 = vt.parseExif(buildJpeg({ gps: false }));
    ok(ex2 && ex2.hasGps === false && !ex2.gps, 'GPS yoksa hasGps=false');
    ok(vt.parseExif(new Uint8Array([1, 2, 3])) === null && vt.parseExif(Uint8Array.from([0xFF, 0xD8, 0xFF, 0xE1, 0, 8, 0x45, 0x78, 0x69, 0x66, 0, 0, 0, 0])) === null, 'bozuk/EXIF\'siz veri null döner');
    const trunc = buildJpeg({ gps: true }).slice(0, 60);
    let thrown = false; try { vt.parseExif(trunc); } catch { thrown = true; }
    ok(!thrown, 'kesilmiş JPEG özel durum atmaz');
    const fuzz = buildJpeg({ gps: true });
    let fz = false; for (let i = 12; i < fuzz.length; i += 3) { const c = fuzz.slice(); c[i] = 255; try { vt.parseExif(c); } catch { fz = true; } }
    ok(!fz, 'bozulmuş baytlarda özel durum yok (sınır denetimi)');
    const b64 = 'data:image/jpeg;base64,' + Buffer.from(buildJpeg({ gps: false })).toString('base64');
    ok(vt.parseExif(vt.dataUrlHead(b64))?.make === 'NovaCam' && vt.dataUrlHead('data:image/png,abc').length === 0, 'data: URL başı çözülür');

    // ---------- Defter ----------
    const nb = { nbformat: 4, nbformat_minor: 5, metadata: {}, cells: [
      { cell_type: 'markdown', source: ['# Başlık\n', 'metin'] },
      { cell_type: 'code', source: 'print("```x")', outputs: [{ output_type: 'stream', name: 'stdout', text: ['<b>merhaba</b>\n'] }, { output_type: 'display_data', data: { 'text/html': '<script>alert(1)</script>', 'text/plain': 'düz' } }] },
    ] };
    const md = vt.notebookToMarkdown(nb, 'defter.ipynb');
    ok(md.startsWith('# defter.ipynb\n') && md.includes('# Başlık\nmetin') && md.includes('python\nprint("```x")') && md.includes('<b>merhaba</b>'), 'Markdown: başlık, markdown hücresi, kod, çıktı');
    ok(/````python/.test(md), 'Markdown: kodda ``` varsa çit uzar');
    ok(!vt.notebookToMarkdown(nb, '', false).includes('merhaba'), 'Markdown: çıktısız seçenek');
    const html = vt.notebookToHtml(nb, '<img src=x onerror=alert(1)>');
    ok(['<script', '<b>', '<img src=x'].every((tag) => !html.includes(tag)) && html.includes('&lt;b&gt;merhaba&lt;/b&gt;') && html.includes('&lt;img src=x'), 'HTML: tüm metin kaçışlı, html/javascript çıktısı yazılmaz', html);
    ok(!html.includes('alert(1)</script>') && html.includes('düz'), 'HTML: text/html çıktısı yerine text/plain');
    ok(vt.cellOutputsText(nb, 1).includes('merhaba') && vt.cellOutputsText(nb, 9) === '' && vt.cellOutputsText(nb, 0) === '', 'hücre çıktısı metni');

    // ---------- IPC ----------
    const sq = read('electron/workspace/sqlite.cjs');
    ok(/ipcMain\.handle\('viewer:copyText', \(e, text\) => \{\s*\n\s*if \(typeof fromMain === 'function' && !fromMain\(e\)\) return \{ success: false \};\s*\n\s*if \(typeof text !== 'string' \|\| !text \|\| text\.length > COPY_TEXT_MAX\)/.test(sq.replace(/\r/g, '')), 'viewer:copyText: gönderen + tür + boş + sınır doğrulaması');
    const nk = read('electron/dev/notebook-kernel.cjs');
    ok(/hasOwnProperty\.call\(DOC_EXT, ext\)/.test(nk) && /nb:exportDoc/.test(nk) && /showSaveDialog/.test(nk) && !/exportDoc[^;]*getRoot/.test(nk), 'nb:exportDoc: uzantı beyaz liste, yol yalnız kayıt diyaloğundan');
    const pre = read('electron-preload.cjs');
    ok(/copyText: \(text\) => ipcRenderer\.invoke\('viewer:copyText', String\(text\)\)/.test(pre) && /exportDoc: \(name, text, ext\)/.test(pre), 'preload köprüsü');
    const sqm = require(path.join(root, 'electron/workspace/sqlite.cjs'));
    ok(sqm.COPY_TEXT_MAX === 2 * 1024 * 1024, 'pano üst sınırı 2 MB');

    // ---------- Bileşenler: kaynak denetimi ----------
    const view = read('src/components/NotebookView.tsx');
    ok(/DOMPurify\.sanitize\(notebookToHtml/.test(view), 'HTML dışa aktarma dompurify\'dan geçer');
    const img = read('src/components/ImageView.tsx');
    ok(/showGps/.test(img) && /useState\(false\);\s*\r?\n\s*const \[dragging/.test(img) && !/fetch\(|XMLHttp|sendBeacon/.test(img), 'görsel: GPS varsayılan gizli, ağ çağrısı yok');
    ok(!/dangerouslySetInnerHTML/.test(read('src/components/CsvView.tsx') + read('src/components/JsonTreeView.tsx') + img), 'görüntüleyiciler ham HTML basmaz');

    // ---------- 8 dil ----------
    const langs = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];
    const bad = Object.entries(dict.VIEWTOOLS_TEXT).filter(([, v]) => langs.some((l) => typeof v[l] !== 'string' || !v[l].trim()));
    ok(bad.length === 0 && Object.keys(dict.VIEWTOOLS_TEXT).length >= 30, '8 dilde tüm anahtarlar dolu', bad.map((b) => b[0]).join());
    const ph = Object.entries(dict.VIEWTOOLS_TEXT).filter(([, v]) => /\{(n|c)\}/.test(v.en) && langs.some((l) => (v.en.match(/\{(n|c)\}/)[0]) && !v[l].includes(v.en.match(/\{(n|c)\}/)[0])));
    ok(ph.length === 0, 'yer tutucular ({n}/{c}) her dilde korunur', ph.map((b) => b[0]).join());
    ok(Ui.t('vtCopied') === 'Panoya kopyalandı.', 'tr metni t() ile okunur');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm görüntüleyici araç testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
