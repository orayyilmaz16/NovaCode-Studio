// MCP araç izin matrisi (G59): kapatılan araç ajana verilmez, çağrılsa çalışmaz; yalnız kısıtlar, onayı gevşetmez; kalıcıdır.
// Çalıştırma: node scripts/tests/mcp-tool-policy.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const { McpManager } = require('../../electron/mcp/mcp.cjs');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, ms = 4000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await fn()) return true; await sleep(25); } return false; };
const MOCK = path.join(__dirname, 'mcp-mock-server.cjs');
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-mcpp-'));
  const userDir = path.join(dir, 'user'); const ws = path.join(dir, 'ws'); fs.mkdirSync(ws, { recursive: true });
  const mk = () => new McpManager({ userDir, getRoot: () => ws, env: { PATH: process.env.PATH, Path: process.env.Path, SystemRoot: process.env.SystemRoot } });
  const m = mk();
  m.saveUserConfig(JSON.stringify({ servers: { mock: { command: process.execPath, args: [MOCK] } } }));
  m.reload(); m.setTrust('user:mock', true);
  ok((await m.start('user:mock')).ok, 'sunucu başlar');
  const has = (mm, n) => mm.toolDefs().some((d) => d.name === n);
  ok(has(m, 'mcp__mock__echo') && has(m, 'mcp__mock__write'), 'başlangıçta araçlar ajana açık');
  ok(!m.list().find((x) => x.id === 'user:mock').tools.some((t) => t.blocked), 'başlangıçta hiçbiri kapalı değil');
  const bad = [m.setToolBlocked('mock', 'echo', 'evet'), m.setToolBlocked(5, 'echo', true), m.setToolBlocked('mock', 'yok-arac', true), m.setToolBlocked('yok', 'echo', true), m.setToolBlocked('', '', true)];
  ok(bad.every((r) => !r.ok) && !fs.existsSync(path.join(userDir, 'mcp-tool-policy.json')), 'geçersiz ya da bilinmeyen girdi reddedilir, dosya yazılmaz', JSON.stringify(bad));
  ok(m.setToolBlocked('mock', 'write', true).ok, 'araç kapatılır');
  ok(!has(m, 'mcp__mock__write') && has(m, 'mcp__mock__echo'), 'kapalı araç ajana verilmez, diğerleri kalır');
  ok(m.list().find((x) => x.id === 'user:mock').tools.find((t) => t.name === 'write').blocked === true, 'liste kapalı durumunu bildirir');
  let asked = 0;
  const r = await m.callFromAgent('mcp__mock__write', {}, { approve: async () => { asked++; return true; } }).catch((e) => 'hata:' + e.message);
  ok(/bulunamad/.test(r) && asked === 0, 'kapalı araç doğrudan çağrılsa da çalışmaz ve onay bile istemez', r);
  ok(await m.callFromAgent('mcp__mock__echo', { text: 'x' }, { approve: async () => { throw new Error('onay istenmemeli'); } }) === 'yankı: x', 'açık araç eskisi gibi çalışır');
  // doğrudan sunucu çağrısı yolu (callFromAgent'a kapalıyken ulaşılmaz): ikinci katman
  const m2 = mk(); m2.reload(); m2.setTrust('user:mock', true); await m2.start('user:mock');
  ok(!has(m2, 'mcp__mock__write'), 'tercih yeniden başlatmada kalıcıdır');
  ok(m2.setToolBlocked('mock', 'write', false).ok && has(m2, 'mcp__mock__write') && !fs.readFileSync(path.join(userDir, 'mcp-tool-policy.json'), 'utf8').includes('write'), 'yeniden açılır ve kayıt temizlenir');
  fs.writeFileSync(path.join(userDir, 'mcp-tool-policy.json'), '{bozuk');
  ok(has(m2, 'mcp__mock__write'), 'bozuk politika dosyası araçları gizlemez (çökmez)');
  m.stopAll(); m2.stopAll();
  const rd = (f) => fs.readFileSync(path.join(__dirname, '..', '..', f), 'utf8');
  ok(/ipcMain\.handle\('mcp:setToolBlocked'.*typeof name === 'string' && typeof tool === 'string' && typeof blocked === 'boolean'/.test(rd('electron/mcp/mcp.cjs')), 'IPC işleyicisi tür doğrular');
  ok(/setToolBlocked\(s\.name, x\.name/.test(rd('src/components/McpDetail.tsx')), 'arayüz düğmesi bağlı');
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* */ }
  console.log(fails ? `\n${fails} test başarısız` : '\nmcp-tool-policy testleri geçti');
})();
