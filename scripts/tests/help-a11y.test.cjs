// Yardım ve erişilebilirlik: kısayol hızlı başvurusu, "Başlarken" listesi, ekran okuyucu duyuruları, yüksek kontrast CSS.
// Çalıştırma: node scripts/tests/help-a11y.test.cjs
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
    globalThis.window = { localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) }, addEventListener() {}, removeEventListener() {} };
    globalThis.localStorage = globalThis.window.localStorage;
    const Ui = await vite.ssrLoadModule('/src/i18n/uiText.ts');
    const Tx = await vite.ssrLoadModule('/src/i18n/uiTextHelp.ts');
    await vite.ssrLoadModule('/src/i18n/uiTextDev.ts'); await vite.ssrLoadModule('/src/i18n/uiTextComp.ts'); // App açılışta yükler
    const K = await vite.ssrLoadModule('/src/services/keybindings.ts');
    const S = await vite.ssrLoadModule('/src/services/shortcutSheet.ts');
    const G = await vite.ssrLoadModule('/src/services/gettingStarted.ts');
    const A = await vite.ssrLoadModule('/src/services/announcer.ts');
    const React = require('react');
    const { renderToStaticMarkup } = require('react-dom/server');
    const text = (html) => html.replace(/<[^>]+>/g, '|').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, '&');

    // ---- sözlük: 8 dil, yer tutucu uyumu
    const keys = Object.keys(Tx.HELP_TEXT);
    ok(keys.length >= 30, `sözlük ${keys.length} anahtar`);
    ok(keys.every((k) => LANGS.every((l) => typeof Tx.HELP_TEXT[k][l] === 'string' && Tx.HELP_TEXT[k][l].trim())), 'her anahtar 8 dilde dolu');
    const ph = (s) => (s.match(/\{\w+\}/g) || []).sort().join(',');
    ok(keys.every((k) => LANGS.every((l) => ph(Tx.HELP_TEXT[k][l]) === ph(Tx.HELP_TEXT[k].tr))), 'yer tutucular (n, m, name, step) tüm dillerde aynı');

    // ---- kısayol komutu
    const cmd = K.getCommand('shortcutSheet');
    ok(cmd && cmd.def === 'Ctrl+F1' && cmd.scope === 'app', 'shortcutSheet komutu Ctrl+F1 ile kayıtlı');
    ok(K.checkAssignable('Ctrl+F1').ok && !K.RESERVED.includes('Ctrl+F1'), 'Ctrl+F1 atanabilir, sabit değil');
    ok(K.commandForEvent({ key: 'F1', code: 'F1', ctrlKey: true }, K.resolveBindings({}), 'app') === 'shortcutSheet', 'Ctrl+F1 olayı komuta çözülür');
    ok(K.commandForEvent({ key: 'F1', code: 'F1' }, K.resolveBindings({}), 'app') === null, 'düz F1 komut değil (palet için sabit)');
    ok(/e\.key === 'F1' && !e\.ctrlKey/.test(read('src/services/shortcutHandler.ts')) && /case 'shortcutSheet'/.test(read('src/services/shortcutHandler.ts')), 'işleyici: F1 yalnız düz tuşta palet, Ctrl+F1 sayfayı açar');

    // ---- hızlı başvuru mantığı
    const lab = (k) => Ui.t(k);
    ok(K.COMMANDS.every((c) => c.scope === 'editor' || c.id in S.GROUP_OF), 'her uygulama komutu bir gruba atanmış', K.COMMANDS.filter((c) => c.scope !== 'editor' && !(c.id in S.GROUP_OF)).map((c) => c.id).join());
    ok(Object.keys(S.GROUP_OF).every((id) => K.getCommand(id)), 'GROUP_OF yalnız var olan komutları içerir');
    Ui.setUiLang('tr');
    const all = S.buildSheet(K.resolveBindings({}), {}, lab);
    const rows = all.flatMap((g) => g.rows);
    ok(rows.length === K.COMMANDS.length + S.FIXED_ROWS.length, `tüm komutlar + sabit tuşlar listelenir (${rows.length})`);
    ok(new Set(rows.map((r) => r.id)).size === rows.length, 'satır kimlikleri benzersiz');
    ok(all.every((g) => g.rows.length > 0), 'boş grup yok');
    ok(rows.filter((r) => r.fixed).every((r) => r.label && r.label !== 'cpTitle' && !/^(shFix|dbg|mn)[A-Z]/.test(r.label)), 'sabit satır etiketleri çözülür (ham anahtar yok)');
    const ov = { save: 'Ctrl+Alt+S', find: null };
    const withOv = S.buildSheet(K.resolveBindings(ov), ov, lab).flatMap((g) => g.rows);
    ok(withOv.find((r) => r.id === 'save').combo === 'Ctrl+Alt+S' && withOv.find((r) => r.id === 'save').custom, 'özel kısayol yansır ve "özel" işaretlenir');
    ok(withOv.find((r) => r.id === 'find').combo === null, 'kaldırılan kısayol boş görünür');
    ok(S.buildSheet(K.resolveBindings({}), {}, lab, 'ctrl shift p').flatMap((g) => g.rows).some((r) => r.id === 'commandPalette'), 'arama: boşluklu "ctrl shift p" tuşu bulur');
    ok(S.buildSheet(K.resolveBindings({}), {}, lab, 'F10').flatMap((g) => g.rows).some((r) => r.id === 'fixOver'), 'arama: sabit tuş (F10) bulunur');
    ok(S.buildSheet(K.resolveBindings({}), {}, lab, 'zzzzqqq').length === 0, 'arama: eşleşme yoksa grup dönmez');
    ok(S.countRows(S.buildSheet(K.resolveBindings({}), {}, lab, 'sekme')) < rows.length, 'arama süzer');
    ok(rows.every((r) => !/\([^)]*\)\s*$/.test(r.label)), 'etiketlerden sondaki "(Ctrl+X)" ipucu kırpılır');

    // ---- açık/kapalı depo
    let ticks = 0; const un = S.subscribeSheet(() => ticks++);
    S.openShortcutSheet(); S.openShortcutSheet();
    ok(S.sheetMode() === 'sheet' && ticks === 1, 'aç: tek bildirim (aynı duruma tekrar yok)');
    S.openShortcutEditor(); ok(S.sheetMode() === 'editor', 'düzenleyiciye geç');
    S.toggleShortcutSheet(); ok(S.sheetMode() === null, 'toggle: açıkken kapatır');
    S.toggleShortcutSheet(); ok(S.sheetMode() === 'sheet', 'toggle: kapalıyken açar');
    S.closeShortcutSheet(); un(); ok(S.sheetMode() === null, 'kapat');

    // ---- Başlarken deposu
    ok(G.GS_STEPS.length === 6, '6 adım');
    const san = G.sanitizeGs({ done: ['git', 'git', 'bogus', 7, 'openFolder'], hidden: 'yes', extra: 1 });
    ok(JSON.stringify(san.done) === JSON.stringify(['openFolder', 'git']) && san.hidden === false, 'sanitize: bilinmeyen/tekrar atılır, sıra sabit, hidden yalnız true');
    ok(JSON.stringify(G.sanitizeGs('x')) === JSON.stringify({ done: [], hidden: false }) && G.sanitizeGs([]).done.length === 0, 'sanitize: bozuk veri boş durum');
    const mem = new Map();
    const st = G.createGsStore({ getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) });
    let n = 0; st.subscribe(() => n++);
    st.markDone('ai'); st.markDone('ai'); st.markDone('nope');
    ok(st.get().done.join() === 'ai' && n === 1, 'markDone: tek sefer, bilinmeyen yok sayılır');
    st.toggle('ai'); ok(st.get().done.length === 0, 'toggle: kaldırır');
    st.toggle('git'); st.setHidden(true);
    const st2 = G.createGsStore({ getItem: (k) => mem.get(k) ?? null, setItem: () => {} });
    ok(st2.get().done.join() === 'git' && st2.get().hidden === true, 'kalıcılık: yeniden yüklenince aynı durum');
    const saved = mem.get(G.GS_KEY);
    ok(G.GS_KEY === 'nova.gettingStarted.v1' && /^\{"done":\["git"\],"hidden":true\}$/.test(saved), 'depolanan yalnız adım kimlikleri + gizli bayrağı', saved);
    const bad = G.createGsStore({ getItem: () => '{bozuk', setItem: () => { throw new Error('kota'); } });
    bad.markDone('git'); ok(bad.get().done.join() === 'git', 'bozuk kayıt ve yazma hatası uygulamayı bozmaz');

    // ---- duyuru mantığı
    ok(A.nextLiveText('a', 'a') === 'a\u00A0' && A.nextLiveText('a\u00A0', 'a') === 'a' && A.nextLiveText('a', 'b') === 'b', 'aynı cümle art arda: görünmez boşlukla yeniden okutulur');
    const snap = (id, name, mod, count) => ({ activeId: id, activeName: name, activeModified: mod, count });
    ok(A.diffAnnouncement(null, snap('a', 'a.ts', false, 1)) === null, 'ilk çizimde duyuru yok');
    ok(A.diffAnnouncement(snap('a', 'a.ts', false, 2), snap('b', 'b.ts', false, 2)).key === 'anTab', 'sekme değişince "etkin sekme"');
    ok(A.diffAnnouncement(snap('a', 'a.ts', true, 1), snap('a', 'a.ts', false, 1), () => true).key === 'anSaved', 'kirli -> temiz + gerçek kayıt: "kaydedildi"');
    ok(A.diffAnnouncement(snap('a', 'a.ts', true, 1), snap('a', 'a.ts', false, 1)) === null, 'kirli -> temiz ama kayıt yok (geri alma): sessiz');
    A.noteSaved('x', 1000); ok(A.takeSaved('x', 2000) === true && A.takeSaved('x', 2000) === false, 'kayıt işareti bir kez tüketilir');
    A.noteSaved('y', 1000); ok(A.takeSaved('y', 9000) === false, 'bayat kayıt işareti (5 sn sonrası) duyurulmaz');
    ok(A.takeSaved('hiç') === false, 'işaretsiz dosya: false');
    ok(A.diffAnnouncement(snap('a', 'a.ts', false, 1), snap('a', 'a.ts', true, 1)) === null, 'düzenlemeye başlayınca sessiz');
    ok(A.diffAnnouncement(snap('a', 'a.ts', false, 1), snap(null, '', false, 0)).key === 'anNoTab', 'son sekme kapanınca "sekme kalmadı"');
    ok(A.diffAnnouncement(snap(null, '', false, 0), snap(null, '', false, 0)) === null, 'sekmesiz kalıcı durumda sessiz');
    let heard = 0; A.subscribeLive(() => heard++); A.announce('  '); A.announce('Merhaba'); A.announce('Merhaba', 'assertive');
    ok(heard === 2 && A.getLive('polite').text === 'Merhaba' && A.getLive('assertive').text === 'Merhaba' && A.getLive('polite').seq === 1, 'announce: boş yok sayılır; polite/assertive ayrı bölge');

    // ---- 8 dilde arayüz (sunucu tarafı çizim)
    const SS = (await vite.ssrLoadModule('/src/components/ShortcutSheet.tsx')).ShortcutSheet;
    const GS = (await vite.ssrLoadModule('/src/components/GettingStarted.tsx')).GettingStarted;
    for (const lang of LANGS) {
      Ui.setUiLang(lang);
      let html = renderToStaticMarkup(React.createElement(SS));
      let tx = text(html);
      ok(/role="dialog"/.test(html) && /aria-modal="true"/.test(html) && /aria-labelledby="sh-title"/.test(html), `[${lang}] kısayol penceresi: dialog/aria-modal/başlık bağı`);
      ok(tx.includes(Ui.t('shTitle')) && tx.includes(Ui.t('shEdit')) && tx.includes(Ui.t('shNote')), `[${lang}] kısayol penceresi: başlık, düzenle düğmesi, not`);
      ok((html.match(/<h3/g) || []).length >= 5 && (html.match(/<kbd/g) || []).length >= 25, `[${lang}] gruplar ve tuş rozetleri çizilir`);
      ok(/type="search"/.test(html) && html.includes(`aria-label="${Ui.t('shSearch').replace(/"/g, '&quot;')}"`), `[${lang}] arama alanının erişilebilir adı var`);
      ok(!/\bsh[A-Z][A-Za-z]+\b/.test(tx) && !/\{\w+\}/.test(tx), `[${lang}] ham anahtar/yer tutucu sızmadı`, (tx.match(/\bsh[A-Z][A-Za-z]+\b|\{\w+\}/) || [])[0]);

      G.gettingStarted.setHidden(false);
      html = renderToStaticMarkup(React.createElement(GS, { onOpenFolder() {}, onNewFile() {}, onOpenAI() {}, onOpenGit() {}, onOpenTerminal() {} }));
      tx = text(html);
      ok(/role="progressbar"/.test(html) && /aria-valuemax="6"/.test(html), `[${lang}] ilerleme çubuğu ARIA değerleriyle`);
      ok((html.match(/role="checkbox"/g) || []).length === 6 && (html.match(/aria-checked=/g) || []).length === 6, `[${lang}] 6 adım onay kutusu, aria-checked`);
      ok(tx.includes(Ui.t('gsTitle')) && tx.includes(Ui.t('gsFolder')) && tx.includes(Ui.t('gsShortcuts')) && tx.includes(Ui.t('gsNote')), `[${lang}] başlık, adımlar ve gizlilik notu`);
      ok(!/\bgs[A-Z][A-Za-z]+\b/.test(tx) && !/\{\w+\}/.test(tx), `[${lang}] ham anahtar/yer tutucu sızmadı`, (tx.match(/\bgs[A-Z][A-Za-z]+\b|\{\w+\}/) || [])[0]);
    }
    G.gettingStarted.setHidden(true);
    Ui.setUiLang('en');
    const hid = renderToStaticMarkup(React.createElement(GS, { onOpenFolder() {}, onNewFile() {}, onOpenAI() {}, onOpenGit() {}, onOpenTerminal() {} }));
    ok(text(hid).includes(Ui.t('gsShow')) && !/progressbar/.test(hid), 'gizliyken yalnız "göster" bağlantısı');
    G.gettingStarted.setHidden(false);
    for (const s of G.GS_STEPS) G.gettingStarted.markDone(s);
    ok(text(renderToStaticMarkup(React.createElement(GS, { onOpenFolder() {}, onNewFile() {}, onOpenAI() {}, onOpenGit() {}, onOpenTerminal() {} }))).includes(Ui.t('gsAllDone')), 'hepsi bitince tebrik metni');
  } finally {
    await vite.close();
  }

  // ---- bağlantılar ve CSS
  const app = appSource();
  ok(/<HelpLayer openFiles=\{openFiles\} activeFileId=\{activeFileId\} \/>/.test(app), 'App.tsx: HelpLayer bağlı (tek satır)');
  ok(/GettingStarted/.test(read('src/components/LandingPage.tsx')), 'karşılama: Başlarken listesi çizilir');
  ok(/shortcutSheet/.test(read('src/services/appMenus.ts')) && /openShortcutSheet/.test(read('src/services/appMenus.ts')), 'palet ve Yardım menüsü hızlı başvuruyu açar');
  ok(!/fetch\(|XMLHttpRequest|ipcRenderer|electronAPI/.test(read('src/services/gettingStarted.ts') + read('src/services/announcer.ts') + read('src/services/shortcutSheet.ts')), 'yeni servisler ağa/IPC\'ye dokunmaz (veri cihazdan çıkmaz)');
  const css = read('src/style.css');
  ok(/@media \(prefers-contrast: more\)/.test(css) && /@media \(forced-colors: active\)/.test(css), 'style.css: yüksek kontrast ve forced-colors blokları');
  ok(/forced-colors: active\) \{[\s\S]*?outline: 2px solid Highlight/.test(css), 'forced-colors: odak halkası sistem rengi (Highlight)');
  ok(!/forced-colors[\s\S]*?(box-shadow|animation|transition)/.test(css.slice(css.indexOf('@media (forced-colors: active)'))), 'yüksek kontrast blokları yeni gölge/animasyon eklemez');
  console.log(fails ? `${fails} test başarısız` : 'tüm testler geçti');
})();
