// scripts/boot-check.cjs karar işlevi (evaluateBoot) ve exe arama testleri. Uygulama başlatılmaz.
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const B = require('../boot-check.cjs');

const ok = (c, m) => { assert.ok(c, m); console.log('ok   ' + m); };
const full = { marks: B.REQUIRED_MARKS.map((name, i) => ({ name, t: i * 10 })) };

ok(B.evaluateBoot(full, 0).ok, 'tüm aşamalar + çıkış 0 → geçer');
let v = B.evaluateBoot(null, 0);
ok(!v.ok && /ölçüm dosyası yazılmadı/.test(v.problems[0]), 'ölçüm dosyası yoksa (açılışta çöktü) kalır');
v = B.evaluateBoot({ marks: full.marks.filter((m) => m.name !== 'deferred-modules-done') }, 0);
ok(!v.ok && v.problems.some((p) => /eksik aşama: deferred-modules-done/.test(p)), 'ertelenmiş modüller yüklenmediyse kalır');
v = B.evaluateBoot(full, 1);
ok(!v.ok && v.problems.includes('çıkış kodu 1'), 'sıfır olmayan çıkış kodu kalır');
v = B.evaluateBoot(null, null, { timedOut: true });
ok(!v.ok && /zaman aşımı/.test(v.problems[0]) && !v.problems.some((p) => /çıkış kodu/.test(p)), 'zaman aşımı ayrı raporlanır (çıkış kodu tekrarlanmaz)');
v = B.evaluateBoot(full, 0, { stderr: "App threw an error during load\nError: Cannot find module './electron/x.cjs'" });
ok(!v.ok && v.problems.some((p) => /Cannot find module/.test(p)), 'stderr\'de eksik modül hatası yakalanır');
v = B.evaluateBoot(full, 0, { stderr: 'A JavaScript error occurred in the main process' });
ok(!v.ok, 'ana süreç JavaScript hatası yakalanır');
ok(B.evaluateBoot(full, 0, { stderr: '[1116:ERROR:gpu_disk_cache.cc] Gpu Cache Creation failed: -2' }).ok, 'Chromium önbellek gürültüsü hata sayılmaz');
ok(!B.evaluateBoot({ marks: 'x' }, 0).ok, 'bozuk ölçüm dosyası kalır');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-bootchk-'));
try {
  ok(B.findExe(undefined, tmp) === null, 'paket yoksa exe bulunamaz');
  const exe = path.join(tmp, 'release', 'win-unpacked', 'NovaCode Studio.exe');
  fs.mkdirSync(path.dirname(exe), { recursive: true });
  fs.writeFileSync(exe, '');
  ok(B.findExe(undefined, tmp) === exe, 'release/win-unpacked altındaki exe bulunur');
  ok(B.findExe(path.join(tmp, 'yok.exe'), tmp) === null, 'verilen yol yoksa null');
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }

// Ölçüm turu kapanışı: yük bitti ve ilk kare çizildi (ready-to-show) olmadan kapanmaz; ilk kare hiç gelmezse 15 sn tavan var.
// (Linux CI'da yazılım çizimli sanal ekranda ilk kare yüklemeden geç gelir; sabit 400 ms ready-to-show'u kaçırıyordu.)
{
  const main = fs.readFileSync(path.join(__dirname, '..', '..', 'electron-main.cjs'), 'utf8');
  ok(/exitWhenReady/.test(main) && /loadedForExit && paintedForExit/.test(main), 'ölçüm kapanışı yük + ilk kare ikisini bekler');
  ok(/NOVA_PERF_EXIT === '1'[\s\S]{0,200}setTimeout\(\(\) => app\.quit\(\), 15000\)\.unref\(\)/.test(main), 'ilk kare hiç gelmezse 15 sn tavanla kapanır (takılma yok)');
}
