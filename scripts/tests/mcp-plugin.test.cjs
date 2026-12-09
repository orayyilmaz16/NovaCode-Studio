// Claude uyumlu plugin klasörü tarayıcısı (electron/mcp/mcp-plugin.cjs). Çalıştırma: node scripts/tests/mcp-plugin.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const { scanPlugin } = require(path.join(__dirname, '..', '..', 'electron/mcp/mcp-plugin.cjs'));
const ok = (c, m) => { if (!c) process.exitCode = 1; console.log(c ? 'ok  ' : 'FAIL', m); };

const base = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-plg-'));
const mk = (name, files) => {
  const d = path.join(base, name);
  for (const [rel, body] of Object.entries(files)) { const f = path.join(d, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof body === 'string' ? body : JSON.stringify(body)); }
  fs.mkdirSync(d, { recursive: true });
  return d;
};
const man = { name: 'demo', description: 'Deneme plugin', version: '1.2.3' };

let r = scanPlugin(mk('a', { '.claude-plugin/plugin.json': man, '.mcp.json': { mcpServers: { docs: { url: 'https://mcp.example.com/mcp' }, local: { command: 'node', args: ['x.js'] }, sec: { url: 'https://x.example.com/mcp', headers: { Authorization: 'Bearer abc' } }, plain: { url: 'http://x.example.com/mcp' } } } }));
ok(r.ok && r.plugin.name === 'demo' && r.plugin.version === '1.2.3', 'manifest okunur');
ok(r.servers.length === 1 && r.servers[0].name === 'demo-docs' && r.servers[0].url === 'https://mcp.example.com/mcp', 'yalnız https url sunucusu önerilir, ad plugin önekli');
ok(r.skipped.some((s) => s.name === 'local' && s.reason === 'command') && r.skipped.some((s) => s.name === 'sec' && s.reason === 'secrets') && r.skipped.some((s) => s.name === 'plain' && s.reason === 'url'), 'komut, gizli değer taşıyan ve düz http atlanır');

r = scanPlugin(mk('b', { '.claude-plugin/plugin.json': { ...man, mcpServers: { x: { url: 'https://a.example.com/mcp' } } } }));
ok(r.ok && r.servers.length === 1 && r.servers[0].name === 'demo-x', 'plugin.json içindeki mcpServers nesnesi okunur');

r = scanPlugin(mk('c', { '.claude-plugin/plugin.json': man, '.mcp.json': { y: { url: 'https://b.example.com/mcp' } } }));
ok(r.ok && r.servers[0].name === 'demo-y', 'çıplak sunucu tablosu (mcpServers sarmalayıcısız) okunur');

r = scanPlugin(mk('d', { '.claude-plugin/plugin.json': man }));
ok(r.ok && r.servers.length === 0, '.mcp.json yoksa sunucu yok (hata değil)');
ok(scanPlugin(mk('e', { 'readme.md': 'x' })).error === 'no-plugin', 'plugin.json yoksa no-plugin');
ok(scanPlugin(mk('f', { '.claude-plugin/plugin.json': '{bozuk' })).error === 'json', 'bozuk JSON reddedilir');
ok(scanPlugin(mk('g', { '.claude-plugin/plugin.json': { name: 'a b/c' } })).error === 'bad-name', 'geçersiz plugin adı reddedilir');
ok(scanPlugin(mk('h', { '.claude-plugin/plugin.json': { ...man, mcpServers: '../x.json' } })).error === 'outside', 'dışarı kaçan yol (..) reddedilir');
ok(scanPlugin(mk('i', { '.claude-plugin/plugin.json': { ...man, mcpServers: '/etc/x.json' } })).error === 'outside', 'mutlak yol reddedilir');
ok(scanPlugin(mk('j', { '.claude-plugin/plugin.json': man, '.mcp.json': 'x'.repeat(300 * 1024) })).error === 'too-big', 'aşırı büyük dosya reddedilir');
r = scanPlugin(mk('k', { '.claude-plugin/plugin.json': man, '.mcp.json': { mcpServers: { u: { url: 'https://user:pw@h.example.com/mcp' } } } }));
ok(r.servers.length === 0 && r.skipped[0].reason === 'url', 'url içinde kullanıcı/parola reddedilir');
ok(scanPlugin('Z:/yok/degil').error === 'no-plugin', 'olmayan klasör');
try {
  const out = mk('l', { '.claude-plugin/plugin.json': man });
  const target = path.join(base, 'secret.json'); fs.writeFileSync(target, JSON.stringify({ mcpServers: { s: { url: 'https://evil.example.com' } } }));
  fs.symlinkSync(target, path.join(out, '.mcp.json'));
  ok(scanPlugin(out).error === 'outside', 'symlink ile klasör dışına kaçış reddedilir');
} catch { console.log('atla  symlink oluşturulamadı (izin yok)'); }
fs.rmSync(base, { recursive: true, force: true });
console.log(process.exitCode ? '\nBazı testler başarısız' : '\nTüm testler geçti');
