// Toplu yeniden adlandırma planı (src/services/bulkRename.ts) ve arayüz bağları (kaynak denetimi).
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let failed = 0;
const ok = (c, m) => { console.log(`${c ? 'ok  ' : 'FAIL'} ${m}`); if (!c) failed++; };

(async () => {
  const file = path.join(root, 'src', 'services', 'bulkRename.ts');
  const { transformWithOxc } = await import('vite');
  const out = await transformWithOxc(rd('src/services/bulkRename.ts'), file, { lang: 'ts' });
  const m = await import('data:text/javascript;base64,' + Buffer.from(out.code).toString('base64'));
  const plan = (names, pat, sib = names) => m.planBulkRename(names, pat, sib);

  ok(m.splitName('a.tar.gz').stem === 'a.tar' && m.splitName('a.tar.gz').ext === '.gz' && m.splitName('.env').ext === '' && m.splitName('README').ext === '', 'splitName: son uzantı, noktayla başlayan ad uzantısız');
  ok(plan(['a.txt', 'b.txt'], 'foto-{n}{ext}').map((r) => r.to).join() === 'foto-1.txt,foto-2.txt', '{n} ve {ext}');
  ok(plan(['a.txt', 'b.txt'], '{ad}_{n:3}{ext}').map((r) => r.to).join() === 'a_001.txt,b_002.txt', '{n:3} sıfır dolgulu');
  ok(plan(['a.txt'], 'x-{ad}{ext}')[0].to === 'x-a.txt' && !plan(['a.txt'], 'x-{ad}{ext}')[0].error, '{ad} uzantısız ad');
  ok(plan(['a.txt'], 'a.txt')[0].error === 'same', 'aynı ad: "same"');
  ok(plan(['a.txt'], '')[0].error === 'empty', 'boş sonuç: "empty"');
  for (const bad of ['a/b', 'a\\b', 'a:b', 'a*', 'a?', 'a"', 'a<b', 'a|b', '..', 'x.', 'x ', ' x', 'CON', 'nul.txt', 'com1']) {
    ok(plan(['a.txt'], bad)[0].error === 'invalid', `geçersiz ad reddedilir: ${JSON.stringify(bad)}`);
  }
  ok(plan(['a.txt', 'b.txt'], 'ayni.txt').every((r) => r.error === 'duplicate'), 'iki dosya aynı ada giderse "duplicate"');
  ok(plan(['A.txt', 'b.txt'], 'x{n}.txt'.replace('x', 'y')).map((r) => r.to).join() === 'y1.txt,y2.txt', 'büyük/küçük harf farklı ama sonuç farklıysa sorun yok');
  ok(plan(['a.txt', 'b.txt'], 'Ayni.txt').every((r) => r.error === 'duplicate'), 'çakışma büyük/küçük harfe duyarsız (Windows)');
  ok(plan(['a.txt'], 'c.txt', ['a.txt', 'C.TXT'])[0].error === 'exists', 'klasörde seçili olmayan aynı ad varsa "exists"');
  ok(plan(['a.txt', 'b.txt'], 'b.txt', ['a.txt', 'b.txt']).every((r) => r.error), 'takas/çakışma denemesi (iki dosya aynı ada) uygulanamaz');
  ok(m.bulkReady(plan(['a.txt', 'b.txt'], 'n{n}{ext}')) === true, 'bulkReady: hatasız plan uygulanabilir');
  ok(m.bulkReady(plan(['a.txt', 'b.txt'], 'ayni.txt')) === false, 'bulkReady: hata varsa uygulanamaz');
  ok(m.bulkReady(plan(['a.txt'], 'a.txt')) === false, 'bulkReady: hiç değişiklik yoksa uygulanamaz');
  ok(m.planBulkRename(Array.from({ length: 300 }, (_, i) => `f${i}.txt`), 'g{n}{ext}', []).length === m.MAX_BULK, `üst sınır ${m.MAX_BULK}`);

  const ft = rd('src/components/FileTree.tsx');
  ok(/expBulkRename/.test(ft) && /<BulkRenameDialog/.test(ft) && /sameFolder\(many\)/.test(ft) && /MAX_BULK/.test(ft), 'gezgin: çoklu seçim menüsünde Toplu yeniden adlandır');
  const dl = rd('src/components/AppDialogs.tsx');
  ok(/export const BulkRenameDialog/.test(dl) && /bulkReady\(rows\)/.test(dl), 'iletişim kutusu: canlı önizleme, hata varsa uygula kapalı');

  if (failed) { console.error(`${failed} denetim BAŞARISIZ`); process.exit(1); }
  console.log('Toplu yeniden adlandırma testleri geçti');
})();
