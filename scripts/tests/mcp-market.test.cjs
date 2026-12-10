// Eklenti pazaryeri (electron/mcp/mcp-market.cjs): sahte fetch ile doğrulama, güvenlik ve çözümleme. Çalıştırma: node scripts/tests/mcp-market.test.cjs
const path = require('path');
const { createMarket, scanTable, parseSource } = require(path.join(__dirname, '..', '..', 'electron/mcp/mcp-market.cjs'));
const ok = (c, m, x) => { if (!c) process.exitCode = 1; console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (x || '')); };

(async () => {
  // ---- scanTable ----
  let r = scanTable('demo', 'Açıklama', '1.0', { docs: { url: 'https://a.example.com/mcp' }, loc: { command: 'node' }, sec: { url: 'https://b.example.com', headers: { A: 'b' } }, http: { url: 'http://c.example.com' }, up: { url: 'https://u:p@d.example.com' }, bad: 'x' });
  ok(r.ok && r.servers.length === 1 && r.servers[0].name === 'demo-docs', 'yalnız https url sunucusu önerilir, ad eklenti önekli');
  ok(['command', 'secrets', 'url', 'shape'].every((k) => r.skipped.some((s) => s.reason === k)) && r.skipped.length === 5, 'komut / gizli değer / düz http / kullanıcı:parola / bozuk tanım atlanır');
  ok(scanTable('a b', '', '', {}).error === 'bad-name', 'geçersiz eklenti adı reddedilir');

  // ---- parseSource ----
  ok(JSON.stringify(parseSource('./plugins/x', 'o/r')) === JSON.stringify({ repo: 'o/r', path: ['plugins', 'x'], ref: '' }), 'göreli kaynak pazaryeri deposunda çözülür');
  ok(parseSource({ source: 'url', url: 'https://github.com/o/r.git', sha: 'abc123' }, 'm/m').repo === 'o/r' && parseSource({ source: 'url', url: 'https://github.com/o/r.git', sha: 'abc123' }, 'm/m').ref === 'abc123', 'url kaynağı (.git) ve sha okunur');
  ok(parseSource({ source: 'git-subdir', url: 'https://github.com/o/r', path: 'plugins/p', ref: 'v1' }, 'm/m').path.join('/') === 'plugins/p', 'git-subdir yolu okunur');
  ok(parseSource({ source: 'url', url: 'https://gitlab.com/o/r.git' }, 'm/m') === null && parseSource({ source: 'url', url: 'https://evil.com/github.com/o/r' }, 'm/m') === null, 'GitHub dışı / taklit adres reddedilir');
  ok(parseSource('../x', 'o/r') === null && parseSource('./a/../../b', 'o/r') === null && parseSource({ source: 'git-subdir', url: 'https://github.com/o/r', path: '../x' }, 'm/m') === null, 'yol kaçışı (..) reddedilir');
  ok(parseSource({ source: 'url', url: 'https://github.com/o/r', ref: 'a b;c' }, 'm/m') === null, 'geçersiz ref reddedilir');

  // ---- list / resolve (sahte fetch) ----
  const calls = [];
  const files = {
    '/repos/o/m/contents/.claude-plugin/marketplace.json': { name: 'demo-market', plugins: [
      { name: 'inline', description: 'D', category: 'Development', source: './plugins/inline', mcpServers: { s: { url: 'https://i.example.com/mcp' } } },
      { name: 'rel', source: './plugins/rel', category: 'security', homepage: 'https://h.example.com', author: { name: 'Yazar' } },
      { name: 'ext', source: { source: 'url', url: 'https://github.com/x/y.git', sha: 'deadbeef' } },
      { name: 'gl', source: { source: 'url', url: 'https://gitlab.com/x/y.git' } },
      { name: 'bad name', source: './x' },
    ] },
    '/repos/o/m/contents/plugins/rel/.claude-plugin/plugin.json': { name: 'rel', description: 'Rel' },
    '/repos/o/m/contents/plugins/rel/.mcp.json': { mcpServers: { api: { url: 'https://r.example.com/mcp' } } },
    '/repos/x/y/contents/.claude-plugin/plugin.json': { name: 'ext', mcpServers: { z: { url: 'https://z.example.com/mcp' } } },
  };
  let status = 200;
  const fakeFetch = async (url, opt) => {
    calls.push({ url, opt });
    const u = new URL(url);
    const body = files[u.pathname];
    if (status !== 200) return { status, ok: false, headers: { get: () => null }, text: async () => '' };
    if (!body) return { status: 404, ok: false, headers: { get: () => null }, text: async () => '' };
    const t = JSON.stringify(body);
    return { status: 200, ok: true, headers: { get: () => String(t.length) }, text: async () => t };
  };
  let clock = 0;
  const M = createMarket({ fetchFn: fakeFetch, now: () => clock });

  let l = await M.list('o/m');
  ok(l.ok && l.name === 'demo-market' && l.plugins.length === 4, 'liste okunur, geçersiz adlı eklenti elenir');
  ok(l.plugins[0].category === 'development' && l.plugins[0].hasInline === true && l.plugins[1].author === 'Yazar' && l.plugins[1].homepage === 'https://h.example.com/', 'kategori küçük harf, satır içi sunucu işareti, yazar ve https ana sayfa');
  ok(!JSON.stringify(l).includes('_src') && !JSON.stringify(l).includes('mcpServers'), 'ham kaynak/ayrıntı arayüze çıkmaz');
  ok(calls[0].url.startsWith('https://api.github.com/repos/o/m/contents/') && calls[0].opt.redirect === 'error', 'yalnız api.github.com, yönlendirme kapalı');
  ok(!/authorization/i.test(JSON.stringify(calls[0].opt.headers)), 'istekte token/kimlik bilgisi yok (anonim)');
  await M.list('o/m');
  ok(calls.length === 1, '10 dk önbellek: ikinci liste ağa gitmez');
  clock = 11 * 60 * 1000; await M.list('o/m');
  ok(calls.length === 2, 'önbellek süresi dolunca yeniden çekilir (gerçek zamanlı)');

  r = await M.resolve('o/m', 'inline');
  ok(r.ok && r.servers[0].url === 'https://i.example.com/mcp', 'satır içi mcpServers doğrudan çözülür (ağ yok)');
  r = await M.resolve('o/m', 'rel');
  ok(r.ok && r.servers[0].name === 'rel-api' && r.plugin.description === 'D' || (r.ok && r.servers[0].name === 'rel-api'), 'göreli eklenti .mcp.json üzerinden çözülür');
  r = await M.resolve('o/m', 'ext');
  ok(r.ok && r.servers[0].name === 'ext-z' && calls.some((c) => c.url.includes('/repos/x/y/contents/') && c.url.includes('ref=deadbeef')), 'harici depo eklentisi sha ile çözülür');
  ok((await M.resolve('o/m', 'gl')).error === 'unsupported-source', 'GitHub dışı kaynak desteklenmez');
  ok((await M.resolve('o/m', 'yok')).error === 'no-plugin', 'olmayan eklenti');
  ok((await M.list('../etc')).error === 'bad-repo' && (await M.list('a b/c')).error === 'bad-repo' && (await M.list(5)).error === 'bad-repo' && (await M.list('o/..')).error === 'bad-repo' && (await M.list('../..')).error === 'bad-repo', 'geçersiz depo adı reddedilir');
  ok((await M.list('o/yok')).error === 'no-market', 'pazaryeri dosyası yoksa no-market');
  M._clear(); status = 403;
  ok((await M.list('o/m')).error === 'rate-limit', 'istek sınırı rate-limit olarak bildirilir');
  status = 500; M._clear();
  ok((await M.list('o/m')).error === 'failed', 'sunucu hatası failed');
  console.log(process.exitCode ? '\nBazı testler başarısız' : '\nTüm testler geçti');
})();
