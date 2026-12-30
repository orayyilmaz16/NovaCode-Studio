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
function install(ipc, opts, onDeny, onCall) {
  const trusted = (event) => isTrustedSender(event, opts);
  const deny = (channel) => { try { if (onDeny) onDeny(String(channel)); } catch { /* günlük hatası akışı bozmaz */ } };
  const origHandle = typeof ipc.handle === 'function' ? ipc.handle.bind(ipc) : null;
  const origOn = typeof ipc.on === 'function' ? ipc.on.bind(ipc) : null;
  const origOnce = typeof ipc.once === 'function' ? ipc.once.bind(ipc) : null;
  if (origHandle) {
    ipc.handle = (channel, fn) => origHandle(channel, (event, ...args) => {
      if (!trusted(event)) { deny(channel); throw new Error('IPC reddedildi: güvenilmeyen gönderen'); }
      if (typeof onCall !== 'function') return fn(event, ...args);
      // Yük raporu (yalnız NOVA_PERF_IPC=1): kanal adı, süre ve yanıt boyutu; argüman/yanıt İÇERİĞİ hiçbir yere yazılmaz.
      const t0 = process.hrtime.bigint();
      const done = (res) => { try { const ms = Number(process.hrtime.bigint() - t0) / 1e6; let bytes = 0; try { bytes = res === undefined ? 0 : JSON.stringify(res).length; } catch { /* döngüsel/ikili */ } onCall(String(channel), ms, bytes); } catch { /* ölçüm akışı bozmaz */ } return res; };
      const out = fn(event, ...args);
      return out && typeof out.then === 'function' ? out.then(done, (e) => { done(undefined); throw e; }) : done(out);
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

/** onCall için toplayıcı: kanal başına çağrı sayısı, toplam/en uzun süre (ms), toplam yanıt boyutu (bayt). */
function createStats() {
  const m = new Map();
  return {
    record(ch, ms, bytes) { const s = m.get(ch) || { calls: 0, ms: 0, maxMs: 0, bytes: 0 }; s.calls++; s.ms += ms; if (ms > s.maxMs) s.maxMs = ms; s.bytes += bytes; m.set(ch, s); },
    top(n = 10) {
      const rows = [...m].map(([channel, s]) => ({ channel, calls: s.calls, totalMs: Math.round(s.ms * 10) / 10, maxMs: Math.round(s.maxMs * 10) / 10, totalKB: Math.round(s.bytes / 102.4) / 10 }));
      return { byCalls: rows.slice().sort((a, b) => b.calls - a.calls).slice(0, n), byTime: rows.slice().sort((a, b) => b.totalMs - a.totalMs).slice(0, n), byBytes: rows.slice().sort((a, b) => b.totalKB - a.totalKB).slice(0, n), channels: rows.length };
    },
  };
}

module.exports = { install, isTrustedSender, createStats };
