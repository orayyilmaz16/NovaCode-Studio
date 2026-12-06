// Yerel çökme günlüğü testi (electron/app/crashlog.cjs): temizleme (KVKK), saklama sınırları, oturum başına rapor limiti, bozuk dosya.
// Çalıştırma: node scripts/tests/crashlog.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const c = require('../../electron/app/crashlog.cjs');

let fails = 0;
const ok = (cond, msg) => { if (!cond) { fails++; process.exitCode = 1; } console.log(cond ? 'ok  ' : 'FAIL', msg); };
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'nova-crash-'));

// --- temizleme ---
const win = c.sanitize('ENOENT C:\\Users\\ayse\\Projeler\\gizli\\a.txt açılamadı');
ok(!/ayse|Projeler|gizli/.test(win) && win.includes('a.txt'), 'Windows yolu yalnız dosya adına iner: ' + win);
const nix = c.sanitize('hata /home/veli/is/proje/main.js:10');
ok(!/veli|proje/.test(nix) && nix.includes('main.js'), 'POSIX yolu yalnız dosya adına iner: ' + nix);
ok(c.sanitize('yaz: kisi@ornek.com').includes('<email>') && !c.sanitize('kisi@ornek.com').includes('ornek'), 'e-posta silinir');
ok(c.sanitize('GET https://api.x.io/v1/a?token=SIR123&u=1') === 'GET https://api.x.io/v1/a', 'URL sorgusu silinir');
ok(c.sanitize('token ' + 'a'.repeat(40)).includes('<redacted>'), 'uzun belirteç benzeri değer silinir');
ok(c.sanitize('x'.repeat(1000)).length <= 301, 'ileti kırpılır');
ok(c.sanitize(null) === '' && c.sanitize(undefined) === '', 'null/undefined güvenli');
ok(c.sanitizeStack(Array.from({ length: 40 }, (_, i) => 'at f' + i).join('\n')).split('\n').length === c.MAX_STACK_LINES || c.sanitizeStack(Array.from({ length: 40 }, (_, i) => 'at f' + i).join('\n')).split('\n').length === 12, 'yığın 12 satıra iner');

// --- kayıt ve saklama ---
const dir = tmp();
const log = c.create({ dir, version: '9.9.9', platform: 'win32' });
log.record('main-exception', new TypeError('boom'));
const l1 = log.list();
ok(l1.length === 1 && l1[0].kind === 'main-exception' && l1[0].v === '9.9.9' && l1[0].name === 'TypeError', 'kayıt yazılır ve okunur');
log.record('geçersiz-tür', new Error('x'));
ok(log.list()[0].kind === 'main-exception', 'bilinmeyen tür main-exception olur');
for (let i = 0; i < 50; i++) log.record('render-gone', { reason: 'crashed', exitCode: i });
ok(log.list().length <= c.MAX_ENTRIES, 'en çok ' + c.MAX_ENTRIES + ' kayıt tutulur');
const old = c.prune([{ t: new Date(Date.now() - 31 * 864e5).toISOString(), kind: 'main-exception', v: '', os: '', name: 'E', msg: 'eski' }, { t: new Date().toISOString(), kind: 'main-exception', v: '', os: '', name: 'E', msg: 'yeni' }]);
ok(old.length === 1 && old[0].msg === 'yeni', '30 günden eski kayıt düşer');
const big = c.prune(Array.from({ length: 30 }, (_, i) => ({ t: new Date(Date.now() - i).toISOString(), kind: 'main-exception', v: '', os: '', name: 'E', msg: 'm', stack: 'y'.repeat(9000) })));
ok(Buffer.byteLength(JSON.stringify(big)) <= c.MAX_BYTES && big.length >= 1, 'boyut sınırı (100 KB) aşılmaz');

// --- arayüz rapor limiti ---
const d2 = tmp();
const l2 = c.create({ dir: d2, version: '1', platform: 'linux' });
let accepted = 0;
for (let i = 0; i < 100; i++) if (l2.report('renderer-error', { message: 'e' + i })) accepted++;
ok(accepted === c.RENDERER_REPORTS_PER_SESSION, 'arayüz raporu oturum başına ' + c.RENDERER_REPORTS_PER_SESSION + ' ile sınırlı (' + accepted + ')');

// --- metin, silme, bozuk dosya ---
ok(log.text().includes('v9.9.9') && l2.text().includes('renderer-error'), 'dışa aktarım metni kayıtları içerir');
log.clear();
ok(log.list().length === 0 && log.text() === '' && !fs.existsSync(log.file), 'clear dosyayı siler');
fs.writeFileSync(path.join(dir, 'crash-log.json'), '{bozuk');
ok(Array.isArray(log.list()) && log.list().length === 0, 'bozuk dosya hata vermez');
const ro = c.create({ dir: path.join(dir, 'crash-log.json', 'olmayan'), version: '1', platform: 'x' });
let threw = false; try { ro.record('main-exception', new Error('x')); } catch { threw = true; }
ok(!threw, 'yazılamayan konumda kayıt hata fırlatmaz (günlük ikinci hata üretmez)');

// --- beklenen çıkışlar çökme sayılmaz ---
ok(c.isExpectedExit('child-gone', { reason: 'crashed', exitCode: 143 }), 'SIGTERM (143) ile düşen alt süreç çökme değil');
ok(c.isExpectedExit('render-gone', { reason: 'killed', exitCode: 1 }) && c.isExpectedExit('render-gone', { reason: 'clean-exit', exitCode: 0 }), 'killed ve clean-exit çökme değil');
ok(c.isExpectedExit('child-gone', { reason: 'crashed', exitCode: 137 }) && c.isExpectedExit('child-gone', { reason: 'crashed', exitCode: 130 }), 'SIGKILL/SIGINT çıkış kodları çökme değil');
ok(!c.isExpectedExit('render-gone', { reason: 'crashed', exitCode: 11 }) && !c.isExpectedExit('render-gone', { reason: 'oom', exitCode: 0 }), 'gerçek çökme ve OOM kaydedilir');
ok(!c.isExpectedExit('main-exception', { exitCode: 143 }), 'ana süreç istisnası bu filtreye takılmaz');
const d3 = tmp();
const l3 = c.create({ dir: d3, version: '1', platform: 'win32' });
l3.record('child-gone', { reason: 'crashed', exitCode: 143, type: 'GPU' });
ok(l3.list().length === 0, 'dışarıdan sonlandırılan süreç günlüğe yazılmaz');
l3.record('render-gone', { reason: 'crashed', exitCode: 11 });
ok(l3.list().length === 1, 'gerçek render çökmesi yazılır');

console.log(fails ? `${fails} test başarısız` : 'tüm testler geçti');
