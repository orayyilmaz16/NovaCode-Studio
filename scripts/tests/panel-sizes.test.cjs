'use strict';
// usePanelSizes (App.tsx bölmesi, 21.12.2026): anahtarlar ve varsayılanlar eskisiyle AYNI olmalı (kullanıcının kayıtlı boyutları bozulmasın).
const { appSource } = require('./_app-src.cjs');
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', '..');
let fails = 0;
const ok = (c, m) => { if (c) console.log('ok  ' + m); else { fails++; console.log('FAIL ' + m); } };
const hook = fs.readFileSync(path.join(ROOT, 'src', 'services', 'usePanelSizes.ts'), 'utf8');
const app = appSource();
for (const [k, d] of [['nova.sidebarWidth', 256], ['nova.terminalHeight', 208], ['nova.previewWidth', 560], ['nova.aiWidth', 380]]) {
  ok(new RegExp(`\\['${k.replace('.', '\\.')}', ${d}\\]`).test(hook), `${k} anahtarı ve varsayılan ${d} değişmedi`);
}
ok(/saveStoredNumber\(key, v\)/.test(hook) && /\[key, v\]/.test(hook), 'değer değişince saklanır');
ok(/usePanelSizes\(\)/.test(app) && !/useState\(\(\) => loadStoredNumber\('nova\.(sidebarWidth|terminalHeight|previewWidth|aiWidth)'/.test(app), 'App.tsx kancayı kullanır, eski useState kalmadı');
// usePanelState (App.tsx bölmesi, 2. dilim): başlangıç değerleri eskisiyle aynı, ajan penceresi AI paneliyle birlikte açık kalmaz
const st = fs.readFileSync(path.join(ROOT, 'src', 'services', 'usePanelState.ts'), 'utf8');
ok(/useState<SidebarTab>\('files'\)/.test(st) && /useState<'preview' \| 'ai' \| null>\(null\)/.test(st), 'kenar çubuğu sekmesi files, sağ panel kapalı başlar');
ok(/showRightPanel === 'ai'\) setAgentOpen\(false\)/.test(st), 'AI paneli açılınca ajan penceresi kapanır');
ok(/window\.innerWidth >= 760/.test(st) && /useState\(false\);\n  const \[terminalMaximized/.test(st), 'telefonda kenar çubuğu kapalı, terminal kapalı başlar');
ok(/usePanelState\(\)/.test(app) && !/const \[(zen|sidebarVisible|showBottomTerminal|terminalMaximized|showRightPanel|activeSidebarTab|agentOpen), /.test(app), 'App.tsx kancayı kullanır, eski useState kalmadı');
console.log(fails ? `\n${fails} test başarısız` : '\nTüm panel boyutu testleri geçti');
process.exit(fails ? 1 : 0);
