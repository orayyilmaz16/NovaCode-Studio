// src/components/ResizeHandle.tsx saveStoredNumber/loadStoredNumber: sürüklerken yazım geciktirilir (son değer kazanır),
// okuma bekleyen değeri görür, pencere gizlenirken bekleyenler hemen yazılır (veri kaybı yok).
const assert = require('assert');
const path = require('path');
const ok = (c, m) => { assert.ok(c, m); console.log('ok   ' + m); };
const root = path.join(__dirname, '..', '..');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] }, plugins: [(await import('@vitejs/plugin-react')).default()] });
  try {
    const store = new Map();
    let writes = 0;
    const listeners = {};
    globalThis.window = {
      setTimeout, clearTimeout,
      localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => { writes++; store.set(k, String(v)); }, removeItem: (k) => store.delete(k) },
      addEventListener: (n, f) => { listeners[n] = f; }
    };
    const docL = {};
    globalThis.document = { visibilityState: 'visible', addEventListener: (n, f) => { docL[n] = f; } };
    const M = await vite.ssrLoadModule('/src/components/ResizeHandle.tsx');

    for (let i = 1; i <= 50; i++) M.saveStoredNumber('nova.w', 300 + i); // 50 kare sürükleme
    ok(writes === 0, 'sürükleme sırasında localStorage\'a yazılmaz');
    ok(M.loadStoredNumber('nova.w', 1) === 350, 'okuma bekleyen son değeri görür (yazılmamış olsa da)');
    await sleep(400);
    ok(writes === 1 && store.get('nova.w') === '350', 'sessizlikten sonra tek yazım, son değer kazanır (' + writes + ' yazım)');
    ok(M.loadStoredNumber('nova.w', 1) === 350, 'yazıldıktan sonra depodan okunur');

    M.saveStoredNumber('nova.a', 10); M.saveStoredNumber('nova.b', 20);
    document.visibilityState = 'hidden'; docL.visibilitychange();
    ok(store.get('nova.a') === '10' && store.get('nova.b') === '20', 'pencere gizlenirken bekleyen yazımlar hemen uygulanır');
    M.saveStoredNumber('nova.c', 30);
    listeners.pagehide();
    ok(store.get('nova.c') === '30', 'pagehide ile bekleyen yazım uygulanır');
    const before = writes;
    await sleep(400);
    ok(writes === before, 'boşaltılan yazım zamanlayıcıdan ikinci kez yazılmaz');
    ok(M.loadStoredNumber('yok', 7) === 7, 'olmayan anahtar varsayılanı döner');
    console.log('tüm testler geçti');
  } finally {
    await vite.close();
    delete globalThis.window; delete globalThis.document;
  }
})().catch((e) => { console.error(e); process.exit(1); });
