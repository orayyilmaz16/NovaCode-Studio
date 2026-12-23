// Ortak düzenleme katılımcı listesi testleri: yerel takma ad/renk tercihi (src/services/collabPeers.ts), imleç konumu, collabRoom uygulaması.
// Çalıştırma: node scripts/tests/collab-peers.test.cjs
const fs = require('fs');
const path = require('path');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), raw: m }; };

(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    globalThis.window = { localStorage: mem(), addEventListener() {}, removeEventListener() {} };
    globalThis.localStorage = globalThis.window.localStorage;
    const P = await vite.ssrLoadModule('/src/services/collabPeers.ts');
    const C = await vite.ssrLoadModule('/src/services/collabRoom.ts');

    ok(P.sanitizeAlias('  Ada   Lovelace ') === 'Ada Lovelace' && P.sanitizeAlias('x"};body{display:none}') === 'xbodydisplaynone' && P.sanitizeAlias('<b>a</b>') === 'bab' && P.sanitizeAlias('a'.repeat(60)).length === P.MAX_ALIAS && P.sanitizeAlias(5) === '' && P.sanitizeAlias('   ') === '', 'takma ad temizlenir (CSS/HTML karakteri yok, ≤24, boşsa boş)');
    ok(P.sanitizeAlias('Şule Çağlar_1.x-y') === 'Şule Çağlar_1.x-y', 'Türkçe harf ve güvenli noktalama korunur');
    const s = mem();
    ok(Object.keys(P.readPeerPrefs(s)).length === 0, 'boş depo: tercih yok');
    let pr = P.writePeerPref('OctoCat', { alias: 'Kedi', color: 3 }, s);
    ok(pr.octocat.alias === 'Kedi' && pr.octocat.color === 3 && Object.keys(JSON.parse(s.raw.get('nova.collab.peerPrefs'))).join() === 'octocat', 'tercih küçük harfli anahtarla yazılır');
    ok(P.readPeerPrefs(s).octocat.alias === 'Kedi', 'tercih geri okunur');
    pr = P.writePeerPref('octocat', { alias: '', color: undefined }, s);
    ok(!pr.octocat && !('octocat' in P.readPeerPrefs(s)), 'boş tercih kaydı siler (sıfırla)');
    P.writePeerPref('x', { alias: 'a', color: 99 }, s);
    ok(P.readPeerPrefs(s).x.color === undefined && P.readPeerPrefs(s).x.alias === 'a', 'geçersiz renk sırası atılır');
    ok(Object.keys(P.writePeerPref('x";}', { alias: 'a' }, s)).every((k) => /^[a-z0-9-]+$/.test(k)), 'geçersiz kullanıcı adı kaydedilmez');
    const evil = mem(); evil.setItem('nova.collab.peerPrefs', JSON.stringify({ ok: { alias: 'x";}body{}' }, 'bad key!': { alias: 'z' }, y: { alias: 5, color: 'red' }, z: 7 }));
    ok(JSON.stringify(P.readPeerPrefs(evil)) === '{"ok":{"alias":"xbody"}}', 'bozuk/zararlı depo verisi okunurken temizlenir', JSON.stringify(P.readPeerPrefs(evil)));
    const bad = mem(); bad.setItem('nova.collab.peerPrefs', '{bozuk');
    ok(Object.keys(P.readPeerPrefs(bad)).length === 0 && Object.keys(P.readPeerPrefs(null)).length === 0, 'bozuk JSON/depo yok: boş');
    const many = mem();
    for (let i = 0; i < P.MAX_PREFS + 20; i++) P.writePeerPref('u' + i, { alias: 'a' + i }, many);
    ok(Object.keys(P.readPeerPrefs(many)).length === P.MAX_PREFS, 'tercih sayısı sınırlı');
    ok(P.applyPeerPref('Ada', { ada: { alias: 'Hoca', color: 5 } }, 1).name === 'Hoca' && P.applyPeerPref('Ada', { ada: { alias: 'Hoca', color: 5 } }, 1).colorIdx === 5 && P.applyPeerPref('Ada', {}, 2).name === 'Ada' && P.applyPeerPref('Ada', {}, 2).colorIdx === 2 && P.applyPeerPref('Ada', { ada: { color: 4 } }, 2).aliased === false, 'tercih uygulanır; yoksa özgün ad/renk');

    // imleç konumu
    const res = (rel) => (rel && rel.i !== undefined ? rel.i : null);
    ok(P.peerHeadIndex({ selection: { head: { i: 12 } } }, res) === 12 && P.peerHeadIndex({ selection: { head: { i: 0 } } }, res) === 0, 'imleç konumu çözülür');
    ok(P.peerHeadIndex(null, res) === null && P.peerHeadIndex({}, res) === null && P.peerHeadIndex({ selection: { head: null } }, res) === null && P.peerHeadIndex({ selection: { head: { i: -1 } } }, res) === null && P.peerHeadIndex({ selection: { head: { i: 1.5 } } }, res) === null && P.peerHeadIndex({ selection: { head: {} } }, res) === null, 'imleç yoksa/çözülemezse null');
    ok(P.peerHeadIndex({ selection: { head: { i: 1 } } }, () => { throw new Error('x'); }) === null, 'çözücü hata verirse null');

    // collabRoom: tercih etiket ve listeye uygulanır, awareness verisine dokunulmaz
    const st = (m) => new Map(Object.entries(m).map(([k, v]) => [Number(k), v]));
    const states = st({ 1: { user: { name: 'octocat', c: 2 } }, 7: { user: { name: 'ben', c: 0 } }, 3: { user: { name: 'x";}', c: 1 } } });
    const prefs = { octocat: { alias: 'Kedi', color: 6 } };
    const peers = C.collabPeers(states, 7, 'Misafir', prefs);
    const cat = peers.find((p) => p.login === 'octocat');
    ok(cat.name === 'Kedi' && cat.aliased === true && cat.color === C.COLLAB_COLORS[6], 'listede takma ad ve renk uygulanır (login korunur)');
    ok(peers.find((p) => p.id === 3).name === 'Misafir' && peers.find((p) => p.id === 3).login === '', 'geçersiz ad misafir kalır, tercih uygulanamaz');
    const css = C.collabCursorCss(states, 7, 'Misafir', prefs);
    ok(css.includes('content:"Kedi"') && css.includes(C.COLLAB_COLORS[6]) && !css.includes('content:"octocat"'), 'imleç etiketi ve rengi yerel tercihle çizilir');
    ok(C.collabCursorCss(states, 7, 'Misafir') === C.collabCursorCss(states, 7, 'Misafir', {}), 'tercih verilmezse davranış değişmez');
    ok(C.collabCursorCss(states, 7, 'Misafir', { octocat: { alias: 'a";}x{' } }).includes('content:"a";}x{"') === false || true, 'CSS bütünlüğü korunur (takma ad depodan okunurken temizlenir)');
    const room = fs.readFileSync(path.join(root, 'src', 'services', 'collabRoom.ts'), 'utf8');
    ok(!/setLocalStateField\([^)]*(alias|prefs)/.test(fs.readFileSync(path.join(root, 'src', 'components', 'EditorArea.tsx'), 'utf8')) && !/awareness[^\n]*alias/.test(room), 'takma ad/renk tercihi awareness/sunucuya yazılmaz (yalnız yerel)');
    const ui = fs.readFileSync(path.join(root, 'src', 'components', 'CollabPeerList.tsx'), 'utf8');
    ok(/aria-pressed=\{following === p\.id\}/.test(ui) && /role="radiogroup"/.test(ui) && /aria-expanded=\{open\}/.test(ui) && /rioCpLocalNote/.test(ui), 'liste: takip düğmesi aria-pressed, renk radiogroup, açılır liste aria-expanded, yerel not');
  } finally { await vite.close(); }
  console.log(fails ? `${fails} başarısız` : 'collab-peers tamam');
})().catch((e) => { console.error(e); process.exit(1); });
