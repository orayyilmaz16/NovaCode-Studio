// electron/app/disk-usage.cjs (PF5): sabit klasör listesi, yalnız etiket+bayt, sembolik bağ izlenmez, sınırlar.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const D = require('../../electron/app/disk-usage.cjs');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
const base = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-disk-'));
fs.mkdirSync(path.join(base, 'local-history', 'a'), { recursive: true });
fs.writeFileSync(path.join(base, 'local-history', 'a', 'x.bin'), Buffer.alloc(3000));
fs.writeFileSync(path.join(base, 'local-history', 'y.bin'), Buffer.alloc(1000));
fs.mkdirSync(path.join(base, 'extensions'));
fs.writeFileSync(path.join(base, 'extensions', 'e.json'), '{}');
fs.mkdirSync(path.join(base, 'gizli-baska-klasor'));
fs.writeFileSync(path.join(base, 'gizli-baska-klasor', 'secret.txt'), 'x'.repeat(5000));
const r = D.measure(base);
ok(r.items.map((i) => i.key).join() === 'history,extensions' && r.items[0].bytes === 4000 && r.items[0].files === 2 && r.totalBytes === 4002, 'yalnız bilinen klasörler ölçülür, boyut ve sayı doğru, büyükten küçüğe');
ok(!JSON.stringify(r).includes(base.replace(/\\/g, '\\\\')) && !JSON.stringify(r).includes('secret') && r.items.every((i) => Object.keys(i).sort().join() === 'bytes,files,key,truncated'), 'yol ve dosya adı dönmez');
try { fs.symlinkSync(os.tmpdir(), path.join(base, 'local-history', 'link'), 'junction'); ok(D.measure(base).items[0].files === 2, 'sembolik bağ/bağlantı izlenmez'); } catch { ok(true, 'sembolik bağ oluşturulamadı (atlandı)'); }
ok(D.measure(null).items.length === 0 && D.measure('').totalBytes === 0 && D.measure(path.join(base, 'yok')).items.length === 0, 'geçersiz/yok girdide boş sonuç');
const big = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-disk2-'));
for (let i = 0; i < 30; i++) fs.writeFileSync(path.join(big, 'f' + i), 'x');
const cap = D.measureDir(big);
ok(cap.files === 30 && !cap.truncated && D.MAX_FILES >= 1000, 'sınır ayarı makul, küçük klasör kesilmez');
const sh = fs.readFileSync(path.join(__dirname, '../../electron/app/shell-ipc.cjs'), 'utf8');
ok(/app:diskUsage[\s\S]{0,200}fromMain\(e\)/.test(sh), 'IPC yalnız ana pencereden');
fs.rmSync(base, { recursive: true, force: true }); fs.rmSync(big, { recursive: true, force: true });
console.log(`disk-usage: ${n} denetim geçti`);
