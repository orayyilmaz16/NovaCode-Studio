// MCP ayrıntılı kenar çubuğu ve sohbet seçicisi testleri:
// - services/mcpDiagnose.ts: hata nedeni sınıflandırma (ana süreç hata metinleri), öncelik, logo eşleştirme, hedef maskeleme
// - services/composerPicker.ts: "/" araçları MCP sunucusuna göre gruplar, "@" eklenti (sunucu) listesi, sunucu bahsetme ipucu
// - ComposerPicker / McpPanel (McpRow) SSR çıktısı: logo, başlıklar, neden kutusu, maskelenmiş hedef, kaçış, 8 dil
// Çalıştırma: node scripts/tests/mcp-diagnose.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const LANGS = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];

const srv = (o = {}) => ({ id: 'user:a', name: 'a', source: 'user', transport: 'stdio', target: 'npx -y pkg', state: 'stopped', error: '', attempt: 0, disabled: false, trusted: true, tools: [], resources: [], templates: [], prompts: [], oauth: false, signedIn: false, sampling: false, elicitation: false, canSubscribe: false, allowPrivate: false, sse: false, info: null, ...o });
const tool = (name, o = {}) => ({ name, title: '', description: name + ' açıklama', readOnly: false, destructive: false, ...o });

(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const D = await vite.ssrLoadModule('/src/services/mcpDiagnose.ts');

    // ---- hata sınıflandırma: ana süreçteki gerçek hata metinleri
    const cases = [
      ['spawn npx ENOENT', 'notFound'], ["'uvx' is not recognized as an internal or external command", 'notFound'],
      ['spawn EACCES', 'permission'],
      ['connect ECONNREFUSED 127.0.0.1:3000', 'refused'], ['fetch failed', 'refused'], ['bağlantı yok', 'refused'],
      ['alan adı çözülemedi: mcp.yok.example', 'dns'], ['getaddrinfo ENOTFOUND x.example', 'dns'],
      ['zaman aşımı: initialize', 'timeout'], ['bağlantı zaman aşımı', 'timeout'], ['SSE endpoint olayı gelmedi', 'timeout'],
      ['self-signed certificate in certificate chain', 'tls'], ['unable to verify the first certificate', 'tls'],
      ['özel ağ adresi reddedildi: 10.0.0.5', 'privateNet'], ['localhost reddedildi', 'privateNet'], ['alan adı özel ağa çözülüyor: a.b', 'privateNet'],
      ['belirteç reddedildi (süresi dolmuş ya da izni yetmiyor olabilir): yeni belirteç gir', 'token'], ['HTTP 401', 'token'], ['HTTP 403', 'token'],
      ['HTTP 404', 'http404'], ['HTTP 410', 'http4xx'], ['HTTP 429', 'rate'], ['HTTP 502', 'http5xx'],
      ['oturum süresi doldu', 'session'],
      ['sunucu beklenmedik kapandı (1)', 'crashed'], ['SSE akışı kapandı', 'crashed'],
      ['oversize', 'protocol'], ['endpoint farklı kaynakta reddedildi', 'protocol'], ['Unexpected token < in JSON at position 0', 'protocol'],
      ['tuhaf bir şey', 'unknown'], ['', 'unknown'],
    ];
    const wrong = cases.filter(([m, c]) => D.classifyMcpError(m) !== c).map(([m, c]) => `${m} → ${D.classifyMcpError(m)} (beklenen ${c})`);
    ok(wrong.length === 0, `hata sınıflandırma: ${cases.length} gerçek hata metni`, wrong.join(' | '));

    // ---- öncelik ve eylem
    const dx = (o) => D.diagnoseMcp(srv(o));
    ok(dx({ disabled: true, trusted: false, state: 'error' }).cause === 'disabled', 'devre dışı her şeyden önce');
    ok(dx({ trusted: false, state: 'error', error: 'HTTP 404' }).cause === 'untrusted' && dx({ trusted: false }).fix === 'trust', 'güvensiz: neden güven, eylem güven ver');
    ok(dx({ state: 'auth' }).fix === 'login' && dx({ state: 'ready', oauth: true, transport: 'http' }).cause === 'auth', 'giriş bekleyen ve girişsiz hazır: giriş yap');
    ok(dx({ state: 'ready', oauth: true, authHeader: true }).cause === 'none' && dx({ state: 'ready' }).level === 'ok', 'bağlı sunucu: sorun yok');
    ok(dx({ state: 'starting' }).cause === 'starting' && dx({ state: 'stopped' }).fix === 'retry', 'başlıyor / durmuş');
    ok(dx({ state: 'error', error: 'spawn npx ENOENT' }).fix === 'settings' && dx({ state: 'error', error: 'HTTP 502' }).fix === 'retry', 'komut yok → ayarlar, 5xx → yeniden dene');
    ok(dx({ state: 'error', error: 'spawn x ENOENT', transport: 'http' }).cause === 'unknown', 'uzak sunucuda "komut bulunamadı" denmez');

    // ---- logo
    const CAT = [{ id: 'github', url: 'https://api.githubcopilot.com/mcp/', brand: 'github' }, { id: 'linear', url: 'https://mcp.linear.app/mcp', brand: 'linear' }, { id: 'context7', url: 'https://mcp.context7.com/mcp' }];
    const BR = ['github', 'linear', 'supabase', 'sentry', 'notion'];
    const b = (n, t, tr) => D.resolveMcpBrand(n, t, tr, CAT, BR);
    ok(b('github', 'x', 'stdio') === 'github' && b('GitHub', '', undefined) === 'github', 'katalog kimliği = ad (büyük/küçük harf fark etmez)');
    ok(b('is-takibi', 'https://mcp.linear.app/sse', 'http') === 'linear', 'uzak adresin alan adı katalogla eşleşir');
    ok(b('gh', 'npx -y @modelcontextprotocol/server-github', 'stdio') === 'github', 'stdio paket adından logo');
    ok(b('db', 'npx -y @supabase/mcp-server-supabase --read-only', 'stdio') === 'supabase', 'kapsamlı paket adı (@supabase/...)');
    ok(b('dosyalar', 'npx -y @modelcontextprotocol/server-filesystem C:/Users/x/github/repo', 'stdio') === null, 'dosya yolundaki marka sözcüğü yanlış logo vermez');
    ok(b('githubby', 'node s.js', 'stdio') === null && b('my-sentry', 'node s.js', 'stdio') === 'sentry', 'yalnız tam sözcük eşleşir');
    ok(b('docs', 'https://mcp.context7.com/mcp', 'http') === null, 'logosu olmayan katalog girdisi: logo yok (harf karosu)');
    ok(D.mcpInitials('my-server') === 'MS' && D.mcpInitials('github') === 'G' && D.mcpInitials('') === '?', 'baş harf karosu');

    // ---- hedef maskeleme
    const st = (t, tr) => D.safeTarget(t, tr);
    ok(st('https://user:pw@mcp.example.com/mcp?token=abc#x', 'http') === 'https://mcp.example.com/mcp', 'uzak adres: kullanıcı bilgisi, sorgu ve parça gösterilmez');
    ok(st('https://mcp.example.com/', 'http') === 'https://mcp.example.com', 'kök yol eklenmez');
    const masked = st('npx -y @scope/srv --token=s3cr3tValue --api-key AbCdEf123 --region eu ghp_abcdefghijklmnop1234 ' + 'a'.repeat(40), 'stdio');
    ok(!/s3cr3tValue|AbCdEf123|ghp_abcdef|a{40}/.test(masked), 'komut satırı: belirteç/anahtar değerleri maskelenir', masked);
    ok(/@scope\/srv/.test(masked) && /--token=•••/.test(masked) && /--api-key •••/.test(masked) && /--region eu/.test(masked), 'paket adı, bayrak adları ve sıradan argümanlar korunur', masked);
    ok(st('python C:/tools/very/long/path/to/my/server_script_name.py', 'stdio').includes('server_script_name.py'), 'dosya yolları maskelenmez');
    const ts = D.toolStats([tool('a', { readOnly: true }), tool('b', { destructive: true }), tool('c')]);
    ok(ts.total === 3 && ts.readOnly === 1 && ts.destructive === 1, 'araç sayıları (salt okunur / yıkıcı)');

    // ---- seçici grupları
    const P = await vite.ssrLoadModule('/src/services/composerPicker.ts');
    const S1 = { id: 's1', name: 'github', transport: 'http', target: 'https://api.githubcopilot.com/mcp/', tools: 2 };
    const S2 = { id: 's2', name: 'linear', transport: 'http', target: 'https://mcp.linear.app/mcp', tools: 1 };
    const items = [
      { id: 'c:new', kind: 'command', label: 'new', insert: '/new', hint: '' },
      { id: 'c:test', kind: 'command', label: 'test', insert: '/test', hint: '' },
      { id: 's:s1', kind: 'server', label: 'github', insert: '@github', hint: '', toolName: 'mcp__github__', server: S1 },
      { id: 's:s2', kind: 'server', label: 'linear', insert: '@linear', hint: '', toolName: 'mcp__linear__', server: S2 },
      { id: 't:s1:b', kind: 'tool', label: 'github/search_code', insert: '@github/search_code', hint: '', toolName: 'mcp__github__search_code', server: S1 },
      { id: 't:s1:a', kind: 'tool', label: 'github/create_issue', insert: '@github/create_issue', hint: '', toolName: 'mcp__github__create_issue', server: S1, flag: 'danger' },
      { id: 't:s2:a', kind: 'tool', label: 'linear/list_issues', insert: '@linear/list_issues', hint: '', toolName: 'mcp__linear__list_issues', server: S2, flag: 'ro' },
      { id: 'f:src/App.tsx', kind: 'file', label: 'src/App.tsx', insert: '@src/App.tsx', hint: '' },
      { id: 'f:src/github.ts', kind: 'file', label: 'src/github.ts', insert: '@src/github.ts', hint: '' },
    ];
    const g = (text) => P.buildPickGroups(items, P.detectTrigger(text, text.length));
    const keys = (gs) => gs.map((x) => `${x.key}:${x.items.length}`).join(',');
    ok(keys(g('/')) === 'cmd:2,tool:s1:2,tool:s2:1', '"/" komutlar + araçlar sunucu başına gruplu, sunucu sırası korunur', keys(g('/')));
    ok(g('/')[1].items.map((i) => i.label).join() === 'github/search_code,github/create_issue', 'sorgusuz: sunucunun kendi araç sırası');
    ok(keys(g('/issue')) === 'tool:s1:1,tool:s2:1', '"/issue" tüm sunucularda araç arar', keys(g('/issue')));
    ok(keys(g('/github/')) === 'tool:s1:2' && keys(g('/lin/list')) === 'tool:s2:1', '"/sunucu/" o sunucuya daraltır (önek yeter)', keys(g('/github/')));
    ok(keys(g('/te')).startsWith('cmd:1'), '"/te" komutu bulur');
    ok(P.detectTrigger('/github/cre', 11)?.query === 'github/cre', '"/" sorgusunda sunucu/araç yazılabilir');
    ok(keys(g('@')) === 'srv:2,file:2', '"@" eklentiler (MCP sunucuları) + dosyalar', keys(g('@')));
    ok(keys(g('@lin')) === 'srv:1' || keys(g('@lin')) === 'srv:1,file:0', '"@lin" yalnız linear', keys(g('@lin')));
    ok(keys(g('@github/')) === 'tool:s1:2' && keys(g('@src/')) === 'file:2', '"@sunucu/" araçlara iner, "@src/" dosyalarda kalır', keys(g('@github/')) + ' ' + keys(g('@src/')));
    ok(P.flattenGroups(g('/')).length === 5, 'klavye için düz liste');
    const hint = P.mentionHint('@github ile issue aç ve @linear/list_issues kullan', items);
    ok(/MCP servers: mcp__github__\*/.test(hint) && /mcp__linear__list_issues/.test(hint) && !/mcp__linear__\*/.test(hint), 'sunucu bahsetmesi o sunucunun tüm araçlarını ister', hint);
    ok(P.mentionHint('@yok ile dene', items) === '', 'bilinmeyen @ ipucu üretmez');

    // ---- SSR: ComposerPicker ve useComposerItems
    const React = require('react');
    const R = require('react-dom/server');
    const ce = React.createElement;
    global.window = { electronAPI: { mcp: { list: async () => ({ servers: [], errors: [] }), onEvent: () => () => {} } } };
    const Store = await vite.ssrLoadModule('/src/services/mcpStore.ts');
    const CP = await vite.ssrLoadModule('/src/components/ComposerPicker.tsx');
    Store._resetMcpStore();
    Store._setMcpServers([
      srv({ id: 'u:gh', name: 'github', transport: 'http', target: 'https://api.githubcopilot.com/mcp/', state: 'ready', tools: [tool('create_issue', { destructive: true }), tool('get_me', { readOnly: true })] }),
      srv({ id: 'u:off', name: 'kapali', state: 'stopped', tools: [tool('x')] }),
      srv({ id: 'u:oa', name: 'oauthsuz', transport: 'http', target: 'https://x.example/mcp', state: 'ready', oauth: true, tools: [tool('y')] }),
      srv({ id: 'u:my', name: 'benim-araci', state: 'ready', tools: [tool('<b>z</b>')] }),
    ]);
    let got = null;
    const Probe = () => { got = CP.useComposerItems({ custom: [], hasWorkspace: false, wantFiles: false }); return null; };
    R.renderToString(ce(Probe));
    const srvItems = got.filter((i) => i.kind === 'server').map((i) => i.label);
    ok(srvItems.join() === 'github,benim-araci', 'yalnız bağlı sunucular listelenir (durmuş ve girişsiz yok)', srvItems.join());
    ok(got.find((i) => i.id === 't:u:gh:create_issue')?.flag === 'danger' && got.find((i) => i.id === 't:u:gh:get_me')?.flag === 'ro', 'araç işaretleri (yıkıcı / salt okunur)');
    const groups = P.buildPickGroups(got, P.detectTrigger('/', 1));
    const html = R.renderToStaticMarkup(ce(CP.ComposerPicker, { groups, index: 0, onPick() {}, onHover() {} }));
    ok((html.match(/role="group"/g) || []).length === 3, 'seçici: komut + 2 sunucu grubu', String((html.match(/role="group"/g) || []).length));
    ok(/aria-label="github"/.test(html) && /aria-label="benim-araci"/.test(html), 'sunucu grubu başlığı sunucu adıyla');
    ok(/data:image\/svg\+xml/.test(html), 'github grubunda resmi logo');
    ok(/>BA</.test(html), 'logosuz sunucuda baş harf karosu');
    ok(!/<b>z<\/b>/.test(html) && /&lt;b&gt;z&lt;\/b&gt;/.test(html), 'araç adı kaçışlı (XSS yok)');
    ok((html.match(/aria-selected="true"/g) || []).length === 1, 'tek seçili öğe');
    const atHtml = R.renderToStaticMarkup(ce(CP.ComposerPicker, { groups: P.buildPickGroups(got, P.detectTrigger('@', 1)), index: 0, onPick() {}, onHover() {} }));
    ok(/>@<!-- -->github</.test(atHtml) || />@github</.test(atHtml), '"@" listesinde eklenti adı @ önekiyle');

    // ---- SSR: McpRow (açık satır)
    const MP = await vite.ssrLoadModule('/src/components/McpPanel.tsx');
    const row = (s) => R.renderToStaticMarkup(ce('ul', null, ce(MP.McpRow, { s, open: true, onToggle() {}, onError() {}, onOpenSettings() {} })));
    const errRow = row(srv({ name: 'yerel', state: 'error', error: 'spawn npx ENOENT <script>', target: 'npx -y @x/srv --token=gizliDeger123', attempt: 2 }));
    ok(/data-cause="notFound"/.test(errRow) && /role="alert"/.test(errRow), 'hata satırı: neden sınıfı ve uyarı rolü');
    ok(/data-fix="settings"/.test(errRow), 'komut bulunamadı → "Ayarlarda düzelt" eylemi');
    ok(!/gizliDeger123/.test(errRow) && /--token=•••/.test(errRow), 'hedefteki belirteç arayüze çıkmaz');
    ok(!errRow.toLowerCase().includes('<script') && errRow.includes('&lt;script&gt;'), 'hata metni kaçışlı (büyük/küçük harf fark etmez)');
    const T = await vite.ssrLoadModule('/src/i18n/uiText.ts');
    const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
    ok(errRow.includes(esc(T.t('mdx_notFound'))), 'neden açıklaması gösterilir');
    const readyRow = row(srv({ name: 'github', transport: 'http', target: 'https://api.githubcopilot.com/mcp/?k=1', state: 'ready', info: { name: 'gh-server', version: '1.2.0', protocol: '2025-06-18', instructions: '' }, tools: [tool('a', { readOnly: true }), tool('b', { destructive: true })], resources: [{ uri: 'x', name: 'x', description: '', mimeType: '' }], sampling: true }));
    ok(/data-cause="none"/.test(readyRow) && !/role="alert"/.test(readyRow), 'hazır satırda neden kutusu yok');
    ok(/gh-server 1\.2\.0/.test(readyRow) && /2025-06-18/.test(readyRow), 'sunucu adı, sürümü ve protokol');
    ok(/https:\/\/api\.githubcopilot\.com\/mcp\//.test(readyRow) && !/k=1/.test(readyRow), 'uzak adres sorgusuz');
    ok(/data:image\/svg\+xml/.test(readyRow), 'satırda resmi logo');
    ok(readyRow.includes(esc(T.t('mxBadgeDestructive'))) && readyRow.includes(esc(T.t('mxBadgeRead'))), 'araç işaretleri erişilebilir adla');
    const untr = row(srv({ name: 'yeni', trusted: false }));
    ok(/data-cause="untrusted"/.test(untr) && /data-fix="trust"/.test(untr) && !/role="alert"/.test(untr), 'güvensiz: uyarı (alert değil) ve güven ver eylemi');
    const many = row(srv({ name: 'cok', state: 'ready', tools: Array.from({ length: 15 }, (_, i) => tool('t' + i)) }));
    ok((many.match(/<li[^>]*title=/g) || []).length === 12, 'ilk 12 araç, fazlası "daha fazla" düğmesinde');

    // ---- 8 dil: her neden ve yeni etiket
    const causes = ['disabled', 'untrusted', 'starting', 'stopped', 'auth', 'token', 'notFound', 'permission', 'refused', 'dns', 'timeout', 'tls', 'privateNet', 'http404', 'http4xx', 'http5xx', 'rate', 'session', 'crashed', 'protocol', 'unknown'];
    const dsrc = fs.readFileSync(path.join(root, 'src/services/mcpDiagnose.ts'), 'utf8');
    const declared = /export type McpCause =([\s\S]*?);/.exec(dsrc)[1].match(/'([a-zA-Z0-9]+)'/g).map((x) => x.slice(1, -1)).filter((x) => x !== 'none');
    ok(declared.sort().join() === [...causes].sort().join(), 'test neden listesi tiple aynı');
    const isrc = fs.readFileSync(path.join(root, 'src/i18n/uiTextMcpDx.ts'), 'utf8');
    const keysAll = [...isrc.matchAll(/^  (md[x_][A-Za-z0-9_]*): \{(.*)\},$/gm)];
    const missing = causes.filter((c) => !keysAll.some((m) => m[1] === 'mdx_' + c));
    ok(missing.length === 0, 'her nedenin açıklaması var', missing.join());
    const bad = keysAll.filter((m) => !LANGS.every((l) => new RegExp(`\\b${l}: "[^"]+"`).test(m[2]))).map((m) => m[1]);
    ok(keysAll.length >= 40 && bad.length === 0, `i18n 8 dil: ${keysAll.length} anahtar`, bad.join());
    const asrc = (fs.readFileSync(path.join(root, 'src/i18n/uiTextAi.ts'), 'utf8') + fs.readFileSync(path.join(root, 'src/i18n/uiTextAiRest.ts'), 'utf8'));
    for (const k of ['aiPickGroupServer', 'aiPickTools', 'aiPickDanger', 'aiPickReadOnly']) {
      const m = new RegExp('\\n  ' + k + ': \\{([\\s\\S]*?)\\n  \\}').exec(asrc);
      ok(!!m && LANGS.every((l) => new RegExp('\\b' + l + ': "[^"]+"').test(m[1])), `i18n 8 dil: ${k}`);
    }
  } finally {
    await vite.close();
  }
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm MCP ayrıntı ve seçici testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
