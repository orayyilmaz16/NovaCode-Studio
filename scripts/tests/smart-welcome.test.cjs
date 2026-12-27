// Akıllı karşılama arayüz testi (src/components/SmartWelcome.tsx): 8 dilde 3 durum (öğreniyor, hazır, kapalı) sunucu tarafında çizilir;
// eksik metin anahtarı, açık kalan yer tutucu, App.tsx bağlantı eksikleri ve sayım noktaları denetlenir.
// Çalıştırma: node scripts/tests/smart-welcome.test.cjs
const { appSource } = require('./_app-src.cjs');
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');
const LANGS = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];

(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const store = new Map();
    globalThis.window = { localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) } };
    globalThis.localStorage = globalThis.window.localStorage;
    const H = await vite.ssrLoadModule('/src/services/habits.ts');
    const Ui = await vite.ssrLoadModule('/src/i18n/uiText.ts');
    const Tx = await vite.ssrLoadModule('/src/i18n/uiTextHabits.ts');
    const Comp = await vite.ssrLoadModule('/src/components/SmartWelcome.tsx');
    const React = require('react');
    const { renderToStaticMarkup } = require('react-dom/server');
    const render = (hasFolder) => renderToStaticMarkup(React.createElement(Comp.SmartWelcome, { hasFolder, onAction: () => {} }));
    const text = (html) => html.replace(/<[^>]+>/g, '|').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, '&');

    // --- sözlük kapsamı: her eylem ve gün dilimi için metin var
    const cap = (s) => s[0].toUpperCase() + s.slice(1);
    ok(H.HABIT_ACTIONS.every((a) => Tx.HABITS_TEXT['smAct' + cap(a)]), 'sözlük: 15 eylemin hepsi için etiket var');
    ok(H.DAY_PARTS.every((p) => Tx.HABITS_TEXT['smPart' + cap(p)]), 'sözlük: 4 gün dilimi için metin var');

    for (const lang of LANGS) {
      Ui.setUiLang(lang);
      H.habits.setEnabled(true); H.habits.clear();

      // 1) öğreniyor, klasör yok
      let html = render(false);
      let tx = text(html);
      ok((html.match(/<button/g) || []).length >= 5, `[${lang}] öğreniyor: 3 öneri + sil/kapat düğmesi çizilir`);
      ok(tx.includes(Ui.t('smActOpenFolder')) && tx.includes(Ui.t('smActNewFile')) && tx.includes(Ui.t('smActAi')), `[${lang}] öğreniyor: klasör yokken aç/yeni/AI önerilir`);
      ok(tx.includes('0/6'), `[${lang}] öğreniyor: ilerleme 0/6 görünür`);
      ok(tx.includes(Ui.t('smPrivacy')), `[${lang}] gizlilik notu görünür`);
      ok(tx.includes(Ui.t('smWhyStart')), `[${lang}] başlangıç etiketi görünür`);

      // 2) hazır: yeterli etkileşim, klasör var
      H.habits.clear();
      for (const a of ['openFolder', 'ai', 'git', 'ai', 'git', 'ai', 'git', 'search', 'ai', 'git']) H.habits.record(a);
      html = render(true); tx = text(html);
      ok(!tx.includes('/6') && !tx.includes(Ui.t('smWhyStart')), `[${lang}] hazır: öğrenme ilerlemesi ve başlangıç etiketi kalkar`);
      ok(tx.includes(Ui.t('smSubReady')), `[${lang}] hazır: alt başlık "alışkanlığa göre sıralandı"`);
      ok(tx.includes(Ui.t('smInsightsTitle')) && tx.includes(Ui.t('smHowTitle')), `[${lang}] hazır: bilgi kartları ve algoritma başlıkları`);
      ok(tx.includes(Ui.t('smAlgoFrecencyTitle')) && tx.includes(Ui.t('smAlgoNextTitle')) && tx.includes(Ui.t('smAlgoTimeTitle')), `[${lang}] 3 algoritma kartı çizilir`);
      ok(!tx.includes(Ui.t('smLiveWait')), `[${lang}] hazır: canlı satırlar "öğreniyor" demez`);

      // her durumda: yer tutucu kalmaz, ham anahtar sızmaz
      for (const [name, s] of [['öğreniyor', text(render(false))], ['hazır', tx]]) {
        ok(!/\{\w+\}/.test(s), `[${lang}] ${name}: açık kalan yer tutucu yok`, (s.match(/\{\w+\}/) || [])[0]);
        ok(!/\bsm[A-Z][A-Za-z]+\b/.test(s), `[${lang}] ${name}: ham metin anahtarı sızmadı`, (s.match(/\bsm[A-Z][A-Za-z]+\b/) || [])[0]);
        ok(!/undefined|NaN|\[object/.test(s), `[${lang}] ${name}: undefined/NaN yok`);
      }

      // 3) kapalı
      H.habits.setEnabled(false);
      html = render(true); tx = text(html);
      ok(tx.includes(Ui.t('smOffNote')) && tx.includes(Ui.t('smOn')) && !tx.includes(Ui.t('smPrivacy')) && (html.match(/<button/g) || []).length === 1, `[${lang}] kapalı: yalnız not + "Aç" düğmesi, öneri/kayıt yok`);
      ok(H.habits.get().events.length === 0, `[${lang}] kapalıyken depo boş`);
      H.habits.setEnabled(true);
    }

    // --- bağlantı (App.tsx / LandingPage.tsx)
    const app = appSource() + '\n' + read('src/services/shortcutHandler.ts') + '\n' + read('src/services/usePanelActions.ts') + '\n' + read('src/services/useSaveFile.ts') + '\n' + read('src/services/useWorkspaceOpen.ts'); // panel eylemleri usePanelActions.ts, çalışma alanı açma useWorkspaceOpen.ts'te (22.12.2026)
    const block = (app.match(/const runHabit = [\s\S]*?\n  };/) || [''])[0];
    ok(block.length > 0, 'App: runHabit tanımlı');
    for (const a of H.SUGGESTABLE) ok(new RegExp(`case '${a}'`).test(block), `App: runHabit '${a}' eylemini karşılıyor`);
    // LandingPage React.memo olduğundan App kararlı sarmalayıcı (useEvent) geçer; sarmalayıcı runHabit'i çağırmalı
    ok(/onSmartAction=\{eLpHabit\}/.test(app) && /const eLpHabit = useEvent\(\(a: HabitAction\) => runHabit\(a\)\)/.test(app) && /hasFolder=\{!!currentRootPath\}/.test(app), 'App: karşılamaya runHabit (kararlı sarmalayıcıyla) ve hasFolder geçiriliyor');
    ok(/<SmartWelcome hasFolder=\{hasFolder\} onAction=\{onSmartAction\} \/>/.test(read('src/components/LandingPage.tsx')), 'LandingPage: SmartWelcome çiziliyor');
    // sayım noktaları: her biri kapalı listedeki kimliği kullanıyor
    const ids = [...app.matchAll(/recordHabit\('(\w+)'\)/g)].map((m) => m[1]);
    ok(ids.length >= 12 && ids.every((i) => H.isHabitAction(i)), `App: ${ids.length} sayım noktasının hepsi geçerli kimlik`, ids.filter((i) => !H.isHabitAction(i)).join());
    for (const a of ['openFolder', 'newFile', 'quickOpen', 'palette', 'terminal', 'settings', 'ai', 'run', 'save']) ok(ids.includes(a), `App: '${a}' için sayım noktası var`);
    ok(/d\.recordHabit && d\.tab !== 'files'\) recordHabit\(d\.tab\)/.test(app) && /recordHabit: tab !== 'files'/.test(read('src/services/panelLayout.ts')), 'App: kenar çubuğu sekmeleri (git/search/extensions/debug/mcp) merkezi sayılıyor (karar panelLayout.ts, sayım App.tsx)');
    // gizlilik: bileşen ağa/IPC'ye çıkmaz, HTML basmaz
    const src = read('src/components/SmartWelcome.tsx');
    ok(!/fetch\(|electronAPI|dangerouslySetInnerHTML|innerHTML/.test(src), 'gizlilik/güvenlik: bileşen ağ, IPC ve ham HTML kullanmaz');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\nTüm akıllı karşılama testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
