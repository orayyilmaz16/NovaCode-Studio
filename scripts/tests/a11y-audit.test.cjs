// scripts/lib/a11y-rules.cjs saf mantığı: renk ayrıştırma, kontrast (WCAG referans değerleri), odak sırası, RTL, özet ve çıkış kodu.
const R = require('../lib/a11y-rules.cjs');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };
const near = (a, b, e = 0.01) => Math.abs(a - b) <= e;

// --- renk ---
ok(JSON.stringify(R.parseColor('#fff')) === '{"r":255,"g":255,"b":255,"a":1}', '#fff ayrıştırılır');
ok(R.parseColor('#00000080').a > 0.49 && R.parseColor('#00000080').a < 0.51, '#rrggbbaa alfa');
ok(R.parseColor('rgb(10, 20, 30)').g === 20, 'rgb(virgüllü)');
ok(R.parseColor('rgb(10 20 30 / 50%)').a === 0.5, 'rgb(boşluklu / yüzde alfa)');
ok(R.parseColor('rgba(255,0,0,.25)').a === 0.25, 'rgba(.25)');
ok(R.parseColor('transparent').a === 0, 'transparent');
ok(R.parseColor('oklch(0.5 0.1 200)') === null && R.parseColor(null) === null && R.parseColor('rgb(1,2)') === null, 'anlaşılmayan/eksik değer null');
ok(R.parseColor('rgb(300,-5,0)').r === 255 && R.parseColor('rgb(300,-5,0)').g === 0, 'aralık dışı kanal kırpılır');

// --- kontrast: WCAG referansları ---
const W = { r: 255, g: 255, b: 255, a: 1 }; const K = { r: 0, g: 0, b: 0, a: 1 };
ok(near(R.contrastRatio(W, K), 21, 0.001), 'siyah/beyaz 21:1');
ok(near(R.contrastRatio(W, W), 1, 0.001), 'aynı renk 1:1');
ok(near(R.contrastRatio(R.parseColor('#767676'), W), 4.54, 0.02), '#767676/beyaz ~4.54 (AA sınırı)');
ok(near(R.contrastRatio(R.parseColor('#777777'), W), 4.48, 0.02), '#777/beyaz ~4.48 (AA altı)');
ok(R.contrastRatio(R.parseColor('#abc'), K) === R.contrastRatio(K, R.parseColor('#abc')), 'oran simetrik');
ok(R.isLargeText(24, 400) && R.isLargeText(19, 700) && !R.isLargeText(19, 400) && !R.isLargeText(13, 700), 'büyük metin tanımı');
let v = R.contrastVerdict({ fg: '#767676', bgLayers: ['#ffffff'], size: 13 });
ok(v.pass && v.need === 4.5, '#767676 beyaz üstünde AA geçer');
v = R.contrastVerdict({ fg: '#777777', bgLayers: ['#ffffff'], size: 13 });
ok(!v.pass, '#777 küçük metinde AA kalır');
v = R.contrastVerdict({ fg: '#777777', bgLayers: ['#ffffff'], size: 26 });
ok(v.pass && v.need === 3, '#777 büyük metinde AA geçer (3:1)');
v = R.contrastVerdict({ fg: 'rgba(255,255,255,0.5)', bgLayers: ['rgb(0,0,0)'], size: 13 });
ok(near(v.ratio, 5.3, 0.3) && v.pass, 'yarı saydam beyaz metin zemin üstüne bindirilir');
v = R.contrastVerdict({ fg: '#fff', bgLayers: ['rgba(0,0,0,0.5)', 'rgba(255,255,255,0.5)'], canvas: '#ffffff' });
ok(v && v.bg.a === 1, 'katmanlar sırayla bindirilir, sonuç opak');
ok(R.contrastVerdict({ fg: '#fff', bgLayers: ['oklch(1 0 0)'] }) === null, 'ayrıştırılamayan katman null');
v = R.contrastVerdict({ fg: '#ffffff', bgLayers: ['#000000'], opacity: 0.2 });
ok(!v.pass, 'opaklık düşünce kontrast düşer');

// --- odak sırası ---
const it = (id, x, y, w = 80, h = 24, vis = true) => ({ id, x, y, w, h, vis });
ok(R.focusOrderIssues([it('a', 0, 0), it('b', 100, 0), it('c', 200, 0), it('d', 0, 40)]).length === 0, 'düzgün sıra bulgusuz');
ok(R.focusOrderIssues([it('a', 0, 0), it('x', 0, 0, 0, 0)]).some((i) => i.rule === 'odak-gorunmez'), 'boyutsuz odak hedefi');
ok(R.focusOrderIssues([it('a', 0, 0), it('x', -500, 10, 40, 20)]).some((i) => i.rule === 'odak-gorunmez'), 'pencere dışı odak hedefi');
ok(R.focusOrderIssues([it('a', 0, 0), it('b', 0, 30, 80, 24, false)]).some((i) => i.rule === 'odak-gorunmez'), 'görünmez odak hedefi');
ok(R.focusOrderIssues([it('a', 0, 0), it('b', 0, 30), it('b', 0, 30), it('b', 0, 30)]).some((i) => i.rule === 'odak-takildi'), 'üç kez aynı öğe: klavye tuzağı');
ok(R.focusOrderIssues([it('a', 0, 0), it('b', 0, 500), it('a', 0, 0)]).length === 0, 'başa sarma bulgu sayılmaz');
ok(R.focusOrderIssues([it('a', 0, 0), it('b', 0, 600), it('c', 0, 100)]).some((i) => i.rule === 'odak-geri-sicrama'), 'aynı sütunda çok yukarı atlama');
ok(R.focusOrderIssues([it('a', 0, 0), it('b', 0, 700), it('c', 400, 50)]).length === 0, 'bölge değişimi (yan sütunda yukarı) bulgu değil');
ok(R.focusOrderIssues([it('a', 0, 0), it('b', 0, 600), it('c', 0, 650), it('a', 0, 0)]).length === 0 && R.focusOrderIssues([it('x', 0, 50), it('b', 0, 600), it('c', 0, 650), it('b', 0, 600), it('x', 0, 50)]).length === 0, 'önceden gezilmiş öğeye dönüş (sarma / Shift+Tab) bulgu değil');
ok(R.focusOrderIssues([it('a', 0, 700), it('b', 0, 50)], { noBackJump: true }).length === 0 && R.focusOrderIssues([it('a', 0, 700), it('b', 0, 50)]).length === 1, 'noBackJump: pencere içi sondan başa dönüş bulgu değil');
ok(R.focusOrderIssues([it('a', 800, 0), it('b', 100, 0)], { dir: 'ltr' }).some((i) => i.rule === 'odak-geri-sicrama'), 'LTR: satırda sola büyük atlama');
ok(R.focusOrderIssues([it('a', 800, 0), it('b', 100, 0)], { dir: 'rtl' }).length === 0, 'RTL: sola gitmek okuma yönü');
ok(R.focusOrderIssues([it('a', 100, 0), it('b', 800, 0)], { dir: 'rtl' }).some((i) => i.rule === 'odak-geri-sicrama'), 'RTL: satırda sağa büyük atlama ters');

