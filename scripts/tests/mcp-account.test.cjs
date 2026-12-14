// electron/mcp/mcp-account.cjs: "bağlı hesap" için araç seçimi ve çıktı ayıklama (yalnız kullanıcı adı, e-posta asla).
const assert = require('assert');
const { pickWhoamiTool, extractAccount } = require('../../electron/mcp/mcp-account.cjs');
const ok = (c, m) => { assert.ok(c, m); console.log('ok   ' + m); };

const ro = (name, extra = {}) => ({ name, readOnly: true, inputSchema: { type: 'object', properties: {} }, ...extra });

ok(pickWhoamiTool([ro('get_me')]) === 'get_me', 'salt-okunur get_me seçilir');
ok(pickWhoamiTool([ro('list_issues'), ro('whoami')]) === 'whoami', 'listede olan whoami seçilir');
ok(pickWhoamiTool([{ name: 'get_me', readOnly: false, inputSchema: {} }]) === null, 'salt-okunur demeyen (bildirmeyen) araç çağrılmaz');
ok(pickWhoamiTool([ro('get_me', { inputSchema: { type: 'object', required: ['id'] } })]) === null, 'zorunlu girdisi olan araç çağrılmaz');
ok(pickWhoamiTool([ro('delete_everything')]) === null && pickWhoamiTool([]) === null && pickWhoamiTool(null) === null, 'listede olmayan araç/boş liste → null');

ok(extractAccount('{"login":"octo","email":"a@b.c","name":"Octo Cat"}') === 'octo', 'login önceliklidir, e-posta okunmaz');
ok(extractAccount('{"user":{"username":"deniz"}}') === 'deniz', 'iç içe user.username');
ok(extractAccount('{"viewer":{"name":"Ada"}}') === 'Ada' && extractAccount('{"data":{"login":"b"}}') === 'b', 'viewer.name ve data.login');
ok(extractAccount('{"email":"gizli@ornek.com"}') === '', 'yalnız e-posta varsa hiçbir şey gösterilmez');
ok(extractAccount('Merhaba, ben Ali') === '' && extractAccount('') === '' && extractAccount(null) === '', 'JSON olmayan serbest metin gösterilmez');
const long = extractAccount(JSON.stringify({ login: 'x'.repeat(500) }));
ok(long.length === 80, 'uzun değer 80 karakterle sınırlanır');
ok(extractAccount(JSON.stringify({ login: 'a<b>c\u0007d' })) === 'abcd', 'kontrol karakteri ve < > temizlenir');


// ---- uçtan uca: sahte sunucu get_me sunar → bağlanınca hesap bilgisi gelir, e-posta gelmez ----
const fs = require('fs');
const os = require('os');
const path = require('path');
const { McpManager } = require('../../electron/mcp/mcp.cjs');
const MOCK = path.join(__dirname, 'mcp-mock-server.cjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (fn, ms = 4000) => { const t = Date.now(); while (Date.now() - t < ms) { if (fn()) return true; await sleep(25); } return false; };

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-mcp-acc-'));
  const ws = path.join(dir, 'ws');
  fs.mkdirSync(path.join(ws, '.vscode'), { recursive: true });
  const m = new McpManager({ userDir: path.join(dir, 'user'), getRoot: () => ws, env: { PATH: process.env.PATH, Path: process.env.Path, SystemRoot: process.env.SystemRoot } });
  const mock = (env) => ({ command: process.execPath, args: [MOCK], env });
  m.saveUserConfig(JSON.stringify({ servers: { acc: mock({ MOCK_WHOAMI: 'deniz-test' }), fail: mock({ MOCK_WHOAMI: 'yok' }), plain: mock({}) } }));
  const info = (id) => (m.list().find((x) => x.id === id) || {}).info;
  try {
    for (const id of ['user:acc', 'user:fail', 'user:plain']) assert.ok((await m.start(id)).ok, id + ' başlar');
    ok(await until(() => info('user:acc') && info('user:acc').account === 'deniz-test'), 'bağlanınca bağlı hesap arka planda gelir');
    ok(!JSON.stringify(m.list()).includes('gizli@ornek.com'), 'e-posta arayüze giden listede yer almaz');
    await sleep(300);
    ok(!info('user:fail').account, 'get_me hata dönerse hesap gösterilmez, bağlantı bozulmaz');
    ok(!info('user:plain').account && m.list().find((x) => x.id === 'user:plain').state === 'ready', 'whoami aracı olmayan sunucuda hesap alanı yok');
    ok(!m.logs('user:acc').some((l) => /deniz-test/.test(l.m)), 'hesap adı günlüğe yazılmaz');
  } finally {
    m.stopAll();
    await sleep(500); // Windows: alt süreçler kapanmadan klasör silinemez
    try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch { /* geçici klasör, işletim sistemi temizler */ }
  }
  console.log('tüm testler geçti');
})().catch((e) => { console.error(e); process.exit(1); });
