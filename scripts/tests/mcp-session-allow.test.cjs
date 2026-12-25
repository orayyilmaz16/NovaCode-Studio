// Ajan MCP araç çağrısı: "bu oturumda bu araca izin ver" (oturum + sunucu + araç başına, bellekte, yıkıcı araçlara yok).
// Çalıştırma: node scripts/tests/mcp-session-allow.test.cjs
const path = require('path');
const fs = require('fs');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

(async () => {
  const root = path.join(__dirname, '..', '..');
  const read = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const A = await vite.ssrLoadModule('/src/services/mcpSessionAllow.ts');
    ok(!A.sessionAllowHas('s1', 'github', 'create_issue'), 'başlangıçta izin yok');
    A.sessionAllowAdd('s1', 'github', 'create_issue');
    ok(A.sessionAllowHas('s1', 'github', 'create_issue'), 'eklenen araç için izin var');
    ok(!A.sessionAllowHas('s2', 'github', 'create_issue'), 'başka sohbet oturumuna geçmez');
    ok(!A.sessionAllowHas('s1', 'github', 'delete_repo'), 'aynı sunucunun başka aracına geçmez');
    ok(!A.sessionAllowHas('s1', 'linear', 'create_issue'), 'başka sunucunun aynı adlı aracına geçmez');
    ok(!A.sessionAllowHas('s1', 'github\u0000create', 'issue') && !A.sessionAllowHas('s1', 'github', 'create_issue\u0000x'), 'ad birleştirme ile izin atlatılamaz');
    A.sessionAllowRemove('s1', 'github', 'create_issue');
    ok(!A.sessionAllowHas('s1', 'github', 'create_issue'), 'izin kaldırılır');
    A.sessionAllowAdd('s1', 'a', 'b'); A.sessionAllowAdd('s2', 'a', 'b');
    A.sessionAllowClear('s1');
    ok(!A.sessionAllowHas('s1', 'a', 'b') && A.sessionAllowHas('s2', 'a', 'b'), 'oturum silinince yalnız onun izinleri temizlenir');
    A.sessionAllowClear();
    ok(!A.sessionAllowHas('s2', 'a', 'b'), 'hepsi temizlenir');
  } finally { await vite.close(); }

  const mcp = read('electron', 'mcp', 'mcp.cjs');
  ok(/destructive: !!\(tdef && \(tdef\.destructive \|\| tdef\.unannotated\)\)/.test(mcp) && /mcpTool: tool/.test(mcp) && /server: def\.name/.test(mcp), 'ana süreç onay bilgisine sunucu, araç ve yıkıcı bayrağını ekler');
  const ui = read('src', 'components', 'AIAssistant.tsx');
  ok(/a\.tool === 'mcp' && a\.server && a\.mcpTool && !a\.destructive/.test(ui), 'oturum izni düğmesi yalnız yıkıcı olmayan MCP araçlarında');
  ok(/ev\.tool === 'mcp' && !!ev\.server && !!ev\.mcpTool && !ev\.destructive && !ev\.tainted && sessionAllowHas/.test(ui), 'otomatik onay yalnız izin verilmiş, yıkıcı olmayan ve enjeksiyon şüphesi taşımayan MCP aracı için');
  ok(!/localStorage[^;]*sessionAllow|sessionAllow[^;]*localStorage/.test(read('src', 'services', 'mcpSessionAllow.ts')), 'izin depolamaya yazılmaz');
  ok(/aiRevokeSession/.test(ui), 'otomatik onaylanan çağrıda "izni kaldır" var');
  const ai = read('electron', 'ai', 'ai-tools.cjs'); // runTool ajan araçları modülünde (ai.cjs'den ayrıldı)
  ok(/mcp\.callFromAgent\(name, input, \{ approve/.test(ai), 'onay akışı hâlâ ai:approve üzerinden (ana süreç atlanmaz)');

  const srvSrc = read('electron', 'mcp', 'mcp-server.cjs');
  ok(/unannotated: !\(t\.annotations && \(t\.annotations\.readOnlyHint === true \|\| t\.annotations\.destructiveHint === false\)\)/.test(srvSrc), 'destructiveHint bildirmeyen araç yıkıcı sayılır (oturum izni sunulmaz; MCP şartnamesi varsayılanı)');
  // sohbet silinince izin kaydı temizlenir (kaynak denetimi: deleteById sessionAllowClear çağırır)
  ok(/const deleteById = \(id: string\) => \{[\s\S]{0,400}sessionAllowClear\(id\)/.test(ui), 'sohbet silinince o sohbetin oturum izinleri temizlenir');

  // OAuth hata kodu → anlamlı arayüz mesajı (bilinmeyen kod genel mesaja düşer)
  const vite2 = await (await import('vite')).createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const S = await vite2.ssrLoadModule('/src/services/mcpSignInError.ts');
    const C = (await vite2.ssrLoadModule('/src/i18n/uiTextConnectors.ts')).CONNECTORS_TEXT;
    ok(S.signInErrorKey('timeout') === 'cnSignInTimeout' && S.signInErrorKey('browser') === 'cnSignInBrowser' && S.signInErrorKey('no-client') === 'cnSignInNoClient', 'giriş hatası: bilinen kodlar kendi mesajına eşlenir');
    ok(S.signInErrorKey('state') === 'cnSignInFail' && S.signInErrorKey(undefined) === 'cnSignInFail' && S.signInErrorKey('<script>') === 'cnSignInFail', 'giriş hatası: bilinmeyen/boş kod genel mesaja düşer, sunucu metni sızmaz');
    const L = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];
    ok(['cnSignInTimeout', 'cnSignInBrowser', 'cnSignInNoClient'].every((k) => L.every((l) => C[k] && typeof C[k][l] === 'string' && C[k][l].length > 5)), 'giriş hatası mesajları 8 dilde tam');
  } finally { await vite2.close(); }

  console.log(fails ? `\n${fails} test başarısız` : '\nTüm oturum izni testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
