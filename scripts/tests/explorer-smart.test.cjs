// Gezgin akıllı algoritma testleri: bulanık eşleşme, frecency geçmişi, öneri motoru, yerel kalıcılık. Vite SSR ile gerçek .ts yüklenir.
// Çalıştırma: node scripts/tests/explorer-smart.test.cjs
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const S = await vite.ssrLoadModule('/src/services/explorerSmart.ts');
    const DAY = 24 * 3600 * 1000;
    const NOW = Date.UTC(2026, 11, 4);

    // --- fuzzyMatch
    ok(S.fuzzyMatch('', 'a.ts')?.score === 0, 'boş sorgu her şeyi eşler');
    ok(S.fuzzyMatch('xyz', 'FileTree.tsx') === null, 'eşleşmeyen sorgu null');
    ok(S.fuzzyMatch('zzzzzzzzzzzzzzzzzzzz', 'a.ts') === null, 'sorgu metinden uzunsa null');
    ok(S.fuzzyMatch('ftree', 'FileTree.tsx') !== null, 'sıralı alt dizi eşleşir (ftree → FileTree)');
    ok(S.fuzzyMatch('eert', 'FileTree.tsx') === null, 'sıra bozuksa eşleşmez');
    ok(S.fuzzyMatch('FILETREE', 'filetree.tsx') !== null, 'büyük/küçük harf duyarsız');
    const sub = S.fuzzyMatch('tree', 'FileTree.tsx');
    ok(sub && sub.ranges.join() === '4,5,6,7', 'düz alt dize aralıkları doğru', sub && sub.ranges.join());
    const exact = S.fuzzyMatch('app', 'App.tsx').score;
    const spread = S.fuzzyMatch('app', 'a_p_p_long_name.tsx').score;
    ok(exact > spread, 'bitişik eşleşme dağınık eşleşmeden yüksek puanlı');
    const boundary = S.fuzzyMatch('ft', 'FileTree.tsx');
    ok(boundary && boundary.ranges.join() === '0,4', 'camelCase sözcük başlarını tercih eder (ft → F,T)', boundary && boundary.ranges.join());
    const r = S.fuzzyMatch('abc', 'a-x-b-y-c');
    ok(r && r.ranges.every((v, i, a) => i === 0 || v > a[i - 1]), 'aralıklar artan sırada');
    ok(S.fuzzyMatch('a', 'x'.repeat(5000) + 'a') !== null, 'çok uzun metin sınırlı işlenir ve çökmez');
    const t0 = Date.now();
    for (let i = 0; i < 2000; i++) S.fuzzyMatch('cmpnt', 'src/components/SomeVeryLongComponentName' + i + '.tsx');
    ok(Date.now() - t0 < 1500, '2000 eşleşme 1.5 sn altında', String(Date.now() - t0));

    // --- frecency / recordOpen
    let h = S.emptyHistory();
    h = S.recordOpen(h, 'C:\\p\\a.ts', NOW - 10 * DAY);
    h = S.recordOpen(h, 'C:\\p\\b.ts', NOW - 1000);
    const fa = S.frecency(h.files['c:/p/a.ts'], NOW);
    const fb = S.frecency(h.files['c:/p/b.ts'], NOW);
    ok(fb > fa, 'yakın açılan dosya eskisinden yüksek frecency');
    ok(Math.abs(S.frecency({ t: [NOW - S.HALF_LIFE_MS] }, NOW) - 0.5) < 1e-9, 'yarı ömür sonunda puan yarıya düşer');
    ok(S.frecency(undefined, NOW) === 0, 'bilinmeyen dosya 0');
    const dup = S.recordOpen(h, 'C:\\p\\b.ts', NOW);
    ok(dup === h, 'aynı dosyanın 5 sn içinde tekrarı yoksayılır');
    let h2 = S.emptyHistory();
    for (let i = 0; i < 30; i++) h2 = S.recordOpen(h2, 'C:/p/x.ts', NOW + i * 10000);
    ok(h2.files['c:/p/x.ts'].t.length <= 12, 'zaman damgası sayısı sınırlı');
    let big = S.emptyHistory();
    for (let i = 0; i < 450; i++) big = S.recordOpen(big, `C:/p/f${i}.ts`, NOW + i * 10000);
    ok(Object.keys(big.files).length <= 400, 'geçmiş boyutu 400 dosyayla sınırlı', String(Object.keys(big.files).length));
    ok(Object.keys(big.co).every((k) => big.files[k]), 'atılan dosyaların birlikte-açılma kayıtları da temizlenir');

    // --- birlikte açılma
    let c = S.emptyHistory();
    c = S.recordOpen(c, 'C:/p/a.ts', NOW);
    c = S.recordOpen(c, 'C:/p/b.ts', NOW + 60000);
    ok(c.co['c:/p/a.ts']?.['c:/p/b.ts'] === 1 && c.co['c:/p/b.ts']?.['c:/p/a.ts'] === 1, 'ardışık açılış çift yönlü sayılır');
    const far = S.recordOpen(c, 'C:/p/z.ts', NOW + 60000 + 2 * 3600 * 1000);
    ok(!far.co['c:/p/z.ts'], '20 dk penceresi dışındaki açılış birlikte sayılmaz');

    // --- suggest
    const all = ['C:/p/a.ts', 'C:/p/b.ts', 'C:/p/c.ts', 'C:/p/old.ts', 'C:/p/sub/d.ts'];
    let s = S.emptyHistory();
    for (let i = 0; i < 4; i++) s = S.recordOpen(s, 'C:/p/b.ts', NOW - i * 3600 * 1000 - 100000);
    s = S.recordOpen(s, 'C:/p/old.ts', NOW - 60 * DAY);
    const sg = S.suggest({ history: s, allPaths: all, now: NOW });
    ok(sg[0]?.path === 'C:/p/b.ts' && sg[0].reason === 'frequent', 'sık açılan dosya ilk sırada, sebep: frequent', JSON.stringify(sg));
    ok(!sg.some((x) => x.path === 'C:/p/old.ts'), '60 gün önce 1 kez açılan dosya önerilmez');
    ok(!sg.some((x) => x.path === 'C:/p/c.ts'), 'hiç açılmayan, değişmeyen dosya önerilmez');
    const sg2 = S.suggest({ history: s, allPaths: all, now: NOW, openPaths: ['c:\\p\\B.ts'] });
    ok(!sg2.some((x) => x.path === 'C:/p/b.ts'), 'açık sekme (yol biçimi/büyük-küçük farklı olsa da) önerilmez');
    const sg3 = S.suggest({ history: S.emptyHistory(), allPaths: all, now: NOW, gitDecor: { 'c:/p/c.ts': 'M', 'c:/p/a.ts': 'D', 'c:/p': 'dir' } });
    ok(sg3.length === 1 && sg3[0].path === 'C:/p/c.ts' && sg3[0].reason === 'changed', 'Git değişikliği olan dosya önerilir; silinen ve klasör işareti önerilmez', JSON.stringify(sg3));
    let t = S.emptyHistory();
    t = S.recordOpen(t, 'C:/p/a.ts', NOW - 3 * 3600 * 1000);
    t = S.recordOpen(t, 'C:/p/c.ts', NOW - 3 * 3600 * 1000 + 30000);
    t = S.recordOpen(t, 'C:/p/a.ts', NOW - 2 * 3600 * 1000);
    t = S.recordOpen(t, 'C:/p/c.ts', NOW - 2 * 3600 * 1000 + 30000);
    const sg4 = S.suggest({ history: t, allPaths: all, now: NOW, activePath: 'C:/p/a.ts' });
    ok(sg4.length === 1 && sg4[0].path === 'C:/p/c.ts', 'etkin dosya önerilmez, birlikte açılan öne çıkar', JSON.stringify(sg4));
    ok(S.suggest({ history: s, allPaths: all, now: NOW, limit: 1 }).length === 1, 'limit uygulanır');
    ok(S.suggest({ history: s, allPaths: [], now: NOW }).length === 0, 'diskte olmayan (allPaths dışı) dosya önerilmez');

    // --- sanitize / kalıcılık
    ok(Object.keys(S.sanitizeHistory('bozuk').files).length === 0, 'geçersiz veri boş geçmişe döner');
    const dirty = S.sanitizeHistory({ files: { a: { t: [1, 'x', NaN, Infinity, 5] }, b: { t: 'no' }, c: null }, co: { a: { zz: 3, a: 2 }, q: { a: 1 } } });
    ok(JSON.stringify(dirty.files) === '{"a":{"t":[1,5]}}' && JSON.stringify(dirty.co) === '{"a":{"a":2}}', 'bozuk girdiler ayıklanır', JSON.stringify(dirty));
    const mem = new Map();
    const st = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)) };
    S.saveHistory('C:\\Proj', h, st);
    ok(JSON.stringify(S.loadHistory('c:/proj', st).files) === JSON.stringify(h.files), 'çalışma alanı yolu biçimden bağımsız kaydedilip okunur');
    ok(Object.keys(S.loadHistory('C:/baska', st).files).length === 0, 'başka çalışma alanının geçmişi karışmaz');
    mem.set('nova.explorer.history.v1', '{bozuk');
    ok(Object.keys(S.loadHistory('C:/Proj', st).files).length === 0, 'bozuk JSON çökmeden boş döner');
    ok(S.saveHistory(null, h, st) === undefined && S.loadHistory(null, st).files !== undefined, 'kök yoksa sessizce atlar');
  } finally {
    await vite.close();
  }
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm gezgin akıllı algoritma testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
