// Yerel MCP sunucusu (G60): loopback + belirteç + salt okunur, gizli dosya/kök dışı yok, Origin/Host denetimi, IPC onayı. Çalıştırma: node scripts/tests/mcp-ide-server.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const M = require(path.join(root, 'electron/mcp/mcp-ide-server.cjs'));

const post = (url, body, headers = {}, raw) => new Promise((resolve, reject) => {
  const u = new URL(url);
  const data = raw !== undefined ? raw : JSON.stringify(body);
  const rq = http.request({ host: u.hostname, port: u.port, path: u.pathname, method: headers.__method || 'POST', headers: { 'Content-Type': 'application/json', ...headers } }, (rs) => {
    let b = ''; rs.on('data', (c) => (b += c)); rs.on('end', () => resolve({ status: rs.statusCode, json: b ? (() => { try { return JSON.parse(b); } catch { return null; } })() : null }));
  });
  rq.on('error', reject); rq.end(data);
});

(async () => {
  const tmp = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'nova-ide-mcp-')));
  fs.mkdirSync(path.join(tmp, 'src'));
  fs.writeFileSync(path.join(tmp, 'src', 'a.txt'), 'merhaba dünya\nikinci satır\n');
  fs.writeFileSync(path.join(tmp, '.env'), 'SECRET=1');
  fs.writeFileSync(path.join(tmp, 'notes.txt'), 'anahtar: ' + 'gh' + 'p_' + 'A'.repeat(36));
  let cur = tmp;
  const srv = M.create({ getRoot: () => cur });
  ok(srv.status().enabled === false && srv.status().token === '', 'başlangıçta kapalı, belirteç yok');
  const st = await srv.start();
  try {
    ok(st.enabled && /^http:\/\/127\.0\.0\.1:\d+\/mcp$/.test(st.url) && /^[0-9a-f]{48}$/.test(st.token), 'yalnız 127.0.0.1, rastgele port, 192 bit belirteç');
    const A = { Authorization: 'Bearer ' + st.token };
    const rpc = (method, params, id = 1, h = A) => post(st.url, { jsonrpc: '2.0', id, method, params }, h);
    ok((await post(st.url, { jsonrpc: '2.0', id: 1, method: 'ping' })).status === 401, 'belirteçsiz istek 401');
    ok((await rpc('ping', undefined, 1, { Authorization: 'Bearer ' + 'x'.repeat(48) })).status === 401, 'yanlış belirteç 401');
    ok((await rpc('ping', undefined, 1, { ...A, Origin: 'http://evil.example' })).status === 403, 'tarayıcı (Origin) isteği 403');
    ok((await rpc('ping', undefined, 1, { ...A, Host: 'evil.example' })).status === 403, 'loopback olmayan Host (DNS rebinding) 403');
    ok((await post(st.url.replace('/mcp', '/baska'), { jsonrpc: '2.0', id: 1, method: 'ping' }, A)).status === 404, 'başka yol 404');
    ok((await post(st.url, null, { ...A, __method: 'GET' }, '')).status === 404, 'GET 404');
    ok((await post(st.url, null, A, '{bozuk')).status === 400 && (await post(st.url, [{ jsonrpc: '2.0', id: 1, method: 'ping' }], A)).status === 400, 'bozuk JSON ve toplu istek 400');
    const init = await rpc('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '1' } });
    ok(init.json.result.capabilities.tools && init.json.result.serverInfo.name === 'novacode-studio', 'initialize: yalnız tools yeteneği');
    ok((await post(st.url, { jsonrpc: '2.0', method: 'notifications/initialized' }, A)).status === 202, 'bildirim 202');
    const list = (await rpc('tools/list')).json.result.tools;
    ok(list.map((x) => x.name).join() === 'list_dir,read_file,search_text' && list.every((x) => x.annotations.readOnlyHint === true), 'yalnız 3 salt okunur araç (yazma/komut/terminal yok)');
    const call = async (name, args) => (await rpc('tools/call', { name, arguments: args })).json.result;
    ok(/src\//.test((await call('list_dir', { path: '.' })).content[0].text), 'list_dir');
    ok(/1: merhaba dünya/.test((await call('read_file', { path: 'src/a.txt' })).content[0].text) && /^2: ikinci/.test((await call('read_file', { path: 'src/a.txt', start_line: 2 })).content[0].text), 'read_file (satır numaralı, aralık)');
    ok(/src[\\/]a\.txt:2: ikinci satır/.test((await call('search_text', { query: 'IKINCI' })).content[0].text), 'search_text');
    fs.writeFileSync(path.join(tmp, 'src', 'b.txt'), 'x (a+)+ [y] $1.50 end\n');
    ok(/b\.txt:1:/.test((await call('search_text', { query: '(a+)+' })).content[0].text) && /No matches/.test((await call('search_text', { query: '.*' })).content[0].text), 'search_text düz metindir: özel karakterler kaçışlanır (.* her şeyi eşlemez)');
    const sec = await call('read_file', { path: '.env' });
    ok(sec.isError && !/SECRET=1/.test(JSON.stringify(sec)), 'gizli dosya okunamaz');
    ok((await call('read_file', { path: '../../etc/passwd' })).isError && (await call('read_file', { path: path.resolve(os.tmpdir()) })).isError, 'kök dışı yol reddedilir');
    ok(/<REDACTED>/.test((await call('read_file', { path: 'notes.txt' })).content[0].text), 'çıktıdaki belirteç benzeri gizli bilgi maskelenir');
    ok((await call('write_file', { path: 'x', content: 'y' })) === undefined && (await rpc('tools/call', { name: 'run_command', arguments: {} })).json.error.code === -32602, 'yazma/komut aracı yok');
    ok((await call('read_file', { path: 5 })).isError && (await call('search_text', { query: 'a'.repeat(300) })).isError && (await call('list_dir', { path: 'src/a.txt' })).isError, 'geçersiz argümanlar hata döner, sunucu çökmez');
    // --- kaynaklar (resources) ---
    ok((await rpc('initialize', {})).json.result.capabilities.resources !== undefined, 'initialize: resources yeteneği bildirilir');
    const rl = (await rpc('resources/list')).json.result.resources;
    ok(rl.some((r) => r.uri === M.URI_PREFIX + 'notes.txt') && !rl.some((r) => /\.env/.test(r.uri)) && rl.every((r) => r.uri.startsWith('novacode://workspace/')), 'resources/list: kök dosyalar, gizli dosya yok');
    ok((await rpc('resources/templates/list')).json.result.resourceTemplates[0].uriTemplate === M.URI_PREFIX + '{path}', 'resources/templates/list');
    const rr = async (uri) => (await rpc('resources/read', { uri })).json;
    ok(/1: merhaba dünya/.test((await rr(M.URI_PREFIX + 'src%2Fa.txt')).result.contents[0].text), 'resources/read: dosya içeriği');
    ok(/<REDACTED>/.test((await rr(M.URI_PREFIX + 'notes.txt')).result.contents[0].text), 'resources/read: sır maskelenir');
    ok((await rr(M.URI_PREFIX + '.env')).error && (await rr(M.URI_PREFIX + '..%2F..%2Fetc%2Fpasswd')).error && (await rr('file:///etc/passwd')).error && (await rr(5)).error && (await rr(M.URI_PREFIX + '%E0%A4%A')).error, 'resources/read: gizli dosya, kök dışı, başka şema, geçersiz tür/kodlama reddedilir');
    // --- stdio köprüsü ---
    const B = require(path.join(root, 'electron/mcp/mcp-stdio-bridge.cjs'));
    ok(B.validUrl(st.url) && !B.validUrl('http://evil.example:80/mcp') && !B.validUrl('https://127.0.0.1:5/mcp') && !B.validUrl('http://127.0.0.1/mcp') && !B.validUrl('http://127.0.0.1:5/baska') && !B.validUrl('http://u:p@127.0.0.1:5/mcp') && !B.validUrl(undefined), 'köprü yalnız loopback /mcp adresini kabul eder');
    const { PassThrough } = require('stream');
    const inp = new PassThrough(); const out = new PassThrough(); let got = ''; out.on('data', (c) => (got += c));
    const done = B.run({ NOVA_MCP_URL: st.url, NOVA_MCP_TOKEN: st.token }, inp, out);
    inp.write(JSON.stringify({ jsonrpc: '2.0', id: 7, method: 'tools/list' }) + '\n' + JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n'); inp.end();
    ok((await done) === 0 && JSON.parse(got.trim().split('\n')[0]).id === 7 && got.trim().split('\n').length === 1, 'köprü: istek iletilir, bildirim yanıtsız');
    const inp2 = new PassThrough(); const out2 = new PassThrough(); let got2 = ''; out2.on('data', (c) => (got2 += c));
    const d2 = B.run({ NOVA_MCP_URL: st.url, NOVA_MCP_TOKEN: 'yanlis' }, inp2, out2); inp2.write(JSON.stringify({ jsonrpc: '2.0', id: 9, method: 'ping' }) + '\n'); inp2.end(); await d2;
    ok(JSON.parse(got2).error.code === -32000 && !/yanlis/.test(got2), 'köprü: reddedilince hata döner, belirteç sızmaz');
    ok((await B.run({ NOVA_MCP_URL: 'http://evil.example:1/mcp', NOVA_MCP_TOKEN: 'x' }, new PassThrough(), new PassThrough())) === 2, 'köprü: geçersiz adreste başlamaz');
    cur = null;
    ok((await call('list_dir', {})).isError, 'açık klasör yokken araçlar hata verir');
    ok((await rpc('bilinmeyen')).json.error.code === -32601, 'bilinmeyen yöntem -32601');
    const big = await post(st.url, null, A, '{"jsonrpc":"2.0","id":1,"method":"ping","pad":"' + 'a'.repeat(70000) + '"}').then((r) => r.status, () => 'kesildi');
    ok(big === 'kesildi' || big === 413 || big === 400, '64 KB üstü gövde kesilir', String(big));
    // hız sınırı
    const h = M.createHandler({ getRoot: () => tmp, getToken: () => 't', getPort: () => 1 });
    let last = 0; for (let i = 0; i < 125; i++) last = (await h({ method: 'POST', url: '/mcp', host: '127.0.0.1:1', auth: 'Bearer t', body: '{"jsonrpc":"2.0","id":1,"method":"ping"}' })).status;
    ok(last === 429, 'dakikada 120 çağrı sınırı');
  } finally {
    const off = await srv.stop();
    ok(off.enabled === false && off.token === '', 'kapatınca belirteç silinir');
    await post(st.url, { jsonrpc: '2.0', id: 1, method: 'ping' }, { Authorization: 'Bearer ' + st.token }).then(() => ok(false, 'kapalıyken bağlantı reddedilmeli'), () => ok(true, 'kapalıyken bağlantı reddedilir'));
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  const st2 = await srv.start(); const st3 = await srv.start(); await srv.stop();
  ok(st2.token === st3.token, 'çift başlatma aynı oturumu döner');
  const t1 = (await srv.start()).token; await srv.stop();
  ok(t1 !== st2.token, 'belirteç her açışta yenilenir');
  const ai = fs.readFileSync(path.join(root, 'electron/ai/ai.cjs'), 'utf8');
  ok(/ai:ideMcpSet[\s\S]{0,500}typeof o\.enabled !== 'boolean'[\s\S]{0,400}o\.confirmed !== true/.test(ai), 'IPC: tür doğrulama; açmak onay ister');
  const sv = fs.readFileSync(path.join(root, 'electron/mcp/mcp-ide-server.cjs'), 'utf8');
  ok(/listen\(0, '127\.0\.0\.1'/.test(sv) && !/0\.0\.0\.0|Access-Control/.test(sv) && !/writeFile|exec\(|spawn/.test(sv), 'yalnız loopback; CORS yok; yazma/komut kodu yok');
  const txt = fs.readFileSync(path.join(root, 'src/i18n/uiTextAiPreview.ts'), 'utf8');
  ok(['imTitle', 'imDesc', 'imEnable', 'imDisable', 'imConfirm', 'imUrl', 'imToken', 'imCopy', 'imCopied', 'imFailed'].every((k) => { const i = txt.indexOf(`  ${k}: {`); if (i < 0) return false; const b = txt.slice(i, txt.indexOf('\n  },', i) + 1); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((x) => new RegExp(`\\b${x}:`).test(b)); }), 'metinler 8 dilde');
  ok(/<IdeMcpPanel \/>/.test(fs.readFileSync(path.join(root, 'src/components/SettingsPage.tsx'), 'utf8')) && /confirm\(t\('imConfirm'\)\)/.test(fs.readFileSync(path.join(root, 'src/components/IdeMcpPanel.tsx'), 'utf8')), 'arayüz Ayarlar içinde; açmadan önce onay');
  console.log(fails ? `\n${fails} test başarısız` : '\nmcp-ide-server testleri geçti');
})();
