'use strict';
// Gizlilik "veri akışı özeti" (21.12.2026): metinler 8 dilde, her satırın açık/kapalı çifti var, bağlı ayarlar şemada ve varsayılanlar doğru.
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
let fails = 0;
const ok = (c, m) => { if (c) console.log('ok  ' + m); else { fails++; console.log('FAIL ' + m); } };
const rd = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const txt = rd('src/i18n/uiTextPrivacy.ts');
const keys = [...txt.matchAll(/^  (df\w+): \{/gm)].map((m) => m[1]);
const LANGS = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];
for (const k of keys) {
  const blk = new RegExp(`  ${k}: \\{([\\s\\S]*?)\\n  \\},`).exec(txt)[1];
  ok(LANGS.every((l) => new RegExp(`\\b${l}: "`).test(blk)), `${k}: 8 dilde`);
}
for (const r of ['dfAnalytics', 'dfCollab', 'dfUpdate', 'dfHistory']) ok(keys.includes(r) && keys.includes(r + 'On') && keys.includes(r + 'Off'), `${r}: açık ve kapalı metni var`);
const schema = JSON.parse(rd('src/services/settingsSchema.json')).settings;
const def = (id) => (schema.find((s) => s.id === id) || {}).default;
ok(def('analyticsEnabled') === false, 'anonim sayaç varsayılan KAPALI (rıza olmadan veri gitmez)');
ok(def('collabEnabled') === false, 'ortak düzenleme varsayılan kapalı');
ok(def('updateAutoCheck') === true && def('localHistory') === true, 'güncelleme denetimi ve yerel geçmiş ayarları şemada');
const page = rd('src/components/SettingsPage.tsx');
ok(/<DataFlowSummary \/>/.test(page) && /useSettingValue\('analyticsEnabled'\) === true/.test(page) && /useSettingValue\('collabEnabled'\) === true/.test(page), 'Güven sayfası özeti gösterir; sayaç ve ortak düzenleme yalnız açıkça true ise "açık"');
ok(!/setSetting|set\(/.test(/const DataFlowSummary[\s\S]*?\n};\n/.exec(page)[0]), 'özet yalnız okur, ayar değiştirmez');
console.log(fails ? `\n${fails} test başarısız` : '\nTüm veri akışı özeti testleri geçti');
process.exit(fails ? 1 : 0);
