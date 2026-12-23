// Gezgin sanallaştırması (FileTree.tsx): büyük ağaçta yalnız ekrandaki satırlar çizilir; klavye/odak ve girdi kutuları güvenli kalır.
// Gerçek davranış e2e'de (E2E_ONLY=bigtree, 3000 dosya); burada yapısal kurallar kaynak metinden denetlenir.
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };
const src = fs.readFileSync(path.join(__dirname, '..', '..', 'src/components/FileTree.tsx'), 'utf8');

const min = Number((/export const VIRTUAL_MIN = (\d+);/.exec(src) || [])[1]);
ok(min >= 200 && min <= 1000, `eşik makul (VIRTUAL_MIN = ${min}): küçük ağaçlar animasyonlu iç içe çizimde kalır`);
ok(/const virtual = visible\.length > VIRTUAL_MIN && !creating && !renamingId;/.test(src), 'sanallaştırma yeni öğe ve yeniden adlandırma girişinde kapanır (satır içi giriş kutusu konumu için)');
ok(/visible\.slice\(win\.start, win\.end\)\.map\(\(r\) => <div key=\{r\.node\.item\.id\}>\{rowFor\(r\.node, r\.depth\)\}<\/div>\)/.test(src), 'yalnız pencere aralığı çizilir ve satır başlığı iç içe çizimle aynı rowFor ile üretilir');
ok(/paddingTop: win\.start \* rowH/.test(src) && /paddingBottom: Math\.max\(0, visible\.length - win\.end\) \* rowH/.test(src), 'üst/alt boşluk ekran dışı satırların yerini tutar (kaydırma çubuğu gerçek uzunlukta)');
ok(/const revealRow = \(id: string\)/.test(src) && /revealRow\(focusedId\)/.test(src) && /revealRow\(activeFileId\)/.test(src), 'odaktaki ve etkin dosya satırı DOM\'da olmasa da hesaplanıp görünür kılınır');
ok(/addEventListener\('scroll', schedule, \{ passive: true \}\)/.test(src) && /requestAnimationFrame\(measure\)/.test(src) && /ResizeObserver/.test(src), 'pencere kaydırma rAF ile seyreltilir, boyut değişimini izler');
ok(/removeEventListener\('scroll', schedule\)/.test(src) && /ro\?\.disconnect\(\)/.test(src), 'dinleyiciler temizlenir');
ok((src.match(/data-row-id=\{item\.id\}/g) || []).length === 1, 'satır başlığı tek yerde tanımlı (rowFor): iç içe ve düz çizim aynı davranışı paylaşır');
if (fails) { console.error(`${fails} denetim BAŞARISIZ`); process.exit(1); }
console.log('Gezgin sanallaştırma testleri geçti');
