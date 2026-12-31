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
// S6: eksik dosya için ipucu: aynı klasörde en çok izlenen yolu olan aksiyon önerilir
const byAction = fs.readdirSync(path.join(ROOT, 'docs/brain/actions')).filter((f) => f.endsWith('.md')).map((f) => {
  const m = /^watches: \[(.*)\]/m.exec(fs.readFileSync(path.join(ROOT, 'docs/brain/actions', f), 'utf8'));
  return [f.replace(/\.md$/, ''), m ? m[1].split(',').map((x) => x.trim()).filter(Boolean) : []];
});
const hint = (f) => {
  const dir = f.split('/').slice(0, -1).join('/') + '/';
  const best = byAction.map(([n, ws]) => [n, ws.filter((w) => w.startsWith(dir)).length]).filter(([, c]) => c > 0).sort((x, y) => y[1] - x[1])[0];
  return best ? `${f} (öneri: ${best[0]})` : f;
};

const mods = walk('electron').filter((f) => f.endsWith('.cjs'));
const missing = mods.filter((f) => !watched(f));
ok(mods.length > 40, `electron modülleri bulundu (${mods.length})`);
ok(missing.length === 0, 'her electron modülü bir aksiyonun watches alanında', missing.map(hint).join(', '));
for (const f of ['electron-main.cjs', 'electron-preload.cjs']) ok(watched(f), `${f} izleniyor`);
// izlenen yol gerçekten var mı (silinen/taşınan dosya bayat kayıt bırakmasın)
// src/ tarafı da aynı kuralla: her .ts/.tsx (tip bildirimi ve test hariç) bir aksiyonda izlenir (KOD.canvas ve doc-sync sahipliği buna dayanır)
const srcFiles = walk('src').filter((f) => /\.(ts|tsx)$/.test(f) && !/\.d\.ts$/.test(f) && !/\.test\./.test(f));
const srcMissing = srcFiles.filter((f) => !watched(f));
ok(srcFiles.length > 150, `src dosyaları bulundu (${srcFiles.length})`);
ok(srcMissing.length === 0, 'her src dosyası bir aksiyonun watches alanında', srcMissing.slice(0, 8).map(hint).join(', ') + (srcMissing.length > 8 ? ` … (+${srcMissing.length - 8})` : ''));
const stale = [...new Set(watches)].filter((w) => !fs.existsSync(path.join(ROOT, w)));
ok(stale.length === 0, 'watches kayıtlarının hepsi var olan yola işaret eder', stale.join(', '));
console.log(fails ? `\n${fails} hata` : '\nwatch-coverage testleri geçti');
