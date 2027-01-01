// electron/security/net-log.cjs: gizlilik panosu ağ sayacı (GV1). Yalnız ana bilgisayar adı; kapsam sınırı arayüzde yazılı.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createNetLog, attach, MAX_HOSTS } = require('../../electron/security/net-log.cjs');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
const root = path.join(__dirname, '..', '..');
let t = 1000; const log = createNetLog(() => t);
ok(log.record('https://api.example.com/v1/secret/path?token=abc#x') && log.record('wss://api.example.com/room') && log.record('http://cdn.example.org/a.js'), 'http/https/ws/wss sayılır');
const s = log.snapshot();
ok(s.total === 3 && s.hosts[0].host === 'api.example.com' && s.hosts[0].count === 2, 'ana bilgisayara göre toplanır, çoktan aza sıralı');
ok(!/secret|token|path|abc|v1/.test(JSON.stringify(s)), 'yol, sorgu ve parça kaydedilmez');
ok(!log.record('http://localhost:5173/x') && !log.record('http://127.0.0.1:9/x') && !log.record('http://[::1]:3/x') && !log.record('file:///C:/a') && !log.record('data:text/plain,hi') && !log.record('devtools://x') && !log.record('not a url'), 'yerel adres ve diğer şemalar sayılmaz');
for (let i = 0; i < MAX_HOSTS + 50; i++) log.record(`https://h${i}.example.net/`);
const big = log.snapshot();
ok(big.hosts.length === MAX_HOSTS && big.capped && big.total === 3 + MAX_HOSTS + 50, 'satır sayısı sınırlı, toplam sayılmaya devam eder');
log.clear(); ok(log.snapshot().total === 0 && log.snapshot().hosts.length === 0, 'temizle');
// gözlemci isteği asla değiştirmez
let handler; attach({ webRequest: { onBeforeRequest: (f, h) => { handler = h; ok(f.urls.every((u) => /^(https?|wss?):/.test(u)), 'yalnız ağ şemaları süzülür'); } } }, { record() { throw new Error('x'); } });
let res; handler({ url: 'https://a.b/' }, (r) => { res = r; });
ok(res && Object.keys(res).length === 0, 'sayaç hata verse de istek olduğu gibi geçer (cb({}))');
const main = fs.readFileSync(path.join(root, 'electron-main.cjs'), 'utf8');
ok(/net-log\.cjs'\)\.attach\(mainWindow\.webContents\.session, netLog\)/.test(main) && /register\(\{ ipcMain, fromMain, log: netLog \}\)/.test(main), 'ana süreçte bağlı, IPC yalnız ana pencereye');
const src = fs.readFileSync(path.join(root, 'electron/security/net-log.cjs'), 'utf8');
ok(/fromMain\(e\) \? log\.snapshot\(\) : null/.test(src) && !/writeFile|appendFile|fetch\(|https?\.request/.test(src), 'diske/ağa yazmaz, yalnız ana pencereye yanıt verir');
const ui = fs.readFileSync(path.join(root, 'src/i18n/uiTextDev.ts'), 'utf8');
ok(/netScope[\s\S]{0,400}Güncelleme kontrolü, AI sağlayıcı, MCP ve git/.test(ui), 'arayüz kapsam sınırını açıkça söyler (tüm trafik iddiası yok)');
console.log(`net-log: ${n} denetim geçti`);
