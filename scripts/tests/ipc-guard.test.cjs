// IPC gönderen doğrulaması testi (electron/security/ipc-guard.cjs): ana çerçeve kabul, alt çerçeve/başka pencere/yabancı adres ret.
// Çalıştırma: node scripts/tests/ipc-guard.test.cjs
const { EventEmitter } = require('events');
const guard = require('../../electron/security/ipc-guard.cjs');

let fails = 0;
const ok = (cond, msg) => { if (!cond) { fails++; process.exitCode = 1; } console.log(cond ? 'ok  ' : 'FAIL', msg); };

const wc = {};
const win = { webContents: wc, isDestroyed: () => false };
const APP = 'file:///app/dist/index.html';
const opts = { getWindow: () => win, isAllowedUrl: (u) => u === APP };
const ev = (over = {}) => ({ sender: wc, senderFrame: { parent: null, url: APP }, ...over });

ok(guard.isTrustedSender(ev(), opts) === true, 'ana pencere + ana çerçeve + uygulama adresi kabul');
ok(guard.isTrustedSender(ev({ senderFrame: { parent: {}, url: APP } }), opts) === false, 'alt çerçeve (iframe) reddedilir');
ok(guard.isTrustedSender(ev({ sender: {} }), opts) === false, 'başka webContents reddedilir');
ok(guard.isTrustedSender(ev({ senderFrame: { parent: null, url: 'https://kotu.example/' } }), opts) === false, 'yabancı adres reddedilir');
ok(guard.isTrustedSender(ev({ senderFrame: null }), opts) === false, 'çerçevesiz olay reddedilir');
ok(guard.isTrustedSender(ev(), { getWindow: () => null }) === false, 'pencere yokken reddedilir');
ok(guard.isTrustedSender(ev(), { getWindow: () => ({ ...win, isDestroyed: () => true }) }) === false, 'yok edilmiş pencere reddedilir');
ok(guard.isTrustedSender(ev(), { getWindow: () => { throw new Error('x'); } }) === false, 'hata güvenli tarafta reddeder');

// ipcMain benzeri sahte: handle/on/once
class FakeIpc extends EventEmitter {
  constructor() { super(); this.handlers = new Map(); }
  handle(ch, fn) { this.handlers.set(ch, fn); }
  on(ch, fn) { return super.on(ch, fn); }
  once(ch, fn) { return super.once(ch, fn); }
}
(async () => {
  const ipc = new FakeIpc();
  const denied = [];
  guard.install(ipc, opts, (ch) => denied.push(ch));
  let ran = 0;
  ipc.handle('a:b', (_e, x) => { ran++; return x * 2; });
  ok(await ipc.handlers.get('a:b')(ev(), 21) === 42 && ran === 1, 'güvenilir invoke işleyiciye ulaşır');
  let threw = false;
  try { await ipc.handlers.get('a:b')(ev({ sender: {} }), 1); } catch { threw = true; }
  ok(threw && ran === 1 && denied[0] === 'a:b', 'güvenilmeyen invoke hata fırlatır, işleyici çalışmaz, yalnız kanal adı günlüğe gider');

  let got = 0;
  ipc.on('c:d', () => { got++; });
  ipc.emit('c:d', ev());
  const bad = ev({ senderFrame: { parent: {}, url: APP } });
  ipc.emit('c:d', bad);
  ok(got === 1 && bad.returnValue === null && denied.includes('c:d'), 'send: güvenilmeyen sessizce düşer, sendSync null döner');
  ipc.once('e:f', () => { got += 10; });
  ipc.emit('e:f', ev({ sender: {} }));
  ok(got === 1, 'once de korunur');

  // Yük raporu (NOVA_PERF_IPC): onCall kanal adı + süre + yanıt boyutu alır; içerik toplayıcıya gitmez, reddedilen çağrı sayılmaz
  {
    const ipc2 = new FakeIpc(); const stats = guard.createStats();
    guard.install(ipc2, opts, null, stats.record);
    ipc2.handle('big:read', async () => ({ data: 'x'.repeat(2048) }));
    ipc2.handle('fast:sync', () => 1);
    await ipc2.handlers.get('big:read')(ev()); await ipc2.handlers.get('big:read')(ev()); ipc2.handlers.get('fast:sync')(ev());
    let thrown = false; try { await ipc2.handlers.get('big:read')(ev({ sender: {} })); } catch { thrown = true; }
    const top = stats.top(5);
    ok(top.byCalls[0].channel === 'big:read' && top.byCalls[0].calls === 2 && thrown, 'yük raporu: çağrılar sayılır, reddedilen sayılmaz');
    ok(top.byBytes[0].channel === 'big:read' && top.byBytes[0].totalKB >= 4 && !JSON.stringify(top).includes('xxxx'), 'yük raporu: boyut ölçülür, içerik rapora girmez');
    const off = new FakeIpc(); guard.install(off, opts, null); off.handle('a:b', () => 5);
    ok(off.handlers.get('a:b')(ev()) === 5, 'rapor kapalıyken sarmalayıcı sonucu aynen döndürür');
  }

  console.log(fails ? `\n${fails} test başarısız` : '\nTüm ipc-guard testleri geçti');
})();
