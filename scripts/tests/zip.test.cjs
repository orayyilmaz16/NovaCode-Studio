// Zip okuyucu/yazıcı (electron/workspace/zip.cjs): gidiş-dönüş, zip-slip, bomba, şifreli, sembolik bağ, bozuk veri; dış araçla uyum.
const fs = require('fs');
const os = require('os');
const path = require('path');
const zlib = require('zlib');
const { execFileSync } = require('child_process');
const z = require('../../electron/workspace/zip.cjs');
let failed = 0;
const ok = (c, m) => { console.log(`${c ? 'ok  ' : 'FAIL'} ${m}`); if (!c) failed++; };
const throws = (fn) => { try { fn(); return null; } catch (e) { return e.message; } };

const files = [
  { name: 'a.txt', data: Buffer.from('merhaba dünya ç ğ ş') },
  { name: 'dir/', data: Buffer.alloc(0) },
  { name: 'dir/b.bin', data: Buffer.from(Array.from({ length: 5000 }, (_, i) => i % 251)) },
  { name: 'dir/bos.txt', data: Buffer.alloc(0) },
];
const buf = z.createZip(files);
const back = z.readZip(buf);
ok(back.entries.length === 4 && back.entries[0].data.toString() === 'merhaba dünya ç ğ ş' && back.entries[1].isDir && Buffer.compare(back.entries[2].data, files[2].data) === 0 && back.entries[3].data.length === 0, 'gidiş-dönüş: ad (Türkçe), klasör, ikili, boş dosya');
ok(z.crc32(Buffer.from('123456789')) === 0xcbf43926, 'crc32 standart test vektörü');

// dış araçla uyum: Python'un zipfile'ı (her platformda kurulu olmayabilir; yoksa atlanır) ve Windows'ta Expand-Archive
{
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-zip-'));
  fs.writeFileSync(path.join(tmp, 't.zip'), buf);
  let verified = false;
  for (const [cmd, args] of [['python3', ['-c', "import zipfile,sys;z=zipfile.ZipFile('t.zip');assert z.testzip() is None;print(' '.join(z.namelist()))"]], ['python', ['-c', "import zipfile,sys;z=zipfile.ZipFile('t.zip');assert z.testzip() is None;print(' '.join(z.namelist()))"]]]) {
    try {
      const out = execFileSync(cmd, args, { cwd: tmp, encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] });
      ok(/a\.txt/.test(out) && /dir\/b\.bin/.test(out), `dış okuyucu (${cmd} zipfile) arşivi doğruluyor: CRC ve adlar`);
      verified = true; break;
    } catch { /* bu komut yok */ }
  }
  if (!verified) console.log('atla  dış okuyucu (python zipfile) bulunamadı');
  fs.rmSync(tmp, { recursive: true, force: true });
}

// zip-slip ve güvensiz adlar
for (const bad of ['../evil.txt', 'a/../../evil.txt', '/abs.txt', 'C:/win.txt', 'C:\\win.txt', '..\\evil.txt', 'a\u0000b.txt', '']) {
  if (!bad) { ok(z.safeEntryName(bad) === null, 'boş ad güvensiz sayılır'); continue; }
  const evil = z.createZip([{ name: bad, data: Buffer.from('x') }]); // createZip adı olduğu gibi yazar
  ok(throws(() => z.readZip(evil)) === 'zip-unsafe-path', `zip-slip/güvensiz ad reddedilir: ${JSON.stringify(bad)}`);
}
ok(z.safeEntryName('a/b/c.txt') === 'a/b/c.txt' && z.safeEntryName('dir/') === 'dir/' && z.safeEntryName('a\\b.txt') === 'a/b.txt', 'güvenli adlar kabul, ters eğik çizgi normalleşir');
ok(z.safeEntryName('./a.txt') === null && z.safeEntryName('a/./b') === null, '"." bileşeni reddedilir');

// bozuk / kesik veri
ok(throws(() => z.readZip(Buffer.from('bu bir zip degil'))) === 'zip-invalid', 'zip olmayan veri reddedilir');
ok(throws(() => z.readZip(buf.subarray(0, buf.length - 30))) !== null, 'kesik arşiv reddedilir');
const corrupt = Buffer.from(buf); corrupt[40] ^= 0xff;
ok(throws(() => z.readZip(corrupt)) !== null, 'bozuk içerik (CRC/inflate) reddedilir');

// şifreli bayrağı
const enc = Buffer.from(buf); const cd = enc.indexOf(Buffer.from([0x50, 0x4b, 0x01, 0x02])); enc.writeUInt16LE(enc.readUInt16LE(cd + 8) | 1, cd + 8);
ok(throws(() => z.readZip(enc)) === 'zip-encrypted', 'şifreli arşiv reddedilir');

// bomba: gerçek veri başlıktaki boyuttan büyük
const bombData = Buffer.alloc(3 * 1024 * 1024, 0);
const bomb = z.createZip([{ name: 'bomba.bin', data: bombData }]);
const bc = bomb.indexOf(Buffer.from([0x50, 0x4b, 0x01, 0x02]));
const lie = Buffer.from(bomb); lie.writeUInt32LE(10, bc + 24); lie.writeUInt32LE(10, lie.indexOf(Buffer.from([0x50, 0x4b, 0x03, 0x04])) + 22);
ok(throws(() => z.readZip(lie)) !== null, 'başlıkta yalan söyleyen (küçük boyut bildiren) bomba reddedilir');
ok(throws(() => z.readZip(bomb)) === 'zip-ratio', 'aşırı sıkıştırma oranı (≥200x ve >1 MB) reddedilir');
ok(throws(() => z.readZip(buf, { ...z.LIMITS, entries: 2 })) === 'zip-too-many', 'öğe sayısı sınırı');
ok(throws(() => z.readZip(buf, { ...z.LIMITS, total: 100 })) === 'zip-too-big', 'toplam boyut sınırı');
ok(throws(() => z.readZip(buf, { ...z.LIMITS, single: 100 })) === 'zip-too-big', 'tek dosya boyut sınırı');

// sembolik bağ girdisi atlanır (unix mod 0120000)
const sym = Buffer.from(z.createZip([{ name: 'link', data: Buffer.from('/etc/passwd') }, { name: 'ok.txt', data: Buffer.from('ok') }]));
const sc = sym.indexOf(Buffer.from([0x50, 0x4b, 0x01, 0x02]));
sym.writeUInt32LE((0xa1ff << 16) >>> 0, sc + 38);
const sr = z.readZip(sym);
ok(sr.skipped === 1 && sr.entries.length === 1 && sr.entries[0].name === 'ok.txt', 'sembolik bağ girdisi atlanır, diğerleri çıkar');

// bilinmeyen yöntem
const meth = Buffer.from(buf); meth.writeUInt16LE(99, cd + 10);
ok(throws(() => z.readZip(meth)) === 'zip-method', 'desteklenmeyen sıkıştırma yöntemi reddedilir');

if (failed) { console.error(`${failed} denetim BAŞARISIZ`); process.exit(1); }
console.log('Zip testleri geçti');
