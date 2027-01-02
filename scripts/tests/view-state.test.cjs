// src/services/viewStateStore.ts (ED2): görünüm durumu dosya başına yerelde, sınırlı ve doğrulanmış.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
(async () => {
  const root = path.join(__dirname, '..', '..');
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => { mem.set(k, String(v)); }, removeItem: (k) => { mem.delete(k); } };
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const V = await vite.ssrLoadModule('/src/services/viewStateStore.ts');
    const st = { cursorState: [{ position: { lineNumber: 3, column: 1 } }], viewState: { scrollTop: 40 }, contributionsState: { 'editor.contrib.folding': { collapsedRegions: [{ startLineNumber: 5 }] } }, evil: '<script>' };
    V.setState('file:///a/b.ts', st);
    const got = V.getState('file:///a/b.ts');
    ok(got && got.cursorState && got.contributionsState['editor.contrib.folding'] && got.evil === undefined, 'kaydedilir; bilinmeyen üst anahtarlar atılır, katlama korunur');
    V.setState('inmemory://untitled/x', st); V.setState('http://evil/x', st);
    ok(V.getState('inmemory://untitled/x') === null && V.loadAll().length === 1, 'yalnız file:// modelleri saklanır (adsız/başka şema yok)');
    V.setState('file:///big.ts', { cursorState: 'x'.repeat(V.MAX_STATE_CHARS + 10) });
    ok(V.getState('file:///big.ts') === null, 'aşırı büyük durum atılır');
    for (let i = 0; i < V.MAX_FILES + 25; i++) V.setState('file:///f/' + i, { viewState: { i } });
    const all = V.loadAll();
    ok(all.length === V.MAX_FILES && all[all.length - 1].k === 'file:///f/' + (V.MAX_FILES + 24) && !all.some((e) => e.k === 'file:///a/b.ts'), 'en çok 100 dosya; en eski düşer, en yeni kalır');
    V.setState('file:///f/30', { viewState: { i: 'yeni' } });
    ok(V.loadAll().filter((e) => e.k === 'file:///f/30').length === 1 && V.loadAll().at(-1).k === 'file:///f/30', 'aynı dosya tekrar yazılınca yinelenmez, sona taşınır');
    V.setState('file:///f/30', null);
    ok(V.getState('file:///f/30') === null, 'geçersiz durum kaydı siler');
    mem.set(V.VIEWSTATE_KEY, '{bozuk'); ok(V.loadAll().length === 0, 'bozuk kayıt çökmez, boş döner');
    mem.set(V.VIEWSTATE_KEY, JSON.stringify([{ k: 5, v: {} }, { k: 'file:///ok', v: { viewState: {} } }, null, 'x'])); ok(V.loadAll().length === 1, 'bozuk girdiler tek tek ayıklanır');
  } finally { await vite.close(); }
  const keys = JSON.parse(fs.readFileSync(path.join(root, 'scripts/storage-keys.json'), 'utf8'));
  ok(keys['nova.editor.viewstate.v1']?.tur === 'icerik', 'depo anahtarı içerik sınıfında (yol içerir; yerel, KVKK)');
  const ea = fs.readFileSync(path.join(root, 'src/components/EditorArea.tsx'), 'utf8');
  ok(/restoreViewState/.test(ea) && /saveViewState/.test(ea) && /onDidChangeHiddenAreas/.test(ea), 'editör: geri yükleme ve (katlama değişiminde) kaydetme bağlı');
  console.log(`view-state: ${n} denetim geçti`);
})().catch((e) => { console.error(e); process.exit(1); });
