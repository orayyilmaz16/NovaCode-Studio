// Ajan MCP araç çağrısı: "bu oturumda bu araca izin ver" (oturum + sunucu + araç başına, bellekte, yıkıcı araçlara yok).
// Çalıştırma: node scripts/tests/mcp-session-allow.test.cjs
const path = require('path');
const fs = require('fs');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

(async () => {
  const root = path.join(__dirname, '..', '..');
  const read = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const A = await vite.ssrLoadModule('/src/services/mcpSessionAllow.ts');
    ok(!A.sessionAllowHas('s1', 'github', 'create_issue'), 'başlangıçta izin yok');
    A.sessionAllowAdd('s1', 'github', 'create_issue');
    ok(A.sessionAllowHas('s1', 'github', 'create_issue'), 'eklenen araç için izin var');
    ok(!A.sessionAllowHas('s2', 'github', 'create_issue'), 'başka sohbet oturumuna geçmez');
    ok(!A.sessionAllowHas('s1', 'github', 'delete_repo'), 'aynı sunucunun başka aracına geçmez');
    ok(!A.sessionAllowHas('s1', 'linear', 'create_issue'), 'başka sunucunun aynı adlı aracına geçmez');
    ok(!A.sessionAllowHas('s1', 'github\u0000create', 'issue') && !A.sessionAllowHas('s1', 'github', 'create_issue\u0000x'), 'ad birleştirme ile izin atlatılamaz');
    A.sessionAllowRemove('s1', 'github', 'create_issue');
    ok(!A.sessionAllowHas('s1', 'github', 'create_issue'), 'izin kaldırılır');
    A.sessionAllowAdd('s1', 'a', 'b'); A.sessionAllowAdd('s2', 'a', 'b');
    A.sessionAllowClear('s1');
    ok(!A.sessionAllowHas('s1', 'a', 'b') && A.sessionAllowHas('s2', 'a', 'b'), 'oturum silinince yalnız onun izinleri temizlenir');
    A.sessionAllowClear();
    ok(!A.sessionAllowHas('s2', 'a', 'b'), 'hepsi temizlenir');
  } finally { await vite.close(); }

  const mcp = read('electron', 'mcp', 'mcp.cjs');
  ok(/destructive: !!\(tdef && tdef\.destructive\)/.test(mcp) && /mcpTool: tool/.test(mcp) && /server: def\.name/.test(mcp), 'ana süreç onay bilgisine sunucu, araç ve yıkıcı bayrağını ekler');
  const ui = read('src', 'components', 'AIAssistant.tsx');
  ok(/a\.tool === 'mcp' && a\.server && a\.mcpTool && !a\.destructive/.test(ui), 'oturum izni düğmesi yalnız yıkıcı olmayan MCP araçlarında');
  ok(/ev\.tool === 'mcp' && !!ev\.server && !!ev\.mcpTool && !ev\.destructive && sessionAllowHas/.test(ui), 'otomatik onay yalnız izin verilmiş yıkıcı olmayan MCP aracı için');
  ok(!/localStorage[^;]*sessionAllow|sessionAllow[^;]*localStorage/.test(read('src', 'services', 'mcpSessionAllow.ts')), 'izin depolamaya yazılmaz');
  ok(/aiRevokeSession/.test(ui), 'otomatik onaylanan çağrıda "izni kaldır" var');
  const ai = read('electron', 'ai', 'ai-tools.cjs'); // runTool ajan araçları modülünde (ai.cjs'den ayrıldı)
  ok(/mcp\.callFromAgent\(name, input, \{ approve/.test(ai), 'onay akışı hâlâ ai:approve üzerinden (ana süreç atlanmaz)');

  console.log(fails ? `\n${fails} test başarısız` : '\nTüm oturum izni testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
