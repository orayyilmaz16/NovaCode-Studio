// MCP: kaldırmayı geri alma, bağlanma iptali/aşamaları ve sağlık testi köprüleri.
// Çalıştırma: node scripts/tests/mcp-undo.test.cjs
const path = require('path');
const fs = require('fs');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

(async () => {
  const root = path.join(__dirname, '..', '..');
  const read = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');
  const mcp = read('electron', 'mcp', 'mcp.cjs');
  const server = read('electron', 'mcp', 'mcp-server.cjs');
  const pre = read('electron-preload.cjs');

  ok(/ipcMain\.handle\('mcp:cancel'/.test(mcp) && /askServer/.test(mcp), 'iptal: sunucunun bekleyen sorusu kapatılır');
  ok(/ipcMain\.handle\('mcp:test'/.test(mcp) && /tools\/list/.test(mcp), 'sağlık testi tools/list ile yanıt süresini ölçer');
  ok(/stage: s\.stage/.test(mcp) && /this\.stage = 'tools'/.test(server) && /'input' : 'connect'/.test(server) && /this\.stage = 'connect'/.test(server), 'bağlanma aşamaları listeye yazılır');
  ok(/if \(state !== 'starting'\) this\.stage = ''/.test(server), 'aşama hazır/hata/durdu olunca temizlenir');
  ok(/cancel: \(id\) => ipcRenderer\.invoke\('mcp:cancel'/.test(pre) && /test: \(id\) => ipcRenderer\.invoke\('mcp:test'/.test(pre), 'preload: iptal ve test köprüleri');

  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const C = await vite.ssrLoadModule('/src/services/connectorConfig.ts');
    const prev = JSON.stringify({ inputs: [{ id: 'github_pat', type: 'promptString' }], servers: { github: { url: 'https://api.githubcopilot.com/mcp/', headers: { Authorization: 'Bearer ${input:github_pat}' } }, linear: { url: 'https://mcp.linear.app/mcp' } } });
    const removed = C.removeServer(prev, 'github');
    ok(removed.ok && !('github' in JSON.parse(removed.text).servers), 'kaldırma: sunucu çıkar');
    const added = C.addServer(removed.text, 'notion', 'https://mcp.notion.com/mcp');
    const back = C.restoreServers(added.text, prev, ['github']);
    const tb = back.ok ? JSON.parse(back.text) : {};
    ok(back.ok && tb.servers.github && tb.servers.notion && tb.servers.linear, 'geri alma: kaldırılan döner, sonradan eklenen korunur');
    ok(back.ok && Array.isArray(tb.inputs) && tb.inputs.some((i) => i.id === 'github_pat'), 'geri alma: inputs tanımı da döner');
    ok(C.restoreServers(added.text, prev, ['yok']).ok, 'geri alma: olmayan ad sorun çıkarmaz');
    ok(!C.restoreServers('{bozuk', prev, ['github']).ok, 'geri alma: bozuk JSON reddedilir');
    const keep = C.restoreServers(JSON.stringify({ servers: { github: { url: 'https://yeni.example/mcp' } } }), prev, ['github']);
    ok(keep.ok && JSON.parse(keep.text).servers.github.url === 'https://yeni.example/mcp', 'geri alma: aynı adlı güncel kaydın üstüne yazılmaz');
  } finally { await vite.close(); }

  console.log(fails ? `\n${fails} test başarısız` : '\nTüm MCP geri alma/iptal testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
