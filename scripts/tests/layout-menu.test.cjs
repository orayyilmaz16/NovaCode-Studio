// "Düzeni özelleştir" penceresi (VS Code benzeri): statik sözleşme + 8 dil + ayar şeması.
// Çalıştırma: node scripts/tests/layout-menu.test.cjs
const { appSource } = require('./_app-src.cjs');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };

const app = appSource() + '\n' + read('src/services/appMenus.ts') + '\n' + read('src/services/usePanelActions.ts') + '\n' + read('src/services/shortcutHandler.ts'); // kısayol işleyicisi shortcutHandler.ts'e taşındı; menü ve palet tanımı appMenus.ts'e taşındı (15.12.2026); tam ekran/Zen/panel eylemleri usePanelActions.ts'te (22.12.2026)
const shell = read('src/services/useShellListeners.ts'); // Zen, tam ekran, yoğunluk dinleyicileri App.tsx'ten buraya taşındı
const menu = read('src/components/LayoutMenu.tsx');
const pal = read('src/components/CommandPalette.tsx');
const css = read('src/style.css');
const schemaJson = JSON.parse(read('src/services/settingsSchema.json'));
const flat = JSON.stringify(schemaJson);

// Ayar şeması
for (const [id, def] of [['aiButtonVisible', 'true'], ['menuBarVisible', 'true'], ['centeredLayout', 'false']]) {
  ok(new RegExp('"id":"' + id + '"[^}]*"default":' + def).test(flat), `şema: ${id} varsayılan ${def}`);
}
ok(/"id":"quickInputPosition"[^]*?"default":"top"[^]*?"optCenter"/.test(flat), 'şema: quickInputPosition top/center');
ok(/"id":"layoutDensity"[^]*?"default":"default"[^]*?"optCompact"/.test(flat), 'şema: layoutDensity default/compact');

