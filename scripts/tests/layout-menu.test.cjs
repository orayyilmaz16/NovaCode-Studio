// "Düzeni özelleştir" menüsü ve yapay zekâ düğmesini gizleme: statik sözleşme + 8 dil + ayar şeması.
// Çalıştırma: node scripts/tests/layout-menu.test.cjs
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };

const app = read('src/App.tsx');
const menu = read('src/components/LayoutMenu.tsx');
const schema = JSON.stringify(JSON.parse(read('src/services/settingsSchema.json')));
ok(/"id":"aiButtonVisible"[^}]*"default":true/.test(schema), 'şema: aiButtonVisible var, varsayılan açık');
ok((app.match(/\{aiButtonVisible && <button/g) || []).length === 2, 'App: iki başlık yapay zekâ düğmesi de aiButtonVisible ile gizlenir');
ok(/useSettingValue\('aiButtonVisible'\) !== false/.test(app), 'App: aiButtonVisible varsayılan açık okunur');
ok(/<LayoutMenu/.test(app) && (app.match(/layoutCustomize/g) || []).length >= 4, 'App: menü bağlı; düğme, Görünüm menüsü ve palette girişi var');
ok(/onSidebarSide=\{\(side\) => setSetting\('sidebarPosition', side\)\}/.test(app), 'App: kenar çubuğu konumu ayara yazılır');
ok(/aria-haspopup="dialog"/.test(app) && /aria-expanded=\{layoutMenu !== null\}/.test(app), 'App: düzen düğmesi erişilebilir (haspopup/expanded)');
ok(/key === 'Escape'/.test(menu) && /'mousedown'/.test(menu), 'LayoutMenu: Esc ve dışarı tıklamayla kapanır');
ok(/role="menuitemcheckbox"/.test(menu) && /role="radiogroup"/.test(menu), 'LayoutMenu: erişilebilir roller');
ok(/onReset=\{\(\) => \{[\s\S]*?'sidebarPosition', 'left'[\s\S]*?'aiButtonVisible', true/.test(app), 'App: sıfırla varsayılanları geri yazar');

const ui = read('src/i18n/uiTextTheme.ts');
const langs = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];
for (const k of ['set_aiButtonVisible', 'layoutCustomize', 'layoutSidebarPos', 'layoutSidebar', 'layoutActivityBar', 'layoutStatusBar', 'layoutTerminal', 'layoutAiPanel', 'layoutAiButton', 'layoutAiButtonHint', 'layoutReset']) {
  const m = ui.match(new RegExp('\\n  ' + k + ': \\{\\r?\\n([^\\r\\n]+)'));
  ok(!!m && langs.every((l) => new RegExp('\\b' + l + ': "').test(m[1])), 'i18n 8 dil: ' + k);
}
if (fails) console.log('\n' + fails + ' başarısız');
