// Basma animasyonu koruması: `motion-press` (:active → scale 0.97) yalnız tek başına basılan öğelerde olmalı.
// İçinde başka düğme/menü barındıran kapsayıcıda olursa fareye basınca kapsayıcı küçülür, alttaki düğmeler kayar ve
// mouseup başka öğeye düşer: tıklama kaybolur (sohbet listesi işlemleri bu yüzden çalışmıyordu).
// Çalıştırma: node scripts/tests/press-guard.test.cjs
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..', 'src');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

const files = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.tsx$/.test(e.name)) files.push(p); } })(root);

const bad = [];
for (const f of files) {
  const lines = fs.readFileSync(f, 'utf8').split(/\r?\n/);
  lines.forEach((l, i) => {
    if (!/motion-press/.test(l)) return;
    // Yalnız <div|header|nav|section|ul|li|aside|footer|main ...> açılışında motion-press aranır (düğme/bağlantı/etiket serbest)
    const tag = /<(div|header|nav|section|ul|li|aside|footer|main|form)\b[^>]*motion-press/.exec(l);
    if (tag) bad.push(`${path.relative(root, f)}:${i + 1} <${tag[1]}>`);
  });
}
ok(bad.length === 0, 'motion-press kapsayıcı öğelerde kullanılmıyor', bad.join(', '));
console.log(fails ? `\n${fails} test başarısız` : '\nTüm basma koruması testleri geçti');
