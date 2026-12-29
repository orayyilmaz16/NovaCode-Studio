// scripts/run-tests.mjs saf yardımcıları: argüman ayrıştırma, test seçimi, havuz, çıktı kısaltma.
const assert = require('assert');
const path = require('path');
const { pathToFileURL } = require('url');

const ok = (c, m) => { assert.ok(c, m); console.log('ok   ' + m); };

(async () => {
  const r = await import(pathToFileURL(path.join(__dirname, '..', 'run-tests.mjs')).href);

  const d = r.parseArgs([], 4);
  ok(d.jobs === 3 && d.filters.length === 0 && !d.verbose && !d.list, 'varsayılan: cpu-1 iş, filtre yok');
  ok(r.parseArgs([], 1).jobs === 1, 'tek çekirdekte en az 1 iş');
  ok(r.parseArgs([], 64).jobs === 8, 'iş sayısı 8 ile sınırlı');
  ok(r.parseArgs(['--serial'], 8).jobs === 1, '--serial sıralı çalıştırır');
  ok(r.parseArgs(['-j', '2', 'Git', 'mcp'], 8).jobs === 2, '-j iş sayısını ayarlar');
  ok(r.parseArgs([], 4).retries === 1 && r.parseArgs(['--retries', '0'], 4).retries === 0 && r.parseArgs(['--retries', '2'], 4).retries === 2, '--retries: varsayılan 1, 0 kapatır');
  let badRetry = false; try { r.parseArgs(['--retries', '-1'], 4); } catch { badRetry = true; }
  ok(badRetry, '--retries negatif sayıyı reddeder');
  const fl = r.failLines('ok   a\nFAIL b kırıldı\nok   c\nzaman aşımı (180 sn)\n  Error: x\nok   d');
  ok(fl.length === 3 && fl[0].startsWith('FAIL b') && /zaman aşımı/.test(fl[1]), 'failLines: FAIL, zaman aşımı ve hata satırlarını ayıklar', fl.join('|'));
  ok(r.failLines('ok   FAIL sözcüğü ortada').length === 0, 'failLines: "ok" satırındaki FAIL sözcüğü sayılmaz');
  ok(r.parseArgs(['Git', 'mcp']).filters.join() === 'git,mcp', 'filtreler küçük harfe çevrilir');
  ok(r.parseArgs(['--timeout', '5']).timeoutMs === 5000, '--timeout saniye alır');
  assert.throws(() => r.parseArgs(['-j', '0'])); console.log('ok   -j 0 reddedilir');
  assert.throws(() => r.parseArgs(['-j'])); console.log('ok   değersiz -j reddedilir');
  assert.throws(() => r.parseArgs(['--bilinmeyen'])); console.log('ok   bilinmeyen seçenek reddedilir');

  const files = ['b.test.cjs', 'a.test.cjs', 'fixtures', 'mcp-mock-server.cjs', 'c.test.mjs', 'git-x.test.cjs'];
  ok(r.selectTests(files).join() === 'a.test.cjs,b.test.cjs,c.test.mjs,git-x.test.cjs', 'yalnız *.test dosyaları, sıralı');
  ok(r.selectTests(files, ['git']).join() === 'git-x.test.cjs', 'filtre ada göre seçer');
  ok(r.selectTests(files, ['zzz']).length === 0, 'eşleşmeyen filtre boş döner');

  ok(r.tailLines('a\nb\nc\n', 5) === 'a\nb\nc', 'kısa çıktı olduğu gibi kalır');
  const t = r.tailLines('1\n2\n3\n4\n5', 2);
  ok(t.endsWith('4\n5') && t.includes('3 satır kısaltıldı'), 'uzun çıktı sondan kısaltılır');

  let live = 0, peak = 0;
  const res = await r.runPool([1, 2, 3, 4, 5, 6], 2, async (x) => {
    live++; peak = Math.max(peak, live);
    await new Promise((s) => setTimeout(s, 5));
    live--; return x * 10;
  });
  ok(res.join() === '10,20,30,40,50,60', 'havuz sırayı korur');
  ok(peak === 2, 'havuz eşzamanlılık sınırına uyar');
  ok((await r.runPool([], 4, async () => 1)).length === 0, 'boş liste');
  // sıralama: en yavaş önce, süresi bilinmeyen (yeni) en başta, eşitlikte ada göre
  const ord = r.orderBySlowest(['a.test.cjs', 'b.test.cjs', 'c.test.cjs', 'd.test.cjs', 'e.test.cjs'], { 'a.test.cjs': 1000, 'b.test.cjs': 9000, 'd.test.cjs': 1000 });
  ok(ord.join() === 'c.test.cjs,e.test.cjs,b.test.cjs,a.test.cjs,d.test.cjs', 'sıra: bilinmeyenler önce, sonra yavaştan hızlıya', ord.join());
  ok(r.orderBySlowest(['x', 'y']).join() === 'x,y' && r.orderBySlowest([]).length === 0, 'sıra: süre yoksa ada göre, boş liste');
  ok(r.orderBySlowest(['x', 'y'], { x: 'bozuk', y: null }).join() === 'x,y', 'sıra: bozuk önbellek değeri yok sayılır');
  // --changed: değişen dosyalara başvuran testler; bağ kanıtlanamazsa hepsi
  ok(r.parseArgs(['--changed'], 4).changed === true && r.parseArgs([], 4).changed === false, '--changed bayrağı');
  const pb = r.parseArgs(['--base', 'main'], 4);
  ok(pb.changed === true && pb.base === 'main' && r.parseArgs(['--changed'], 4).base === 'origin/main', '--base ref verir ve --changed\'i açar');
  let baseErr = false; try { r.parseArgs(['--base'], 4); } catch { baseErr = true; }
  ok(baseErr, '--base değersiz hata verir');
  const T = [
    { file: 'session.test.cjs', text: "ssrLoadModule('/src/services/session.ts')" },
    { file: 'git.test.cjs', text: "require('../../electron/git/git.cjs')" },
    { file: 'vault.test.cjs', text: 'vault' },
    { file: 'deps.test.cjs', text: "import('../dep-update.mjs')" },
    { file: 'misc.test.cjs', text: 'x' },
  ];
  const A = [{ watches: ['src/components/FileTree.tsx'], enforcedBy: ['scripts/tests/misc.test.cjs'] }];
  let s = r.selectChanged(['src/services/session.ts'], T, A);
  ok(!s.all && s.tests.join() === 'session.test.cjs', 'seçim: kaynak dosya → ona başvuran test', JSON.stringify(s));
  s = r.selectChanged(['electron/git/git.cjs', 'scripts/dep-update.mjs'], T, A);
  ok(!s.all && s.tests.join() === 'deps.test.cjs,git.test.cjs', 'seçim: birden çok dosya → birleşim', JSON.stringify(s));
  s = r.selectChanged(['scripts/tests/misc.test.cjs'], T, A);
  ok(!s.all && s.tests.join() === 'misc.test.cjs', 'seçim: değişen test kendisi koşar');
  s = r.selectChanged(['src/components/FileTree.tsx'], T, A);
  ok(!s.all && s.tests.join() === 'misc.test.cjs', 'seçim: aksiyonun watches yolu → enforcedBy testi');
  s = r.selectChanged(['src/bilinmeyen.ts'], T, A);
  ok(s.all && /bağ kanıtlanamadı/.test(s.allReason), 'seçim: hiçbir testin başvurmadığı dosya → güvenli taraf: hepsi');
  s = r.selectChanged(['package-lock.json'], T, A);
  ok(s.all, 'seçim: kilit dosyası tüm testleri etkiler');
  s = r.selectChanged(['docs/brain/x.md', 'durum.d/a.md'], T, A);
  ok(!s.all && s.tests.join() === 'vault.test.cjs', 'seçim: yalnız belge → belge/kasa testleri');
  s = r.selectChanged(['src\\services\\session.ts'], T, A);
  ok(!s.all && s.tests.join() === 'session.test.cjs', 'seçim: Windows ayraçlı yol normalize edilir');
  ok(r.selectChanged([], T, A).tests.length === 0 && !r.selectChanged([], T, A).all, 'seçim: değişiklik yoksa boş');
  const hist = [{ flaky: ['a'] }, { flaky: ['a', 'b'] }, { flaky: [] }];
  ok(r.flakyStats(hist).length === 1 && r.flakyStats(hist)[0].test === 'a' && r.flakyStats(hist)[0].count === 2, 'flakyStats: ≥ 2 kez kararsız olan listelenir, tek seferlik değil');
  ok(r.recordRun(Array.from({ length: 100 }, () => ({ flaky: [] })), { flaky: ['z'] }).length === 100 && r.recordRun(null, { flaky: [] }).length === 1, 'recordRun: son 100 koşu tutulur, bozuk geçmiş boş sayılır');
  ok(r.parseArgs(['--write-weights'], 4).writeWeights === true && r.parseArgs([], 4).writeWeights === false, '--write-weights bayrağı');
  const sh = r.parseShard('2/3');
  ok(sh.k === 2 && sh.n === 3 && r.parseArgs(['--shard', '1/2'], 4).shard.n === 2 && r.parseArgs([], 4).shard === null, 'shard: K/N ayrıştırılır, varsayılan yok');
  ok(['0/3', '4/3', 'x', '1/0', undefined].every((v) => { try { r.parseShard(v); return false; } catch { return true; } }), 'shard: geçersiz değer hata verir');
  const L = Array.from({ length: 10 }, (_, i) => 't' + i);
  const parts = [1, 2, 3].map((k) => r.shardTests(L, { k, n: 3 }));
  ok(parts.flat().sort().join() === [...L].sort().join() && new Set(parts.flat()).size === 10, 'shard: parçalar ayrık ve birleşimi tüm liste');
  ok(Math.max(...parts.map((p) => p.length)) - Math.min(...parts.map((p) => p.length)) <= 1 && r.shardTests(L, null) === L, 'shard: dengeli (fark ≤ 1), shard yoksa liste aynen');
  const W = { t0: 30, t1: 29, t2: 28, t3: 1, t4: 1, t5: 1, t6: 1, t7: 1, t8: 1, t9: 1 };
  const wp = [1, 2, 3].map((k) => r.shardTests(L, { k, n: 3 }, W));
  ok(wp.flat().sort().join() === [...L].sort().join() && new Set(wp.flat()).size === 10, 'shard (ağırlıklı): ayrık ve tam');
  ok(wp.every((p) => [p.includes('t0'), p.includes('t1'), p.includes('t2')].filter(Boolean).length === 1), 'shard (ağırlıklı): üç ağır test üç ayrı parçada');
  ok(JSON.stringify(wp) === JSON.stringify([1, 2, 3].map((k) => r.shardTests(L, { k, n: 3 }, W))), 'shard (ağırlıklı): deterministik');
  ok(r.flakySummaryMd([]) === '' && r.flakySummaryMd([{ name: 'ports', note: '1' }], { k: 2, n: 3 }).includes('`ports`') && r.flakySummaryMd([{ name: 'a', note: 'x' }], { k: 2, n: 3 }).includes('parça 2/3'), 'flakySummaryMd: boşsa boş, doluysa test adı ve parça');
  const g = r.gitChanged('olmayan-bir-ref-xyz');
  ok(g === null, 'gitChanged: ref yoksa null (çağıran hepsini koşar)');
})().catch((e) => { console.error(e); process.exit(1); });
