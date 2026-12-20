// Kod → aksiyon kapsamı: electron/ altındaki her .cjs modülü en az bir aksiyonun `watches` ön yazısında olmalı (yeni modül belgesiz kalmasın).
// Kod tuvali (docs/brain/KOD.canvas) bu alandan üretilir; kapsam boşluğu tuvalde ve KOD-HARITASI'nda görünmez olurdu.
// Çalıştırma: node scripts/tests/watch-coverage.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');
const walk = (d) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));

const watches = fs.readdirSync(path.join(ROOT, 'docs/brain/actions')).filter((f) => f.endsWith('.md')).flatMap((f) => {
  const m = /^watches: \[(.*)\]/m.exec(fs.readFileSync(path.join(ROOT, 'docs/brain/actions', f), 'utf8'));
  return m ? m[1].split(',').map((s) => s.trim()).filter(Boolean) : [];
});
const watched = (f) => watches.some((w) => w === f || (w.endsWith('/') && f.startsWith(w)));

const mods = walk('electron').filter((f) => f.endsWith('.cjs'));
const missing = mods.filter((f) => !watched(f));
ok(mods.length > 40, `electron modülleri bulundu (${mods.length})`);
ok(missing.length === 0, 'her electron modülü bir aksiyonun watches alanında', missing.join(', '));
for (const f of ['electron-main.cjs', 'electron-preload.cjs']) ok(watched(f), `${f} izleniyor`);
// izlenen yol gerçekten var mı (silinen/taşınan dosya bayat kayıt bırakmasın)
const stale = [...new Set(watches)].filter((w) => !fs.existsSync(path.join(ROOT, w)));
ok(stale.length === 0, 'watches kayıtlarının hepsi var olan yola işaret eder', stale.join(', '));
console.log(fails ? `\n${fails} hata` : '\nwatch-coverage testleri geçti');
