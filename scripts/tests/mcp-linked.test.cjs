// "Gerçekten bağlı" kuralı ve ortak düzenleme imleç etiketi: girişsiz OAuth sunucusu bağlı sayılmaz, gelen ad CSS'e doğrulanmadan yazılmaz.
// Çalıştırma: node scripts/tests/mcp-linked.test.cjs
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const M = await vite.ssrLoadModule('/src/services/mcpSummary.ts');
    const s = (o) => ({ state: 'ready', oauth: false, signedIn: false, ...o });

    // ---- isMcpLinked / mcpDotState
    ok(M.isMcpLinked(s({})) === true, 'OAuth gerektirmeyen hazır sunucu bağlıdır');
    ok(M.isMcpLinked(s({ oauth: true, signedIn: false })) === false, 'OAuth\'lu ama girişsiz hazır sunucu BAĞLI DEĞİL (Supabase durumu)');
    ok(M.isMcpLinked(s({ oauth: true, signedIn: true })) === true, 'OAuth\'lu ve girişli sunucu bağlıdır');
    ok(M.isMcpLinked(s({ oauth: true, signedIn: false, authHeader: true })) === true, 'Authorization başlığı (belirteç) olan sunucu girişsiz de bağlıdır (GitHub PAT)');
    for (const st of ['stopped', 'starting', 'error', 'auth']) ok(M.isMcpLinked(s({ state: st, signedIn: true })) === false, `durum "${st}" bağlı sayılmaz`);
    ok(M.mcpDotState(s({ oauth: true })) === 'auth', 'girişsiz hazır sunucunun noktası "auth" (sarı), yeşil değil');
    ok(M.mcpDotState(s({ oauth: true, signedIn: true })) === 'ready' && M.mcpDotState(s({ state: 'error' })) === 'error' && M.mcpDotState(s({ state: 'stopped' })) === 'stopped', 'diğer durumlar olduğu gibi kalır');

    // ---- summarize: girişsiz hazır sunucu çalışıyor sayılmaz, ilgi ister
    const base = { disabled: false, trusted: true, tools: [{ name: 'x' }] };
    const sum = M.summarize([{ ...base, state: 'ready', oauth: true, signedIn: false }]);
    ok(sum.running === 0 && sum.tools === 0 && sum.attention === 1 && sum.level === 'warn', 'özet: girişsiz hazır OAuth sunucusu çalışıyor sayılmaz, sarı uyarı verir', JSON.stringify(sum));
    const sum2 = M.summarize([{ ...base, state: 'ready', oauth: true, signedIn: true }, { ...base, state: 'ready' }]);
    ok(sum2.running === 2 && sum2.attention === 0 && sum2.level === 'ok', 'özet: girişli ve OAuth\'suz sunucular çalışıyor sayılır');
    const sum3 = M.summarize([{ ...base, disabled: true, state: 'ready', oauth: true, signedIn: false }]);
    ok(sum3.attention === 0 && sum3.level === 'none', 'özet: devre dışı sunucu ilgi istemez');

    // ---- ortak düzenleme imleç etiketi
    const C = await vite.ssrLoadModule('/src/services/collabRoom.ts');
    const st = (m) => new Map(Object.entries(m).map(([k, v]) => [Number(k), v]));
    const css = C.collabCursorCss(st({ 1: { user: { name: 'octocat', c: 2 } }, 7: { user: { name: 'ben', c: 0 } } }), 7, 'Misafir');
    ok(css.includes('.yRemoteSelectionHead-1::after{content:"octocat"'), 'uzak katılımcının GitHub adı etiket olur');
    ok(!css.includes('-7') && !css.includes('"ben"'), 'kendi imlecimiz için kural üretilmez');
    ok(css.includes(C.COLLAB_COLORS[2]), 'renk gelen değerden değil sabit paletten seçilir');
    const evil = C.collabCursorCss(st({ 3: { user: { name: 'x";}body{display:none}/*', c: 1 } } }), 0, 'Misafir');
    ok(evil.includes('content:"Misafir"') && !evil.includes('display:none'), 'CSS enjeksiyonu: geçersiz ad "Misafir" olur, kural dışına taşmaz');
    const bad = C.collabCursorCss(st({ 4: { user: { name: 'a'.repeat(60) } }, 5: { user: { name: '-baslar' } }, 6: { user: { name: 123 } }, 8: null, 9: {} }), 0, 'Misafir');
    ok((bad.match(/content:"Misafir"/g) || []).length === 5, '40+ karakter, tireyle başlayan, sayı, boş ve eksik ad hepsi "Misafir" olur', bad.slice(0, 200));
    const colorBad = C.collabCursorCss(st({ 5: { user: { name: 'ok', c: 'red;background:url(x)' } } }), 0, 'G');
    ok(!/url\(/.test(colorBad) && colorBad.includes(C.COLLAB_COLORS[5 % C.COLLAB_COLORS.length]), 'renk alanı sayı değilse istemci kimliğinden hesaplanır, serbest metin CSS\'e girmez');
    ok(C.collabCursorCss(st({ 2: { user: { name: 'ok', c: -3 } } }), 0, 'G').includes(C.COLLAB_COLORS[((-3 % 8) + 8) % 8]), 'negatif renk sırası palet içinde kalır');
    ok(C.collabCursorCss(st({ 2: { user: { name: '' } } }), 0, 'Gu"est\\').includes('content:"Guest"'), 'misafir etiketinde tırnak ve ters bölü temizlenir');
    ok(C.collabCursorCss(new Map(), 0, 'G') === '', 'katılımcı yoksa CSS boş');
    const peers = C.collabPeers(st({ 7: { user: { name: 'ben', c: 0 } }, 2: { user: { name: 'zeynep', c: 1 } }, 3: { user: { name: 'ali', c: 2 } }, 4: { user: { name: 'x";}' } }, 5: null }), 7, 'Misafir');
    ok(peers.length === 4 && peers.every((p) => p.id !== 7), 'katılımcı listesi: kendimiz hariç herkes');
    ok(peers.map((p) => p.name).join(',') === 'ali,Misafir,Misafir,zeynep', 'katılımcı listesi: ada göre sıralı, geçersiz ad "Misafir" olur (CSS ve arayüz güvenli)');
    ok(peers.find((p) => p.name === 'zeynep').color === C.COLLAB_COLORS[1], 'katılımcı rengi imleç rengiyle aynı sabit paletten');
    ok(C.collabPeers(new Map(), 0, 'G').length === 0 && C.collabPeers(st(Object.fromEntries(Array.from({ length: 80 }, (_, i) => [i + 10, { user: { name: 'u' + i } }]))), 0, 'G').length === 50, 'katılımcı listesi: boşsa boş, en çok 50');
    const protos = C.collabProtocols('tok', 'nova-ghauth.abc');
    ok(protos[0] === 'nova-sync' && protos.includes('nova-ghauth.abc') && protos.some((p) => p.startsWith('nova-auth.')), 'alt protokoller: ortak token ve GitHub kanıtı birlikte gider');
    ok(C.collabProtocols('')[0] === 'nova-sync' && C.collabProtocols('').length === 1, 'token ve kanıt yoksa yalnız nova-sync');
  } finally {
    await vite.close();
  }
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm bağlı-durumu ve imleç testleri geçti');
})().catch((e) => { console.error(e); process.exitCode = 1; });
