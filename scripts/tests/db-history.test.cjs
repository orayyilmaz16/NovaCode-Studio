// SQLite sorgu geçmişi (src/services/dbHistory.ts): saf mantık, yalnız bellek.
// Çalıştırma: node scripts/tests/db-history.test.cjs
const fs = require('fs');
const path = require('path');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');

(async () => {
  const file = path.join(ROOT, 'src', 'services', 'dbHistory.ts');
  const src = fs.readFileSync(file, 'utf8');
  const { transformWithOxc } = await import('vite');
  const out = await transformWithOxc(src, file, { lang: 'ts' });
  const m = await import('data:text/javascript;base64,' + Buffer.from(out.code).toString('base64'));

  ok(JSON.stringify(m.pushHistory([], '  select 1  ')) === '["select 1"]', 'sorgu kırpılarak eklenir');
  ok(JSON.stringify(m.pushHistory(['a', 'b'], 'b')) === '["b","a"]', 'aynı sorgu yinelenmez, öne taşınır');
  ok(m.pushHistory(['a'], '   ').length === 1 && m.pushHistory(['a'], 'x'.repeat(20001)).length === 1, 'boş ve aşırı uzun sorgu eklenmez');
  let l = [];
  for (let i = 0; i < 40; i++) l = m.pushHistory(l, 'q' + i);
  ok(l.length === m.HISTORY_MAX && l[0] === 'q39', 'en çok HISTORY_MAX kayıt, en yeni başta');
  const orig = ['z'];
  m.pushHistory(orig, 'y');
  ok(orig.length === 1, 'girdi dizisi değiştirilmez');

  m.addHistory('a.db', 'select 1');
  m.addHistory('b.db', 'select 2');
  ok(m.getHistory('a.db')[0] === 'select 1' && m.getHistory('b.db')[0] === 'select 2', 'geçmiş veritabanı dosyası başına ayrı');
  m.clearHistory('a.db');
  ok(m.getHistory('a.db').length === 0 && m.getHistory('b.db').length === 1, 'temizleme yalnız o dosyanın geçmişini siler');
  for (let i = 0; i < 30; i++) m.addHistory('f' + i + '.db', 'select ' + i);
  ok(m.getHistory('f0.db').length === 0 && m.getHistory('f29.db').length === 1, 'dosya sayısı sınırlı (en eski atılır)');

  // KVKK: diske/ağa yazmaz
  ok(!/localStorage|sessionStorage|writeFile|fetch\(|XMLHttpRequest|indexedDB/.test(src.replace(/^\s*\/\/.*$/gm, '')), 'geçmiş yalnız bellekte: depolama/ağ API\'si kullanılmaz');
  console.log(fails ? `${fails} test başarısız` : 'Tüm sorgu geçmişi testleri geçti');
})();
