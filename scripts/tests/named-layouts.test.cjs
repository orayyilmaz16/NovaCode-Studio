// Adlandırılmış düzenler (G67): src/services/namedLayouts.ts saf mantığı + usePanelState/palet bağlantıları + 8 dil.
// Çalıştırma: node scripts/tests/named-layouts.test.cjs
const { appSource } = require('./_app-src.cjs');
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const N = await vite.ssrLoadModule('/src/services/namedLayouts.ts');
    const store = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), m }; };
    ok(N.PRESETS.focus.sidebar === false && N.PRESETS.review.tab === 'git' && N.PRESETS.debug.terminal === true && N.PRESETS.debug.tab === 'debug', 'hazır düzenler: odak, inceleme, hata ayıklama');
    ok(N.resolveLayout('preset:focus', {}) === N.PRESETS.focus && N.resolveLayout('preset:yok', {}) === null && N.resolveLayout('x', {}) === null && N.resolveLayout('__proto__', {}) === null && N.resolveLayout('toString', {}) === null, 'çözümleme: hazır, bilinmeyen, prototip adları null');
    const L = N.sanitizeLayout({ sidebar: 'evet', tab: 'xx', terminal: true, termMax: 1, right: 'foo' });
    ok(L.sidebar === true && L.tab === 'files' && L.terminal === true && L.termMax === false && L.right === null, 'bozuk alanlar güvenli varsayılana düşer', JSON.stringify(L));
    ok(N.sanitizeLayout(null) === null && N.sanitizeLayout([1]) === null && N.sanitizeLayout('x') === null, 'nesne olmayan reddedilir');
    ok(N.cleanName('  a\n b  ') === 'a b' && N.cleanName('') === null && N.cleanName(5) === null && N.cleanName('__proto__') === null && N.cleanName('x'.repeat(50)).length === N.MAX_NAME, 'ad temizleme');
    const st = store();
    let map = N.withLayout({}, 'İş', { sidebar: true, tab: 'git', terminal: true, termMax: false, right: 'ai' });
    N.saveLayouts(map, st);
    const back = N.loadLayouts(st);
    ok(back['İş'] && back['İş'].tab === 'git' && back['İş'].right === 'ai', 'kaydet ve yükle');
    st.m.set(N.LAYOUTS_KEY, '{bozuk'); ok(Object.keys(N.loadLayouts(st)).length === 0, 'bozuk JSON boş döner');
    st.m.set(N.LAYOUTS_KEY, JSON.stringify([1, 2])); ok(Object.keys(N.loadLayouts(st)).length === 0, 'dizi biçimi reddedilir');
    ok(N.nextName({}) === 'Düzen 1' && N.nextName({ 'Düzen 1': PRESET(), 'Düzen 2': PRESET() }) === 'Düzen 3', 'sıradaki boş ad');
    function PRESET() { return N.PRESETS.focus; }
    let big = {}; for (let i = 0; i < N.MAX_LAYOUTS; i++) big['d' + i] = N.PRESETS.focus;
    ok(N.withLayout(big, 'yeni', N.PRESETS.focus) === null && N.withLayout(big, 'd3', N.PRESETS.review) !== null, 'sınır 20: yeni ad reddedilir, mevcut güncellenir');
    ok(!('d1' in N.withoutLayout(big, 'd1')) && Object.keys(N.withoutLayout(big, 'd1')).length === N.MAX_LAYOUTS - 1, 'silme');
    const many = {}; for (let i = 0; i < 40; i++) many['k' + i] = N.PRESETS.focus; st.m.set(N.LAYOUTS_KEY, JSON.stringify(many));
    ok(Object.keys(N.loadLayouts(st)).length === N.MAX_LAYOUTS, 'yüklemede de sınır uygulanır');
  } finally { await vite.close(); }
  const hook = rd('src/services/usePanelState.ts');
  ok(/addEventListener\(APPLY_EVENT/.test(hook) && /addEventListener\(SAVE_EVENT/.test(hook) && /addEventListener\(DELETE_EVENT/.test(hook) && /removeEventListener\(APPLY_EVENT/.test(hook), 'kanca üç olayı dinler ve temizler');
  ok(/setTerminalMaximized\(l\.terminal && l\.termMax\)/.test(hook) && /resolveLayout\(key, loadLayouts\(\)\)/.test(hook), 'uygulama: terminal yoksa büyütme kapalı; çözümleme güvenli');
  const menus = rd('src/services/appMenus.ts');
  ok(/layoutFocus/.test(menus) && /layoutReview/.test(menus) && /layoutDebug/.test(menus) && /layoutSave/.test(menus) && /loadLayouts\(\)/.test(menus), 'palet: hazır düzenler, kaydet, kayıtlı düzenler');
  ok(require('./_app-src.cjs').appLines() <= 2030, 'App.tsx satır bütçesi');
  const txt = rd('src/i18n/uiTextHelp.ts');
  const keys = ['lyGroup', 'lyFocus', 'lyReview', 'lyDebug', 'lySave', 'lyDelete', 'lyApplied', 'lySaved', 'lyDeleted', 'lyFull'];
  ok(keys.every((k) => { const i = txt.indexOf(`  ${k}: {`); if (i < 0) return false; const b = txt.slice(i, txt.indexOf('\n  },', i) + 1); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((x) => new RegExp(`\\b${x}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\nnamed-layouts testleri geçti');
})();