// --- RTL ---
const base = { dir: 'ltr', docScrollW: 1280, docClientW: 1280, outside: [] };
ok(R.rtlIssues(base, 'tr').length === 0, 'tr temiz');
ok(R.rtlIssues({ ...base, dir: 'ltr' }, 'ar').some((i) => i.rule === 'rtl-yon-yok'), 'ar ama dir=ltr');
ok(R.rtlIssues({ ...base, dir: 'rtl' }, 'tr').some((i) => i.rule === 'rtl-yon-yanlis'), 'tr ama dir=rtl');
ok(R.rtlIssues({ ...base, dir: 'rtl', docScrollW: 1400 }, 'ar').some((i) => i.rule === 'yatay-tasma'), 'yatay taşma');
ok(R.rtlIssues({ ...base, dir: 'rtl', docScrollW: 1281 }, 'ar').length === 0, '1 px yuvarlama taşma sayılmaz');
ok(R.rtlIssues({ ...base, dir: 'rtl', sidebarX: 30, editorX: 600 }, 'ar').some((i) => i.rule === 'rtl-ters-yerlesim-degil'), 'ar: kenar çubuğu solda kalmış');
ok(R.rtlIssues({ ...base, dir: 'rtl', sidebarX: 1250, editorX: 600 }, 'ar').length === 0, 'ar: kenar çubuğu sağda (doğru)');
ok(R.rtlIssues({ ...base, outside: [{ id: 'b', side: 'sol' }] }, 'tr').some((i) => i.rule === 'ekran-disi-oge'), 'ekran dışı öğe');

// --- özet ve çıkış kodu ---
const rep = { tr: { a: [{ rule: 'adsiz-dugme' }, { rule: 'kontrast-dusuk' }] }, ar: { a: [{ rule: 'kontrast-dusuk' }] } };
const sm = R.summarize(rep);
ok(sm.errors === 1 && sm.warnings === 2 && sm.byRule['kontrast-dusuk'] === 2, 'özet: 1 hata 2 uyarı');
ok(R.exitCodeFor(sm) === 1 && R.exitCodeFor(sm, { warnOnly: true }) === 0, 'hata varsa 1, --warn-only 0');
ok(R.exitCodeFor({ errors: 0, warnings: 3 }) === 0 && R.exitCodeFor({ errors: 0, warnings: 3 }, { strict: true }) === 1, 'yalnız uyarı 0, --strict 1');
ok(R.severityOf('adsiz-dialog') === 'hata' && R.severityOf('odak-geri-sicrama') === 'uyari', 'şiddet eşlemesi');

// --- dil bağımsız değişkeni ---
ok(R.parseLangs('all').length === 8 && R.parseLangs(undefined).length === 8, 'all = 8 dil');
ok(R.parseLangs('tr, ar,tr').join() === 'tr,ar', 'liste ayrıştırılır, tekrar atılır');
let thrown = false; try { R.parseLangs('tr,xx'); } catch { thrown = true; }
ok(thrown, 'bilinmeyen dil hata verir');
// --- tema listesi ve rapor anahtarı ---
ok(R.parseThemes(undefined).join() === 'dark,light' && R.parseThemes('all').join() === 'dark,light', 'varsayılan: koyu + açık tema');
ok(R.parseThemes('light, light').join() === 'light' && R.parseThemes('dark').join() === 'dark', 'tema listesi ayrıştırılır, tekrar atılır');
let thrownT = false; try { R.parseThemes('sepia'); } catch { thrownT = true; }
ok(thrownT, 'bilinmeyen tema hata verir');
ok(R.reportKey('tr', 'dark') === 'tr' && R.reportKey('ar', 'light') === 'ar/light', 'rapor anahtarı: koyu = dil, açık = dil/light');
ok(R.severityOf('dialog-ayni-adli-dugme') === 'uyari' && R.severityOf('radio-coklu-tab-duragi') === 'hata', 'yeni kuralların şiddeti');
ok(R.summarize({ 'tr/light': { a: [{ rule: 'kontrast-dusuk' }] }, tr: { a: [] } }).warnings === 1, 'açık tema anahtarı özete girer');

console.log(fails ? `\n${fails} test BAŞARISIZ` : '\na11y-audit: hepsi geçti');
