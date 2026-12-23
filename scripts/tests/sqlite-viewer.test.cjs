// SQLite görüntüleyici testleri (electron/workspace/sqlite.cjs): salt okunur, yol/başlık denetimi, sınırlar, iş parçacığı zaman aşımı.
// Çalıştırma: node scripts/tests/sqlite-viewer.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');

(async () => {
  let DatabaseSync;
  try { ({ DatabaseSync } = require('node:sqlite')); } catch { console.log('atlandı: node:sqlite yok'); return; }
  const mod = require(path.join(ROOT, 'electron', 'workspace', 'sqlite.cjs'));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-sql-'));
  const file = path.join(dir, 'ornek.db');
  const db = new DatabaseSync(file);
  db.exec(`create table uye(id integer primary key, ad text, foto blob, buyuk integer);
           create table siparis(id integer primary key, uye_id integer, tutar real);
           create view ozet as select ad from uye;
           insert into uye values (1,'Ada',x'0102',9007199254740993),(2,'Can',null,2);
           insert into siparis values (1,1,12.5),(2,1,7);`);
  const big = db.prepare('insert into uye(ad) values (?)');
  for (let i = 0; i < 700; i++) big.run('u' + i);
  db.prepare('insert into uye(ad) values (?)').run('x'.repeat(5000));
  db.close();

  const s = mod.create({ isAllowed: (p) => p.startsWith(dir) });

  // 1) Tablolar
  const t = await s.tables(file);
  ok(t.ok && t.tables.map((x) => x.name).join() === 'siparis,uye,ozet', 'tablo ve görünüm listesi', JSON.stringify(t).slice(0, 200));
  ok(t.tables.find((x) => x.name === 'uye').columns.some((c) => c.name === 'id' && c.pk), 'sütun ve birincil anahtar');

  // 2) Sorgu
  const q = await s.query(file, 'select id, ad, foto, buyuk from uye where id <= 2 order by id');
  ok(q.ok && q.rows.length === 2 && q.rows[0][1] === 'Ada', 'SELECT çalışır', JSON.stringify(q));
  ok(q.rows[0][2] === '<BLOB 2 B>' && q.rows[1][2] === null, 'BLOB içeriği gösterilmez, NULL korunur');
  ok(q.rows[0][3] === '9007199254740993' || q.rows[0][3] === 9007199254740993, 'büyük tamsayı kesinlik kaybetmez/çökmez', JSON.stringify(q.rows[0]));
  const j = await s.query(file, 'select u.id, s.id from uye u join siparis s on s.uye_id = u.id order by s.id');
  ok(j.ok && j.columns.length === 2 && j.rows[0].length === 2 && j.rows[1][1] === 2, 'aynı adlı sütunlar korunur', JSON.stringify(j));
  const w = await s.query(file, 'with x(n) as (select 1 union all select n+1 from x where n < 3) select n from x');
  ok(w.ok && w.rows.length === 3, 'WITH (CTE) çalışır');
  const lim = await s.query(file, 'select * from uye');
  ok(lim.ok && lim.rows.length === mod.MAX_ROWS && lim.truncated === true, '500 satırda kesilir ve bildirir');
  const long = await s.query(file, "select ad from uye where length(ad) > 1000");
  ok(long.ok && long.rows[0][0].length === mod.MAX_CELL + 1, 'uzun hücre kesilir');
  const ex = await s.query(file, 'explain select 1');
  ok(ex.ok, 'EXPLAIN çalışır');
  const empty = await s.query(file, 'select * from uye where id < 0');
  ok(empty.ok && empty.rows.length === 0 && empty.columns.length === 4, 'boş sonuçta sütun adları yine gelir');

  // 3) Yazma ve tehlikeli ifadeler reddedilir; veri değişmez
  for (const sql of ['delete from uye', 'insert into uye(ad) values (1)', 'drop table uye', 'update uye set ad=1', "attach database '" + file.replace(/\\/g, '/') + "' as b", 'vacuum into \'/tmp/x\'', 'pragma writable_schema=1', 'create table z(a)', 'select 1; delete from uye', 'select load_extension("x")', '', '   ', 5]) {
    const r = await s.query(file, sql);
    ok(!r.ok, 'reddedilir: ' + String(sql).slice(0, 40));
  }
  ok((await s.query(file, "select 'delete from x; drop' as metin")).ok, 'metin içindeki anahtar sözcük yanlış alarm vermez');
  ok((await s.query(file, 'select -- delete\n 1')).ok, 'yorumdaki anahtar sözcük yanlış alarm vermez');
  const cnt = await s.query(file, 'select count(*) from uye');
  ok(cnt.rows[0][0] === 703, 'saldırı denemelerinden sonra veri aynı', JSON.stringify(cnt));
  ok(mod.checkSql('select 1;') === null && mod.checkSql('x'.repeat(30000)) === 'bad-sql', 'sondaki ; serbest, aşırı uzun sorgu reddedilir');

  // 4) Yol ve dosya denetimi
  ok((await s.tables(path.join(os.tmpdir(), 'baska.db'))).error === 'outside', 'izinli olmayan yol reddedilir');
  const fake = path.join(dir, 'sahte.db'); fs.writeFileSync(fake, 'bu bir sqlite dosyası değil, yalnızca metin');
  ok((await s.tables(fake)).error === 'not-db', 'SQLite başlığı olmayan dosya reddedilir');
  const txt = path.join(dir, 'a.txt'); fs.copyFileSync(file, txt);
  ok((await s.tables(txt)).error === 'not-db', 'uzantısı db olmayan dosya reddedilir');
  ok((await s.tables(null)).error === 'outside', 'geçersiz yol türü reddedilir');

  // 5) Sonsuz sorgu iş parçacığında öldürülür
  const fast = mod.create({ isAllowed: () => true, timeoutMs: 800 });
  const t0 = Date.now();
  const inf = await fast.query(file, 'with recursive r(n) as (select 1 union all select n+1 from r) select count(*) from r');
  ok(!inf.ok && inf.error === 'timeout' && Date.now() - t0 < 4000, 'sonsuz sorgu zaman aşımıyla biter (ana iş parçacığı donmaz)', JSON.stringify(inf));
  const after = await s.query(file, 'select 1');
  ok(after.ok, 'zaman aşımından sonra yeni sorgu çalışır');
  const bad = await s.query(file, 'select * from yok_tablo');
  ok(!bad.ok && bad.error === 'sql' && /no such table/i.test(bad.message), 'SQL hatası okunur mesajla döner');


  // CSV dışa aktarma (toCsv + exportCsv + sql:exportCsv)
  ok(mod.toCsv(['a', 'b'], [[1, 'x,y'], [null, 'a"b'], ['l1\nl2', 2]]) === 'a,b\r\n1,"x,y"\r\n,"a""b"\r\n"l1\nl2",2\r\n', 'toCsv: virgül/tırnak/satır sonu alıntılanır, NULL boş alan');
  ok(mod.toCsv(['c'], [['=1+1'], ['+cmd'], ['@x'], ['-5'], ['-abc'], [-5]]) === "c\r\n'=1+1\r\n'+cmd\r\n'@x\r\n-5\r\n'-abc\r\n-5\r\n", 'toCsv: formül enjeksiyonu önlenir, sayılar bozulmaz');
  const csvEx = await s.exportCsv(file, 'select id, ad from uye where id <= 2 order by id');
  ok(csvEx.ok && csvEx.csv === 'id,ad\r\n1,Ada\r\n2,Can\r\n' && csvEx.rows === 2 && !csvEx.truncated, 'exportCsv: sorgu sonucu CSV olur');
  const exAll = await s.exportCsv(file, 'select id from uye');
  ok(exAll.ok && exAll.rows === 703, 'exportCsv: 500 satır sınırı aşılır (ekranda kesilen sonuç tam gelir)', JSON.stringify({ r: exAll.rows }));
  const exLong = await s.exportCsv(file, "select ad from uye where length(ad) > 4000");
  ok(exLong.ok && exLong.csv.length > 5000, 'exportCsv: uzun hücre 2000 karakterde kesilmez');
  ok(!(await s.exportCsv(file, 'delete from uye')).ok && !(await s.exportCsv(file, 'select 1; drop table uye')).ok, 'exportCsv: yazma/çok ifadeli sorgu reddedilir');
  ok((await s.exportCsv(path.join(dir, 'x.db'), 'select 1')).error !== undefined && !(await mod.create({ isAllowed: () => false }).exportCsv(file, 'select 1')).ok, 'exportCsv: yol dışı/izinsiz dosya reddedilir');
  {
    const handlers = {};
    let written = null; let clip = null; let picked = path.join(dir, 'cikti');
    mod.register({ ipcMain: { handle: (c, f) => { handlers[c] = f; } }, isAllowed: (p) => p.startsWith(dir), fromMain: (e) => e.main === true,
      dialog: { showSaveDialog: async () => (picked ? { canceled: false, filePath: picked } : { canceled: true }) }, clipboard: { writeText: (t) => { clip = t; } }, getWindow: () => null });
    ok(handlers['sql:exportCsv'], 'sql:exportCsv kanalı kayıtlı');
    ok((await handlers['sql:exportCsv']({ main: false }, file, 'select 1', 'file')).error === 'forbidden', 'sql:exportCsv: ana pencere dışından reddedilir');
    ok((await handlers['sql:exportCsv']({ main: true }, file, 'select 1', 'rastgele')).error === 'outside', 'sql:exportCsv: geçersiz kip reddedilir');
    const rf = await handlers['sql:exportCsv']({ main: true }, file, 'select ad from uye where id = 1', 'file');
    const out = path.join(dir, 'cikti.csv');
    ok(rf.ok && fs.existsSync(out), 'sql:exportCsv: dosya seçilen yola .csv uzantısıyla yazılır');
    ok(fs.readFileSync(out, 'utf8') === '\uFEFFad\r\nAda\r\n', 'sql:exportCsv: UTF-8 BOM + içerik');
    const before = fs.statSync(file).size;
    const rc = await handlers['sql:exportCsv']({ main: true }, file, 'select ad from uye where id = 2', 'clipboard');
    ok(rc.ok && clip === 'ad\r\nCan\r\n', 'sql:exportCsv: pano kipi ana süreçten yazar');
    picked = '';
    const rcancel = await handlers['sql:exportCsv']({ main: true }, file, 'select 1', 'file');
    ok(!rcancel.ok && rcancel.error === 'cancelled', 'sql:exportCsv: diyalog iptali hata değil, dosya yazılmaz');
    ok(fs.statSync(file).size === before, 'dışa aktarma veritabanı dosyasını değiştirmez');
  }

  const ch = [];
  mod.register({ ipcMain: { handle: (c) => ch.push(c) }, isAllowed: () => false });
  ok(ch.includes('sql:tables') && ch.includes('sql:query'), 'sql:* kanalları kayıtlı');
  // Windows: öldürülen alt süreç dosyayı kısa süre daha tutabilir; temizlik başarısızsa test sonucu etkilenmez
  await new Promise((r) => setTimeout(r, 300));
  try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch { /* geçici klasör işletim sistemi tarafından temizlenir */ }
  console.log(fails ? `${fails} test başarısız` : 'Tüm SQLite görüntüleyici testleri geçti');
})();
