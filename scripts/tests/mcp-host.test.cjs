// NovaCode'u MCP sunucusu olarak açan modül testleri: kapalı varsayılan, token/Host/Origin korumaları, hız ve boyut sınırı,
// salt-okunur araçlar, yol kaçışı ve gizli dosya engeli (ajanla aynı runTool), token yenileme, uçtan uca (kendi MCP istemcimizle).
// Çalıştırma: node scripts/tests/mcp-host.test.cjs
const Module = require('module');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');

const origLoad = Module._load;
const lenient = new Proxy(function () {}, { get: () => lenient, apply: () => lenient });
Module._load = function (req, ...rest) {
  if (req === 'electron') return new Proxy({ ipcMain: { handle: () => {}, on: () => {} } }, { get: (t, k) => (k in t ? t[k] : lenient) });
  return origLoad.call(this, req, ...rest);
};
const { _test } = require(path.join(__dirname, '..', '..', 'electron/ai/ai.cjs'));
const { McpHost, TOOLS } = require('../../electron/mcp/mcp-host.cjs');
const { McpManager } = require('../../electron/mcp/mcp.cjs');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

// Ham HTTP isteği (Host/Origin başlıklarını elle verebilmek için)
const raw = (port, { method = 'POST', headers = {}, body = '' }) => new Promise((resolve, reject) => {
  const req = http.request({ host: '127.0.0.1', port, path: '/mcp', method, headers: { 'content-type': 'application/json', ...headers } }, (res) => {
    let d = '';
    res.on('data', (c) => { d += c; });
    res.on('end', () => resolve({ status: res.statusCode, body: d }));
  });
  req.on('error', reject);
  req.end(body);
});
const rpc = (port, token, method, params, id = 1) => raw(port, { headers: { authorization: 'Bearer ' + token }, body: JSON.stringify({ jsonrpc: '2.0', id, method, params }) }).then((r) => ({ ...r, json: r.body ? JSON.parse(r.body) : null }));

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-host-'));
  const ws = path.join(dir, 'proje');
  fs.mkdirSync(path.join(ws, 'src'), { recursive: true });
  fs.writeFileSync(path.join(ws, 'src', 'a.ts'), 'const gizliOlmayan = 1;\nconst aranan = "bulunur";\n');
  fs.writeFileSync(path.join(ws, '.env'), 'SIR=çok-gizli');
  fs.writeFileSync(path.join(dir, 'disarida.txt'), 'dışarıda');
  const userDir = path.join(dir, 'u');

  const host = new McpHost({ userDir, getRoot: () => ws, runTool: _test.runTool, port: 0 });
  ok(host.status().enabled === false && host.status().running === false, 'varsayılan kapalı, dinlemez');
  ok(host.status().token.length >= 64, 'token rastgele ve uzun (≥ 32 bayt)');
  ok(!fs.existsSync(path.join(userDir, 'mcp-host.json')), 'açılmadan diske bir şey yazılmaz');

  const st = await host.enable(true);
  ok(st.running && st.url.startsWith('http://127.0.0.1:'), 'açılınca yalnız 127.0.0.1 üzerinde dinler', st.url);
  const port = st.port;
  const tok = st.token;
  ok(fs.statSync(path.join(userDir, 'mcp-host.json')).isFile(), 'yapılandırma kaydedilir');

  // kimlik doğrulama
  const noTok = await raw(port, { body: '{}' });
  ok(noTok.status === 401, 'tokensiz istek 401');
  ok((await raw(port, { headers: { authorization: 'Bearer yanlis' }, body: '{}' })).status === 401, 'yanlış token 401');
  ok((await raw(port, { headers: { authorization: 'Bearer ' + tok.slice(0, -1) }, body: '{}' })).status === 401, 'eksik token 401');
  ok(host.status().activity.some((a) => a.k === 'denied'), 'reddedilen denemeler etkinlikte görünür');

  // DNS rebinding / Origin
  ok((await raw(port, { headers: { authorization: 'Bearer ' + tok, host: 'evil.example' }, body: '{}' })).status === 403, 'yabancı Host başlığı reddedilir (DNS rebinding)');
  ok((await raw(port, { headers: { authorization: 'Bearer ' + tok, origin: 'https://evil.example' }, body: '{}' })).status === 403, 'yabancı Origin reddedilir (tarayıcı kaynaklı)');
  ok((await raw(port, { method: 'GET', headers: { authorization: 'Bearer ' + tok } })).status === 405, 'GET desteklenmez');
  ok((await raw(port, { headers: { authorization: 'Bearer ' + tok }, body: '{bozuk' })).status === 400, 'bozuk JSON 400');

  // protokol
  const init = await rpc(port, tok, 'initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '1' } });
  ok(init.json.result.serverInfo.name === 'novacode-studio' && init.json.result.protocolVersion === '2025-06-18', 'initialize yanıtı');
  const list = await rpc(port, tok, 'tools/list');
  ok(list.json.result.tools.length === TOOLS.length && list.json.result.tools.every((t) => t.annotations.readOnlyHint === true), 'yalnız salt-okunur araçlar listelenir');
  ok(!list.json.result.tools.some((t) => /write|replace|edit|run|command/.test(t.name)), 'yazma/komut aracı yok');
  ok((await raw(port, { headers: { authorization: 'Bearer ' + tok }, body: JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) })).status === 202, 'bildirim 202');
  ok((await rpc(port, tok, 'bilinmeyen/yontem')).json.error.code === -32601, 'bilinmeyen yöntem hata döner');

  // araçlar
  const call = (name, args) => rpc(port, tok, 'tools/call', { name, arguments: args }).then((r) => r.json.result);
  ok((await call('list_dir', { path: '.' })).content[0].text.includes('src/'), 'list_dir çalışır');
  ok((await call('read_file', { path: 'src/a.ts' })).content[0].text.includes('gizliOlmayan'), 'read_file çalışır');
  ok((await call('search_text', { query: 'bulunur' })).content[0].text.includes('a.ts'), 'search_text çalışır');
  ok((await call('workspace_info', {})).content[0].text.startsWith('Klasör: proje'), 'workspace_info klasör adını verir');
  const trav = await call('read_file', { path: '../disarida.txt' });
  ok(trav.isError && !JSON.stringify(trav).includes('dışarıda'), 'yol kaçışı (..) reddedilir');
  const abs = await call('read_file', { path: path.join(dir, 'disarida.txt') });
  ok(abs.isError && !JSON.stringify(abs).includes('dışarıda'), 'mutlak dış yol reddedilir');
  const secret = await call('read_file', { path: '.env' });
  ok(secret.isError && !JSON.stringify(secret).includes('çok-gizli'), 'gizli dosya (.env) okunamaz');
  ok((await rpc(port, tok, 'tools/call', { name: 'write_file', arguments: { path: 'x.txt', content: 'x' } })).json.error.code === -32602, 'write_file çağrısı reddedilir (araç yok)');
  ok(!fs.existsSync(path.join(ws, 'x.txt')), 'çalışma klasörüne yazılmadı');
  const rcmd = await rpc(port, tok, 'tools/call', { name: 'run_command', arguments: { command: 'echo x' } });
  ok(rcmd.json.error && rcmd.json.error.code === -32602, 'run_command çağrısı reddedilir');
  ok(host.status().activity.some((a) => a.k === 'call' && a.m.startsWith('read_file')), 'çağrılar etkinlikte (içerik değil, araç adı/yol)');
  ok(!JSON.stringify(host.status().activity).includes('gizliOlmayan'), 'etkinlik kaydı dosya içeriği tutmaz');

  // klasör yokken
  const noWs = new McpHost({ userDir: path.join(dir, 'u2'), getRoot: () => null, runTool: _test.runTool, port: 0 });
  const s2 = await noWs.enable(true);
  ok((await rpc(s2.port, s2.token, 'tools/call', { name: 'list_dir', arguments: {} })).json.result.isError === true, 'çalışma klasörü yokken araç hata döner');
  await noWs.enable(false);

  // uçtan uca: kendi MCP istemcimiz host'a bağlanır
  const mgr = new McpManager({ userDir: path.join(dir, 'u3'), getRoot: () => ws });
  mgr.saveUserConfig(JSON.stringify({ servers: { nova: { type: 'http', url: st.url, headers: { Authorization: 'Bearer ' + tok } } } }));
  const r = await mgr.start('user:nova');
  ok(r.ok && mgr.list()[0].tools.length === TOOLS.length, 'uçtan uca: istemci host\'a bağlanır ve araçları görür', JSON.stringify(r));
  ok((await mgr.servers.get('user:nova').callTool('read_file', { path: 'src/a.ts' })).text.includes('aranan'), 'uçtan uca: araç çağrısı dosyayı okur');
  mgr.stopAll();

  // hız sınırı
  let limited = 0;
  for (let i = 0; i < 130; i++) if ((await rpc(port, tok, 'ping', undefined, i + 10)).status === 429) limited++;
  ok(limited > 0, 'hız sınırı aşılınca 429', String(limited));

  // boyut sınırı
  const hostBig = new McpHost({ userDir: path.join(dir, 'u4'), getRoot: () => ws, runTool: _test.runTool, port: 0 });
  const sb = await hostBig.enable(true);
  const big = await raw(sb.port, { headers: { authorization: 'Bearer ' + sb.token }, body: 'x'.repeat(1024 * 1024 + 10) }).catch((e) => ({ status: e.code }));
  ok(big.status === 413 || big.status === 'ECONNRESET' || big.status === 'EPIPE', '1 MB üstü gövde reddedilir', String(big.status));
  await hostBig.enable(false);

  // ---- yazma araçları: varsayılan kapalı; açılırsa HER çağrı kullanıcı onaylı ----
  const asked = [];
  let writeAnswer = true;
  const hw = new McpHost({ userDir: path.join(dir, 'u5'), getRoot: () => ws, runTool: _test.runTool, port: 0, approve: async (i) => { asked.push(i); return writeAnswer; } });
  const sw = await hw.enable(true);
  const wcall = (name, args) => rpc(sw.port, sw.token, 'tools/call', { name, arguments: args }).then((r) => r.json.error ? { rpcError: r.json.error } : r.json.result);
  ok(hw.status().writeTools === false && !(await rpc(sw.port, sw.token, 'tools/list')).json.result.tools.some((t) => t.name === 'write_file'), 'yazma araçları varsayılan kapalı ve listelenmez');
  ok((await wcall('write_file', { path: 'a.txt', content: 'x' })).rpcError.code === -32602 && asked.length === 0, 'kapalıyken write_file çağrısı reddedilir, kullanıcıya sorulmaz');
  hw.setWrites(true);
  const wl = (await rpc(sw.port, sw.token, 'tools/list')).json.result.tools;
  ok(wl.some((t) => t.name === 'write_file' && t.annotations.readOnlyHint === false) && wl.some((t) => t.name === 'replace_in_file') && !wl.some((t) => /run|command|exec/.test(t.name)), 'açılınca yalnız write_file ve replace_in_file eklenir (komut aracı yok)');
  const w1 = await wcall('write_file', { path: 'yeni.txt', content: 'merhaba' });
  ok(!w1.isError && fs.readFileSync(path.join(ws, 'yeni.txt'), 'utf8') === 'merhaba', 'onaylanan yazma gerçekleşir');
  ok(asked.length === 1 && asked[0].kind === 'host-write' && asked[0].preview.includes('merhaba') && /yeni\.txt/.test(asked[0].summary + asked[0].preview), 'onay penceresine harici istemci bilgisi ve içerik önizlemesi gider');
  writeAnswer = false;
  const w2 = await wcall('write_file', { path: 'reddedilen.txt', content: 'x' });
  ok(/reddetti/.test(w2.content[0].text) && !fs.existsSync(path.join(ws, 'reddedilen.txt')), 'reddedilen yazma dosyayı oluşturmaz');
  writeAnswer = true;
  const w3 = await wcall('replace_in_file', { path: 'src/a.ts', old: 'aranan', new: 'degisen' });
  ok(!w3.isError && fs.readFileSync(path.join(ws, 'src', 'a.ts'), 'utf8').includes('degisen'), 'replace_in_file onayla çalışır');
  const before = asked.length;
  ok((await wcall('write_file', { path: '../disarida.txt', content: 'KÖTÜ' })).isError && !fs.readFileSync(path.join(dir, 'disarida.txt'), 'utf8').includes('KÖTÜ'), 'onay olsa bile yol kaçışı engellenir');
  ok((await wcall('write_file', { path: '.env', content: 'SIR=1' })).isError && fs.readFileSync(path.join(ws, '.env'), 'utf8') === 'SIR=çok-gizli', 'onay olsa bile gizli dosya yazılamaz');
  ok((await wcall('write_file', { path: '.git/hooks/pre-commit', content: 'x' })).isError, 'onay olsa bile .git altına yazılamaz');
  ok(asked.length === before, 'engellenen yollar için kullanıcıya sorulmaz (önce yol doğrulaması)');
  ok((await wcall('run_command', { command: 'echo x' })).rpcError.code === -32602, 'yazma açıkken de komut aracı yok');
  ok(hw.status().activity.some((a) => /write_file/.test(a.m) && /onaylı/.test(a.m)) && hw.status().activity.some((a) => /reddedildi/.test(a.m)), 'etkinlikte onaylı/reddedilen yazmalar işaretlenir');
  const hw2 = new McpHost({ userDir: path.join(dir, 'u5'), getRoot: () => ws, runTool: _test.runTool, port: 0 });
  ok(hw2.cfg.writeTools === true, 'yazma tercihi kalıcıdır');
  hw.setWrites(false);
  ok((await wcall('write_file', { path: 'k.txt', content: 'x' })).rpcError.code === -32602, 'kapatılınca yazma araçları anında devre dışı');
  const hn = new McpHost({ userDir: path.join(dir, 'u6'), getRoot: () => ws, runTool: _test.runTool, port: 0 }); // onay mekanizması yok
  hn.cfg.writeTools = true;
  const sn = await hn.enable(true);
  const wn = await rpc(sn.port, sn.token, 'tools/call', { name: 'write_file', arguments: { path: 'z.txt', content: 'x' } });
  ok(/reddetti/.test(wn.json.result.content[0].text) && !fs.existsSync(path.join(ws, 'z.txt')), 'onay mekanizması yoksa yazma her zaman reddedilir');
  await hn.enable(false);
  await hw.enable(false);

  // token yenileme
  const old = host.status().token;
  const rot = host.rotate();
  ok(rot.token !== old && (await raw(port, { headers: { authorization: 'Bearer ' + old }, body: '{}' })).status === 401, 'token yenilenince eskisi anında geçersiz');
  ok((await rpc(port, rot.token, 'ping')).status === 200 || (await rpc(port, rot.token, 'ping')).status === 429, 'yeni token geçerli');

  // kapatma
  const off = await host.enable(false);
  ok(!off.running && await raw(port, { headers: { authorization: 'Bearer ' + rot.token }, body: '{}' }).then(() => false, () => true), 'kapatınca dinleme durur');

  // yeniden yükleme: kalıcı token/enabled
  const again = new McpHost({ userDir, getRoot: () => ws, runTool: _test.runTool, port: 0 });
  ok(again.cfg.token === rot.token && again.cfg.enabled === false, 'yapılandırma yeniden yüklemede korunur');

  fs.rmSync(dir, { recursive: true, force: true });
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm MCP host testleri geçti');
})().catch((e) => { console.error(e); process.exitCode = 1; });
