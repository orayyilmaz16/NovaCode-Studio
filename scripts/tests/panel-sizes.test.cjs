'use strict';
// usePanelSizes (App.tsx bölmesi, 21.12.2026): anahtarlar ve varsayılanlar eskisiyle AYNI olmalı (kullanıcının kayıtlı boyutları bozulmasın).
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
let fails = 0;
const ok = (c, m) => { if (c) console.log('ok  ' + m); else { fails++; console.log('FAIL ' + m); } };
const hook = fs.readFileSync(path.join(ROOT, 'src', 'services', 'usePanelSizes.ts'), 'utf8');
const app = fs.readFileSync(path.join(ROOT, 'src', 'App.tsx'), 'utf8');
for (const [k, d] of [['nova.sidebarWidth', 256], ['nova.terminalHeight', 208], ['nova.previewWidth', 560], ['nova.aiWidth', 380]]) {
  ok(new RegExp(`\\['${k.replace('.', '\\.')}', ${d}\\]`).test(hook), `${k} anahtarı ve varsayılan ${d} değişmedi`);
}
ok(/saveStoredNumber\(key, v\)/.test(hook) && /\[key, v\]/.test(hook), 'değer değişince saklanır');
ok(/usePanelSizes\(\)/.test(app) && !/useState\(\(\) => loadStoredNumber\('nova\.(sidebarWidth|terminalHeight|previewWidth|aiWidth)'/.test(app), 'App.tsx kancayı kullanır, eski useState kalmadı');
console.log(fails ? `\n${fails} test başarısız` : '\nTüm panel boyutu testleri geçti');
process.exit(fails ? 1 : 0);