// App bağları
ok((app.match(/data-hidden=\{!aiButtonVisible\}/g) || []).length === 1 && (app.match(/data-hidden=\{!agentButtonVisible\}/g) || []).length === 1 && /const agentButtonVisible = aiButtonVisible && agentWinButton;/.test(app), 'App: yapay zekâ düğmesi aiButtonVisible, ajan düğmesi agentButtonVisible (aiButtonVisible + agentWinButton) ile animasyonlu gizlenir');
ok(/\{menuBarVisible && <MenuBar/.test(app), 'App: menü çubuğu menuBarVisible ile gizlenir');
ok(/<LayoutMenu/.test(app) && /layoutOpen/.test(app), 'App: pencere bağlı');
ok(/aria-haspopup="dialog"/.test(app) && /aria-expanded=\{layoutOpen\}/.test(app), 'App: düzen düğmesi erişilebilir (haspopup/expanded)');
ok((app.match(/layoutCustomize/g) || []).length >= 3, 'App: düğme, Görünüm menüsü ve palette girişi var');
ok(/e\.key === 'F11' && !e\.shiftKey/.test(app) && /requestFullscreen/.test(app) && /fullscreenchange/.test(shell), 'App: F11 tam ekranı açıp kapatır ve durumu dinler (hata ayıklama F11 öncelikli kalır)');
ok(app.indexOf("e.key === 'F11' && dbgStatus === 'paused'") < app.indexOf("e.key === 'F11' && !e.shiftKey"), 'App: duraklamış hata ayıklamada F11 hâlâ "içine gir"');
ok(/zenSnap/.test(app) && /zenToggle\(zen,/.test(app) && /d\.apply\.sidebar/.test(app) && /d\.apply\.terminal/.test(app) && /d\.apply\.right/.test(app), 'Zen: çıkışta kenar çubuğu/terminal/sağ panel eski haline döner (karar panelLayout.ts, davranış panel-layout.test.cjs)');
ok(/k === 'k'/.test(shell) && /k === 'z'/.test(shell) && /now - escAt < 600/.test(shell) && /useZenShortcuts\(/.test(app), 'Zen: Ctrl+K Z ve Esc Esc');
ok(/const activityBarVisible = activityBarSetting && !zen/.test(app) && /const statusBarVisible = statusBarSetting && !zen/.test(app), 'Zen: çubuklar kalıcı ayara dokunmadan gizlenir');
ok(/centeredLayout && !split \? 'w-full max-w-\[1000px\] mx-auto'/.test(app), 'Ortalanmış düzen: bölünmüş görünümde uygulanmaz');
ok(/dataset\.density = density/.test(shell) && /useDensityAttribute\(layoutDensity\)/.test(app) && /data-density="compact"/.test(css), 'Yoğunluk: html[data-density] ve CSS');
ok(/centered=\{quickInputCenter\}/.test(app) && /centered \? 'top-\[28vh\]' : 'top-\[calc\(var\(--frame\)\+4px\)\]'/.test(pal), 'Hızlı giriş konumu palete bağlı');
ok(/onReset=\{\(\) => \{[\s\S]*?'sidebarPosition', 'left'[\s\S]*?'menuBarVisible', true[\s\S]*?'layoutDensity', 'default'/.test(app), 'Sıfırla tüm düzen ayarlarını varsayılana döndürür');
ok(/setSetting\('sidebarPosition', 'left'\)/.test(app) && /setSetting\('sidebarPosition', 'right'\)/.test(app), 'Kenar çubuğu konumu sol/sağ');
ok(/disabled: !currentRootPath/.test(app), 'Panel satırı klasör yokken pasif');

// LayoutMenu davranışı
ok(/aria-modal="false"/.test(menu) && /role="listbox"/.test(menu) && /role="option"/.test(menu), 'LayoutMenu: erişilebilir roller (modal olmayan pencere, listbox, option)');
for (const k of ['Escape', 'ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter']) ok(menu.includes(`'${k}'`), `LayoutMenu: ${k} tuşu`);
ok(/pointer-events-none/.test(menu) && /pointer-events-auto/.test(menu) && !/backdrop-filter/.test(css), 'LayoutMenu: arka plan bulanık değil ve tıklanabilir (modal olmayan), Esc ile kapanır');
ok(/aria-checked/.test(menu) && /prev\.current/.test(menu), 'LayoutMenu: tik durumu ve odak geri verme');
ok(/!flat\[i\]\.disabled/.test(menu), 'LayoutMenu: pasif satırlar atlanır');

// Sağ panel duyarlılığı: yanına dizilir ya da üstüne biner; biner modda arka perde ve çerçeveden taşmayan genişlik
ok(/const compactRight = isRightPanelOverlay\(/.test(app) && /return d\.compactLeft \|\| d\.vw < need/.test(read('src/services/panelLayout.ts')), 'Sağ panel: yer varsa yanına dizilir, yoksa üstüne biner (sabit 1100 px eşiği yok; hesap panelLayout.ts)');
ok((app.match(/\{compactRight && <div className="absolute inset-0 z-20 bg-black\/30 animate-fade-in" onClick=\{\(\) => setShowRightPanel\(null\)\}/g) || []).length === 2, 'Sağ panel: biner modda arka perde (dışına tıkla kapat), YZ ve önizlemede');
ok(!/z-30 flex border-s border-nv-border/.test(app) && /max-w-\[calc\(100%-var\(--frame\)\)\]/.test(app), 'Sağ panel: biner kap taşmaz, kenar çizgisi yok');

// Ayarlar duyarlılığı: kapsayıcı sorguları içerik genişliğine bağlı, kapat düğmesi sağ uçta
const sp = read('src/components/SettingsPage.tsx');
ok(/<div className="@container max-w-\[860px\]">/.test(sp), 'Ayarlar: içerik kendi kapsayıcısı (sorgular içerik genişliğine göre)');
ok(/const wide = def\.type === 'palette'/.test(sp) && /@2xl:flex-row/.test(sp) && /@2xl:w-\[444px\]/.test(sp), 'Ayarlar: tema kartları dar kapta alta iner');
ok(/className="icon-btn ms-auto lg:ms-0 shrink-0"/.test(sp), 'Ayarlar: kapat düğmesi sağ uçta (dar ve geniş)');
ok(/min-w-\[min\(240px,100%\)\]/.test(sp) && /w-\[280px\] max-w-full/.test(sp), 'Ayarlar: sabit genişlikli denetimler dar kapta taşmaz');

// 8 dil
const ui = read('src/i18n/uiTextTheme.ts') + read('src/i18n/uiTextThemeOpts.ts');
const langs = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];
const keys = ['set_aiButtonVisible', 'set_menuBarVisible', 'set_centeredLayout', 'set_quickInputPosition', 'set_layoutDensity', 'optCenter', 'optDefault',
  'layoutCustomize', 'layoutSidebarPos', 'layoutSidebar', 'layoutMenuBar', 'layoutActivityBar', 'layoutSecondary', 'layoutPanel', 'layoutStatusBar',
  'layoutAiButton', 'layoutAiButtonHint', 'layoutReset', 'layoutVisibility', 'layoutSidebarPosCap', 'layoutQuickInput', 'layoutDensity', 'layoutModes',
  'layoutFullScreen', 'layoutZen', 'layoutZenHint', 'layoutCentered', 'layoutClose'];
for (const k of keys) {
  const m = ui.match(new RegExp('\\n  ' + k + ': \\{\\r?\\n([^\\r\\n]+)'));
  ok(!!m && langs.every((l) => new RegExp('\\b' + l + ': "[^"]+"').test(m[1])), 'i18n 8 dil: ' + k);
}
// Kullanılan her layout* anahtarı tanımlı mı
const used = new Set([...(app + menu).matchAll(/t\('(layout[A-Za-z]+)'\)/g)].map((m) => m[1]));
for (const u of used) ok(keys.includes(u), 'kullanılan anahtar tanımlı: ' + u);
if (fails) console.log('\n' + fails + ' başarısız');
