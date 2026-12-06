// Electron dosya düzeni testi: giriş dosyaları (main, preload) kökte, modüller electron/<konu>/ altında; paketleme listesi hepsini kapsar.
// Neden: eskiden modüller kökte düzdü ve package.json "files" listesine elle eklenirdi; 8 modül unutulmuştu (kurulu pakette eksik kalırdı).
// Denetler: (a) kökte electron-main/preload dışında electron-*.cjs yok; (b) her göreli require çözülür; (c) "files" electron/**/*.cjs ve girişleri içerir
// (başka electron girişi tek tek yazılmamış); (d) electron/ altında yalnız .cjs; (e) modüller konu klasörlerinde (düz dosya yok).
// Çalıştırma: node scripts/tests/electron-layout.test.cjs
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const ENTRIES = ['electron-main.cjs', 'electron-preload.cjs'];
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

const walk = (dir) => fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]));
const modules = walk('electron');

const strays = fs.readdirSync(ROOT).filter((f) => /^electron-.*\.cjs$/.test(f) && !ENTRIES.includes(f));
ok(strays.length === 0, 'kökte giriş dosyaları dışında electron-*.cjs yok', strays.join(', '));
ok(ENTRIES.every((f) => fs.existsSync(path.join(ROOT, f))), 'electron-main.cjs ve electron-preload.cjs kökte');
ok(modules.length > 0 && modules.every((f) => f.endsWith('.cjs')), 'electron/ altında yalnız .cjs modülleri', modules.filter((f) => !f.endsWith('.cjs')).join(', '));
ok(modules.every((f) => f.split('/').length >= 3), 'her modül bir konu klasöründe (electron/<konu>/<ad>.cjs)', modules.filter((f) => f.split('/').length < 3).join(', '));

// göreli require'lar çözülür (tembel yüklenenler dahil: statik tarama)
const broken = [];
for (const f of [...modules, ...ENTRIES]) {
  const text = fs.readFileSync(path.join(ROOT, f), 'utf8');
  for (const m of text.matchAll(/require\((['"])(\.{1,2}\/[^'"]+)\1\)/g)) {
    const target = path.resolve(path.dirname(path.join(ROOT, f)), m[2]);
    if (![target, target + '.js', target + '.cjs', target + '.json'].some((t) => fs.existsSync(t) && fs.statSync(t).isFile())) broken.push(`${f} → ${m[2]}`);
  }
}
ok(broken.length === 0, 'tüm göreli require yolları çözülüyor', broken.join('; '));

// paketleme: "files" girişleri ve glob
const files = require(path.join(ROOT, 'package.json')).build.files;
ok(files.includes('electron/**/*.cjs'), 'build.files electron/**/*.cjs içerir (yeni modül unutulamaz)');
ok(ENTRIES.every((f) => files.includes(f)), 'build.files giriş dosyalarını içerir');
const single = files.filter((x) => /^electron\/.+\.cjs$/.test(x) && !x.includes('*'));
ok(single.length === 0, 'build.files içinde tek tek yazılmış electron modülü yok (glob yeterli)', single.join(', '));
// glob kapsamı: electron/**/*.cjs her modülü eşler (** + tek seviye)
const globRe = /^electron\/(?:.+\/)?[^/]+\.cjs$/;
ok(modules.every((f) => globRe.test(f)), 'glob tüm modülleri kapsıyor');

// dış dünya: modülün göreli kaynak (package.json) okuması yeni konumda doğru
const gh = fs.readFileSync(path.join(ROOT, 'electron/git/github.cjs'), 'utf8');
ok(gh.includes("require('../../package.json')") && fs.existsSync(path.join(ROOT, 'package.json')), 'github.cjs package.json yolu iki seviye yukarı');

console.log(fails ? `${fails} test başarısız` : 'tüm testler geçti');
