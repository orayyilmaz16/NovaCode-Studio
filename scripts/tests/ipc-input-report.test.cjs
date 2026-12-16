// ipc-input-report.mjs sınıflandırıcısı (saf): argüman, doğrulama işareti ve yol doğrulayıcısı tespiti.
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const { classify } = await import(pathToFileURL(path.join(__dirname, '..', 'ipc-input-report.mjs')).href);
  let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
  const src = [
    "ipcMain.handle('a:none', () => 1);",
    "ipcMain.handle('a:safe', async (_e, filePath) => { if (!isValidPath(filePath)) return 0; return 1; });",
    "ipcMain.handle('a:raw', async (_event, filePath) => { return fs.readFileSync(filePath); });",
    "ipcMain.handle('a:typed', (_e, id) => (typeof id === 'string' ? 1 : 0));",
    "ipcMain.handle('a:guard', guard(async (repoPath, paths) => 1));",
  ].join('\n');
  const r = Object.fromEntries(classify(src, 'x.cjs').map((x) => [x.channel, x]));
  ok(r['a:none'].args.length === 0 && r['a:none'].validated === null, 'argümansız işleyici doğrulama istemez');
  ok(r['a:safe'].args[0] === 'filePath' && r['a:safe'].validated === true && r['a:safe'].pathChecked === true, 'isValidPath yol doğrulaması sayılır');
  ok(r['a:raw'].validated === false && r['a:raw'].pathChecked === false, 'ham yol kullanımı aday olarak işaretlenir');
  ok(r['a:typed'].validated === true && r['a:typed'].pathChecked === null, 'tip denetimi doğrulama işareti; yol adlı argüman yok');
  ok(r['a:raw'].line === 3, 'satır numarası doğru');
  console.log(`ipc-input-report: ${n} denetim geçti`);
})().catch((e) => { console.error(e); process.exit(1); });
