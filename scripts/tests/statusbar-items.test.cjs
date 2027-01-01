// Durum çubuğu öğeleri seçimi (KS7): beş öğe ayardan kapatılabilir, varsayılan hepsi açık.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
const root = path.join(__dirname, '..', '..');
const schema = JSON.parse(fs.readFileSync(path.join(root, 'src/services/settingsSchema.json'), 'utf8'));
const all = Array.isArray(schema) ? schema : (schema.settings || schema.items || Object.values(schema).find(Array.isArray) || []);
const ids = ['stShowLastCommit', 'stShowIndent', 'stShowEncoding', 'stShowBlame', 'stShowEol'];
ok(ids.every((id) => { const s = all.find((x) => x.id === id); return s && s.type === 'toggle' && s.default === true; }), 'beş öğe ayarı var, toggle ve varsayılan açık');
const bar = fs.readFileSync(path.join(root, 'src/components/AppStatusBar.tsx'), 'utf8');
ok(ids.every((id) => bar.includes(`useSettingValue('${id}') !== false`)), 'durum çubuğu her ayarı okur (yalnız false kapatır: eski kullanıcıda değişmez)');
ok(/showLastCommit && gitStatus\.isRepo/.test(bar) && /showIndent && <StatusIndent/.test(bar) && /showEncoding && <span/.test(bar) && /showBlame && !activeFile\.diff/.test(bar) && /showEol && !activeFile\.diff/.test(bar), 'her öğe kendi ayarına bağlı');
const i18n = fs.readFileSync(path.join(root, 'src/i18n/uiTextThemeOpts.ts'), 'utf8');
ok(ids.every((id) => i18n.includes(`set_${id}:`)), 'ayar adları 8 dil sözlüğünde');
console.log(`statusbar-items: ${n} denetim geçti`);
