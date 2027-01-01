// electron/dev/format-ext.cjs: harici biçimlendirici (DL2b) güvenlik sınırları.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
// electron modülü test ortamında yok: yalnız ipcMain gerekir
const origLoad = Module._load;
Module._load = function (req, ...a) { return req === 'electron' ? { ipcMain: { handle() {} }, app: { getPath: () => require('node:os').tmpdir() } } : origLoad.call(this, req, ...a); };
const F = require('../../electron/dev/format-ext.cjs');
Module._load = origLoad;
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
const root = path.join(__dirname, '..', '..');
(async () => {
  ok(Object.keys(F.TOOLS).join() === 'biome,black', 'izin listesi yalnız biome ve black');
  ok((await F.format({ root, tool: 'rm', ext: 'js', text: 'x' })).error === 'unsupported' && (await F.format({ root, tool: '__proto__', ext: 'js', text: 'x' })).error === 'unsupported' && (await F.format({ root, tool: 'constructor', ext: 'js', text: 'x' })).error === 'unsupported', 'bilinmeyen araç (prototip adları dahil) reddedilir');
  ok((await F.format({ root, tool: 'black', ext: 'js', text: 'x' })).error === 'unsupported' && (await F.format({ root, tool: 'biome', ext: 'py', text: 'x' })).error === 'unsupported' && (await F.format({ root, tool: 'biome', ext: '../x', text: 'x' })).error === 'unsupported', 'uzantı araca uygun olmalı');
  ok((await F.format({ root, tool: 'biome', ext: 'js', text: 'x'.repeat(F.MAX_IN + 1) })).error === 'too-large', 'girdi 1 MB ile sınırlı');
  ok((await F.format({ root: '', tool: 'biome', ext: 'js', text: 'x' })).error === 'no-folder', 'klasör yoksa çalışmaz');
  ok(!F.TOOLS.biome.args('ts').some((a) => /[\s"'&|<>^%]/.test(a)) && !F.TOOLS.black.args('py').some((a) => /[\s"'&|<>^%]/.test(a)), 'argümanlar sabit ve kabuk karakteri içermez');
  const src = fs.readFileSync(path.join(root, 'electron/dev/format-ext.cjs'), 'utf8');
  ok(/trust\.isTrusted\(root\)/.test(src) && !/node_modules/.test(src.replace(/\/\/.*$/gm, '')), 'güvenilmeyen klasörde çalışmaz; proje içi ikili aranmaz');
  ok(!/shell:\s*true|exec\(/.test(src) && /TIMEOUT_MS/.test(src) && /MAX_OUT/.test(src), 'kabuk yok, süre ve çıktı sınırı var');
  const br = fs.readFileSync(path.join(root, 'src/services/editorBridge.ts'), 'utf8');
  ok(/externalExt\(fs\.formatter/.test(br) && /formatExternal\(before/.test(br), 'seçili araç varsa ve tür uygunsa harici biçimlendirici, yoksa Prettier');
  const sc = JSON.parse(fs.readFileSync(path.join(root, 'src/services/settingsSchema.json'), 'utf8'));
  const set = JSON.stringify(sc).includes('"id":"formatter"');
  ok(set, 'ayar şemasında "formatter" seçimi var (varsayılan prettier)');
  console.log(`format-ext: ${n} denetim geçti`);
})();
