// Sohbet yer imleri (G47): src/services/chatBookmarks.ts + arayüz bağlantıları. Çalıştırma: node scripts/tests/chat-bookmarks.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const B = await vite.ssrLoadModule('/src/services/chatBookmarks.ts');
    const msgs = [{ id: 'a', role: 'user', text: '# Başlık\nilk satır' }, { id: 'b', role: 'assistant', text: '<think>iç</think>\n```ts\nkod\n```\n**Önemli** sonuç burada' }, { id: 'c', role: 'user', text: 'x'.repeat(200) }];
    let m = B.toggleBookmark(msgs, 'b');
    ok(m[1].bookmark === true && m[0].bookmark === undefined && msgs[1].bookmark === undefined, 'işaretle (girdi değişmez)');
    m = B.toggleBookmark(m, 'b');
    ok(m[1].bookmark === undefined && !('bookmark' in m[1] && m[1].bookmark), 'tekrar: işaret kalkar');
    ok(B.toggleBookmark(msgs, 'yok').length === 3 && B.toggleBookmark(msgs, 'yok').every((x) => !x.bookmark), 'bilinmeyen kimlik: değişiklik yok');
    m = B.toggleBookmark(B.toggleBookmark(B.toggleBookmark(msgs, 'a'), 'b'), 'c');
    const l = B.bookmarkList(m);
    ok(l.length === 3 && l[0].label === 'Başlık' && l[1].label === 'Önemli sonuç burada' && l[2].label.length === 70 && l[2].label.endsWith('…'), 'etiketler: başlık işareti, düşünme ve kod atılır, 70 karakter', JSON.stringify(l.map((x) => x.label)));
    ok(l[0].role === 'user' && l[1].role === 'assistant' && l.map((x) => x.id).join() === 'a,b,c', 'sıra sohbet sırası, rol korunur');
    ok(B.labelOf('') === '' && B.labelOf('```x\nkod') === '' && B.bookmarkList([{ id: 'z', role: 'user', text: '```a```', bookmark: true }])[0].label === '…', 'boş etiket güvenli (…)');
    const many = Array.from({ length: 60 }, (_, i) => ({ id: 'm' + i, role: 'user', text: 't' + i }));
    let all = many; for (let i = 0; i < 60; i++) all = B.toggleBookmark(all, 'm' + i);
    ok(all.filter((x) => x.bookmark).length === 50 && B.bookmarkList(all).length === 50, 'en çok 50 yer imi');
    ok(B.toggleBookmark(all, 'm0').filter((x) => x.bookmark).length === 49, 'sınır doluyken kaldırma serbest');
  } finally { await vite.close(); }
  const ai = rd('src/components/AIAssistant.tsx') + rd('src/components/AIAssistantParts.tsx');
  ok((ai.match(/<MarkBtn on=\{!!m\.bookmark\}/g) || []).length === 2 && /<ChatBookmarks items=\{bookmarks\} onGo=\{\(id\) => setGotoMsg\(id\)\}/.test(ai), 'arayüz: kullanıcı ve asistan iletisinde düğme, başlıkta liste, tıklayınca kaydırma');
  ok(/aria-pressed=\{on\}/.test(ai) && /if \(!items\.length\) return null;/.test(rd('src/components/ChatBookmarks.tsx')), 'erişilebilir düğme; işaret yoksa liste görünmez');
  const tx = rd('src/i18n/uiTextAi.ts') + rd('src/i18n/uiTextAiRest.ts');
  ok(['aiBookmarks', 'aiBookmarkAdd', 'aiBookmarkRemove'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\nchat-bookmarks testleri geçti');
})();
