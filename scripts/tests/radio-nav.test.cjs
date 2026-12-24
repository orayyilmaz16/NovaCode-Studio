// role="radio" grupları için ok tuşlu roving tabindex (src/services/radioNav.ts) + gruplara bağlanması. Çalıştırma: node scripts/tests/radio-nav.test.cjs
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ok = (c, m) => { assert.ok(c, m); console.log('ok   ' + m); };
const root = path.join(__dirname, '..', '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');

(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const { nextRadio, radioTab } = await vite.ssrLoadModule('/src/services/radioNav.ts');
    ok([0, 1, 2, 3].map((i) => radioTab(i, 2)).join() === '-1,-1,0,-1', 'seçili düğme tek Tab durağı');
    ok([0, 1, 2].map((i) => radioTab(i, -1)).join() === '0,-1,-1', 'hiçbiri seçili değilse ilk düğme durak (grup erişilebilir kalır)');
    ok(nextRadio('ArrowRight', 0, 3, false) === 1 && nextRadio('ArrowDown', 2, 3, false) === 0, 'Sağ/Aşağı ileri, sondan başa sarar');
    ok(nextRadio('ArrowLeft', 0, 3, false) === 2 && nextRadio('ArrowUp', 1, 3, false) === 0, 'Sol/Yukarı geri, baştan sona sarar');
    ok(nextRadio('ArrowRight', 1, 3, true) === 0 && nextRadio('ArrowLeft', 1, 3, true) === 2, 'RTL: Sol/Sağ yer değiştirir');
    ok(nextRadio('ArrowDown', 1, 3, true) === 2, 'RTL: Aşağı/Yukarı değişmez');
    ok(nextRadio('Home', 2, 5, false) === 0 && nextRadio('End', 2, 5, false) === 4, 'Home/End uçlara gider');
    ok(nextRadio('a', 0, 3, false) === null && nextRadio('Tab', 0, 3, false) === null && nextRadio('Enter', 0, 3, false) === null, 'ilgisiz tuşlar (Tab, Enter, harf) yutulmaz');
    ok(nextRadio('ArrowRight', 0, 0, false) === null && nextRadio('ArrowRight', 0, 1, false) === 0, 'boş grup null; tek düğmede yerinde kalır');

    // Gerçek bileşen: Yeni proje şablonları artık tek Tab durağı
    const React = require('react');
    const { renderToStaticMarkup } = require('react-dom/server');
    const U = await vite.ssrLoadModule('/src/i18n/uiText.ts');
    U.setUiLang('tr');
    const { NewProjectDialog } = await vite.ssrLoadModule('/src/components/NewProjectDialog.tsx');
    const html = renderToStaticMarkup(React.createElement(NewProjectDialog, { onClose: () => {}, onCreated: () => {}, rootPath: '' }));
    const radios = html.match(/<button[^>]*role="radio"[^>]*>/g) || [];
    ok(radios.length >= 5, `Yeni proje: ${radios.length} şablon düğmesi`);
    ok(radios.filter((b) => /tabindex="0"/.test(b)).length === 1 && radios.filter((b) => /tabindex="-1"/.test(b)).length === radios.length - 1, 'Yeni proje şablonları: yalnız 1 Tab durağı (önceden her düğme durak)');
    ok(radios.findIndex((b) => /aria-checked="true"/.test(b)) === radios.findIndex((b) => /tabindex="0"/.test(b)), 'Tab durağı seçili şablonda');
    // "Vazgeç" adı çiftlenmez: başlıktaki X "Kapat", alttaki düğme "Vazgeç"
    const names = [...html.matchAll(/aria-label="([^"]+)"/g)].map((m) => m[1]);
    ok(names.includes('Kapat') && !names.includes('Vazgeç'), 'başlıktaki X "Kapat" adını taşır (alttaki "Vazgeç"ten ayırt edilir)');
    ok(/>Vazgeç<\/button>/.test(html), 'alttaki düğme "Vazgeç"');
  } finally { await vite.close(); }

  // Tüm role="radio" grupları kapta onKeyDown + her düğmede tabIndex taşır
  const groups = [
    ['AgentSidePanes', 1], ['ChatAppearance', 2], ['CollabPeerList', 1], ['CompletionMenu', 1], ['ConflictResolver', 1], ['NewProjectDialog', 1], ['SettingsPage', 2],
  ];
  for (const [f, n] of groups) {
    const s = rd(`src/components/${f}.tsx`);
    const radioBtns = (s.match(/role="radio"/g) || []).length;
    const kd = (s.match(/onKeyDown=\{onRadioKeyDown\}/g) || []).length;
    const tb = (s.match(/tabIndex=\{radioTab\(/g) || []).length;
    ok(radioBtns === n && kd === n && tb === n, `${f}: ${n} radio grubu, hepsi roving tabindex + ok tuşu (${radioBtns}/${kd}/${tb})`);
  }
  // Hiçbir bileşende bağlanmamış role="radio" kalmadı
  const dir = path.join(root, 'src', 'components');
  const missing = fs.readdirSync(dir).filter((f) => f.endsWith('.tsx')).filter((f) => { const s = rd(`src/components/${f}`); return /role="radio"/.test(s) && !/radioTab\(/.test(s); });
  ok(missing.length === 0, 'tüm role="radio" kullanan bileşenler roving tabindex kullanıyor' + (missing.length ? ' (eksik: ' + missing.join() + ')' : ''));
  console.log('\nradio-nav testleri geçti');
})().catch((e) => { console.error('HATA', e); process.exit(1); });
