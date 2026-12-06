// Yerel performans izleme testi (electron/app/perf.cjs): işaret, süre, kapalıyken yazmama, atomik yazım, sınır.
// Çalıştırma: node scripts/tests/perf.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const perf = require('../../electron/app/perf.cjs');

let fails = 0;
const ok = (cond, msg) => { if (!cond) { fails++; process.exitCode = 1; } console.log(cond ? 'ok  ' : 'FAIL', msg); };
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-perf-'));

let clock = 0;
const now = () => clock;
const file = path.join(dir, 'sub', 'perf.json');
const p = perf.create({ enabled: true, file, version: '1.2.3', platform: 'win32', now });
clock = 10; p.mark('a');
clock = 55.55; p.mark('b');
ok(perf.between(p.report(), 'a', 'b') === 45.6 || perf.between(p.report(), 'a', 'b') === 45.5, 'iki işaret arası süre');
ok(perf.between(p.report(), 'a', 'yok') === null, 'eksik işaret null');

clock = 100; const v = p.measure('is', () => { clock = 130; return 42; });
ok(v === 42 && p.report().spans[0].ms === 30, 'measure değeri döndürür ve süreyi yazar');
let threw = false;
try { p.measure('hata', () => { clock = 140; throw new Error('x'); }); } catch { threw = true; }
ok(threw && p.report().spans.length === 2, 'measure hatayı yeniden fırlatır, süre yine kaydedilir');

ok(p.flush() === true && fs.existsSync(file), 'açıkken rapor yazılır (klasör oluşur)');
const disk = JSON.parse(fs.readFileSync(file, 'utf8'));
ok(disk.version === '1.2.3' && disk.marks.length === 2 && !JSON.stringify(disk).includes(os.homedir()), 'rapor yalnız ad+süre içerir, yol içermez');
ok(fs.readdirSync(path.dirname(file)).every((f) => !f.endsWith('.tmp')), 'geçici dosya kalmaz');

const off = perf.create({ enabled: false, file: path.join(dir, 'off.json') });
off.mark('x');
ok(off.flush() === false && !fs.existsSync(path.join(dir, 'off.json')), 'kapalıyken dosya yazılmaz');

const many = perf.create({ enabled: false });
for (let i = 0; i < perf.MAX_MARKS + 50; i++) many.mark('m' + i);
ok(many.report().marks.length === perf.MAX_MARKS, 'işaret sayısı sınırlı');
ok(perf.create({ enabled: true, file: path.join(dir, 'x', '\0bad') }).flush() === false, 'yazılamayan yol sessizce atlanır');

fs.rmSync(dir, { recursive: true, force: true });
console.log(fails ? `\n${fails} test başarısız` : '\nTüm perf testleri geçti');
