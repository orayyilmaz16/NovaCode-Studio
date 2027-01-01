// Katlama komutları (ED2): palet girdileri Monaco'nun gerçekte tanımladığı eylem kimliklerine bağlı olmalı.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..', '..');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
const menus = fs.readFileSync(path.join(root, 'src/services/appMenus.ts'), 'utf8');
const ids = ['editor.foldAll', 'editor.unfoldAll', 'editor.foldAllBlockComments', 'editor.foldLevel'];
const dir = path.join(root, 'node_modules/monaco-editor/esm/vs/editor/contrib/folding/browser');
const monaco = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n') : '';
ok(monaco.length > 0, 'Monaco katlama modülü bulundu');
ok(ids.every((i) => monaco.includes("'" + i) || monaco.includes('"' + i)), "palet eylem kimlikleri Monaco'da tanımlı");
ok(ids.every((i) => menus.includes(i)) && /foldLevel\$\{n\}/.test(menus) && /\[1, 2, 3\]/.test(menus), 'palette: tümünü katla/aç, yorumlar ve seviye 1-3 bağlı');
const txt = fs.readFileSync(path.join(root, 'src/i18n/uiText.ts'), 'utf8');
ok(['cmdFoldAll', 'cmdUnfoldAll', 'cmdFoldComments', 'cmdFoldLevel'].every((k) => new RegExp(k + ': \\{').test(txt)) && /Katla: seviye \{n\}/.test(txt), 'metinler sözlükte ({n} yer tutucusu)');
console.log(`fold-commands: ${n} denetim geçti`);
