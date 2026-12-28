// Güncelleme kanalı (kararlı/beta) ayarı gerçekten denetime ulaşıyor mu? Eski hata: loadSettings() { values } döndürür, kanal nesnenin üstünden okunduğu için beta hiç seçilmiyordu.
// Çalıştırma: node scripts/tests/update-channel.test.cjs
const path = require('path');
const root = path.join(__dirname, '..', '..');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };
(async () => {
  const store = new Map();
  const calls = [];
  globalThis.window = globalThis;
  globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
  globalThis.electronAPI = { update: { check: (o) => { calls.push(o); return Promise.resolve({}); }, state: () => Promise.resolve({}), onState: () => () => {} } };
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const S = await vite.ssrLoadModule('/src/services/settings.ts');
    const U = await vite.ssrLoadModule('/src/services/updateService.ts');
    ok(U.isBetaChannel() === false, 'varsayılan kanal kararlı: beta kapalı');
    await U.checkForUpdates(false);
    ok(calls.at(-1) && calls.at(-1).beta === false, 'kararlıda denetim beta:false gönderir');
    const cur = S.loadSettings();
    S.saveSettings ? S.saveSettings({ ...cur, values: { ...cur.values, updateChannel: 'beta' } }) : null;
    ok(S.loadSettings().values.updateChannel === 'beta', 'ayar kaydı beta olarak okunur');
    ok(U.isBetaChannel() === true, 'beta seçiliyken isBetaChannel true');
    await U.checkForUpdates(false);
    ok(calls.at(-1) && calls.at(-1).beta === true, 'beta seçiliyken denetim beta:true gönderir (eski hata: hep false)');
  } finally { await vite.close(); }
  console.log(fails ? `${fails} hata` : 'tamam');
})().catch((e) => { console.log('FAIL', e && e.stack || e); process.exit(1); });
