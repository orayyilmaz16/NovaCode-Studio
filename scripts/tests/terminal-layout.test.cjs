// Terminal bölme düzeni: 2-4 terminal, yan yana/alt alta, ayırıcı boyutlandırma, boyut hatırlama, ayırıcı bileşeni (sunucu tarafı çizim) ve bağlar.
// Çalıştırma: node scripts/tests/terminal-layout.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const near = (a, b) => Math.abs(a - b) < 1e-9;
const sum = (a) => a.reduce((x, y) => x + y, 0);

(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root: ROOT, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const store = new Map();
    globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
    const Y = await vite.ssrLoadModule('/src/services/terminalLayout.ts');

    // ---- Kurma / ekleme / kaldırma ----
    const l2 = Y.addPane(null, 'a', 'b', 'row');
    ok(l2.dir === 'row' && l2.ids.join() === 'a,b' && near(l2.sizes[0], 0.5) && near(sum(l2.sizes), 1), 'ilk bölme: iki terminal, eşit pay');
    const down = Y.addPane(null, 'a', 'b', 'col');
    ok(down.dir === 'col', 'alt alta bölme yönü saklanır');
    const l3 = Y.addPane(l2, 'a', 'c', 'col'); // varsa mevcut yön korunur
    ok(l3.dir === 'row' && l3.ids.join() === 'a,c,b' && near(sum(l3.sizes), 1) && l3.sizes.length === 3, 'üçüncü terminal etkin bölmenin hemen sonrasına eklenir, yön korunur');
    const l4 = Y.addPane(l3, 'b', 'd', 'row');
    ok(l4.ids.join() === 'a,c,b,d' && l4.sizes.length === 4, 'dördüncü terminal');
    ok(Y.addPane(l4, 'a', 'e', 'row') === l4 && Y.MAX_PANES === 4, 'en çok 4 bölme: fazlası düzeni değiştirmez');
    ok(Y.addPane(l2, 'a', 'b', 'row') === l2, 'aynı terminal iki kez eklenmez');
    ok(Y.addPane(l2, 'zzz', 'c', 'row').ids.join() === 'a,b,c', 'etkin terminal düzende değilse yeni terminal sona eklenir');
    ok(Y.canAddPane(null, 11) && !Y.canAddPane(null, 12) && Y.canAddPane(l3, 5) && !Y.canAddPane(l4, 5) && !Y.canAddPane(l2, 12), 'canAddPane: oturum (12) ve bölme (4) sınırı');
    const r3 = Y.removePane(l3, 'c');
    ok(r3.ids.join() === 'a,b' && near(sum(r3.sizes), 1), 'bölme kaldırılınca kalan boyutlar toplam 1\'e tamamlanır');
    ok(Y.removePane(l2, 'a') === null, 'tek terminal kalınca düzen kalkar (null)');
    ok(Y.removePane(l3, 'yok') === l3 && Y.removePane(null, 'a') === null, 'olmayan terminali kaldırmak düzeni değiştirmez');
    // orantı: büyük bölme küçüğü kaldırınca payını orantılı alır
    const prop = Y.removePane({ dir: 'row', ids: ['a', 'b', 'c'], sizes: [0.5, 0.3, 0.2] }, 'c');
    ok(near(prop.sizes[0], 0.5 / 0.8) && near(prop.sizes[1], 0.3 / 0.8), 'kalanlar orantılı büyür');

    // ---- Boyutlandırma ----
    const r1 = Y.resizeAt(l2, 0, 0.1);
    ok(near(r1.sizes[0], 0.6) && near(r1.sizes[1], 0.4) && near(sum(r1.sizes), 1), 'ayırıcı sınırı kaydırır, toplam sabit');
    const rmax = Y.resizeAt(l2, 0, 0.9);
    ok(near(rmax.sizes[1], Y.MIN_FRAC) && near(sum(rmax.sizes), 1), 'karşı taraf en küçük payın altına inmez (xterm en az ~10 sütun)');
    const rmin = Y.resizeAt(l2, 0, -0.9);
    ok(near(rmin.sizes[0], Y.MIN_FRAC), 'sol taraf da en küçük payın altına inmez');
    ok(Y.resizeAt(rmax, 0, 0.5) === rmax, 'sınırdayken daha fazla itme aynı nesneyi döndürür (gereksiz yeniden boyutlandırma yok)');
    ok(Y.resizeAt(l3, 5, 0.1) === l3 && Y.resizeAt(l3, -1, 0.1) === l3 && Y.resizeAt(l3, 0, NaN) === l3 && Y.resizeAt(l3, 0.5, 0.1) === l3, 'geçersiz ayırıcı sırası/değer yok sayılır');
    const mid = Y.resizeAt(l3, 1, 0.1); // yalnız komşu iki bölme etkilenir
    ok(near(mid.sizes[0], l3.sizes[0]) && near(mid.sizes[1], l3.sizes[1] + 0.1) && near(mid.sizes[2], l3.sizes[2] - 0.1), 'ortadaki ayırıcı yalnız iki komşuyu etkiler');
    const eq = Y.equalize(rmax);
    ok(eq.sizes.every((v) => near(v, 0.5)), 'eşitle');

    // ---- Konumlar ----
    const R = Y.paneRects({ dir: 'row', ids: ['a', 'b', 'c'], sizes: [0.5, 0.25, 0.25] });
    ok(R.a.x === 0 && R.a.w === 50 && R.b.x === 50 && R.b.w === 25 && R.c.x === 75 && R.a.h === 100 && R.a.y === 0, 'yan yana: x/genişlik yüzdeleri, tam yükseklik');
    const C = Y.paneRects({ dir: 'col', ids: ['a', 'b'], sizes: [0.7, 0.3] });
    ok(C.a.y === 0 && near(C.a.h, 70) && near(C.b.y, 70) && near(C.b.h, 30) && C.a.w === 100 && C.b.x === 0, 'alt alta: y/yükseklik yüzdeleri, tam genişlik');
    const D = Y.dividers({ dir: 'row', ids: ['a', 'b', 'c'], sizes: [0.5, 0.25, 0.25] });
    ok(D.length === 2 && D[0].index === 0 && near(D[0].pos, 50) && D[1].index === 1 && near(D[1].pos, 75), 'ayırıcı konumları (bölme sayısı - 1)');

    // ---- Yön değişimi ve boyut hatırlama ----
    let st = {};
    const sized = Y.resizeAt(l2, 0, 0.2);
    st = Y.rememberSizes(st, sized);
    ok(near(Y.savedSizes(st, 'row', 2)[0], 0.7) && Y.savedSizes(st, 'col', 2).every((v) => near(v, 0.5)) && Y.savedSizes(st, 'row', 3).every((v) => near(v, 1 / 3)), 'boyut yön ve bölme sayısı başına hatırlanır, yoksa eşit');
    ok(near(Y.addPane(null, 'x', 'y', 'row', st).sizes[0], 0.7), 'yeni bölme saklı boyutla açılır');
    const flipped = Y.setDir(sized, 'col', st);
    ok(flipped.dir === 'col' && flipped.sizes.every((v) => near(v, 0.5)) && flipped.ids.join() === 'a,b', 'yön değişince terminaller aynı, boyut o yön için saklıdan (yoksa eşit)');
    ok(Y.setDir(sized, 'row', st) === sized, 'aynı yön değişiklik değil');
    // saklama: ayrıştırma sağlamlığı
    const good = JSON.parse(JSON.stringify(st));
    ok(JSON.stringify(Y.parseStore(JSON.stringify(good))) === JSON.stringify(good), 'kayıt gidiş-dönüş aynı');
    ok(Object.keys(Y.parseStore('{"row:2":[0.5,0.5],"row:9":[1],"x":[1],"col:3":[1,2]}')).join() === 'row:2', 'geçersiz anahtar/uzunluk elenir');
    ok(Object.keys(Y.parseStore('{bozuk')).length === 0 && Object.keys(Y.parseStore('[1]')).length === 0 && Object.keys(Y.parseStore(null)).length === 0 && Object.keys(Y.parseStore('x'.repeat(5000))).length === 0, 'bozuk/dizi/boş/çok büyük kayıt boş sayılır');
    ok(Y.normalizeSizes([0, 1], 2).every((v) => near(v, 0.5)) && Y.normalizeSizes([1, NaN], 2).every((v) => near(v, 0.5)) && Y.normalizeSizes([1], 2).every((v) => near(v, 0.5)), 'geçersiz boyutlar eşite döner');
    const tiny = Y.normalizeSizes([0.02, 0.98], 2);
    ok(near(tiny[0], Y.MIN_FRAC) && near(sum(tiny), 1), 'diskten gelen aşırı küçük pay en küçük paya çekilir');
    Y.saveStore(st);
    ok(near(Y.loadStore()['row:2'][0], 0.7), 'localStorage: kaydet/yükle');
    store.set('nova.termSplit.v1', '{"row:2":["a","b"]}');
    ok(Object.keys(Y.loadStore()).length === 0, 'localStorage: tür hatalı kayıt yok sayılır');
    globalThis.localStorage = { getItem: () => { throw new Error('kapalı'); }, setItem: () => { throw new Error('kapalı'); } };
    ok(Object.keys(Y.loadStore()).length === 0 && (Y.saveStore({}), true), 'depolama kapalıyken hata fırlatılmaz');

    // ---- Ayırıcı bileşeni (sunucu tarafı çizim) ----
    const React = require('react');
    const { renderToString } = require('react-dom/server');
    const T = await vite.ssrLoadModule('/src/components/TerminalDividers.tsx');
    const html = renderToString(React.createElement(T.TerminalDividers, { layout: { dir: 'row', ids: ['a', 'b', 'c'], sizes: [0.5, 0.25, 0.25] }, onResize: () => {}, onEqualize: () => {} }));
    ok((html.match(/role="separator"/g) || []).length === 2, 'üç bölmede iki ayırıcı çizilir');
    ok(/aria-orientation="vertical"/.test(html) && /tabindex="0"/i.test(html) && /aria-valuenow="50"/.test(html) && /aria-valuenow="25"/.test(html), 'yan yana: dikey ayırıcı, klavye odağı, değer yüzdesi');
    ok(/aria-valuemin="15"/.test(html) && /aria-valuemax="60"/.test(html), 'değer aralığı en küçük paydan hesaplanır (15 - 60)');
    ok(/aria-label="[^"]+"/.test(html) && !/role="status"|role="alert"/.test(html), 'ayırıcının erişilebilir adı var, canlı bölge rolü yok');
    const html2 = renderToString(React.createElement(T.TerminalDividers, { layout: { dir: 'col', ids: ['a', 'b'], sizes: [0.5, 0.5] }, onResize: () => {}, onEqualize: () => {} }));
    ok(/aria-orientation="horizontal"/.test(html2) && /cursor-row-resize/.test(html2) && (html2.match(/role="separator"/g) || []).length === 1, 'alt alta: yatay ayırıcı');

    // ---- Bağlar (kaynak denetimi) ----
    const div = read('src/components/TerminalDividers.tsx');
    ok(/setPointerCapture/.test(div) && /addEventListener\('pointerup'/.test(div) && /addEventListener\('pointermove'/.test(div) && /resizeAt\(layout, i, want\)/.test(div) && /removeEventListener\('pointermove'/.test(div), 'sürükleme: yakalama + pencere düzeyinde pointermove/up (yakalama düşse de takılmaz), bırakınca tek uygulama, sınırlı önizleme, dinleyiciler temizlenir');
    ok(/ArrowLeft/.test(div) && /ArrowUp/.test(div) && /getComputedStyle\(root\.current\)\.direction === 'rtl'/.test(div), 'klavye okları (RTL\'de yatay yön ters) ile boyutlandırma');
    ok(/onDoubleClick=\{onEqualize\}/.test(div), 'çift tık eşitler');
    ok(!/transition-\[(?:left|width|height|inset)/.test(div) && !/shadow-/.test(div), 'yeni gölge/yerleşim animasyonu yok');
    const term = read('src/components/Terminal.tsx');
    ok(/<TerminalDividers layout=\{pair\}/.test(term) && /applySizes\(resizeAt\(pair, i, d\)\)/.test(term) && /saveStore\(sizeStore\.current\)/.test(term), 'Terminal.tsx ayırıcıyı bağlar ve boyutu saklar');
    ok(/tmSplitRight/.test(term) && /tmSplitDown/.test(term) && /tmAddPane/.test(term) && /tmFlip/.test(term) && /tmEqualize/.test(term), 'bölme menüsü: yan yana, alt alta, ekle, yön, eşitle');
    const pty = read('src/components/PtyView.tsx');
    ok(/insetInlineStart/.test(pty), 'bölme konumu mantıksal başlangıçtan (RTL\'de ilk bölme sağda)');
  } finally {
    await vite.close();
  }
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTerminal bölme düzeni testleri geçti');
})().catch((e) => { console.error(e); process.exitCode = 1; });
