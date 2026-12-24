// Klavye ön ayarları (src/services/keybindings.ts): her ön ayar geçerli, kendi içinde çakışmasız, sabit tuşlara dokunmaz; arayüz bağı.
// Çalışma: node scripts/tests/keybinding-presets.test.cjs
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
    const K = await vite.ssrLoadModule('/src/services/keybindings.ts');
    ok(K.PRESET_IDS.join() === 'default,jetbrains,sublime', 'ön ayar kimlikleri: default, jetbrains, sublime');
    ok(Object.keys(K.presetOverrides('default')).length === 0, 'default ön ayar boş tablo (hepsi varsayılana döner)');
    ok(Object.keys(K.presetOverrides('zzz')).length === 0 && Object.keys(K.presetOverrides('__proto__')).length === 0 && Object.keys(K.presetOverrides('')).length === 0, 'bilinmeyen kimlik boş tablo verir');
    for (const id of ['jetbrains', 'sublime']) {
      const o = K.presetOverrides(id);
      const raw = Object.keys(o).length;
      ok(raw >= 5, `${id}: en az 5 atama geçerli (${raw})`);
      const ids = new Set(K.COMMAND_IDS);
      ok(Object.keys(o).every((k) => ids.has(k)), `${id}: yalnız bilinen komutlara atar`);
      ok(Object.values(o).every((c) => K.checkAssignable(c).ok && !K.RESERVED.includes(c)), `${id}: her birleşim atanabilir ve sabit tuşlara dokunmaz`);
      const b = K.resolveBindings(o);
      ok(Object.keys(K.findConflicts(b)).length === 0, `${id}: uygulandıktan sonra hiçbir birleşim iki komutta birden değil`, JSON.stringify(K.findConflicts(b)));
      ok(Object.values(o).every((c) => K.normalizeCombo(c) === c), `${id}: birleşimler normal biçimde yazılmış`);
    }
    ok(K.presetOverrides('jetbrains').copyLineDown === 'Ctrl+D' && K.presetOverrides('jetbrains').nextMatch === 'Alt+J', 'jetbrains: Ctrl+D satır çoğaltır, çoklu seçim Alt+J (varsayılan Ctrl+D çakışması çözülmüş)');
    const kb = rd('src/components/KeybindingsEditor.tsx');
    ok(/data-kb-preset/.test(kb) && /setUndo\(getOverrides\(\)\)/.test(kb) && /setOverrides\(presetOverrides\(id\)\)/.test(kb) && /setOverrides\(undo\)/.test(kb), 'arayüz: ön ayar seçici, uygulamadan önce mevcut atamalar saklanır ve geri alınabilir');
    ok(/aria-label=\{t\('kbPreset'\)\}/.test(kb), 'ön ayar seçicinin erişilebilir adı var');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\nkeybinding-presets testleri geçti');
})();
