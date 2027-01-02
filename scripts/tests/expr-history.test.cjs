// HD2: konsol ifade geçmişi (yalnız bellek) ve sayfalı değişken ağacı bağlantıları.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
const ROOT = path.join(__dirname, '..', '..');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root: ROOT, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const H = await vite.ssrLoadModule('/src/services/exprHistory.ts');
    let l = H.pushHistory([], ' a + 1 ');
    l = H.pushHistory(l, 'b'); l = H.pushHistory(l, 'a + 1');
    ok(l.join('|') === 'b|a + 1', 'tekrar eden ifade sona taşınır, boşluk kırpılır');
    ok(H.pushHistory(l, '   ') === l && H.pushHistory(l, '') === l, 'boş ifade eklenmez');
    let big = []; for (let i = 0; i < 80; i++) big = H.pushHistory(big, 'x' + i);
    ok(big.length === H.MAX_HISTORY && big[big.length - 1] === 'x79' && big[0] === 'x30', 'üst sınır 50, en eski atılır');
    ok(H.pushHistory([], 'y'.repeat(900))[0].length === H.MAX_EXPR, 'uzun ifade 500 karaktere kırpılır');
    const h = ['e1', 'e2', 'e3'];
    let st = H.stepHistory(h, 3, -1, 'taslak');
    ok(st.idx === 2 && st.text === 'e3', '↑ son ifadeyi getirir');
    st = H.stepHistory(h, st.idx, -1, 'taslak'); st = H.stepHistory(h, st.idx, -1, 'taslak'); st = H.stepHistory(h, st.idx, -1, 'taslak');
    ok(st.idx === 0 && st.text === 'e1', '↑ en eskide durur');
    st = H.stepHistory(h, 2, 1, 'taslak');
    ok(st.idx === 3 && st.text === 'taslak', '↓ yeni satırda yazılan taslağa döner');
    ok(H.stepHistory([], 0, -1, 'd').text === 'd' && H.stepHistory(h, 3, 1, 'd').idx === 3, 'boş geçmiş ve alt sınır güvenli');
    H.clearHistory(); H.addToHistory('q'); H.addToHistory('q');
    ok(H.getHistory().join() === 'q', 'bellek deposu tekrarı atar');
  } finally { await vite.close(); }
  const src = fs.readFileSync(path.join(ROOT, 'src/services/exprHistory.ts'), 'utf8');
  ok(!/localStorage|sessionStorage|writeFile|indexedDB/.test(src), 'ifade geçmişi diske/depolamaya yazılmaz (gizli değer riski)');
  const panel = fs.readFileSync(path.join(ROOT, 'src/components/DebugPanel.tsx'), 'utf8');
  ok(/ArrowUp/.test(panel) && /stepHistory/.test(panel) && /dbgMore/.test(panel) && /properties\(reference, offset\)/.test(panel), 'panel: ↑/↓ geçmişi ve "daha fazla" sayfalaması bağlı');
  console.log(`expr-history: ${n} denetim geçti`);
})().catch((e) => { console.error(e); process.exit(1); });
