// IPC gönderen doğrulaması (Electron güvenlik kontrol listesi #17): renderer'dan gelen HER kanal, ana pencerenin
// ANA çerçevesinden ve uygulamanın kendi adresinden gelmediyse reddedilir. Alt çerçeve (iframe önizleme), başka
// pencere/webContents ya da yönlendirilmiş sayfa kanal çağıramaz. Kural: docs/brain/actions/security-kvkk.md
// Tek yerde, kayıttan ÖNCE kurulur; böylece sonradan eklenen her kanal otomatik korunur (tek tek denetim unutulmaz).

/** Olay güvenilir mi? getWindow: ana pencere, isAllowedUrl: çerçeve adresi uygulamanın kendi sayfası mı. */
function isTrustedSender(event, { getWindow, getWindows, isAllowedUrl }) {
  try {
    // getWindows (ana + ajan penceresi, aynı uygulama paketi) varsa onlar, yoksa yalnız getWindow güvenilir sayılır
    const list = typeof getWindows === 'function' ? getWindows() : [getWindow()];
    const win = (list || []).find((w) => w && !w.isDestroyed() && event && event.sender === w.webContents);
    if (!win) return false;
    const frame = event.senderFrame;
    if (!frame || frame.parent) return false; // alt çerçeve kanal çağıramaz
    return typeof isAllowedUrl === 'function' ? !!isAllowedUrl(frame.url) : true;
  } catch { return false; }
}

/**
 * ipcMain.handle / on / once yöntemlerini sarar. Reddedilen invoke hata fırlatır, send sessizce düşer
 * (sendSync ise null döner). onDeny(kanal) yalnız kanal adını alır: içerik günlüğe girmez.
 */
function install(ipc, opts, onDeny) {
  const trusted = (event) => isTrustedSender(event, opts);
  const deny = (channel) => { try { if (onDeny) onDeny(String(channel)); } catch { /* günlük hatası akışı bozmaz */ } };
  const origHandle = typeof ipc.handle === 'function' ? ipc.handle.bind(ipc) : null;
  const origOn = typeof ipc.on === 'function' ? ipc.on.bind(ipc) : null;
  const origOnce = typeof ipc.once === 'function' ? ipc.once.bind(ipc) : null;
  if (origHandle) {
    ipc.handle = (channel, fn) => origHandle(channel, (event, ...args) => {
      if (!trusted(event)) { deny(channel); throw new Error('IPC reddedildi: güvenilmeyen gönderen'); }
      return fn(event, ...args);
    });
  }
  const wrapListener = (channel, fn) => (event, ...args) => {
    if (!trusted(event)) { deny(channel); if (event) event.returnValue = null; return undefined; }
    return fn(event, ...args);
  };
  if (origOn) ipc.on = (channel, fn) => origOn(channel, wrapListener(channel, fn));
  if (origOnce) ipc.once = (channel, fn) => origOnce(channel, wrapListener(channel, fn));
  return { isTrusted: trusted };
}

module.exports = { install, isTrustedSender };
