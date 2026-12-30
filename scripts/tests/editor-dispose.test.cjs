// Monaco addCommand/addAction kayıtları editörle birlikte bırakılmalı: aksi halde her sekme global CommandsRegistry'de ayrık DOM tutar (30.12.2026 bulgusu, heap snapshot ile).
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const root = path.join(__dirname, '..', '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

const helper = read('src/services/editorDispose.ts');
assert(/ed\.addCommand\s*=/.test(helper) && /ed\.addAction\s*=/.test(helper), 'yardımcı addCommand ve addAction\'ı sarmalamalı');
assert(/onDidDispose\([^)]*\)|ed\.onDidDispose/.test(helper) && /\.dispose\(\)/.test(helper), 'editör atılınca kayıtlar bırakılmalı');

const area = read('src/components/EditorArea.tsx');
const mount = area.indexOf('onMount={(ed, mon) => {');
assert(mount > 0, 'ana editör onMount bulunamadı');
const rel = area.indexOf('releaseOnDispose(ed', mount), first = area.indexOf('ed.addCommand(', mount), bm = area.indexOf('attachBookmarks(ed, mon)', mount);
assert(rel > mount && rel < bm && rel < first, 'releaseOnDispose, ilk addCommand/attach* çağrısından ÖNCE çalışmalı');
console.log('ok   editör komut/eylem kayıtları editörle birlikte bırakılır');
