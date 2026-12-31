'use strict';
// Ana pencere kapanış akışı: kaydedilmemiş değişiklik denetimi renderer'dadır (app:close-request → app:close-response).
// electron-main.cjs'ten taşındı (G3, 31.12.2026): davranış aynı. Durum (forceClose, closePending, closeTimer, quitAfterClose) bu modülde kapalıdır.
// Renderer yanıt vermezse (donmuş/yüklenmemiş) zaman aşımından sonra pencere kapatılır; çökme/yanıtsızlıkta da kullanıcı beklenmez.

/**
 * @param {{ getWindow: () => any, isQuitting: () => boolean, timeoutMs?: number }} deps
 */
function create({ getWindow, isQuitting, timeoutMs = 5000 }) {
  let forceClose = false;    // renderer onayladı ya da zaman aşımı: pencere gerçekten kapanır
  let closePending = false;
  let closeTimer = null;
  let quitAfterClose = false;

  const clearTimer = () => { if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; } };
  const alive = () => { const w = getWindow(); return w && !w.isDestroyed() ? w : null; };

  function settle(allow) {
    if (!closePending) return;
    closePending = false;
    clearTimer();
    if (!allow) { quitAfterClose = false; return; }
    forceClose = true;
    const w = alive();
    if (w) w.close();
  }

  /** mainWindow 'close' olayı */
  function onClose(event) {
    if (isQuitting() || forceClose) return;
    const w = getWindow();
    const wc = w.webContents;
    // Yüklenmemiş/çökmüş sayfa soruyu yanıtlayamaz: doğrudan kapat
    if (wc.isDestroyed() || wc.isCrashed() || wc.isLoading()) return;
    event.preventDefault();
    if (closePending) return;
    closePending = true;
    closeTimer = setTimeout(() => settle(true), timeoutMs);
    wc.send('app:close-request');
  }
  /** Renderer onay penceresini açtıysa zamanlayıcı durur; donma olursa yeniden başlar */
  function onUnresponsive() {
    if (!closePending) return;
    if (closeTimer) clearTimeout(closeTimer);
    closeTimer = setTimeout(() => settle(true), timeoutMs);
  }
  /** mainWindow 'closed' olayında durumu sıfırlar; çıkış istenmişse true döner (çağıran app.quit() yapar). */
  function onClosed() {
    clearTimer();
    closePending = false;
    forceClose = false;
    const q = quitAfterClose;
    quitAfterClose = false;
    return q;
  }

  function register({ ipcMain, fromMain }) {
    // Çıkış menüsü/düğmesi de kaydedilmemiş değişiklik denetiminden geçer (pencere kapatma yolu)
    ipcMain.handle('app:quit', (e) => {
      if (!fromMain(e)) return;
      quitAfterClose = true;
      getWindow().close();
    });
    // Renderer "yaşıyorum, kullanıcıya soruyorum" der: kapanış zamanlayıcısı karar gelene kadar durur
    ipcMain.on('app:close-pending', (e) => {
      if (!fromMain(e) || !closePending) return;
      clearTimer();
    });
    // Renderer yanıtı: true = kapat, false = vazgeç
    ipcMain.on('app:close-response', (e, allow) => {
      if (fromMain(e) && typeof allow === 'boolean') settle(allow);
    });
  }

  return { settle, onClose, onUnresponsive, onClosed, register };
}

module.exports = { create };
