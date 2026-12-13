// MCP istemci testleri: yapılandırma doğrulama, güven modeli, stdio el sıkışma/araç/sayfalama, hata ve iptal, ortam süzme,
// günlük temizleme, çökme sonrası otomatik yeniden bağlanma, list_changed, Streamable HTTP (JSON + SSE), ajan araç adları.
// Çalıştırma: node scripts/tests/mcp.test.cjs
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { McpManager, parseConfig, expand, scrub, fullToolName } = require('../../electron/mcp/mcp.cjs');
const { createGuard } = require('../../electron/security/netguard.cjs');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, ms = 4000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await fn()) return true; await sleep(25); } return false; };
const MOCK = path.join(__dirname, 'mcp-mock-server.cjs');

(async () => {
  // ---- yapılandırma ----
  const bad = parseConfig({ servers: { 'a b': { command: 'x' }, ok1: { command: 'node', args: ['x'] }, noCmd: {}, badArgs: { command: 'n', args: [1] }, httpPlain: { url: 'http://example.com/mcp' }, httpOk: { url: 'https://example.com/mcp' }, loop: { url: 'http://localhost:9/mcp' }, badEnv: { command: 'n', env: { 'A-B': 'x' } } } }, 'user');
  ok(bad.defs.map((d) => d.name).sort().join() === 'httpOk,loop,ok1', 'geçerli tanımlar kabul, geçersizler elenir', bad.defs.map((d) => d.name).join());
  ok(bad.errors.length === 5, 'beş hata raporlanır (ad, komut, arg, düz http, env)', JSON.stringify(bad.errors));
  ok(parseConfig({ mcpServers: { x: { command: 'node' } } }, 'user').defs.length === 1, '{mcpServers} biçimi de okunur');
  ok(parseConfig({ nope: 1 }, 'user').errors.length === 1, 'servers yoksa hata');
  ok(expand('${env:FOO}/${workspaceFolder}', '/w', { FOO: 'x' }) === 'x//w', 'env ve workspaceFolder açılımı');
  ok(!scrub('anahtar sk-abcdefghijkl', []).includes('sk-abc') && scrub('token SUPERSECRET1', ['SUPERSECRET1']) === 'token <SECRET>', 'günlükte gizli değerler temizlenir');
  ok(fullToolName('my srv', 'do.it') === 'mcp__my_srv__do_it' && fullToolName('a'.repeat(80), 'b').length <= 64, 'araç adı güvenli ve ≤ 64');

  // ---- stdio ----
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-mcp-'));
  const userDir = path.join(dir, 'user');
  const ws = path.join(dir, 'ws');
  fs.mkdirSync(path.join(ws, '.vscode'), { recursive: true });
  const mk = (extra = {}) => new McpManager({ userDir, getRoot: () => ws, env: { PATH: process.env.PATH, PARENT_SECRET: 'gizli-ana-ortam', Path: process.env.Path, SystemRoot: process.env.SystemRoot }, ...extra });
  const m = mk();
  const cfg = { servers: { mock: { command: process.execPath, args: [MOCK], env: { OWN_VAR: 'benim', MOCK_STDERR: 'hata: anahtar sk-abcdefghijkl12 sızdı', MOCK_NOISE: '1' } }, dead: { command: process.execPath, args: [MOCK], env: { MOCK_EXIT_ON_START: '1' } }, off: { command: 'x', disabled: true } } };
  ok(m.saveUserConfig(JSON.stringify(cfg)).ok, 'kullanıcı yapılandırması kaydedilir');
  ok(!m.saveUserConfig('{bozuk').ok && !m.saveUserConfig(JSON.stringify({ servers: { 'x y': { command: 'n' } } })).ok, 'bozuk/geçersiz yapılandırma reddedilir, dosya bozulmaz');
  ok(JSON.parse(fs.readFileSync(path.join(userDir, 'mcp.json'), 'utf8')).servers.mock, 'geçersiz kayıt eski dosyayı korur');

  const r1 = await m.start('user:mock');
  ok(r1.ok, 'sunucu başlar (initialize + tools/list)', JSON.stringify(r1));
  const s = m.list().find((x) => x.id === 'user:mock');
  ok(s.state === 'ready' && s.info.name === 'mock' && s.info.version === '9.9.9', 'sunucu bilgisi alınır');
  ok(s.tools.length === 11, 'sayfalı araç listesi tamamlanır (11)', String(s.tools.length));
  ok(m.logs('user:mock').some((l) => l.k === 'stdout' && /JSON değil/.test(l.m)), 'JSON olmayan stdout satırı günlüğe düşer, bağlantıyı bozmaz');
  ok(m.logs('user:mock').some((l) => l.k === 'stderr' && /<(API_KEY|SECRET)>/.test(l.m) && !l.m.includes('sk-abcdefghijkl12')), 'stderr günlüğü gizli anahtardan temizlenir');

  const echo = await m.servers.get('user:mock').callTool('echo', { text: 'merhaba' });
  ok(echo.text === 'yankı: merhaba' && !echo.isError, 'araç çağrısı sonucu döner');
  const fail = await m.servers.get('user:mock').callTool('fail', {});
  ok(fail.isError && fail.text === 'bozuk', 'isError sonucu işaretlenir');
  const envOut = JSON.parse((await m.servers.get('user:mock').callTool('env', {})).text);
  ok(envOut.parent === null && envOut.own === 'benim', 'alt süreç ortamı süzülür: ana süreç sırrı geçmez, sunucuya verilen geçer', JSON.stringify(envOut));

  // iptal ve zaman aşımı
  const ctl = new AbortController();
  const slow = m.servers.get('user:mock').callTool('slow', {}, { signal: ctl.signal });
  setTimeout(() => ctl.abort(), 80);
  ok(await slow.then(() => false, (e) => /iptal/.test(e.message)), 'AbortSignal çağrıyı iptal eder');
  ok(await m.servers.get('user:mock').callTool('slow', {}, { timeoutMs: 150 }).then(() => false, (e) => /zaman aşımı/.test(e.message)), 'yanıtsız çağrı zaman aşımına düşer');
  ok(m.servers.get('user:mock').pending.size === 0, 'bekleyen istek kalmaz (sızıntı yok)');

  // ajan araçları
  const defs = m.toolDefs();
  ok(defs.some((d) => d.name === 'mcp__mock__echo' && d.input_schema.type === 'object'), 'ajan araç tanımı mcp__sunucu__araç adıyla gelir');
  ok(await m.callFromAgent('mcp__mock__echo', { text: 'x' }, { approve: async () => { throw new Error('onay istenmemeli'); } }) === 'yankı: x', 'salt-okunur araç onaysız çalışır');
  let asked = 0;
  ok(await m.callFromAgent('mcp__mock__write', {}, { approve: async (i) => { asked++; return /write/.test(i.summary); } }) === 'yazıldı' && asked === 1, 'salt-okunur olmayan araç onay ister');
  ok(await m.callFromAgent('mcp__mock__write', {}, { approve: async () => false }) === 'Kullanıcı reddetti.', 'onay reddedilirse çalışmaz');
  ok((await m.callFromAgent('mcp__mock__fail', {}, { approve: async () => true })).startsWith('Hata: '), 'araç hatası ajana Hata: olarak döner');
  ok(await m.callFromAgent('mcp__yok__x', {}, {}).then(() => false, () => true), 'bilinmeyen araç hata verir');

  // kaynaklar ve istemler
  ok(s.resources.length === 3 && s.resources[0].uri === 'mock://a' && s.templates.length === 1 && s.prompts.length === 1, 'resources/templates/prompts listelenir (sayfalı)', JSON.stringify([s.resources.length, s.templates.length, s.prompts.length]));
  ok(s.prompts[0].arguments[0].required === true, 'istem argümanları okunur');
  ok(await m.readResource('user:mock', 'mock://a') === 'içerik mock://a', 'kaynak okunur');
  ok((await m.readResource('mock', 'mock://bin')).startsWith('[ikili içerik'), 'ikili kaynak metne dökülmez, özetlenir');
  ok(await m.readResource('mock', 'mock://yok').then(() => false, (e) => /kaynak yok/.test(e.message)), 'olmayan kaynak hata verir');
  const pr = await m.getPrompt('mock', 'selam', { ad: 'Ada' });
  ok(pr.messages[0].text === 'Merhaba Ada' && pr.messages[0].role === 'user', 'istem şablonu argümanla açılır');
  ok(m.toolDefs().some((d) => d.name === 'mcp_read_resource') && m.toolDefs().some((d) => d.name === 'mcp_get_prompt'), 'ajana genel kaynak/istem araçları eklenir');
  ok(await m.callFromAgent('mcp_read_resource', { server: 'mock', uri: 'mock://b' }, { approve: async () => { throw new Error('onay istenmemeli'); } }) === 'içerik mock://b', 'ajan kaynak okur (onaysız, salt okunur)');
  ok((await m.callFromAgent('mcp_get_prompt', { server: 'mock', name: 'selam', arguments: { ad: 'Can' } }, {})).includes('[user] Merhaba Can'), 'ajan istem şablonunu açar');
  ok(await m.readResource('yokserver', 'x').then(() => false, () => true), 'bilinmeyen sunucuda kaynak okuma hata verir');

  // list_changed
  await m.servers.get('user:mock').callTool('grow', {});
  ok(await until(() => m.servers.get('user:mock').tools.some((t) => t.name === 'yeni')), 'list_changed ile araç listesi kendiliğinden yenilenir');

  // çökme → otomatik yeniden bağlanma
  const crash = m.servers.get('user:mock').callTool('crash', {}).catch(() => 'x');
  await crash;
  ok(await until(() => m.servers.get('user:mock').state === 'error', 2000), 'çökme algılanır (error)');
  ok(await until(() => m.servers.get('user:mock').state === 'ready', 5000), 'çökmeden sonra geri çekilmeli otomatik yeniden bağlanır');
  ok(m.servers.get('user:mock').attempt === 1, 'deneme sayacı artar', String(m.servers.get('user:mock').attempt));

  // başlatılamayan sunucu
  const rd = await m.start('user:dead');
  ok(!rd.ok && m.list().find((x) => x.id === 'user:dead').state !== 'ready', 'açılışta kapanan sunucu hata durumuna geçer');
  m.stop('user:dead');
  ok(m.list().find((x) => x.id === 'user:dead').state === 'stopped', 'durdurma yeniden denemeyi keser');
  ok((await m.start('user:off')).error === 'disabled', 'devre dışı sunucu başlamaz');

  // rapor
  const rep = m.report();
  ok(rep.includes('user:mock') && !rep.includes('sk-abcdefghijkl12') && !rep.includes('gizli-ana-ortam'), 'tanı raporu gizli değer içermez');

  // ---- güven modeli: çalışma klasörü sunucusu ----
  fs.writeFileSync(path.join(ws, '.vscode', 'mcp.json'), JSON.stringify({ servers: { wsrv: { command: process.execPath, args: [MOCK] } } }));
  m.reload();
  ok(m.list().find((x) => x.id === 'workspace:wsrv').trusted === false, 'çalışma klasörü sunucusu varsayılan güvenilmez');
  ok((await m.start('workspace:wsrv')).error === 'untrusted' && m.servers.get('workspace:wsrv').proc === null, 'güvenilmeyen sunucu ÇALIŞTIRILMAZ (süreç açılmaz)');
  await m.startAll();
  ok(m.servers.get('workspace:wsrv').state === 'stopped', 'startAll güvenilmeyeni atlar');
  ok(m.setTrust('workspace:wsrv', true) && (await m.start('workspace:wsrv')).ok, 'güven verilince başlar');
  fs.writeFileSync(path.join(ws, '.vscode', 'mcp.json'), JSON.stringify({ servers: { wsrv: { command: process.execPath, args: [MOCK, '--degisti'] } } }));
  m.reload();
  ok(m.list().find((x) => x.id === 'workspace:wsrv').trusted === false && m.servers.get('workspace:wsrv').state === 'stopped', 'tanım değişince güven düşer ve sunucu durur');
  ok(!m.setTrust('user:mock', true), 'kullanıcı sunucusuna güven işlemi uygulanmaz');
  const m2 = mk();
  m2.reload();
  ok(m2.list().find((x) => x.id === 'workspace:wsrv').trusted === false, 'güven kaydı yeniden yüklemede tanım hash\'iyle eşleşmeden geçerli sayılmaz');

  m.stopAll();
  await sleep(100);
  // stopAll geç gelen olaylarla bozulmamalı: durum eşzamanlı 'stopped', sonradan değişmez (yük altında kararsızlık buradan geliyordu)
  const settled = await (async () => { for (let i = 0; i < 40; i++) { if (m.list().every((x) => x.state === 'stopped')) return true; await sleep(100); } return false; })();
  ok(settled, 'stopAll hepsini durdurur', JSON.stringify(m.list().map((x) => [x.id, x.state])));

  // Bağlanırken durdurma hata değildir (eskiden bekleyen initialize reddedilince durum 'error' oluyordu)
  const dirH = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-mcp-h-'));
  const mh0 = new McpManager({ userDir: path.join(dirH, 'user'), getRoot: () => ws, env: { PATH: process.env.PATH, Path: process.env.Path, SystemRoot: process.env.SystemRoot } });
  ok(mh0.saveUserConfig(JSON.stringify({ servers: { sessiz: { command: process.execPath, args: ['-e', 'setInterval(()=>{},1000)'] } } })).ok, 'yanıtsız sunucu tanımı kaydedilir');
  const pend = mh0.start('user:sessiz');
  await sleep(300);
  ok(mh0.servers.get('user:sessiz').state === 'starting', 'yanıtsız sunucu bağlanıyor durumunda bekler');
  mh0.stop('user:sessiz');
  await pend.catch(() => {});
  await sleep(300);
  const st0 = mh0.servers.get('user:sessiz');
  ok(st0.state === 'stopped' && !st0.error, 'bağlanırken durdurulan sunucu "durdu" kalır, hataya düşmez', `${st0.state} ${st0.error || ''}`);
  const pend2 = mh0.start('user:sessiz');
  await sleep(200);
  mh0.stop('user:sessiz');
  const pend3 = mh0.start('user:sessiz');
  await sleep(500);
  ok(mh0.servers.get('user:sessiz').state === 'starting' && mh0.servers.get('user:sessiz').wantRun, 'durdur→yeniden başlat: eski denemenin geç sonucu yeni çalışmayı bozmaz');
  mh0.stopAll();
  await Promise.allSettled([pend2, pend3]);
  fs.rmSync(dirH, { recursive: true, force: true });
  // Çöken sunucu + durdur: sızan yeniden-deneme zamanlayıcısı sunucuyu geri getirmemeli (fail() iki yoldan gelir)
  const dirD = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-mcp-d-'));
  const mD = new McpManager({ userDir: path.join(dirD, 'user'), getRoot: () => ws, env: { PATH: process.env.PATH, Path: process.env.Path, SystemRoot: process.env.SystemRoot } });
  mD.saveUserConfig(JSON.stringify({ servers: { ol: { command: process.execPath, args: ['-e', 'process.exit(3)'] } } }));
  await mD.start('user:ol');
  mD.stop('user:ol');
  const timersAtStop = mD.servers.get('user:ol').attempt;
  await sleep(2500); // ilk geri çekilme süresinden uzun
  const sD = mD.servers.get('user:ol');
  ok(sD.state === 'stopped' && sD.attempt === timersAtStop, 'çöken sunucu durdurulunca yeniden başlamaz (sızan zamanlayıcı yok)', `${sD.state} deneme ${timersAtStop}→${sD.attempt}`);
  mD.stopAll();
  fs.rmSync(dirD, { recursive: true, force: true });

  // ---- Streamable HTTP ----
  const seen = [];
  const srv = http.createServer((req, res) => {
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', () => {
      if (req.method === 'DELETE') { seen.push('DELETE'); res.writeHead(200); return res.end(); }
      if (req.method === 'GET') { res.writeHead(405); return res.end(); } // dinleme akışı yok
      const m3 = JSON.parse(body);
      seen.push({ method: m3.method, auth: req.headers.authorization, sid: req.headers['mcp-session-id'] });
      if (m3.id === undefined) { res.writeHead(202); return res.end(); }
      const out = (result) => ({ jsonrpc: '2.0', id: m3.id, result });
      if (m3.method === 'initialize') { res.writeHead(200, { 'content-type': 'application/json', 'mcp-session-id': 'S1' }); return res.end(JSON.stringify(out({ protocolVersion: '2025-06-18', capabilities: {}, serverInfo: { name: 'http-mock', version: '1' } }))); }
      if (m3.method === 'tools/list') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify(out({ tools: [{ name: 'ping', description: 'p', inputSchema: { type: 'object' } }] }))); }
      if (m3.method === 'tools/call') { res.writeHead(200, { 'content-type': 'text/event-stream' }); return res.end(`event: message\ndata: ${JSON.stringify(out({ content: [{ type: 'text', text: 'sse-yanıt' }] }))}\n\n`); }
      res.writeHead(500); res.end();
    });
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const port = srv.address().port;
  const mh = mk();
  mh.saveUserConfig(JSON.stringify({ servers: { web: { type: 'http', url: `http://127.0.0.1:${port}/mcp`, headers: { Authorization: 'Bearer ${env:MCP_TOK}' } } } }));
  mh.env.MCP_TOK = 'tok-123456789012';
  const rh = await mh.start('user:web');
  ok(rh.ok && mh.list()[0].tools[0].name === 'ping', 'HTTP: başlatma + araç listesi', JSON.stringify(rh));
  const call = await mh.servers.get('user:web').callTool('ping', {});
  ok(call.text === 'sse-yanıt', 'HTTP: SSE akışlı yanıt çözülür');
  ok(seen.some((x) => x.method === 'tools/list' && x.sid === 'S1'), 'HTTP: oturum kimliği sonraki isteklere eklenir');
  ok(seen.some((x) => x.auth === 'Bearer tok-123456789012'), 'HTTP: ${env:...} başlık açılımı uygulanır');
  mh.stopAll();
  ok(await until(() => seen.includes('DELETE'), 1500), 'HTTP: durdurunca oturum DELETE ile kapatılır');
  await new Promise((r) => srv.close(r));
  const dead = await mh.start('user:web');
  ok(!dead.ok, 'HTTP: sunucu kapalıysa hata durumu');
  mh.stopAll();

  // ---- sampling (model yanıtı isteği): varsayılan kapalı, açıksa her istek onaylı ----
  const approvals = [];
  const sampleCalls = [];
  let approveAnswer = true;
  const ms = new McpManager({
    userDir: path.join(dir, 'us'), getRoot: () => null, env: { PATH: process.env.PATH, Path: process.env.Path, SystemRoot: process.env.SystemRoot },
    approve: async (i) => { approvals.push(i); return approveAnswer; },
    sample: async (r) => { sampleCalls.push(r); return { text: 'MODEL-YANITI', model: 'm1' }; }
  });
  ms.saveUserConfig(JSON.stringify({ servers: { nosamp: { command: process.execPath, args: [MOCK] }, samp: { command: process.execPath, args: [MOCK], sampling: true }, samp2: { command: process.execPath, args: [MOCK], sampling: true } } }));
  ok(parseConfig({ servers: { x: { command: 'n', sampling: 'evet' } } }, 'user').errors[0].error === 'sampling', 'sampling yalnız boolean olabilir');
  ok(parseConfig({ servers: { a: { command: 'n', sampling: true } } }, 'user').defs[0].hash !== parseConfig({ servers: { a: { command: 'n' } } }, 'user').defs[0].hash, 'sampling güven parmak izine girer');
  await ms.start('user:nosamp'); await ms.start('user:samp'); await ms.start('user:samp2');
  const scall = async (id, tool, args) => JSON.parse((await ms.servers.get(id).callTool(tool, args || {})).text);
  ok(!(await scall('user:nosamp', 'caps')).sampling && (await scall('user:samp', 'caps')).sampling !== undefined, 'sampling yeteneği yalnız etkin sunucuda bildirilir');
  const off = await scall('user:nosamp', 'ask', { text: 'x' });
  ok(off.error && off.error.code === -32601 && approvals.length === 0 && sampleCalls.length === 0, 'sampling kapalıyken istek reddedilir, kullanıcıya sorulmaz, model çağrılmaz', JSON.stringify(off));
  const yes = await scall('user:samp', 'ask', { text: 'neden?', system: 'kısa cevapla' });
  ok(yes.result && yes.result.content.text === 'MODEL-YANITI' && yes.result.model === 'm1' && yes.result.role === 'assistant', 'onaylanan istek yerel model yanıtıyla döner');
  ok(approvals.length === 1 && approvals[0].kind === 'sampling' && approvals[0].server === 'samp' && approvals[0].preview.includes('neden?') && approvals[0].preview.includes('kısa cevapla'), 'onay penceresine sunucu adı ve tam içerik önizlemesi gider');
  ok(sampleCalls[0].messages[0].content === 'neden?' && sampleCalls[0].system === 'kısa cevapla', 'model çağrısına doğrulanmış mesajlar geçer');
  approveAnswer = false;
  const no = await scall('user:samp', 'ask', { text: 'gizli şey' });
  ok(no.error && no.error.code === -1 && sampleCalls.length === 1, 'reddedilen istek: hata döner, model çağrılmaz');
  approveAnswer = true;
  const img = await scall('user:samp', 'ask', { image: true });
  ok(img.error && img.error.code === -32602 && approvals.length === 2, 'görsel içerik reddedilir (yalnız metin), kullanıcıya sorulmaz');
  await scall('user:samp', 'ask', { text: 'uzun', maxTokens: 99999 });
  ok(sampleCalls[sampleCalls.length - 1].maxTokens <= 2048, 'maxTokens üst sınırla kırpılır (2048)');
  let lastErr = null;
  for (let i = 0; i < 7; i++) { const r = await scall('user:samp2', 'ask', { text: 'n' + i }); if (r.error) lastErr = r.error; }
  ok(lastErr && lastErr.code === -32000, 'dakikada 5 isteği aşan sampling reddedilir (hız sınırı)', JSON.stringify(lastErr));
  ms.approve = null; // onay mekanizması yoksa asla çalışmaz
  const noAp = await scall('user:samp', 'ask', { text: 'x' });
  ok(noAp.error && noAp.error.code === -32601, 'onay mekanizması yoksa sampling kapalı sayılır');

  // arayüz seçenekleri: yalnız beyaz liste, yalnız kullanıcı yapılandırması
  ok(ms.setUserOption('nosamp', 'sampling', true).ok && ms.list().find((x) => x.id === 'user:nosamp').sampling === true, 'setUserOption: sampling açılır ve yapılandırmaya yazılır');
  ok(JSON.parse(fs.readFileSync(path.join(dir, 'us', 'mcp.json'), 'utf8')).servers.nosamp.sampling === true && JSON.parse(fs.readFileSync(path.join(dir, 'us', 'mcp.json'), 'utf8')).servers.samp.sampling === true, 'diğer sunucu ve alanlara dokunulmaz');
  ok(ms.setUserOption('nosamp', 'sampling', false).ok && JSON.parse(fs.readFileSync(path.join(dir, 'us', 'mcp.json'), 'utf8')).servers.nosamp.sampling === undefined, 'seçenek kapatılınca alan silinir');
  ok(!ms.setUserOption('nosamp', 'command', true).ok && !ms.setUserOption('yok', 'sampling', true).ok && !ms.setUserOption('nosamp', 'sampling', 'evet').ok, 'beyaz liste dışı anahtar, bilinmeyen sunucu, boolean olmayan değer reddedilir');
  ok(!ms.setUserOption('nosamp', 'allowPrivateNetwork', true).ok, 'allowPrivateNetwork yalnız uzak sunucuda ayarlanır');
  ok(ms.setUserOption('nosamp', 'disabled', true).ok && ms.list().find((x) => x.id === 'user:nosamp').disabled === true, 'disabled seçeneği sunucuyu devre dışı bırakır');
  ms.stopAll();

  // ---- sampling: görsel içerik (yerel modelde görsel desteği varsa) ----
  const vApprovals = [];
  const vCalls = [];
  let vision = true;
  const mv = new McpManager({
    userDir: path.join(dir, 'uv'), getRoot: () => null, env: { PATH: process.env.PATH, Path: process.env.Path, SystemRoot: process.env.SystemRoot },
    approve: async (i) => { vApprovals.push(i); return true; },
    sample: async (r) => { vCalls.push(r); return { text: 'GORSEL-YANIT', model: 'llava' }; },
    sampleVision: async () => vision
  });
  mv.saveUserConfig(JSON.stringify({ servers: { v: { command: process.execPath, args: [MOCK], sampling: true } } }));
  await mv.start('user:v');
  const vcall = async (args) => JSON.parse((await mv.servers.get('user:v').callTool('ask', args)).text);
  const gv1 = await vcall({ image: true });
  ok(gv1.result && gv1.result.content.text === 'GORSEL-YANIT' && vCalls[0].messages[0].images[0].mimeType === 'image/png' && vCalls[0].messages[0].images[0].data === 'AAAA', 'sampling: görsel içerik yerel modele iletilir');
  ok(/\[görsel: image\/png/.test(vApprovals[0].preview), 'sampling: onay önizlemesinde görsel türü ve boyutu görünür (içerik değil)');
  const nApp = vApprovals.length;
  ok((await vcall({ image: true, mime: 'image/svg+xml' })).error.code === -32602, 'sampling: SVG gibi desteklenmeyen görsel türü reddedilir');
  ok((await vcall({ image: true, data: 'not base64 !!' })).error.code === -32602, 'sampling: geçersiz base64 reddedilir');
  ok((await vcall({ image: true, data: 'A'.repeat(3 * 1024 * 1024 + 4) })).error.code === -32602, 'sampling: 3 MB üstü görsel reddedilir');
  ok((await vcall({ image: true, count: 5 })).error.code === -32602, 'sampling: 4\'ten çok görsel reddedilir');
  const aud = await vcall({ audio: true });
  ok(aud.error.code === -32602 && /ses/.test(aud.error.message), 'sampling: ses içeriği açıkça desteklenmiyor');
  ok(vApprovals.length === nApp, 'sampling: geçersiz içerik için kullanıcıya sorulmaz');
  vision = false;
  const nv = await vcall({ image: true });
  ok(nv.error.code === -32602 && /görsel desteği yok/.test(nv.error.message) && vApprovals.length === nApp, 'sampling: yerel modelde görsel desteği yoksa onaydan önce reddedilir');
  mv.stopAll();

  // ---- elicitation, ${input:…}, resources/subscribe ----
  const prompts = [];
  let promptAnswer = { action: 'accept', values: { ad: 'Ada' } };
  const me = new McpManager({
    userDir: path.join(dir, 'ue'), getRoot: () => null, env: { PATH: process.env.PATH, Path: process.env.Path, SystemRoot: process.env.SystemRoot },
    prompt: async (i) => { prompts.push(i); return typeof promptAnswer === 'function' ? promptAnswer(i) : promptAnswer; }
  });
  me.saveUserConfig(JSON.stringify({
    inputs: [{ id: 'tok', type: 'promptString', description: 'Anahtar', password: true }, { id: 'ortam', type: 'pickString', options: ['dev', 'prod'] }],
    servers: {
      noel: { command: process.execPath, args: [MOCK] },
      el: { command: process.execPath, args: [MOCK], elicitation: true },
      inp: { command: process.execPath, args: [MOCK], env: { OWN_VAR: '${input:tok}-${input:ortam}' } }
    }
  }));
  ok(parseConfig({ servers: { x: { command: 'n', elicitation: 1 } } }, 'user').errors[0].error === 'elicitation', 'elicitation yalnız boolean olabilir');
  ok(parseConfig({ servers: { x: { command: 'n', env: { A: '${input:yok}' } } } }, 'user').errors[0].error === 'input', 'tanımsız ${input:…} reddedilir');
  ok(parseConfig({ inputs: [{ id: 'a b', type: 'promptString' }], servers: { x: { command: 'n' } } }, 'user').errors.some((x) => x.error === 'inputs'), 'geçersiz inputs tanımı raporlanır');
  await me.start('user:noel'); await me.start('user:el');
  const ecall = async (id, tool, args) => JSON.parse((await me.servers.get(id).callTool(tool, args || {})).text);
  ok((await ecall('user:noel', 'caps')).elicitation === undefined && (await ecall('user:el', 'caps')).elicitation !== undefined, 'elicitation yeteneği yalnız etkin sunucuda bildirilir');
  const eoff = await ecall('user:noel', 'elicit');
  ok(eoff.error && eoff.error.code === -32601 && prompts.length === 0, 'elicitation kapalıyken istek reddedilir, kullanıcıya sorulmaz');
  const eok = await ecall('user:el', 'elicit', { message: 'Adın?' });
  ok(eok.result.action === 'accept' && eok.result.content.ad === 'Ada' && prompts[0].kind === 'elicit' && prompts[0].server === 'el' && prompts[0].message === 'Adın?', 'kabul edilen form yanıtı sunucuya döner, pencere sunucu adını ve mesajı gösterir');
  promptAnswer = { action: 'decline' };
  ok((await ecall('user:el', 'elicit')).result.action === 'decline', 'reddedilen form: decline döner');
  promptAnswer = null;
  ok((await ecall('user:el', 'elicit')).result.action === 'cancel', 'pencere kapanır/zaman aşımı: cancel döner');
  promptAnswer = { action: 'accept', values: { ad: 'x' } };
  const sens = await ecall('user:el', 'elicit', { properties: { parola: { type: 'string' } } });
  ok(sens.error && sens.error.code === -32602, 'parola/anahtar gibi hassas alan istenemez');
  const badType = await ecall('user:el', 'elicit', { properties: { nesne: { type: 'object' } } });
  ok(badType.error && badType.error.code === -32602, 'düz olmayan alan türü reddedilir');
  promptAnswer = { action: 'accept', values: { sayi: 'abc' } };
  const badVal = await ecall('user:el', 'elicit', { properties: { sayi: { type: 'integer' } } });
  ok(badVal.error && badVal.error.code === -32602, 'türe uymayan değer sunucuya geçmez');
  promptAnswer = { action: 'accept', values: { renk: 'mor' } };
  ok((await ecall('user:el', 'elicit', { properties: { renk: { type: 'string', enum: ['kirmizi', 'mavi'] } } })).error, 'enum dışı değer reddedilir');
  promptAnswer = { action: 'accept', values: {} };
  ok((await ecall('user:el', 'elicit', { properties: { ad: { type: 'string' } }, required: ['ad'] })).error, 'zorunlu alan boşsa reddedilir');
  promptAnswer = { action: 'accept', values: { ad: 'a' } };
  let eLast = null;
  for (let i = 0; i < 7; i++) { const r = await ecall('user:el', 'elicit'); if (r.error) eLast = r.error; }
  ok(eLast && eLast.code === -32000, 'dakikada 5 formu aşan istek hız sınırına takılır');

  // ${input:…}: sunucu başlarken sorulur, ortama açılır, günlük/rapor değeri göstermez, bellekte kalır
  const before = prompts.length;
  promptAnswer = (i) => ({ action: 'accept', values: { [i.fields[0].key]: i.fields[0].key === 'tok' ? 'GIZLI123' : 'prod' } });
  await me.start('user:inp');
  const first = prompts.slice(before);
  ok(first.length === 2 && first[0].kind === 'input' && first[0].fields[0].secret === true && first[1].fields[0].enum.join() === 'dev,prod', 'giriş değerleri sırayla sorulur (parola gizli, seçenekli liste)');
  ok(JSON.parse((await me.servers.get('user:inp').callTool('env', {})).text).own === 'GIZLI123-prod', '${input:…} süreç ortamına açılır');
  ok(!me.report().includes('GIZLI123') && !JSON.stringify(me.logs('user:inp')).includes('GIZLI123'), 'giriş değeri günlükte ve raporda görünmez');
  me.restart && await me.restart('user:inp');
  ok(prompts.length === before + 2, 'değerler bellekte tutulur, yeniden başlatmada tekrar sorulmaz');
  ok(!fs.readFileSync(path.join(dir, 'ue', 'mcp.json'), 'utf8').includes('GIZLI123') && !fs.existsSync(path.join(dir, 'ue', 'mcp-trust.json')) || !fs.readFileSync(path.join(dir, 'ue', 'mcp-trust.json'), 'utf8').includes('GIZLI123'), 'giriş değeri diske yazılmaz');
  me.stop('user:inp');
  me.inputVals.clear();
  promptAnswer = { action: 'decline' };
  const e1 = me.servers.get('user:inp');
  await me.start('user:inp');
  ok(e1.state === 'error' && /iptal/.test(e1.error) && e1.wantRun === false, 'giriş iptal edilince sunucu hata verir ve yeniden denemez');

  // resources/subscribe
  const updates = [];
  me.on('resource-updated', (u) => updates.push(u));
  const sv = me.servers.get('user:el');
  ok(await sv.subscribe('mock://a') && (await ecall('user:el', 'caps'))._subscribed.includes('mock://a'), 'abonelik sunucuya iletilir');
  await ecall('user:el', 'touch', { uri: 'mock://a' });
  await ecall('user:el', 'touch', { uri: 'mock://b' });
  ok(updates.length === 1 && updates[0].uri === 'mock://a' && updates[0].id === 'user:el', 'yalnız abone olunan kaynağın güncellemesi olay olur');
  await sv.subscribe('mock://a', false);
  ok(!(await ecall('user:el', 'caps'))._subscribed.includes('mock://a'), 'abonelik iptal edilir');
  let subErr = null;
  try { for (let i = 0; i < 21; i++) await sv.subscribe('mock://k' + i); } catch (e) { subErr = e; }
  ok(subErr && /20/.test(subErr.message), 'abonelik sayısı 20 ile sınırlı');
  ok(!!(await me.servers.get('user:noel').subscribe('mock://a').then(() => true, () => false)) === true, 'abonelik destekleyen sunucuda çalışır');
  ok(me.setUserOption('noel', 'elicitation', true).ok && me.list().find((x) => x.id === 'user:noel').elicitation === true, 'setUserOption: elicitation açılır');
  me.stopAll();

  // ---- ağ koruması entegrasyonu: uzak sunucu adı özel ağa çözülürse bağlanılmaz; açık izinle bağlanır ----
  const hits = [];
  const fakeGuard = createGuard({
    resolve: async (h) => (h === 'dis.example.com' ? [{ address: '93.184.216.34', family: 4 }] : [{ address: '10.1.2.3', family: 4 }]),
    transport: async (u, init, pin) => {
      hits.push(pin && pin.address);
      const b = init.body ? JSON.parse(init.body) : {};
      const json = (r) => new Response(JSON.stringify({ jsonrpc: '2.0', id: b.id, result: r }), { status: 200, headers: { 'content-type': 'application/json' } });
      if (b.id === undefined) return new Response(null, { status: 202 });
      if (b.method === 'initialize') return json({ protocolVersion: '2025-06-18', capabilities: {}, serverInfo: { name: 'g', version: '1' } });
      if (b.method === 'tools/list') return json({ tools: [] });
      return json({});
    }
  });
  const mg = new McpManager({ userDir: path.join(dir, 'ug'), getRoot: () => null, guard: fakeGuard });
  mg.saveUserConfig(JSON.stringify({ servers: { dis: { url: 'https://dis.example.com/mcp' }, ic: { url: 'https://ic.example.com/mcp' }, icIzinli: { url: 'https://ic.example.com/mcp', allowPrivateNetwork: true } } }));
  ok(parseConfig({ servers: { bad: { url: 'https://x.example.com/mcp', allowPrivateNetwork: 'evet' } } }, 'user').errors[0].error === 'allowPrivateNetwork', 'allowPrivateNetwork yalnız boolean olabilir');
  const g1 = await mg.start('user:dis');
  ok(g1.ok && hits[0] === '93.184.216.34', 'genel alan adlı uzak sunucu bağlanır, çözülen adrese sabitlenir');
  hits.length = 0;
  const g2 = await mg.start('user:ic');
  ok(!g2.ok && /özel ağa çözülüyor/.test(g2.error) && hits.length === 0, 'özel ağa çözülen alan adı: bağlantı kurulmaz (hiç istek gitmez)', g2.error);
  ok(mg.servers.get('user:ic').state === 'error', 'özel ağ reddi hata durumu olarak görünür');
  const g3 = await mg.start('user:icIzinli');
  ok(g3.ok && hits[0] === '10.1.2.3', 'allowPrivateNetwork:true ile (açık kullanıcı izni) özel ağdaki sunucuya bağlanır');
  ok(parseConfig({ servers: { a: { url: 'https://a.example.com', allowPrivateNetwork: true }, b: { url: 'https://a.example.com' } } }, 'user').defs[0].hash !== parseConfig({ servers: { b: { url: 'https://a.example.com' } } }, 'user').defs[0].hash, 'allowPrivateNetwork güven parmak izine girer (değişince güven düşer)');
  mg.stopAll();

  fs.rmSync(dir, { recursive: true, force: true });
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm MCP testleri geçti');
  m.stopAll(); mh.stopAll();
})().catch((e) => { console.error(e); process.exit(1); });
