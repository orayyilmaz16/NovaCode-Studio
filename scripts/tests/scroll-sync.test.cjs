// Bölünmüş editörde kaydırma eşitleme (src/services/scrollSync.ts): oran eşleme, iki yönlü eşitleme, yankı yok, kapalıyken etkisiz.
// Çalışma: node scripts/tests/scroll-sync.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
// Node'da localStorage/window yok: küçük sahte
const store = {};
global.localStorage = { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } };
const listeners = [];
global.window = { addEventListener: (_, h) => listeners.push(h), removeEventListener: (_, h) => { const i = listeners.indexOf(h); if (i >= 0) listeners.splice(i, 1); }, dispatchEvent: () => { listeners.slice().forEach((h) => h()); } };
global.CustomEvent = class { constructor(t, o) { this.type = t; this.detail = o && o.detail; } };

function fakeEd(height, view) {
  const subs = [];
  const ed = {
    top: 0,
    getScrollTop() { return this.top; }, getScrollHeight() { return height; }, getLayoutInfo() { return { height: view }; },
    setScrollTop(n) { this.top = n; subs.slice().forEach((cb) => cb({ scrollTopChanged: true })); }, // Monaco'da olay eşzamansız da olabilir; en kötü durum: eşzamanlı yankı
    onDidScrollChange(cb) { subs.push(cb); return { dispose: () => { const i = subs.indexOf(cb); if (i >= 0) subs.splice(i, 1); } }; },
    user(n) { this.top = n; subs.slice().forEach((cb) => cb({ scrollTopChanged: true })); },
  };
  return ed;
}

(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const S = await vite.ssrLoadModule('/src/services/scrollSync.ts');
    ok(S.scrollable(1000, 400) === 600 && S.scrollable(300, 400) === 0 && S.scrollable(NaN, 4) === 0, 'kaydırılabilir aralık: içerik − görünür; negatif/NaN → 0');
    ok(S.mapScrollTop(300, 600, 1200) === 600 && S.mapScrollTop(0, 600, 1200) === 0 && S.mapScrollTop(600, 600, 100) === 100, 'oran eşleme: yarı → yarı, uçlar uçlara');
    ok(S.mapScrollTop(5, 0, 100) === 0 && S.mapScrollTop(5, 100, 0) === 0 && S.mapScrollTop(NaN, 100, 100) === 0 && S.mapScrollTop(-50, 100, 100) === 0 && S.mapScrollTop(900, 100, 100) === 100, 'sınırlar: aralık yoksa/NaN → 0; oran [0,1] içine kıstırılır');
    ok(S.isScrollSyncOn() === false, 'varsayılan kapalı');

    const a = fakeEd(2000, 400), b = fakeEd(1000, 400); // aralıklar 1600 ve 600
    const offA = S.registerScrollEditor('a', a), offB = S.registerScrollEditor('b', b);
    a.user(800);
    ok(b.top === 0, 'kapalıyken diğer grup kıpırdamaz');
    let seen = null; const un = S.onScrollSyncChange((v) => { seen = v; });
    S.setScrollSync(true);
    ok(S.isScrollSyncOn() === true && seen === true, 'açma: tercih saklanır ve olay duyurulur');
    a.user(800);
    ok(b.top === 300, 'a yarıya kaydı → b de yarıda (300/600)', String(b.top));
    ok(a.top === 800, 'yankı yok: a konumu b yüzünden değişmedi', String(a.top));
    b.user(600);
    ok(a.top === 1600, 'b sona kaydı → a da sonda', String(a.top));
    b.user(150);
    ok(a.top === 400, 'iki yönlü: b çeyrekte → a çeyrekte', String(a.top));
    // sonsuz döngü koruması: eşzamanlı yankıda olay sayısı sınırlı
    let n = 0; const orig = b.setScrollTop.bind(b); b.setScrollTop = (v) => { n++; orig(v); };
    a.user(1000); ok(n === 1, 'tek kaydırma tek eşitleme çağrısı üretir (döngü yok)', String(n));
    // aralığı olmayan hedef (kısa dosya)
    const c = fakeEd(300, 400); offB(); S.registerScrollEditor('b', c);
    a.user(900); ok(c.top === 0, 'hedefte kaydırılacak aralık yoksa 0 kalır');
    S.setScrollSync(false);
    ok(S.isScrollSyncOn() === false && seen === false, 'kapatma duyurulur');
    c.top = 0; a.user(1200); ok(c.top === 0, 'kapatınca eşitleme durur');
    // kayıt silme
    offA(); S.setScrollSync(true); c.user(0); ok(true, 'kaydı silinen editör için olay hata vermez');
    un(); ok(listeners.length === 0, 'abonelik temizlenir (sızıntı yok)');
    S.setScrollSync(false);

    const ea = fs.readFileSync(path.join(root, 'src/components/EditorArea.tsx'), 'utf8');
    ok(/ed\.onDidDispose\(registerScrollEditor\(groupId, ed\)\)/.test(ea) && /data-scroll-sync/.test(ea) && /aria-pressed=\{syncOn\}/.test(ea), 'EditorArea: kayıt editör kapanınca silinir; düğme aria-pressed ile bölünmüşken görünür');
    ok(/\{split && \(\s*<button onClick=\{\(\) => setScrollSync\(!syncOn\)\}/.test(ea), 'düğme yalnız bölünmüş görünümde');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\nscroll-sync testleri geçti');
})();
