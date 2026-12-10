// MCP belirteç rehberi: 8 dil, sayfa adresi izin listesi (birebir) ve yanlış belirteç önbelleği testleri.
// Çalıştırma: node scripts/tests/token-guides.test.cjs
const path = require('path');
const fs = require('fs');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const LANGS = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];

(async () => {
  const root = path.join(__dirname, '..', '..');
  const { isTokenPage, TOKEN_PAGES } = require(path.join(root, 'electron', 'mcp', 'token-pages.cjs'));
  ok(isTokenPage('https://github.com/settings/personal-access-tokens/new'), 'izinli sayfa açılır');
  ok(!isTokenPage('https://github.com/settings/personal-access-tokens/new?x=1'), 'sorgu eklenmiş adres reddedilir (birebir eşleşme)');
  ok(!isTokenPage('https://github.com.evil.example/settings/personal-access-tokens/new'), 'benzer alan adı reddedilir');
  ok(!isTokenPage('http://github.com/settings/personal-access-tokens/new'), 'http reddedilir');
  ok(!isTokenPage('file:///C:/Windows/System32/calc.exe') && !isTokenPage('') && !isTokenPage(null) && !isTokenPage({}), 'dosya/boş/nesne reddedilir');
  ok(TOKEN_PAGES.every((u) => u.startsWith('https://')), 'listedeki her adres https');

  // Arayüzdeki rehber adresleri ana süreç izin listesinde olmalı (yoksa "Sayfayı aç" sessizce çalışmaz)
  const src = fs.readFileSync(path.join(root, 'src', 'services', 'tokenGuides.ts'), 'utf8');
  const urls = [...src.matchAll(/url: '(https:\/\/[^']+)'/g)].map((m) => m[1]);
  ok(urls.length >= 8, 'rehberde en az 8 sayfa adresi var', String(urls.length));
  ok(urls.every((u) => TOKEN_PAGES.includes(u)), 'her rehber adresi izin listesinde', urls.filter((u) => !TOKEN_PAGES.includes(u)).join(', '));
  ok(TOKEN_PAGES.every((u) => urls.includes(u)), 'izin listesinde rehbersiz adres yok', TOKEN_PAGES.filter((u) => !urls.includes(u)).join(', '));

  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const G = await vite.ssrLoadModule('/src/services/tokenGuides.ts');
    const gh = G.tokenGuideFor('github');
    ok(gh.custom && gh.url === 'https://github.com/settings/personal-access-tokens/new', 'GitHub: özel rehber ve doğru sayfa');
    ok(LANGS.every((l) => Array.isArray(gh.steps[l]) && gh.steps[l].length === 5 && gh.steps[l].every((s) => s.length > 10)), 'GitHub adımları 8 dilde ve 5 adım');
    ok(LANGS.every((l) => gh.perms[l] && gh.notThis[l]), 'GitHub izin ve "bu değil" notu 8 dilde');
    ok(gh.prefixes.includes('github_pat_') && gh.prefixes.includes('ghp_'), 'GitHub beklenen önekler');
    const sb = G.tokenGuideFor('supabase');
    ok(!sb.custom && new URL(sb.url).hostname === 'supabase.com' && LANGS.every((l) => sb.steps[l].length === 4), 'Supabase: genel şablon 8 dilde');
    const un = G.tokenGuideFor('bilinmeyen-sunucu');
    ok(un.url === '' && un.name === 'bilinmeyen-sunucu', 'bilinmeyen sunucu: adres yok, adı korunur');
    ok(G.tokenGuideFor('github-copilot').custom, 'github- önekli ad da GitHub rehberini alır');
    const filled = G.fillSteps(sb.steps.tr, { name: sb.name, label: sb.label, where: sb.where });
    ok(filled.every((s) => !s.includes('{')), 'yer tutucular doldurulur');
    ok(LANGS.every((l) => !G.fillSteps(sb.steps[l], { name: 'X', label: 'Y', where: 'Z' }).some((s) => /\{(name|label|where)\}/.test(s))), 'her dilde yer tutucu kalmaz');
  } finally { await vite.close(); }

  // Sunucu: belirteçli sunucu 401 verince önbellekteki değer silinir, OAuth girişi önerilmez
  const server = fs.readFileSync(path.join(root, 'electron', 'mcp', 'mcp-server.cjs'), 'utf8');
  ok(/code === 'auth' && Array\.isArray\(this\.def\.inputs\) && this\.def\.inputs\.length > 0/.test(server) && /inputVals\.delete\(spec\.id\)/.test(server), 'belirteç reddedilince önbellek silinir (yeniden sorulur)');
  ok(/Promise\.all\(\[this\.refreshTools\(\), this\.refreshExtras\(\)\]\)/.test(server), 'araçlar ve kaynaklar paralel yüklenir');
  const pre = fs.readFileSync(path.join(root, 'electron-preload.cjs'), 'utf8');
  ok(/openTokenPage: \(url\) => ipcRenderer\.invoke\('mcp:openTokenPage', url\)/.test(pre), 'preload köprüsü var');

  console.log(fails ? `\n${fails} test başarısız` : '\nTüm belirteç rehberi testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
