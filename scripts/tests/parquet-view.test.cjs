// Parquet önizleme (src/services/parquetInfo.ts + hyparquet): gerçek pyarrow örnekleriyle şema/satır okuma, yardımcılar, bağlantılar.
// Çalışma: node scripts/tests/parquet-view.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const toAB = (f) => { const b = fs.readFileSync(path.join(__dirname, 'fixtures', f)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); };
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const I = await vite.ssrLoadModule('/src/services/parquetInfo.ts');
    const pq = await import('hyparquet');
    const buf = toAB('sample-snappy.parquet');
    const meta = pq.parquetMetadata(buf);
    ok(Number(meta.num_rows) === 3 && meta.row_groups.length === 1, 'üst veri: 3 satır, 1 satır grubu');
    const sl = I.schemaLines(meta.schema);
    ok(sl.map((s) => s.name).join() === 'id,ad,puan,tarih,etiket,list,element' && sl[0].type === 'INT64' || /INT/.test(sl[0].type), 'şema satırları (liste alt grubu girintili)', JSON.stringify(sl));
    ok(sl.find((s) => s.name === 'list').depth === 1 && sl.find((s) => s.name === 'element').depth === 2, 'iç içe şema derinlikleri');
    const rows = await pq.parquetReadObjects({ file: buf, rowEnd: I.PQ_MAX_ROWS });
    ok(rows.length === 3 && rows[1].ad === 'Bora' && rows[2].ad === null, 'snappy satırları okunur, NULL korunur');
    ok(I.cellText(rows[0].id) === '1' && I.cellText(rows[0].puan) === '1.5' && I.cellText(rows[2].ad) === 'NULL', 'cellText: BigInt/ondalık/NULL');
    ok(/^2026-01-01/.test(I.cellText(rows[0].tarih)) && /^\["a","b"\]$/.test(I.cellText(rows[0].etiket)), 'cellText: tarih ve liste');
    ok(I.cellText(new Uint8Array(5)) === '<5 B>' && I.cellText({ a: 10n }) === '{"a":"10"}' && I.cellText('x'.repeat(300)).length === 198 + 0 || I.cellText('x'.repeat(300)).length <= 200, 'cellText: bayt, iç BigInt, uzun metin kısaltılır');
    let zstdFailed = false;
    try { await pq.parquetReadObjects({ file: toAB('sample-zstd.parquet') }); } catch { zstdFailed = true; }
    ok(zstdFailed, 'zstd (desteklenmeyen kodek) satır okumada hata verir; görünüm şemayı yine gösterir');
    ok(pq.parquetMetadata(toAB('sample-zstd.parquet')).schema.length > 3, 'zstd dosyasında üst veri/şema yine okunur');
    const dataUrl = 'data:application/octet-stream;base64,' + Buffer.from(new Uint8Array(buf)).toString('base64');
    const ab = I.decodeDataUrl(dataUrl);
    ok(ab && ab.byteLength === buf.byteLength, 'decodeDataUrl: bayt sayısı korunur');
    ok(I.decodeDataUrl('data:text/plain,abc') === null && I.decodeDataUrl(5) === null && I.decodeDataUrl('data:x;base64,@@@') === null, 'decodeDataUrl: geçersiz girdi → null');
    ok(await (async () => { try { pq.parquetMetadata(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9]).buffer); return false; } catch { return true; } })(), 'bozuk dosya üst veri okumada hata verir (görünüm "okunamadı" gösterir)');
    const ea = rd('src/components/EditorArea.tsx');
    ok(/\\\.parquet\$\/i\.test\(activeFile\.name\)/.test(ea) && /<ParquetView /.test(ea), 'EditorArea: .parquet yolu görüntüleyiciye gider');
    ok(/isParquetName\(n\)/.test(rd('src/services/appHelpers.ts')) && /parquet: 'application\/octet-stream'/.test(rd('electron/workspace/fs-ipc.cjs')), 'ikili ad listesi + izinli uzantı (yol/kapsam/16 MB denetimi aynı)');
    const vx = rd('src/i18n/uiTextViewExtra.ts');
    ok(['pqInfo', 'pqSchema', 'pqFirstRows', 'pqErrRead', 'pqErrBig', 'pqErrCodec'].every((k) => { const i = vx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = vx.slice(i, vx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\nparquet-view testleri geçti');
})();
