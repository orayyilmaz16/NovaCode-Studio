'use strict';
// Çoklu klasör çalışma alanı IPC'si (G69). Renderer YOL GÖNDEREMEZ: klasörü ana süreç seçtirir (`ws:rootPick`), ekleme yalnız o seçime ve `confirmed === true`'ya bağlıdır.
// Çalışma alanı dosyası `.nova-workspace.json` ana klasörde durur (göreli yollar); içe aktarma da aynı pick/onay hattından geçer.
const fs = require('fs');
const path = require('path');

function register({ ipcMain, dialog, getWindow, getRoot, roots, trust }) {
  let picked = null; // son seçilen klasör (gerçek yol) — ekleme yalnız buna izin verir
  let imported = []; // içe aktarma önerisi
  const FILE = '.nova-workspace.json';
  const info = () => ({ primary: roots.primary(), extras: roots.list().map((p) => ({ path: p, name: path.basename(p), trusted: trust.isTrusted(p) })) });

  ipcMain.handle('ws:roots', () => info());

  ipcMain.handle('ws:rootPick', async () => {
    if (!getRoot()) return { ok: false, error: 'no-folder' };
    const win = getWindow();
    const r = await dialog.showOpenDialog(win && !win.isDestroyed() ? win : undefined, { properties: ['openDirectory'] });
    if (r.canceled || !r.filePaths[0]) return { ok: false, error: 'canceled' };
    const c = roots.check(r.filePaths[0]);
    if (!c.ok) return { ok: false, error: c.reason };
    picked = c.path;
    return { ok: true, path: c.path, name: path.basename(c.path), trusted: trust.isTrusted(c.path) };
  });

  // Ekleme: yalnız son seçilen klasör; güvenilmiyorsa `trust === true` ile açıkça güven verilmeli
  ipcMain.handle('ws:rootAdd', (_e, req) => {
    const o = req && typeof req === 'object' ? req : {};
    if (o.confirmed !== true) return { ok: false, error: 'not-confirmed' };
    if (!picked) return { ok: false, error: 'nothing-picked' };
    const target = picked; picked = null;
    return roots.add(target, { trust: o.trust === true ? (p) => trust.trustFolder(p) : undefined });
  });

  ipcMain.handle('ws:rootRemove', (_e, req) => {
    const p = req && typeof req === 'object' && typeof req.path === 'string' ? req.path : '';
    return p ? roots.remove(p) : { ok: false, error: 'invalid' };
  });

  // Dışa aktar: ana klasörde .nova-workspace.json (göreli yollar; ana klasörün dışındaki ek köklerde ../ ile)
  ipcMain.handle('ws:rootsExport', async () => {
    const primary = roots.primary();
    if (!primary) return { ok: false, error: 'no-folder' };
    const body = { version: 1, folders: roots.list().map((p) => ({ path: path.relative(primary, p).split(path.sep).join('/') || '.' })) };
    try { await fs.promises.writeFile(path.join(primary, FILE), JSON.stringify(body, null, 2) + '\n', 'utf8'); } catch { return { ok: false, error: 'write-failed' }; }
    return { ok: true, count: body.folders.length };
  });

  // İçe aktar: dosya okunur, her klasör doğrulanır, öneri döner (henüz eklenmez)
  ipcMain.handle('ws:rootsImport', async () => {
    const primary = roots.primary();
    if (!primary) return { ok: false, error: 'no-folder' };
    let doc;
    try { doc = JSON.parse(await fs.promises.readFile(path.join(primary, FILE), 'utf8')); } catch { return { ok: false, error: 'no-file' }; }
    const list = doc && Array.isArray(doc.folders) ? doc.folders.slice(0, 20) : [];
    imported = []; const out = [];
    for (const f of list) {
      const rel = f && typeof f.path === 'string' ? f.path : '';
      if (!rel || rel.length > 500 || rel === '.') continue;
      const abs = path.resolve(primary, rel);
      const c = roots.check(abs);
      out.push({ path: abs, ok: c.ok, reason: c.ok ? '' : c.reason, trusted: c.ok ? trust.isTrusted(c.path) : false });
      if (c.ok) imported.push(c.path);
    }
    return { ok: true, folders: out };
  });
  ipcMain.handle('ws:rootsImportApply', (_e, req) => {
    const o = req && typeof req === 'object' ? req : {};
    if (o.confirmed !== true) return { ok: false, error: 'not-confirmed' };
    const todo = imported; imported = [];
    let added = 0; const failed = [];
    for (const p of todo) { const r = roots.add(p, { trust: o.trust === true ? (x) => trust.trustFolder(x) : undefined }); if (r.ok) added++; else failed.push(r.reason); }
    return { ok: true, added, failed };
  });
}

module.exports = { register };
