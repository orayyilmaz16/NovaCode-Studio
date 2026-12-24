// Özel tema yuvaları (en çok 5) + tema galerisi: src/services/palettes.ts (localStorage taklidiyle), themeIo.currentSeed, şema seçenekleri, arayüz bağları.
// Çalıştırma: node scripts/tests/theme-slots.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const store = new Map();
globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => { store.set(k, String(v)); }, removeItem: (k) => { store.delete(k); } };
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const P = await vite.ssrLoadModule('/src/services/palettes.ts');
    const T = await vite.ssrLoadModule('/src/services/themeIo.ts');
    const S = await vite.ssrLoadModule('/src/services/settings.ts');
    ok(P.CUSTOM_SLOTS.length === 5 && P.CUSTOM_SLOTS[0] === 'custom' && P.CUSTOM_SLOTS[4] === 'custom5', 'en çok 5 yuva: custom, custom2…custom5');
    ok(P.isCustomSlot('custom3') && !P.isCustomSlot('custom6') && !P.isCustomSlot('midnight') && !P.isCustomSlot('__proto__') && !P.isCustomSlot(5), 'isCustomSlot: yalnız tanımlı yuvalar');
    ok(P.listCustomSlots().every((s) => s.palette === null && s.name === '') && P.firstFreeSlot() === 'custom', 'başlangıçta hepsi boş, ilk boş yuva custom');
    const seed = (accent = '#ff8800') => ({ ...P.PALETTES.midnight, accent });
    ok(P.setCustomPalette(seed(), 'custom2', '  Turuncu  ') === true && P.getCustomPalette('custom2').accent === '#ff8800' && P.getCustomName('custom2') === 'Turuncu', 'yuvaya kaydet: tema + ad (kırpılır)');
    ok(P.getCustomPalette('custom') === null && P.getCustomPalette() === null && P.firstFreeSlot() === 'custom', 'diğer yuvalar etkilenmez');
    ok(P.getPalette('custom2') === P.getCustomPalette('custom2') && P.getPalette('custom3') === null && P.getPalette('custom9') === null, 'getPalette: yuva kimlikleri çözülür');
    ok(store.has('nova.theme.custom.2.v1') && !store.has('nova.theme.custom.v1') && JSON.parse(store.get('nova.theme.names.v1')).custom2 === 'Turuncu', 'depo anahtarları: yuva 1 eski anahtar (geriye uyum), diğerleri numaralı');
    ok(P.setCustomPalette(seed('#00ff00'), 'custom') && store.has('nova.theme.custom.v1'), 'yuva 1 eski anahtarla saklanır');
    for (const id of ['custom3', 'custom4', 'custom5']) P.setCustomPalette(seed('#123456'), id, id);
    ok(P.firstFreeSlot() === null && P.listCustomSlots().every((s) => s.palette), 'beş yuva dolunca ilk boş yuva yok');
    ok(P.setCustomPalette(seed(), 'custom6') === false && P.setCustomPalette(seed(), '../x') === false && P.setCustomPalette({ mode: 'x' }, 'custom') === false && P.getCustomPalette('custom').accent === '#00ff00', 'geçersiz yuva/tema reddedilir, mevcut içerik korunur');
    ok(P.setCustomPalette(seed('#abcdef'), 'custom2') && P.getCustomName('custom2') === 'Turuncu', 'ad verilmezse eski ad korunur');
    ok(P.setCustomPalette(seed(), 'custom4', 'x'.repeat(80)) && P.getCustomName('custom4').length === 32 && P.setCustomPalette(seed(), 'custom4', '\u0001\u0002ad') && P.getCustomName('custom4') === 'ad', 'ad 32 karakterle sınırlı, denetim karakterleri atılır');
    let notified = 0; const unsub = P.subscribeCustomPalette(() => notified++);
    const v0 = P.getCustomPaletteVersion();
    P.setCustomPalette(null, 'custom5');
    ok(P.getCustomPalette('custom5') === null && P.getCustomName('custom5') === '' && !store.has('nova.theme.custom.5.v1') && notified === 1 && P.getCustomPaletteVersion() === v0 + 1 && P.firstFreeSlot() === 'custom5', 'yuvayı boşalt: tema + ad silinir, aboneler bilgilendirilir');
    unsub();
    // bozuk depo
    store.set('nova.theme.custom.3.v1', '{bozuk'); store.set('nova.theme.names.v1', '[1,2]');
    // önbellek temizliği için modül yeniden yüklenir
    vite.moduleGraph.invalidateAll();
    const P2 = await vite.ssrLoadModule('/src/services/palettes.ts');
    ok(P2.getCustomPalette('custom3') === null && P2.getCustomName('custom2') === '', 'bozuk depo kaydı yok sayılır (tema null, ad boş)');
    store.set('nova.theme.custom.3.v1', JSON.stringify({ ...seed(), accent: 'red' }));
    vite.moduleGraph.invalidateAll();
    const P3 = await vite.ssrLoadModule('/src/services/palettes.ts');
    ok(P3.getCustomPalette('custom3') === null, 'geçersiz renkli depo kaydı doğrulamada elenir');
    // Monaco
    const defined = [];
    P.definePaletteThemes({ editor: { defineTheme: (n) => defined.push(n) } });
    ok(['nova-custom', 'nova-custom2', 'nova-custom3', 'nova-custom4'].every((n) => defined.includes(n)) && !defined.includes('nova-custom5'), 'Monaco: dolu yuvaların teması tanımlanır');
    // currentSeed
    ok(T.currentSeed('custom3', 'dark', P.getCustomPalette('custom3')) === P.getCustomPalette('custom3') && T.currentSeed('custom3', 'dark', null) === T.AUTO_SEEDS.dark && T.currentSeed('custom', 'light', null) === T.AUTO_SEEDS.light, 'currentSeed: yuva teması; yoksa otomatik');
    // Şema
    const def = S.SCHEMA.find((d) => d.id === 'colorTheme');
    ok(P.CUSTOM_SLOTS.every((id) => def.options.some((o) => o.value === id)), 'şema: colorTheme seçenekleri tüm yuvaları içerir');
    ok(S.sanitizeValue(def, 'custom4') === 'custom4' && S.sanitizeValue(def, 'custom7') === def.default, 'sanitizeValue: yuva kimliği kabul, bilinmeyen varsayılana döner');
    // Arayüz bağları
    const g = rd('src/components/ThemeGallery.tsx');
    ok(/await confirm\(t\('aipThDeleteConfirm'\)[\s\S]{0,60}danger: true/.test(g) && /await confirm\(t\('aipThOverwrite'\)/.test(g), 'galeri: silme ve üzerine yazma uygulama içi onayla');
    ok(/if \(colorTheme === id\) set\('colorTheme', 'auto'\)/.test(g), 'galeri: etkin tema silinirse varsayılana dönülür');
    ok(/useSyncExternalStore\(subscribeCustomPalette/.test(g) && /aria-label=\{`\$\{t\('aipThSave'\)\}/.test(g) && /aria-label=\{`\$\{t\('aipThDelete'\)\}/.test(g), 'galeri: yuva değişince tazelenir, düğmeler adlı');
    ok(!/dangerouslySetInnerHTML|innerHTML|role="alert"/.test(g) && !/duration-\d|transition-\[|animate-|shadow-/.test(g), 'galeri: HTML basmaz, alert yok, yeni gölge/animasyon/sabit süre yok');
    const io = rd('src/components/ThemeIo.tsx');
    ok(/firstFreeSlot\(\)/.test(io) && /setCustomPalette\(cand\.palette, slot, cand\.name\)/.test(io) && /await confirm\(t\('aipThOverwrite'\)/.test(io), 'içe aktarma: ilk boş yuva, dolu yuvaya yazmadan onay');
    const sp = rd('src/components/SettingsPage.tsx');
    ok(/isCustomSlot\(o\.value\) \|\| getPalette\(String\(o\.value\)\)/.test(sp) && /<ThemeGallery \/>/.test(sp) && /subscribeCustomPalette, getCustomPaletteVersion|getCustomPaletteVersion\)/.test(sp), 'ayarlar: palet kartları yalnız dolu yuvaları listeler, galeri bağlı');
    ok(/isCustomSlot\(id\)\) return getCustomPalette\(id\)/.test(rd('src/services/palettes.ts')), 'getPalette yuvaları çözer (SettingsContext değişmeden çalışır)');
    const U = await vite.ssrLoadModule('/src/i18n/uiTextAiPreview.ts');
    const keys = Object.keys(U.AIP_TEXT).filter((k) => k.startsWith('aipTh'));
    ok(keys.length >= 13 && keys.every((k) => ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => typeof U.AIP_TEXT[k][l] === 'string' && U.AIP_TEXT[k][l])), `galeri metinleri 8 dilde (${keys.length} anahtar)`);
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} hata` : '\ntheme-slots testleri geçti');
})();
