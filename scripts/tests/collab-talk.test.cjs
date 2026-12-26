// F11 imleç sohbeti + satır yorumu: rıza kapısı (yurt dışı sunucu), geçicilik, doğrulama, kurcalama, CSS güvenliği, 8 dil. Gerçek Yjs. Çalıştırma: node scripts/tests/collab-talk.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m }; };
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const T = await vite.ssrLoadModule('/src/services/collabTalk.ts');
    const room = await vite.ssrLoadModule('/src/services/collabRoom.ts');
    const Y = await import('yjs');
    // --- rıza kapısı ---
    const st = mem();
    ok(T.talkGate('ws://localhost:1234', st).allowed && T.talkGate('ws://localhost:1234', st).reason === 'local' && T.talkGate('ws://127.0.0.1:9', st).reason === 'local', 'yerel sunucu: aktarım yok → serbest');
    ok(!T.talkGate('wss://sync.example.com', st).allowed && T.talkGate('wss://sync.example.com', st).reason === 'need-consent' && T.talkGate('', st).reason === 'no-server' && T.talkGate('bozuk', st).allowed === false, 'uzak sunucu: rıza/beyan yokken kapalı (varsayılan = yurt dışı kabul)');
    T.declareTurkey('sync.example.com', true, st);
    ok(T.talkGate('wss://sync.example.com', st).reason === 'tr' && !T.talkGate('wss://baska.example.com', st).allowed, '"Türkiye\'de" beyanı yalnız o sunucu için');
    T.declareTurkey('sync.example.com', false, st); T.grantConsent('sync.example.com', st);
    ok(T.talkGate('wss://sync.example.com', st).reason === 'consent' && JSON.parse(st.getItem('nova.collab.consent.sync.example.com')).v === 1 && !('name' in JSON.parse(st.getItem('nova.collab.consent.sync.example.com'))), 'açık rıza sunucu başına, yalnız sürüm + zaman damgası saklar');
    T.revokeConsent('sync.example.com', st);
    ok(!T.talkGate('wss://sync.example.com', st).allowed, 'rıza geri alınınca kapanır');
    st.setItem('nova.collab.consent.sync.example.com', '{bozuk'); ok(!T.talkGate('wss://sync.example.com', st).allowed, 'bozuk rıza kaydı rıza sayılmaz');
    // --- yorum ---
    const doc = new Y.Doc(); const ytext = doc.getText('monaco'); ytext.insert(0, 'satir1\nsatir2\nsatir3\n');
    const A = { Y, doc, ytext }; const lineAt = (i) => ytext.toString().slice(0, i).split('\n').length;
    ok(T.addComment(A, 8, '  Bu   satır   \u0000 şüpheli\n', 'octocat', 1000) === true, 'yorum eklenir (boşluklar/kontrol karakteri temizlenir)');
    ok(!T.addComment(A, 0, '', 'octocat') && !T.addComment(A, 0, 'x', 'kötü ad<script>') && !T.addComment(A, 0, '   ', 'octocat'), 'boş yorum ve geçersiz ad reddedilir');
    let l = T.listComments(A, lineAt);
    ok(l.length === 1 && l[0].line === 2 && l[0].text === 'Bu satır şüpheli' && l[0].by === 'octocat', 'yorum doğru satıra bağlanır');
    ytext.insert(0, 'yeni\n');
    ok(T.listComments(A, lineAt)[0].line === 3, 'üste satır eklenince yorum metnine bağlı kalır (göreli konum)');
    ok(T.deleteComment(A, l[0].id, 'baskasi') === false && T.listComments(A, lineAt).length === 1, 'başkasının yorumu silinemez');
    // kurcalanmış kayıtlar
    doc.getArray('nova-comments').push([{ id: '../x', pos: {}, by: 'octocat', text: 'a', at: 1 }, { id: 'ok1', pos: l[0] && Y.relativePositionToJSON(Y.createRelativePositionFromTypeIndex(ytext, 1)), by: '<img onerror=1>', text: 'a', at: 1 }, { id: 'ok2', pos: null, by: 'x', text: 'a', at: 1 }, 5, null, { id: 'ok3', pos: Y.relativePositionToJSON(Y.createRelativePositionFromTypeIndex(ytext, 1)), by: 'mallory', text: '<b>kalın</b>\u202e'.repeat(80), at: 2 }]);
    l = T.listComments(A, lineAt);
    const mal = l.find((x) => x.by === 'mallory'); ok(l.length === 2 && mal && mal.text.length === 500 && !/\u202e/.test(mal.text), 'kurcalanmış kayıtlar atılır; uzun metin 500 ile kırpılır; yönlendirme karakteri temizlenir');
    ok(!/dangerouslySetInnerHTML|innerHTML/.test(rd('src/components/CollabTalkPanel.tsx')), 'panel gelen metni HTML olarak basmaz');
    const big = new Y.Doc(); const bt = big.getText('monaco'); bt.insert(0, 'x'); let added = 0;
    for (let i = 0; i < 260; i++) if (T.addComment({ Y, doc: big, ytext: bt }, 0, 'y' + i, 'octocat')) added++;
    ok(added === 200 && T.listComments({ Y, doc: big, ytext: bt }, () => 1).length === 200, 'en çok 200 yorum');
    // --- sohbet ---
    const seen = new Map(); const states = new Map([[1, { user: { name: 'octocat' }, chat: { t: 'merhaba', n: 1 } }], [2, { user: { name: 'kötü"ad' }, chat: { t: 'x'.repeat(500), n: 1 } }], [3, { user: { name: 'me' }, chat: { t: 'kendim', n: 1 } }], [4, { chat: { t: 5 } }]]);
    let c = T.readChats(states, 3, seen, 1000);
    ok(c.length === 2 && c[0].name === 'octocat' && c[1].name === '?' && c[1].text.length === T.MAX_CHAT && !c.some((x) => x.text === 'kendim'), 'sohbet: kendisi hariç, geçersiz ad "?", metin 140 ile kırpılır, tür hatası atılır');
    ok(T.readChats(states, 3, seen, 1000 + T.CHAT_TTL_MS - 1).length === 2 && T.readChats(states, 3, seen, 1000 + T.CHAT_TTL_MS + 1).length === 0, 'ileti 20 sn sonra kendiliğinden düşer (yerel görülme anına göre)');
    states.set(1, { user: { name: 'octocat' }, chat: { t: 'merhaba', n: 2 } });
    ok(T.readChats(states, 3, seen, 1000 + T.CHAT_TTL_MS + 5).some((x) => x.id === 1), 'aynı metin yeniden gönderilirse (n değişti) tekrar görünür');
    states.delete(1); T.readChats(states, 3, seen, 5); ok(!seen.has(1), 'ayrılan katılımcının durumu temizlenir');
    // --- CSS güvenliği ---
    const evil = '"}</style><script>alert(1)</script>{body{display:none}\\';
    ok(!/["\\<>{}]/.test(T.cssSafe(evil)) && T.cssSafe('merhaba dünya! مرحبا') === 'merhaba dünya! مرحبا' && T.cssSafe('x'.repeat(200)).length === 60, 'imleç baloncuğu metni CSS için süzülür (tırnak/ters bölü/<>{} yok), Türkçe/Arapça korunur');
    const css = room.collabCursorCss(new Map([[7, { user: { name: 'octocat', c: 1 } }]]), 1, 'Guest', {}, new Map([[7, 'selam']]));
    ok(/content:"octocat: selam"/.test(css) && !/content:"octocat: selam"[^}]*"/.test(css.replace(/content:"octocat: selam"/, '')) && /content:"octocat"/.test(room.collabCursorCss(new Map([[7, { user: { name: 'octocat', c: 1 } }]]), 1, 'Guest')), 'imleç etiketi: iletiyle birlikte / iletisiz eskisi gibi');
    ok(!/["\\\n]/.test(room.collabCursorCss(new Map([[7, { user: { name: 'octocat' } }]]), 1, 'G', {}, new Map([[7, evil]])).replace(/content:"[^"]*"/g, '')), 'kötü niyetli ileti CSS yapısını bozmaz (collabCursorCss ayrıca süzer)');
    // --- oturum: rıza yokken yazılmaz / gösterilmez ---
    globalThis.localStorage = mem();
    const mkAw = () => { const s = new Map(); const handlers = {}; return { _s: s, local: {}, getStates: () => s, on: (e, f) => { handlers[e] = f; }, off: () => {}, setLocalStateField(k, v) { this.local[k] = v; } }; };
    const aw = mkAw(); const model = { getPositionAt: (i) => ({ lineNumber: lineAt(i) }), getValueLength: () => ytext.length, getOffsetAt: () => 3 };
    const ed = { getPosition: () => ({ lineNumber: 1, column: 1 }), revealLineInCenter() {}, setPosition() {} };
    const sess = T.attachTalk({ Y, doc: new Y.Doc(), ytext: new Y.Doc().getText('monaco'), awareness: aw, editor: ed, model, url: 'wss://sync.example.com', name: 'octocat' });
    ok(T.getTalk().active && !T.getTalk().gate.allowed, 'oturum: uzak sunucuda rıza yokken kapalı');
    T.talkActions().send('gizli olmalı'); ok(aw.local.chat === undefined, 'rıza yokken sohbet yayınlanmaz');
    ok(T.talkActions().comment('x') === false, 'rıza yokken yorum yazılmaz');
    aw._s.set(5, { user: { name: 'octocat' }, chat: { t: 'selam', n: 1 } }); T.talkActions().refresh();
    ok(T.getTalk().chats.length === 0 && sess.repaintChats().size === 0, 'rıza yokken gelen iletiler gösterilmez');
    T.grantConsent('sync.example.com'); T.refreshTalk();
    T.talkActions().send('selam ' + 'x'.repeat(300)); ok(aw.local.chat && aw.local.chat.t.length === T.MAX_CHAT, 'rızadan sonra gönderilir (140 sınırı)');
    ok(T.getTalk().chats.length === 1 && sess.repaintChats().get(5) === 'selam', 'rızadan sonra gelenler görünür');
    sess.detach();
    ok(aw.local.chat === null && !T.getTalk().active && T.talkActions() === null, 'ayrılınca yerel sohbet durumu silinir, oturum sıfırlanır');
    delete globalThis.localStorage;
    // --- bağlantılar / belgeler ---
    const ea = rd('src/components/EditorArea.tsx');
    ok(/attachCollabTalk\(\{ Y, doc, ytext, awareness: provider\.awareness/.test(ea) && /talk\.detach\(\)/.test(ea) && /<CollabTalkPanel \/>/.test(ea) && /talk\.repaintChats\(\)/.test(ea), 'EditorArea: oturum bağlanır, kapanışta temizlenir, panel ve imleç baloncuğu bağlı');
    const sv = rd('server/sync-server.mjs');
    ok(/docs\.delete\(doc\.name\)/.test(sv) && !/writeFile|createWriteStream|appendFile/.test(sv), 'eşzamanlama sunucusu belgeleri yalnız bellekte tutar ve son katılımcıda siler (diske yazmaz)');
    const txt = rd('src/i18n/uiTextAiPreview.ts');
    ok(['tkTitle', 'tkChatPh', 'tkSend', 'tkCommentPh', 'tkAddComment', 'tkNoComments', 'tkNoChats', 'tkDelete', 'tkLine', 'tkEphemeral', 'tkNeedConsent', 'tkGrant', 'tkTurkey', 'tkRevoke', 'tkFailed'].every((k) => { const i = txt.indexOf(`  ${k}: {`); return i > 0 && ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((x) => new RegExp(`\\b${x}:`).test(txt.slice(i, txt.indexOf('\n  },', i)))); }) && /KVKK m\.9/.test(txt) && /Art\. 9/.test(txt), 'metinler 8 dilde; aydınlatma KVKK m.9\'a atıf yapar');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\ncollab-talk testleri geçti');
})();
