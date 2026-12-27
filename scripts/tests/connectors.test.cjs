// Bağlayıcılar sayfası: katalog bütünlüğü, yapılandırma ekleme/çıkarma (saf mantık), 8 dil ve bağlantılar.
// Çalıştırma: node scripts/tests/connectors.test.cjs
const { appSource } = require('./_app-src.cjs');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ok = (c, m, x) => { if (!c) process.exitCode = 1; console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (x || '')); };
const root = path.join(__dirname, '..', '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');
const LANGS = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];

(async () => {
  const { transformSync } = await import('rolldown/experimental');
  const load = (file, ctx = {}) => {
    const out = transformSync(path.basename(file), read(file), { lang: 'ts' });
    const js = out.code.replace(/^import .*$/gm, '').replace(/^export \{[^}]*\};?$/gm, '').replace(/^export (const|function|type|interface) /gm, '$1 ');
    const mod = { exports: {} };
    vm.runInNewContext(js + '\nmodule.exports = { ' + (ctx.names || '') + ' };', { module: mod, exports: mod.exports, URL, JSON });
    return mod.exports;
  };
  const { CONNECTORS, CONN_CATS } = load('src/services/connectorCatalog.ts', { names: 'CONNECTORS, CONN_CATS' });
  const cfg = load('src/services/connectorConfig.ts', { names: 'addServer, addConnector, removeServer, addMany, NAME_RE' });

  // ---- katalog ----
  const NAME_RE = /^[A-Za-z0-9._-]{1,40}$/;
  ok(CONNECTORS.length >= 10 && new Set(CONNECTORS.map((c) => c.id)).size === CONNECTORS.length, 'katalog: kimlikler benzersiz');
  ok(CONNECTORS.every((c) => NAME_RE.test(c.id)), 'katalog: kimlikler geçerli sunucu adı');
  ok(CONNECTORS.every((c) => { try { const u = new URL(c.url); return u.protocol === 'https:' && !u.username && !u.password; } catch { return false; } }), 'katalog: tüm adresler geçerli https');
  ok(CONNECTORS.every((c) => CONN_CATS.includes(c.cat)), 'katalog: kategoriler tanımlı');
  ok(CONN_CATS.every((k) => CONNECTORS.some((c) => c.cat === k)), 'katalog: her kategoride en az bir bağlayıcı');
  ok(CONNECTORS.every((c) => LANGS.every((l) => typeof c.desc[l] === 'string' && c.desc[l].trim().length > 8)), 'katalog: her açıklama 8 dilde dolu');
  ok(CONNECTORS.every((c) => !c.token || /^[A-Za-z0-9._-]{1,40}$/.test(c.token.input)), 'katalog: belirteç girdi kimlikleri geçerli');
  ok(!/Bearer [A-Za-z0-9]{12,}|ghp_|sk-/.test(read('src/services/connectorCatalog.ts')), 'katalogda gömülü gizli değer yok');

  // ---- yapılandırma ----
  const gh = CONNECTORS.find((c) => c.token);
  let r = cfg.addConnector('', gh);
  const j = r.ok && JSON.parse(r.text);
  ok(r.ok && j.servers[gh.id].url === gh.url && j.servers[gh.id].headers.Authorization === `Bearer \${input:${gh.token.input}}`, 'belirteçli bağlayıcı ${input:…} başlığıyla eklenir');
  ok(j.inputs.length === 1 && j.inputs[0].password === true && !/ghp_|github_pat_[A-Za-z0-9]{10}/.test(r.text), 'belirteç girdisi parola türünde, düz değer diske yazılmaz');
  const lin = CONNECTORS.find((c) => c.id === 'linear');
  r = cfg.addConnector(r.text, lin);
  const j2 = JSON.parse(r.text);
  ok(r.ok && Object.keys(j2.servers).length === 2 && j2.inputs.length === 1, 'ikinci bağlayıcı eklenir, var olanlar ve inputs korunur');
  ok(cfg.addConnector(r.text, lin).error === 'exists', 'aynı ad ikinci kez eklenmez');
  ok(cfg.addConnector('{bozuk', lin).error === 'json', 'bozuk JSON üstüne yazılmaz');
  ok(cfg.addServer('', 'x y', 'https://a.example.com').error === 'name' && cfg.addServer('', 'x', 'http://evil.example.com').error === 'url' && cfg.addServer('', 'x', 'https://u:p@a.example.com').error === 'url' && cfg.addServer('', 'x', 'javascript:alert(1)').error === 'url', 'geçersiz ad / düz http / kullanıcı bilgisi / javascript reddedilir');
  ok(cfg.addServer('', 'yerel', 'http://127.0.0.1:8080/mcp').ok, 'düz http yalnız yerel adreste serbest');
  ok(cfg.addServer(JSON.stringify({ mcpServers: { a: { command: 'node' } } }), 'b', 'https://b.example.com').ok && JSON.parse(cfg.addServer(JSON.stringify({ mcpServers: { a: { command: 'node' } } }), 'b', 'https://b.example.com').text).servers.a.command === 'node', 'mcpServers biçimi okunur, mevcut komut sunucusu korunur');
  const rm = cfg.removeServer(r.text, 'linear');
  const j3 = JSON.parse(rm.text);
  ok(rm.ok && !('linear' in j3.servers) && gh.id in j3.servers && j3.inputs.length === 1, 'çıkarma yalnız o sunucuyu siler');
  const many = cfg.addMany('', [{ name: 'p-a', url: 'https://a.example.com' }, { name: 'p-a', url: 'https://a.example.com' }, { name: 'bad name', url: 'https://c.example.com' }]);
  ok(many.ok && many.added === 1 && many.skipped === 2, 'plugin sunucuları: yinelenen ve geçersiz atlanır');

  // ---- gerçek MCP ayrıştırıcısıyla uyum: üretilen yapılandırma hatasız kabul edilir ----
  const { parseConfig } = require(path.join(root, 'electron/mcp/mcp-config.cjs'));
  let all = '';
  for (const c of CONNECTORS) all = cfg.addConnector(all, c).text;
  const parsed = parseConfig(JSON.parse(all), 'user');
  ok(parsed.errors.length === 0 && parsed.defs.length === CONNECTORS.length, `katalogdaki ${CONNECTORS.length} bağlayıcı gerçek parseConfig'ten hatasız geçer`, JSON.stringify(parsed.errors));
  ok(parsed.defs.every((d) => d.transport === 'http' && d.oauth), 'hepsi uzak (http) + OAuth etkin');
  const ghDef = parsed.defs.find((d) => d.name === gh.id);
  ok(ghDef.inputs.length === 1 && ghDef.inputs[0].password === true, 'GitHub belirteci başlarken parola girdisi olarak sorulur');

  // ---- 8 dil ve bağlantılar ----
  const tx = read('src/i18n/uiTextConnectors.ts');
  const keys = [...tx.matchAll(/^  (cn\w+): \{$/gm)].map((m) => m[1]);
  const miss = keys.filter((k) => { const body = tx.slice(tx.indexOf(`  ${k}: {`)).split('\n  },')[0]; return !LANGS.every((l) => new RegExp(`\\b${l}: "[^"]+"`).test(body)); });
  ok(keys.length >= 40 && miss.length === 0, `i18n: ${keys.length} anahtar 8 dilde dolu`, miss.join());
  const page = read('src/components/ConnectorsWindow.tsx');
  const used = [...new Set([...page.matchAll(/t\('(cn\w+)'\)/g)].map((m) => m[1]))];
  ok(used.every((k) => keys.includes(k)), 'sayfada kullanılan tüm cn* anahtarları tanımlı', used.filter((k) => !keys.includes(k)).join());
  const catKeys = [...page.matchAll(/'(cnCat\w+)'/g)].map((m) => m[1]);
  ok(catKeys.every((k) => keys.includes(k)), 'kategori anahtarları tanımlı');
  const aw = read('src/components/AgentWindow.tsx');
  ok(/nova:connectors/.test(read('src/components/ConnectorsHost.tsx')) && /nova:connectors/.test(aw) && !/view === 'connectors'/.test(aw), 'Agent Window yan gezinmesi bağımsız pencereyi olayla açar');
  ok(/<ConnectorsHost/.test(appSource()) && /<ConnectorsHost/.test(read('src/AgentApp.tsx')), 'pencere ana uygulamada ve Agent Window kökünde bağlı');
  ok(/const needsLogin/.test(page) && /const isLinked/.test(page) && /needsLogin\(s, c\.token\)\) return/.test(page) && !/state === 'ready' && <span/.test(page), 'girişsiz "hazır" sunucu bağlı sayılmaz, Giriş yap gösterilir');
  ok(/backdrop-blur/.test(page) && /createPortal/.test(page), 'pencere bulanık arka planlı modal (portal)');
  ok(/mcp:marketList/.test(read('electron/mcp/mcp.cjs')) && /marketResolve/.test(read('electron-preload.cjs')) && !/pluginScan|pickDir/.test(read('electron/mcp/mcp.cjs') + read('electron-preload.cjs') + read('electron-main.cjs')), 'pazaryeri IPC + preload bağlı, yerel klasör tarama kalktı');
  ok(!fs.existsSync(path.join(root, 'src/services/agentPlugins.ts')) && !fs.existsSync(path.join(root, 'src/components/AgentPlugins.tsx')), 'eski yerel eklenti sistemi kaldırıldı');
  const bi = read('src/services/brandIcons.ts');
  ok(CONNECTORS.every((c) => c.about && LANGS.every((l) => c.about[l] && c.about[l].length > 40) && /^https:\/\//.test(c.site)), 'her bağlayıcıda 8 dilde uzun açıklama ve resmi site var');
  ok(CONNECTORS.filter((c) => c.brand).every((c) => bi.includes(c.brand + ": '#") && fs.existsSync(path.join(root, 'src/assets/brands', c.brand + '.svg'))), 'logosu olan her bağlayıcının SVG dosyası ve rengi var');
  const css = read('src/style.css');
  ok(/\.cn-card\s*\{[^}]*var\(--dur-slow\)/.test(css) && /\.cn-chip\[data-active/.test(css) && !/\.cn-[a-z-]+\s*\{[^}]*\b\d+ms\b/.test(css), 'animasyonlar hareket jetonlarıyla (sabit ms yok)');

  console.log(process.exitCode ? '\nBazı testler başarısız' : '\nTüm testler geçti');
})();
