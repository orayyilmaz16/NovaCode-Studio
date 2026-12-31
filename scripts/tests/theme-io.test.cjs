// Tema dışa/içe aktarma (src/services/themeIo.ts + palettes.ts özel tema deposu + ThemeIo.tsx): doğrulama, kontrast, güvenli red, arayüz bağı.
// Çalıştırma: node scripts/tests/theme-io.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const T = await vite.ssrLoadModule('/src/services/themeIo.ts');
    const P = await vite.ssrLoadModule('/src/services/palettes.ts');
    // Renk matematiği
    ok(Math.abs(T.contrastRatio('#000000', '#ffffff') - 21) < 0.01 && T.contrastRatio('#777777', '#777777') === 1, 'kontrast: siyah/beyaz 21, aynı renk 1');
    ok(T.luminance('#ffffff') > T.luminance('#808080') && T.luminance('000000') === 0, 'parlaklık sırası; # olmadan da okunur');
    // Dışa aktarma -> içe aktarma gidiş dönüş (yerleşik her tema geçerli olmalı)
    for (const [id, p] of Object.entries(P.PALETTES)) {
      const r = T.parseTheme(T.exportTheme(id, p));
      if (!r.ok || JSON.stringify(r.palette) !== JSON.stringify(p)) ok(false, `gidiş dönüş: ${id}`, JSON.stringify(r));
    }
    ok(true, `gidiş dönüş: ${Object.keys(P.PALETTES).length} yerleşik tema dışa aktarılıp geri okunur ve aynıdır`);
    ok(T.parseTheme(T.exportTheme('x', T.AUTO_SEEDS.dark)).ok && T.parseTheme(T.exportTheme('x', T.AUTO_SEEDS.light)).ok, 'otomatik koyu/açık tohumlar geçerli');
    const exp = JSON.parse(T.exportTheme('  Benim  Tema  ', P.PALETTES.midnight));
    ok(exp.app === 'novacode-studio' && exp.kind === 'theme' && exp.version === 1 && exp.name === 'Benim  Tema' && Object.keys(exp).sort().join() === 'app,kind,name,palette,version', 'dışa aktarılan biçim: yalnız bilinen alanlar');
    ok(T.themeFileName('Gece Mavisi!') === 'nova-theme-gece-mavisi.json' && T.themeFileName('???') === 'nova-theme-custom.json' && T.themeFileName('../../x') === 'nova-theme-x.json', 'dosya adı: ASCII slug, yol ayracı yok');
    ok(T.currentSeed('forest', 'dark', null) === P.PALETTES.forest && T.currentSeed('auto', 'light', null) === T.AUTO_SEEDS.light && T.currentSeed('custom', 'dark', null) === T.AUTO_SEEDS.dark, 'currentSeed: seçili palet, yoksa otomatik');

    // Kötü girdi güvenle reddedilir
    const good = () => JSON.parse(T.exportTheme('t', P.PALETTES.midnight));
    const bad = (o) => T.parseTheme(typeof o === 'string' ? o : JSON.stringify(o));
    ok(bad('{bozuk').error === 'json' && bad('').error === 'json' && bad('null').error === 'json' && bad('[1]').error === 'json' && bad('"x"').error === 'json', 'bozuk/boş/dizi/dize JSON reddedilir (json)');
    ok(bad('x'.repeat(T.THEME_MAX_BYTES + 1)).error === 'size', 'boyut sınırı aşılınca reddedilir (size)');
    ok(bad({ ...good(), kind: 'settings' }).error === 'kind' && bad({ ...good(), app: 'baska' }).error === 'kind' && bad({ name: 'x', palette: good().palette }).error === 'kind', 'başka tür/uygulama reddedilir (kind)');
    ok(bad({ ...good(), name: '' }).error === 'name' && bad({ ...good(), name: 5 }).error === 'name' && bad({ ...good(), name: '\u0001\u0002' }).error === 'name', 'ad yok/boş/tür dışı/yalnız denetim karakteri reddedilir (name)');
    ok(bad({ ...good(), name: 'a'.repeat(80) }).name.length === T.THEME_NAME_MAX, 'uzun ad kırpılır');
    const withPal = (patch) => { const g = good(); g.palette = { ...g.palette, ...patch }; return g; };
    for (const v of ['red', '#fff', '#12345', '#1234567', 'rgb(1,2,3)', '#gg0000', 5, null, '#12 456', 'url(x)', '#000000;x']) {
      if (bad(withPal({ editor: v })).error !== 'color') ok(false, `renk biçimi reddedilmeli: ${JSON.stringify(v)}`);
    }
    ok(true, 'renk biçimi: yalnız #rrggbb (adlı renk, kısa, uzun, rgb(), geçersiz hex, enjeksiyon denemesi reddedilir)');
    ok(bad(withPal({ tokens: { ...good().palette.tokens, keyword: 'xyz' } })).error === 'color' && bad(withPal({ tokens: { comment: 'aaaaaa' } })).error === 'color' && bad(withPal({ tokens: null })).error === 'color', 'sözdizimi renkleri: eksik ya da geçersiz reddedilir');
    ok(bad(withPal({ mode: 'sepia' })).error === 'mode' && bad(withPal({ mode: undefined })).error === 'mode', 'mod dark/light dışı reddedilir (mode)');
    ok(bad(withPal({ mode: 'light' })).error === 'mode', 'koyu zeminli temada mod light ise reddedilir (yön tutarsız)');
    const low = bad(withPal({ fg: '#161e30' })); // editör #0f1626'ya çok yakın metin rengi
    ok(low.error === 'contrast' && low.ratio < 4.5, 'metin/zemin kontrastı 4.5 altı reddedilir (contrast)', JSON.stringify(low));
    ok(bad(withPal({ fg: '#ffffff', editor: '#ffffff', mode: 'dark' })).error === 'mode', 'metin zeminle aynıysa reddedilir');
    // Fazladan/zararlı alanlar
    const extra = good();
    extra.palette.constructor = 'x'; extra.palette.evil = '<script>'; extra.proto = 1;
    const rr = bad(JSON.parse(JSON.stringify(extra).replace('"proto"', '"__proto__"')));
    ok(rr.ok && !('evil' in rr.palette) && Object.keys(rr.palette).sort().join() === 'accent,editor,fg,mode,side,tokens' && ({}).evil === undefined && ({}).proto === undefined, 'bilinmeyen alanlar atılır, prototip kirlenmez');
    const w = bad(withPal({ tokens: { ...good().palette.tokens, comment: '0f1626' } }));
    ok(w.ok && w.warnings.weakTokens.join() === 'comment', 'zemin renginde sözdizimi rengi: uyarı (ölümcül değil)');
    ok(bad(withPal({ accent: '#0f1626' })).warnings.weakAccent === true, 'vurgu zemin renginde: uyarı');
    ok(bad(withPal({ editor: '#0F1626', accent: '#5AA2FF' })).palette.editor === '#0f1626', 'renkler küçük harfe normalleştirilir');
    ok(bad('\uFEFF' + JSON.stringify(good())).ok, 'BOM kabul edilir');

    // Özel tema deposu (localStorage yok: bellek içi; sıkı doğrulama)
    ok(P.validatePaletteSeed(null) === null && P.validatePaletteSeed({ mode: 'dark' }) === null && P.validatePaletteSeed(P.PALETTES.mist) !== null, 'validatePaletteSeed');
    ok(P.getPalette('custom') === null && P.getPalette('constructor') === null && P.getPalette('__proto__') === null && P.getPalette(5) === null, 'getPalette: özel tema yokken null; prototip adları palet değil');
    let notified = 0;
    const off = P.subscribeCustomPalette(() => notified++);
    const v0 = P.getCustomPaletteVersion();
    P.setCustomPalette(P.PALETTES.mint);
    ok(P.getPalette('custom').editor === P.PALETTES.mint.editor && notified === 1 && P.getCustomPaletteVersion() === v0 + 1, 'setCustomPalette: kaydeder, abonelere ve sürüme yansır');
    ok(P.setCustomPalette({ mode: 'dark', editor: 'kırmızı' }) === false && P.getPalette('custom').editor === P.PALETTES.mint.editor, 'geçersiz özel tema kaydedilmez (mevcut yuva içeriği korunur)');
    P.setCustomPalette(null); off();
    let defined = [];
    P.setCustomPalette(P.PALETTES.rose);
    P.definePaletteThemes({ editor: { defineTheme: (n) => defined.push(n) } });
    ok(defined.includes('nova-custom') && defined.includes('nova-midnight'), 'Monaco: özel tema nova-custom adıyla tanımlanır');
    defined = [];
    P.setCustomPalette(P.PALETTES.ink);
    ok(defined.join() === 'nova-custom', 'Monaco: açık editörde özel tema canlı yeniden tanımlanır');
    P.setCustomPalette(null);

    // Arayüz ve bağlar
    const ui = rd('src/components/ThemeIo.tsx');
    ok(/parseTheme\(await f\.text\(\)\)/.test(ui) && /f\.size > THEME_MAX_BYTES/.test(ui) && /setCustomPalette\(cand\.palette, slot, cand\.name\)/.test(ui) && /set\('colorTheme', slot\)/.test(ui), 'ThemeIo: boyut ön denetimi, doğrulama, uygulama yalnız onay düğmesiyle');
    ok(!/setCustomPalette|set\('colorTheme'/.test(ui.slice(ui.indexOf('const onFile'), ui.indexOf('const apply'))), 'ThemeIo: dosya okunurken (önizleme) uygulamaya dokunulmaz');
    ok(/role="img"/.test(ui) && /aria-label=\{label\}/.test(ui) && /aria-live="polite"/.test(ui) && !/role="alert"/.test(ui), 'ThemeIo: önizleme erişilebilir adlı, ileti polite');
    ok(!/fetch\(|XMLHttpRequest|electronAPI/.test(ui + rd('src/services/themeIo.ts')), 'KVKK: tema dosyası ağa/ana sürece gitmez');
    ok(/<ThemeIo \/>/.test(rd('src/components/SettingsPage.tsx')) && /current\.id === 'appearance' && <><ThemeIo \/><ThemeGallery/.test(rd('src/components/SettingsPage.tsx')), 'Ayarlar > Görünüm sayfasında');
    ok(/"value": "custom", "labelKey": "pal_custom"/.test(rd('src/services/settingsSchema.json')) && /isCustomSlot\(o\.value\) \|\| getPalette\(String\(o\.value\)\)/.test(rd('src/components/SettingsPage.tsx')), 'özel tema seçeneği şemada, yalnız içe aktarılmışsa listelenir');
    ok(/customVer/.test(rd('src/services/SettingsContext.tsx')) && /subscribeCustomPalette/.test(rd('src/services/SettingsContext.tsx')), 'SettingsContext özel tema değişince görünümü yeniden uygular');
    const dict = rd('src/i18n/uiTextAiChat.ts');
    ok(['thIoTitle', 'thIoDesc', 'thExport', 'thImport', 'thExported', 'thErrJson', 'thErrKind', 'thErrSize', 'thErrName', 'thErrColor', 'thErrMode', 'thErrContrast', 'thPreview', 'thPreviewLabel', 'thWarnWeak', 'thApply', 'thApplied'].every((k) => new RegExp(`\\b${k}: \\{`).test(dict)) && /pal_custom: \{\s+tr:/.test(rd('src/i18n/uiTextTheme.ts') + rd('src/i18n/uiTextThemeOpts.ts')), 'tema metinleri 8 dilli sözlükte (pal_custom, diğer pal_* gibi uiTextTheme.ts içinde)');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} hata` : '\ntheme-io testleri geçti');
})();
