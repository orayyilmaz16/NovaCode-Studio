// ipc-input-report.mjs sınıflandırıcısı (saf): argüman, doğrulama işareti ve yol doğrulayıcısı tespiti.
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
(async () => {
  const { classify, pending } = await import(pathToFileURL(path.join(__dirname, '..', 'ipc-input-report.mjs')).href);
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
  // bekleyen/bayat mantığı (saf)
  const rows = classify(src, 'x.cjs');
  const unv = rows.filter((x) => x.args.length && x.validated === false);
  ok(pending(unv, rows, {}).pending.length === unv.length, 'incelenmemiş işaretsiz işleyici bekleyen sayılır');
  ok(pending(unv, rows, Object.fromEntries(unv.map((x) => [x.channel, 'neden']))).pending.length === 0, 'incelenmiş kayıt bekleyenden düşer');
  ok(pending(unv, rows, { 'yok:kanal': 'x' }).stale.join() === 'yok:kanal', 'var olmayan kanal bayat kayıt sayılır');
  // GERÇEK DEPO: işaretsiz her işleyici scripts/ipc-reviewed.json'da NEDENİYLE kayıtlı olmalı (yeni işleyici sessizce doğrulamasız giremez)
  const fs = require('node:fs');
  const root = path.join(__dirname, '..', '..');
  const walk = (d, out = []) => { for (const e of fs.readdirSync(path.join(root, d))) { const rel = d + '/' + e; if (fs.statSync(path.join(root, rel)).isDirectory()) walk(rel, out); else if (/\.cjs$/.test(e)) out.push(rel); } return out; };
  const files = [...fs.readdirSync(root).filter((f) => /^electron-(?!preload).*\.cjs$/.test(f)), ...walk('electron')];
  const real = files.flatMap((f) => classify(fs.readFileSync(path.join(root, f), 'utf8'), f));
  const reviewed = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'ipc-reviewed.json'), 'utf8'));
  const res = pending(real.filter((x) => x.args.length && x.validated === false), real, reviewed);
  ok(res.pending.length === 0, 'gerçek depo: incelenmemiş doğrulamasız IPC işleyici yok -> ' + res.pending.map((x) => x.channel).join(','));
  const pathOpen = real.filter((x) => x.args.length && x.pathChecked === false && !Object.prototype.hasOwnProperty.call(reviewed, x.channel));
  ok(pathOpen.length === 0, 'gerçek depo: yol adlı argüman alıp doğrulayıcısı görünmeyen her işleyici elle incelenmiş -> ' + pathOpen.map((x) => x.channel).join(','));
  ok(res.stale.length === 0, 'ipc-reviewed.json bayat kanal içermiyor -> ' + res.stale.join(','));
  ok(Object.entries(reviewed).filter(([k]) => !k.startsWith('_')).every(([, v]) => typeof v === 'string' && v.length >= 12), 'her incelenmiş kayıtta açıklayıcı neden var');
  console.log(`ipc-input-report: ${n} denetim geçti`);
})().catch((e) => { console.error(e); process.exit(1); });
