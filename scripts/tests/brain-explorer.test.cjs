// Proje beyni gezgini (src/components/BrainExplorer.tsx): salt okunur ve yerel olduğu kaynak düzeyinde sabitlenir; palet/App bağlantısı; 8 dil.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };
const src = rd('src/components/BrainExplorer.tsx');
ok(!/dangerouslySetInnerHTML|innerHTML|fetch\(|XMLHttpRequest|WebSocket|openLink|writeFile|deleteFile|saveFile|runCommand/.test(src), 'gezgin: HTML basmaz, ağa çıkmaz, yazmaz/silmez/komut çalıştırmaz');
ok(/readDirectory\(/.test(src) && /readFile\(/.test(src) && /<Markdown source=/.test(src), 'gezgin: yalnız readDirectory/readFile IPC + Markdown bileşeni');
ok(/\/docs\/brain/.test(src) && !/\/\.\.(\/|['"`])/.test(src.replace(/from '\.\.\/[^']+'/g, '')) && /const DIRS = \['', 'actions', 'details', 'decisions', 'qa'\]/.test(src), 'gezgin: yalnız docs/brain altını listeler, yol kaçışı yok');
ok(/MAX_BYTES = 256 \* 1024/.test(src) && /maxBytes: MAX_BYTES/.test(src), 'gezgin: not başına 256 KB okuma sınırı');
ok(/useFocusTrap\(ref, true, onClose\)/.test(src) && /role="dialog"/.test(src) && /aria-modal="true"/.test(src), 'gezgin: erişilebilir iletişim kutusu (odak tuzağı, Esc ile kapanır)');
ok(/id: 'brain', label: t\('cmdBrain'\), run: L\.openBrain/.test(rd('src/services/appMenus.ts')) && /openBrain: \(\) => setDevDlg\('brain'\)/.test(rd('src/App.tsx')) && /devDlg === 'brain'/.test(rd('src/components/AppFloatingPanels.tsx')), 'palet komutu → App → panel bağlantısı');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const M = await vite.ssrLoadModule('/src/i18n/uiTextBrain.ts');
    const langs = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];
    const keys = Object.keys(M.BRAIN_TEXT);
    const bad = keys.filter((k) => langs.some((l) => !String(M.BRAIN_TEXT[k][l] || '').trim()));
    ok(keys.length >= 10 && bad.length === 0, `8 dilde ${keys.length} metin dolu ${bad.join(', ')}`);
    const used = [...src.matchAll(/t\('(br\w+)'\)/g)].map((m) => m[1]);
    ok(used.length > 0 && used.every((k) => keys.includes(k)), 'gezginde kullanılan her metin anahtarı tanımlı');
  } finally { await vite.close(); }
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
