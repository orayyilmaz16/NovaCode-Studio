'use strict';
// Ana süreç kabuk IPC'si: yerel çökme günlüğü (crashlog:*) ve pencere düğmeleri (win:*). electron-main.cjs'ten taşındı (G3, 31.12.2026): davranış aynı.
// Her kanal gönderenin ana pencere (crashlog) ya da bilinen pencerelerden biri (win) olduğunu doğrular. Çökme günlüğü yalnız yerelde kalır (docs/brain/actions/monitoring.md).

const CRASH_REPORT_KINDS = new Set(['renderer-error', 'renderer-rejection', 'render-boundary']);

/**
 * @param {{ ipcMain: import('electron').IpcMain, BrowserWindow: typeof import('electron').BrowserWindow, crashLog: any,
 *           fromMain: (e: any) => boolean, getMainWindow: () => any, getAgentWindow: () => any }} deps
 */
function register({ ipcMain, BrowserWindow, crashLog, fromMain, getMainWindow, getAgentWindow }) {
  ipcMain.on('crashlog:report', (e, kind, info) => {
    if (!fromMain(e) || !CRASH_REPORT_KINDS.has(kind)) return;
    crashLog.report(kind, info && typeof info === 'object' ? { name: info.name, message: info.message, stack: info.stack } : { message: info });
  });
  ipcMain.handle('crashlog:count', (e) => (fromMain(e) ? crashLog.list().length : 0));
  ipcMain.handle('crashlog:text', (e) => (fromMain(e) ? crashLog.text() : ''));
  ipcMain.handle('crashlog:clear', (e) => { if (fromMain(e)) crashLog.clear(); return true; });

  // Bellek göstergesi (PF2): yalnız ana pencere; süreç türü + MB toplamı
  ipcMain.handle('app:memory', (e) => {
    if (!fromMain(e)) return null;
    try { return require('./memory-metrics.cjs').summarize(require('electron').app.getAppMetrics()); } catch { return null; }
  });

  // Disk kullanımı (PF5): yalnız ana pencere; sabit klasör listesi, etiket + bayt (yol yok), salt okunur
  ipcMain.handle('app:diskUsage', async (e) => {
    if (!fromMain(e)) return null;
    try { return require('./disk-usage.cjs').measure(require('electron').app.getPath('userData')); } catch { return null; }
  });

  // Ortam kontrolü (PR7): yalnız ana pencere; sabit araç listesi, yalnız sürüm metni
  ipcMain.handle('app:envCheck', async (e) => {
    if (!fromMain(e)) return null;
    try { return await require('./env-check.cjs').check(require('electron').app.getPath('userData')); } catch { return null; }
  });

  // Güç tasarrufu (PF6): pilde mi? Yalnız ikili durum; ana pencereye değişim olayı gider
  ipcMain.handle('app:onBattery', (e) => { if (!fromMain(e)) return false; try { return require('electron').powerMonitor.isOnBatteryPower(); } catch { return false; } });
  try {
    const ready = require('electron').app.whenReady();
    if (ready && typeof ready.then === 'function') ready.then(() => {
    const pm = require('electron').powerMonitor;
    const push = (v) => { const w = getMainWindow(); if (w && !w.isDestroyed()) w.webContents.send('power:battery', v); };
    pm.on('on-battery', () => push(true));
    pm.on('on-ac', () => push(false));
  }).catch(() => undefined);
  } catch { /* güç izleme yoksa uygulama yine çalışır */ }

  // Güvenlik tanı raporu (GV9): gerçek çalışma zamanı değerleri; yol/klasör adı yok, yalnız güvenilen klasör sayısı
  ipcMain.handle('app:securityInfo', (e) => {
    if (!fromMain(e)) return null;
    try {
      const w = getMainWindow();
      const p = w && !w.isDestroyed() ? w.webContents.getLastWebPreferences() : {};
      const v = process.versions;
      return {
        app: require('electron').app.getVersion(), electron: v.electron || '', chrome: v.chrome || '', node: v.node || '', platform: process.platform, arch: process.arch,
        prefs: { nodeIntegration: p.nodeIntegration, contextIsolation: p.contextIsolation, sandbox: p.sandbox, webSecurity: p.webSecurity },
        trustedFolders: require('../security/trust.cjs').listStore().folders.length,
      };
    } catch { return null; }
  });

  const senderWin = (e) => {
    const w = BrowserWindow.fromWebContents(e.sender);
    return w && !w.isDestroyed() && (w === getMainWindow() || w === getAgentWindow()) ? w : null;
  };
  ipcMain.handle('win:minimize', (e) => { const w = senderWin(e); if (w) w.minimize(); });
  ipcMain.handle('win:toggle-maximize', (e) => {
    const w = senderWin(e);
    if (!w) return false;
    if (w.isMaximized()) w.unmaximize(); else w.maximize();
    return w.isMaximized();
  });
  ipcMain.handle('win:close', (e) => { const w = senderWin(e); if (w) w.close(); });
  ipcMain.handle('win:is-maximized', (e) => { const w = senderWin(e); return w ? w.isMaximized() : false; });
}

module.exports = { register, CRASH_REPORT_KINDS };
