// Ayarlar "Değiştirilenler" görünümü (src/services/settingsModified.ts + SettingsPage bağı).
// Çalıştırma: node scripts/tests/settings-modified.test.cjs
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
    const S = await vite.ssrLoadModule('/src/services/settingsModified.ts');
    const schema = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
    const defs = { a: 1, b: 'x', c: false };
    ok(S.modifiedIds({ a: 1, b: 'x', c: false }, defs, schema).length === 0, 'hepsi varsayılan: boş');
    ok(S.modifiedIds({ a: 2, b: 'x', c: true }, defs, schema).join() === 'a,c', 'farklı olanlar şema sırasıyla');
    ok(S.modifiedIds({ a: '1', b: 'x', c: false }, defs, schema).join() === 'a', 'tür farkı (1 ≠ "1") değişmiş sayılır (Row ile aynı sıkı karşılaştırma)');
    const key = S.modifiedKey(['a', 'c']);
    ok(key === 'a,c' && S.parseModifiedKey(key).has('c') && S.parseModifiedKey('').size === 0, 'anahtar gidiş-dönüş, boş anahtar boş küme');
    const entries = [{ id: 'a', order: 0 }, { id: 'b', order: 1 }, { id: 'c', order: 2 }];
    ok(S.keepModified(entries, new Set(['a', 'c'])).map((e) => e.id).join() === 'a,c', 'keepModified: yalnız değişenler, sıra korunur');
    ok(S.keepModified(entries, new Set(['a', 'c']), (e) => e.order !== 2).map((e) => e.id).join() === 'a', 'keepModified: görünürlük süzgeci (koşula bağlı gizli ayar listelenmez)');

    // Gerçek şema: kimliklerde virgül yok (anahtar birleştirmesi güvenli)
    const real = await vite.ssrLoadModule('/src/services/settings.ts');
    ok(real.SCHEMA.every((d) => !d.id.includes(',')), 'şema kimliklerinde virgül yok');
    ok(S.modifiedIds({ ...real.DEFAULTS }, real.DEFAULTS, real.SCHEMA).length === 0, 'varsayılan değerlerde değiştirilmiş ayar yok');
    const first = real.SCHEMA.find((d) => d.type === 'toggle');
    ok(first && S.modifiedIds({ ...real.DEFAULTS, [first.id]: !first.default }, real.DEFAULTS, real.SCHEMA).join() === first.id, 'gerçek şemada tek değişiklik bulunur');

    // Arayüz bağı
    const sp = rd('src/components/SettingsPage.tsx');
    ok(/useSettingsSlice\(ALL_IDS, selectModKey\)/.test(sp) && /aria-pressed=\{modOnly\}/.test(sp), 'SettingsPage: Değiştirilenler düğmesi, dilimle abone (yalnız küme değişince çizer)');
    ok(/keepModified\(/.test(sp) && /resetOne\(d\.id\)/.test(sp) && /window\.confirm\(t\('sxResetListedConfirm'\)/.test(sp), 'SettingsPage: listelenenleri sıfırlama onay ister, tek tek reset kullanır');
    ok((sp.match(/setModOnly\(false\)/g) || []).length >= 3, 'kategori/sonuç/yönlendirme seçilince görünüm kapanır');
    ok(/!q && !modOnly && c\.id === cat/.test(sp), 'görünüm açıkken kategori vurgusu kalkar');
    ok(!/fetch\(|electronAPI/.test(rd('src/services/settingsModified.ts')), 'ağa/ana sürece gitmez');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} hata` : '\nsettings-modified testleri geçti');
})();
