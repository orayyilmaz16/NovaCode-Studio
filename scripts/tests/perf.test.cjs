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

// ---- require süre izleyicisi ----
{
  const fakeDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-req-'));
  fs.writeFileSync(path.join(fakeDir, 'inner.cjs'), 'module.exports = 1;');
  fs.writeFileSync(path.join(fakeDir, 'outer.cjs'), "require('./inner.cjs'); module.exports = 2;");
  const Module = require('module');
  const orig = Module.prototype.require;
  let c = 0; const tick = () => (c += 10);
  const tr = perf.create({ enabled: true, now: tick });
  const stop = tr.trackRequires(Module, 1);
  require(path.join(fakeDir, 'outer.cjs'));
  stop();
  const names = tr.report().spans.map((x) => x.name);
  ok(names.includes('load:outer.cjs') && names.includes('load:inner.cjs'), 'ağır require yalnız dosya adıyla `load:` aralığı olur');
  ok(!tr.report().spans.some((x) => x.name.includes(path.sep) || x.name.includes(fakeDir)), 'aralık adında tam yol (kullanıcı adı) yok');
  ok(Module.prototype.require === orig, 'izleyici durunca require geri yüklenir');
  const off = perf.create({ enabled: false });
  ok(off.trackRequires(Module)() === undefined && Module.prototype.require === orig, 'kapalıyken require\'a dokunulmaz');
  fs.rmSync(fakeDir, { recursive: true, force: true });
}

// ---- açılış geçmişi ----
{
  const rep = { version: '9.9.9', marks: [{ name: 'ready-to-show', t: 800.04 }, { name: 'did-finish-load', t: 510 }, { name: 'deferred-core-loaded', t: 300 }, { name: 'deferred-modules-done', t: 320 }, { name: 'first-contentful-paint', t: 450.5 }] };
  const rec = perf.toRecord(rep, { cold: false, day: '2026-12-24T10:11:12Z' });
  ok(rec.ready_ms === 800 && rec.loaded_ms === 510 && rec.deferred_ms === 20 && rec.fcp_ms === 450.5 && rec.day === '2026-12-24' && rec.v === '9.9.9', 'rapor tek satır kayda çevrilir, tarih yalnız gün');
  ok(perf.toRecord({ marks: [{ name: 'nova-interactive', t: 912.3 }] }).interactive_ms === 912.3 && perf.METRICS.includes('interactive_ms'), 'etkileşime hazır işareti kayda ms olarak girer');
  { const src = require('fs').readFileSync(require('path').join(__dirname, '..', '..', 'electron-main.cjs'), 'utf8');
    ok(/backgroundColor:\s*lastThemeBg\(\)/.test(src) && /saveThemeMode\(mode\)/.test(src) && /=== 'light' \? '#ffffff'/.test(src), 'pencere zemini son tema kipinden açılır (açık temada koyu flaş yok)'); }
  ok(!('quit_ms' in rec) && Object.keys(perf.toRecord({ marks: [] })).every((k) => ['day', 'v', 'cold'].includes(k)), 'eksik aşamalar kayda yazılmaz');
  let list = [];
  for (let i = 0; i < perf.HISTORY_MAX + 5; i++) list = perf.pushHistory(list, { day: 'd', v: '1', cold: false, ready_ms: 100 + i });
  ok(list.length === perf.HISTORY_MAX && list[0].ready_ms === 105 && list[list.length - 1].ready_ms === 100 + perf.HISTORY_MAX + 4, 'geçmiş en yeni 30 kayıtla sınırlı (eskisi düşer)');
  ok(perf.setLastQuit(list, 1.26)[list.length - 1].quit_ms === 1.3 && perf.setLastQuit([], 5).length === 0 && !('quit_ms' in perf.setLastQuit(list, -1)[0]), 'kapanış süresi son kayda işlenir, geçersiz değer yok sayılır');
  const sm = perf.summarize([{ cold: true, ready_ms: 5000 }, { ready_ms: 100 }, { ready_ms: 200 }, { ready_ms: 300 }, { ready_ms: 900, quit_ms: 2 }]);
  ok(sm.count === 5 && sm.cold === 1 && sm.metrics.ready_ms.p50 === 200 && sm.metrics.ready_ms.min === 100 && sm.metrics.ready_ms.max === 900 && sm.metrics.ready_ms.n === 4, 'özet: soğuk açılış medyana girmez; n/min/p50/max doğru');
  ok(sm.metrics.quit_ms.p95 === 2 && !sm.metrics.fcp_ms, 'özet: verisi olmayan ölçü atlanır');
  const hf = path.join(dir, 'h', 'perf-history.json');
  ok(perf.saveHistory(hf, list) && perf.loadHistory(hf).length === perf.HISTORY_MAX, 'geçmiş atomik yazılır ve okunur');
  fs.writeFileSync(hf, '{bozuk'); ok(perf.loadHistory(hf).length === 0 && perf.loadHistory(path.join(dir, 'yok.json')).length === 0, 'bozuk/yok geçmiş dosyası boş liste verir (açılış bozulmaz)');
  ok(perf.saveHistory(path.join(dir, 'x', '\0bad'), list) === false, 'yazılamayan geçmiş sessizce atlanır');
  const out = require('child_process').execFileSync(process.execPath, [path.join(__dirname, '..', 'perf-report.cjs'), '--file', path.join(dir, 'yok2.json')], { encoding: 'utf8' });
  ok(/geçmişi yok/.test(out), 'perf:report dosya yokken anlaşılır mesaj verir');
}

// ---- Geliştirme açılışı: Tailwind sınıf taraması yalnız arayüz kaynağında (otomatik algılama tüm depoyu gezip style.css'i ~3 sn geciktiriyordu) ----
{
  const css = fs.readFileSync(path.join(__dirname, '..', '..', 'src', 'style.css'), 'utf8');
  ok(/@import "tailwindcss" source\(none\);/.test(css) && /@source "\.\.\/src";/.test(css) && /@source "\.\.\/index\.html";/.test(css), 'style.css: Tailwind taraması source(none) + yalnız src ve index.html');
}

fs.rmSync(dir, { recursive: true, force: true });
console.log(fails ? `\n${fails} test başarısız` : '\nTüm perf testleri geçti');
