// electron/app/close-flow.cjs: kapanış denetimi akışı (G3). Sahte pencere ve IPC ile; gerçek Electron gerekmez.
const assert = require('node:assert/strict');
const { create } = require('../../electron/app/close-flow.cjs');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
const mkWin = (wcState = {}) => {
  const w = { closed: 0, sent: [], destroyed: false, isDestroyed() { return this.destroyed; }, close() { this.closed++; },
    webContents: { isDestroyed: () => false, isCrashed: () => !!wcState.crashed, isLoading: () => !!wcState.loading, send(c) { w.sent.push(c); } } };
  return w;
};
const mkIpc = () => { const h = {}; return { handle: (c, f) => { h[c] = f; }, on: (c, f) => { h[c] = f; }, h }; };
const ev = () => { const e = { prevented: false, preventDefault() { e.prevented = true; } }; return e; };

(async () => {
  // 1) onay akışı
  let quitting = false; let w = mkWin();
  let f = create({ getWindow: () => w, isQuitting: () => quitting, timeoutMs: 30 });
  const ipc = mkIpc(); f.register({ ipcMain: ipc, fromMain: () => true });
  let e = ev(); f.onClose(e);
  ok(e.prevented && w.sent.join() === 'app:close-request', 'kapat: olay durdurulur, renderer\'a soru gider');
  e = ev(); f.onClose(e);
  ok(e.prevented && w.sent.length === 1, 'bekleyen soru varken ikinci kapat yeni soru göndermez');
  ipc.h['app:close-response']({}, true);
  ok(w.closed === 1, 'onay gelince pencere gerçekten kapanır');
  e = ev(); f.onClose(e);
  ok(!e.prevented, 'onaydan sonraki kapat engellenmez (forceClose)');
  ok(f.onClosed() === false, 'kapandıktan sonra çıkış istenmedi');

  // 2) vazgeç
  w = mkWin(); f = create({ getWindow: () => w, isQuitting: () => false, timeoutMs: 30 }); const ipc2 = mkIpc(); f.register({ ipcMain: ipc2, fromMain: () => true });
  e = ev(); f.onClose(e); ipc2.h['app:close-response']({}, false);
  ok(w.closed === 0, 'vazgeçilince pencere kapanmaz');
  e = ev(); f.onClose(e);
  ok(e.prevented && w.sent.length === 2, 'vazgeçtikten sonra yeniden sorulur');
  ipc2.h['app:close-response']({}, 'evet'); ok(w.closed === 0, 'boolean olmayan yanıt yok sayılır');
  f.settle(false);

  // 3) zaman aşımı ve bekleme durdurma
  w = mkWin(); f = create({ getWindow: () => w, isQuitting: () => false, timeoutMs: 30 }); const ipc3 = mkIpc(); f.register({ ipcMain: ipc3, fromMain: () => true });
  f.onClose(ev()); await new Promise((r) => setTimeout(r, 70));
  ok(w.closed === 1, 'yanıt gelmezse zaman aşımında pencere kapanır');
  w = mkWin(); f = create({ getWindow: () => w, isQuitting: () => false, timeoutMs: 30 }); const ipc4 = mkIpc(); f.register({ ipcMain: ipc4, fromMain: () => true });
  f.onClose(ev()); ipc4.h['app:close-pending']({}); await new Promise((r) => setTimeout(r, 70));
  ok(w.closed === 0, 'close-pending zamanlayıcıyı durdurur (kullanıcı onay kutusunda)');
  f.onUnresponsive(); await new Promise((r) => setTimeout(r, 70));
  ok(w.closed === 1, 'donarsa zamanlayıcı yeniden başlar');

  // 4) atlamalar
  quitting = true; w = mkWin(); f = create({ getWindow: () => w, isQuitting: () => quitting }); e = ev(); f.onClose(e);
  ok(!e.prevented, 'uygulama çıkarken denetim yok');
  quitting = false; for (const st of [{ crashed: true }, { loading: true }]) { w = mkWin(st); f = create({ getWindow: () => w, isQuitting: () => false }); e = ev(); f.onClose(e); ok(!e.prevented && !w.sent.length, 'çökmüş/yüklenmemiş sayfa doğrudan kapanır'); }

  // 5) app:quit ve gönderen doğrulaması
  w = mkWin(); f = create({ getWindow: () => w, isQuitting: () => false }); const ipc5 = mkIpc(); let from = false; f.register({ ipcMain: ipc5, fromMain: () => from });
  ipc5.h['app:quit']({}); ok(w.closed === 0, 'ana pencere dışı gönderenin app:quit isteği yok sayılır');
  ipc5.h['app:close-response']({}, true); ok(w.closed === 0, 'dış gönderenin yanıtı yok sayılır');
  from = true; ipc5.h['app:quit']({}); ok(w.closed === 1 && f.onClosed() === true, 'app:quit pencereyi kapatır ve kapanınca çıkış istenir');
  ok(f.onClosed() === false, 'çıkış isteği tek seferliktir');
  console.log(`close-flow: ${n} denetim geçti`);
})().catch((x) => { console.error('FAIL', x.message); process.exit(1); });
