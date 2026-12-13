// Kaynak denetimi arayüz mantığı: editör kenarı satır farkı (src/services/lineDiff.ts) ve Sorunlar sayacı yardımcıları.
// Gerçek .ts dosyaları Vite SSR ile yüklenir. Çalıştırma: node scripts/tests/source-control.test.cjs
const path = require('path');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m, `beklenen ${JSON.stringify(b)}, gelen ${JSON.stringify(a)}`);

(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    globalThis.window = { localStorage: { getItem: () => null, setItem() {}, removeItem() {} }, setTimeout, clearTimeout };
    const { diffLines } = await vite.ssrLoadModule('/src/services/lineDiff.ts');
    eq(diffLines('a\nb\nc', 'a\nb\nc'), { added: [], modified: [], deletedAt: [] }, 'fark: aynı metin → işaret yok');
    eq(diffLines('', ''), { added: [], modified: [], deletedAt: [] }, 'fark: boş metinler');
    eq(diffLines('a\nc', 'a\nb\nc').added, [2], 'fark: araya eklenen satır');
    eq(diffLines('a\nb\nc', 'a\nX\nc').modified, [2], 'fark: değişen satır "modified"');
    const del = diffLines('a\nb\nc', 'a\nc');
    eq([del.deletedAt, del.added, del.modified], [[1], [], []], 'fark: silinen satır, yeni metinde kendinden önceki satırın altında işaretlenir');
    eq(diffLines('x\na', 'a').deletedAt, [1], 'fark: baştaki silme en az 1. satıra işaretlenir');
    eq(diffLines('', 'x\ny').added, [1, 2], 'fark: yeni dosya tamamen eklendi');
    eq(diffLines('a\r\nb', 'a\nb'), { added: [], modified: [], deletedAt: [] }, 'fark: CRLF ↔ LF satır sonu fark sayılmaz');
    eq(diffLines('a\nb', 'a\nb\nc\nd').added, [3, 4], 'fark: sona eklenenler (ortak önek)');
    const mix = diffLines('1\n2\n3\n4\n5', '1\nX\n3\n5\nY');
    ok(mix.modified.includes(2) && mix.deletedAt.length + mix.added.length > 0 && mix.added.concat(mix.modified).includes(5), 'fark: karışık değişiklikte değişen, silinen ve eklenen satırlar işaretlenir', JSON.stringify(mix));
    // büyük girdi: n·m sınırı aşılınca kaba yaklaşım, yine de çöker ya da donmaz
    const big1 = Array.from({ length: 3000 }, (_, i) => 'a' + i).join('\n');
    const big2 = Array.from({ length: 3000 }, (_, i) => 'b' + i).join('\n');
    const t0 = Date.now(); const bd = diffLines(big1, big2);
    ok(Date.now() - t0 < 5000 && bd.modified.length === 3000, 'fark: çok büyük tamamen farklı girdi kaba yaklaşımla hızlı biter', `${Date.now() - t0} ms`);
    // sınırdaki tek satır değişimi büyük dosyada
    const lines = Array.from({ length: 5000 }, (_, i) => 'satır ' + i);
    const edited = lines.slice(); edited[2500] = 'DEĞİŞTİ';
    eq(diffLines(lines.join('\n'), edited.join('\n')).modified, [2501], 'fark: büyük dosyada tek satır değişimi ortak önek/sonekle bulunur');

    const P = await vite.ssrLoadModule('/src/services/problems.ts');
    ok(P.normPath('C:\\Proje\\Src\\A.TS') === 'c:/proje/src/a.ts' && P.normPath('/x/Y') === '/x/y', 'normPath: ters bölü → /, küçük harf');
    ok(P.getProblems().errors === 0 && P.getProblems().items.length === 0 && P.getProblems().byPath && typeof P.subscribeProblems === 'function', 'Sorunlar: başlangıç durumu boş');
    const un = P.subscribeProblems(() => {}); ok(typeof un === 'function', 'subscribeProblems: abonelikten çıkma işlevi döner'); un();
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm kaynak denetimi testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
