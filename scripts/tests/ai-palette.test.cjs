// Komut paleti: yapay zekâ editör eylemleri (G80). Paletteki her komut gerçekten kayıtlı bir Monaco eylemine bağlı olmalı.
// Çalıştırma: node scripts/tests/ai-palette.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const rd = (f) => fs.readFileSync(path.join(__dirname, '..', '..', f), 'utf8');
const menus = rd('src/services/appMenus.ts');
const editor = rd('src/components/EditorArea.tsx');
const ids = [...menus.matchAll(/id: 'ai[A-Za-z]+', label: [^\n]*runEditorAction\('([^']+)'\)/g)].map((m) => m[1]);
ok(ids.length === 8, 'palette sekiz yapay zekâ editör eylemi var', ids.join());
const kinds = [...rd('src/services/codeAsk.ts').matchAll(/CODE_KINDS = \[([^\]]+)\]/g)][0][1].match(/code-[a-z]+/g);
for (const id of ids) {
  const m = /^nova\.codeAsk\.(.+)$/.exec(id);
  const known = m ? kinds.includes(m[1]) && /`nova\.codeAsk\.\$\{kind\}`/.test(editor) : editor.includes(`id: '${id}'`);
  ok(known, `${id} EditorArea'da kayıtlı`);
}
const keys = [...menus.matchAll(/id: 'ai[A-Za-z]+', label: `\$\{t\('cmdAiGroup'\)\}: \$\{t\('(\w+)'\)\}`/g)].map((m) => m[1]);
const txt = rd('src/i18n/uiTextAi.ts') + rd('src/i18n/uiTextAiRest.ts') + rd('src/i18n/uiText.ts');
ok(keys.length === 8 && keys.every((k) => { const i = txt.indexOf(`  ${k}: {`); if (i < 0) return false; const b = txt.slice(i, txt.indexOf('\n  },', i) + 1); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'palet etiketleri 8 dilde', keys.join());
ok(/import '\.\.\/i18n\/uiTextAi'/.test(menus) && /cmdAiGroup/.test(rd('src/i18n/uiTextAi.ts') + rd('src/i18n/uiTextAiRest.ts')), 'metin modülü yüklenir, grup öneki var');
console.log(fails ? `\n${fails} test başarısız` : '\nai-palette testleri geçti');
