// Oturumlar arası sohbet araması (src/services/chatSearch.ts searchSessions/makeSnippet) + arayüz bağı (ChatSessions.tsx, AIAssistant.tsx).
// Çalıştırma: node scripts/tests/chat-session-search.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const C = await vite.ssrLoadModule('/src/services/chatSearch.ts');
    const S = (id, title, ...texts) => ({ id, title, messages: texts.map((t, i) => ({ id: `${id}m${i}`, text: t })) });
    const sessions = [
      S('s1', 'React durum yönetimi', 'Merhaba', 'useState ile IŞIK yönetimi nasıl yapılır?', 'ışık tekrar'),
      S('s2', 'Bug', 'Hata: TypeError oluştu'),
      S('s3', 'Boş', ''),
      S('s4', 'İSTANBUL notları', 'hiçbir şey'),
    ];
    let r = C.searchSessions(sessions, 'ışık');
    ok(r.length === 1 && r[0].sessionId === 's1' && r[0].messageId === 's1m1' && r[0].count === 2, 'Türkçe i/ı/İ farkı yok sayılır; ilk eşleşen ileti + toplam sayı', JSON.stringify(r));
    ok(r[0].snippet && r[0].snippet.match === 'IŞIK' && /ile $/.test(r[0].snippet.before) && /^ yönetimi/.test(r[0].snippet.after), 'alıntı: özgün yazımla, eşleşme çevresiyle');
    r = C.searchSessions(sessions, 'istanbul');
    ok(r.length === 1 && r[0].sessionId === 's4' && r[0].inTitle && r[0].messageId === '' && r[0].snippet === null, 'başlıkta eşleşme: ileti kimliği boş, alıntı yok');
    r = C.searchSessions(sessions, 'typeerror');
    ok(r.length === 1 && r[0].sessionId === 's2' && !r[0].inTitle, 'başka oturumda büyük/küçük harf duyarsız eşleşme');
    ok(C.searchSessions(sessions, '').length === 0 && C.searchSessions(sessions, '   ').length === 0 && C.searchSessions(sessions, 'yokböyleşey').length === 0, 'boş sorgu ya da eşleşmeyen sorgu boş');
    ok(C.searchSessions([], 'a').length === 0 && C.searchSessions([S('x', undefined, undefined)], 'a').length === 0, 'boş/eksik veri çökmez');
    ok(C.searchSessions(sessions, 'a', 2).length === 2, 'sonuç sayısı sınırlanır');
    ok(C.searchSessions(sessions, 'x'.repeat(500)).length === 0, 'aşırı uzun sorgu kırpılır ve çökmez');
    const long = S('L', 't', 'a'.repeat(200) + ' HEDEF ' + 'b'.repeat(200));
    const lr = C.searchSessions([long], 'hedef')[0].snippet;
    ok(lr.before.startsWith('…') && lr.after.endsWith('…') && lr.before.length <= 40 && lr.after.length <= 40 && lr.match === 'HEDEF', 'uzun metinde alıntı kısalır (…)');
    const nl = C.searchSessions([S('N', 't', 'satır bir\n\nsatır   iki KELİME son')], 'kelime')[0].snippet;
    ok(!/\n/.test(nl.before + nl.after) && nl.match === 'KELİME', 'alıntıda satır sonları/ardışık boşluklar tek boşluk');
    ok(C.makeSnippet('abc', 1, 1, 5).before === 'a' && C.makeSnippet('abc', 1, 1, 5).after === 'c', 'makeSnippet: sınırlarda … eklenmez');

    // Arayüz bağı
    const cs = rd('src/components/ChatSessions.tsx');
    ok(/searchSessions\(sessions, q\)/.test(cs) && /hits\.has\(s\.id\)/.test(cs), 'ChatSessions: liste süzgeci searchSessions kullanır');
    ok(/onSelect\(id, hits\?\.get\(id\)\?\.messageId \|\| undefined\)/.test(cs), 'sonuca tıklayınca eşleşen ileti kimliği iletilir');
    ok(/hits\?\.get\(s\.id\)\?\.snippet/.test(cs) && /aipSearchMore/.test(cs) && !/dangerouslySetInnerHTML|innerHTML/.test(cs), 'alıntı düz metin olarak (HTML basılmaz) satırın altında gösterilir');
    const ai = rd('src/components/AIAssistant.tsx');
    ok(/onSelect=\{\(id, mid\) => \{ setActiveId\(id\); if \(mid\) \{ stick\.current = false; setGotoMsg\(mid\); \} \}\}/.test(ai), 'AIAssistant: sohbet açılır, ileti kimliği bekletilir, alta yapışma kapanır');
    ok((ai.match(/data-msg-id=\{m\.id\}/g) || []).length === 2 && /scrollIntoView\(\{ block: 'center'/.test(ai), 'iletiler data-msg-id taşır, eşleşen ileti ortaya kaydırılır');
    const dict = (await vite.ssrLoadModule('/src/i18n/uiTextAiPreview.ts')).AIP_TEXT;
    ok(['aipSearchGoto', 'aipSearchMore'].every((k) => ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => dict[k] && dict[k][l])), 'arama metinleri 8 dilde');
    ok(!/fetch\(|electronAPI|ipcRenderer/.test(rd('src/services/chatSearch.ts')), 'arama yalnız yerel veri: ağ/ana süreç çağrısı yok');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} hata` : '\nchat-session-search testleri geçti');
})();
