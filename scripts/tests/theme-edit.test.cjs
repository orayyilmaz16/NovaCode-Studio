// Tema canlı düzenleyici çekirdeği (src/services/themeIo.ts): renk değiştirme, ortak denetim, kontrast; arayüz bağlantıları.
// Çalışma: node scripts/tests/theme-edit.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const T = await vite.ssrLoadModule('/src/services/themeIo.ts');
    const P = await vite.ssrLoadModule('/src/services/palettes.ts');
    const seed = T.AUTO_SEEDS.dark;
    const a = T.setPaletteColor(seed, 'accent', '#FF00AA');
    ok(a && a.accent === '#ff00aa' && seed.accent !== '#ff00aa', 'yüzey rengi: küçük harfe çevrilir, girdi nesnesi bozulmaz');
    const k = T.setPaletteColor(seed, 'keyword', '#AbCdEf');
    ok(k && k.tokens.keyword === 'abcdef' && k.tokens.string === seed.tokens.string && seed.tokens.keyword !== 'abcdef', 'jeton rengi: # atılır (rrggbb), diğer jetonlar korunur');
    const bad = [['accent', 'red'], ['accent', '#fff'], ['accent', '#gggggg'], ['accent', 5], ['accent', '#ff00aa; x'], ['mode', '#ffffff'], ['__proto__', '#ffffff'], ['tokens', '#ffffff'], [undefined, '#ffffff'], ['constructor', '#ffffff']];
    ok(bad.every(([key, v]) => T.setPaletteColor(seed, key, v) === null), 'geçersiz anahtar/renk (kısa hex, ad, enjeksiyon, mode, __proto__) reddedilir');
    ok(P.validatePaletteSeed(a) !== null && P.validatePaletteSeed(k) !== null, 'düzenlenmiş palet katı doğrulayıcıdan geçer (kaydedilebilir biçim)');
    ok(T.checkPalette(seed).ok === true && T.checkPalette(seed).ratio > 4.5, 'varsayılan koyu tema denetimi geçer');
    const lowFg = T.setPaletteColor(seed, 'fg', '#222222');
    const c1 = T.checkPalette(lowFg);
    ok(!c1.ok && c1.error === 'contrast' && c1.ratio < 4.5, 'metin zemine yakınsa kontrast hatası ve oran döner');
    const flipped = T.setPaletteColor(T.setPaletteColor(seed, 'editor', '#ffffff'), 'fg', '#111111');
    ok(T.checkPalette(flipped).error === 'mode', 'koyu mod etiketli palette açık zemin → mod hatası');
    const weak = T.setPaletteColor(seed, 'comment', '#202020');
    const c3 = T.checkPalette(weak);
    ok(c3.ok && c3.warnings.weakTokens.includes('comment') && !c3.warnings.weakAccent, 'zayıf jeton hata değil uyarıdır');
    ok(T.colorContrast(seed, 'fg') === T.contrastRatio(seed.fg, seed.editor) && T.colorContrast(seed, 'comment') > 1 && T.colorContrast(seed, 'editor') >= 1, 'colorContrast: fg/jeton editör zeminine, zemin yan çubuğa göre');
    // içe aktarma davranışı korunur (ortak denetime taşındı)
    const exp = T.exportTheme('deneme', seed);
    const pr = T.parseTheme(exp);
    ok(pr.ok && pr.name === 'deneme' && pr.ratio === T.checkPalette(seed).ratio, 'dışa aktar → içe aktar hâlâ geçerli ve aynı oran');
    ok(!T.parseTheme(T.exportTheme('x', lowFg)).ok && T.parseTheme(T.exportTheme('x', lowFg)).error === 'contrast', 'düşük kontrastlı tema içe aktarmada hâlâ reddedilir');
    // arayüz bağları
    const ui = fs.readFileSync(path.join(root, 'src/components/ThemeIo.tsx'), 'utf8');
    ok(/data-theme-edit/.test(ui) && /data-theme-editor/.test(ui) && /type="color"/.test(ui) && /data-theme-color=\{k\}/.test(ui), 'arayüz: Düzenle düğmesi ve renk girdileri');
    ok(/disabled=\{!!cand\.edit && \(!live \|\| !live\.ok/.test(ui) && !/role="alert"/.test(ui) && /if \(cand\.edit && \(!live \|\| !live\.ok/.test(ui), 'geçersiz paletle kaydetme hem düğmede hem işlevde engellenir');
    ok(/await confirm\(t\('aipThOverwrite'\)/.test(ui), 'dolu yuvanın üzerine yazma onaylı');
    const tx = fs.readFileSync(path.join(root, 'src/i18n/uiTextAiChat.ts'), 'utf8');
    for (const key of ['thEdit', 'thEditHint', 'thEditName', 'thcEditor', 'thcSide', 'thcFg', 'thcAccent', 'thcComment', 'thcKeyword', 'thcString', 'thcNumber', 'thcType', 'thcFn', 'thcVariable', 'thEditSave', 'thEditResetBtn']) {
      const i = tx.indexOf(`  ${key}: {`); const blk = i < 0 ? '' : tx.slice(i, tx.indexOf('\n  },', i));
      ok(['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(blk)), `${key}: 8 dil`);
    }
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\ntheme-edit testleri geçti');
})();
