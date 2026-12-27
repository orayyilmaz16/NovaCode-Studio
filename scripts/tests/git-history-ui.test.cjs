// Git geçmişi arayüzü: pencereleme hesabı (sanallaştırma), iki sürüm seçimi, stash adı eşliği, metinler (8 dil) ve kablolama.
// Vite SSR ile gerçek .ts dosyaları yüklenir. Çalıştırma: node scripts/tests/git-history-ui.test.cjs
const { appSource } = require('./_app-src.cjs');
const fs = require('fs');
const path = require('path');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');

(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const store = new Map();
    globalThis.window = { localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) }, setTimeout, clearTimeout };
    globalThis.localStorage = globalThis.window.localStorage;
    const Ui = await vite.ssrLoadModule('/src/i18n/uiText.ts');
    const Hist = await vite.ssrLoadModule('/src/i18n/uiTextGitHist.ts');
    Ui.setUiLang('tr');
    const V = await vite.ssrLoadModule('/src/services/gitVirtual.ts');
    const F = await vite.ssrLoadModule('/src/services/gitFileCompare.ts');
    const S = await vite.ssrLoadModule('/src/services/gitStash.ts');
    const B = await vite.ssrLoadModule('/src/services/gitBisect.ts');
    const Pg = await vite.ssrLoadModule('/src/services/useGitHistoryPages.ts');
    const gparse = require(path.join(root, 'electron/git/git-parse.cjs'));

    // ---------- Pencereleme ----------
    const R = 56;
    const base = { rowH: R, openIndex: -1, openExtra: 0, overscan: 0 };
    const full = (count) => count * R;
    let r = V.visibleRange({ ...base, count: 10000, offset: 0, viewH: 560 });
    ok(r.start === 0 && r.end === 11 && r.before === 0 && r.after === (10000 - 11) * R, 'üstte: ilk 11 satır, alt boşluk kalanı kapsar', JSON.stringify(r));
    r = V.visibleRange({ ...base, count: 10000, offset: 5000 * R, viewH: 560 });
    ok(r.start === 5000 && r.end === 5011 && r.before === 5000 * R && r.before + (r.end - r.start) * R + r.after === full(10000), 'ortada: yüksekliğin toplamı sabit (kaydırma çubuğu kaymaz)', JSON.stringify(r));
    r = V.visibleRange({ ...base, count: 10000, offset: 1e9, viewH: 560 });
    ok(r.end === 10000 && r.start < 10000 && r.after === 0, 'sonun ötesi kıstırılır');
    r = V.visibleRange({ ...base, count: 10000, offset: -5000, viewH: 560 });
    ok(r.start === 0 && r.end >= 1, 'liste görünür alanın altındayken (negatif ofset) ilk satırlar');
    r = V.visibleRange({ ...base, count: 0, offset: 0, viewH: 500 });
    ok(r.start === 0 && r.end === 0 && r.before === 0 && r.after === 0, 'boş liste');
    r = V.visibleRange({ count: 1000, rowH: R, offset: 300 * R, viewH: 560, openIndex: 100, openExtra: 200, overscan: 2 });
    ok(r.start > 100 && r.before === r.start * R + 200 && r.before + (r.end - r.start) * R + r.after === 1000 * R + 200, 'açık satır yukarıda: ek yükseklik üst boşluğa eklenir, toplam korunur', JSON.stringify(r));
    r = V.visibleRange({ count: 1000, rowH: R, offset: 0, viewH: 560, openIndex: 800, openExtra: 200, overscan: 2 });
    ok(r.end < 800 && r.after === (1000 - r.end) * R + 200, 'açık satır aşağıda: ek yükseklik alt boşluğa eklenir');
    r = V.visibleRange({ count: 1000, rowH: R, offset: 100 * R + 80, viewH: 300, openIndex: 100, openExtra: 400, overscan: 0 });
    ok(r.start <= 100 && r.end > 100, 'görünür alan açık satırın dosya listesinin içindeyken o satır çizilir', JSON.stringify(r));
    ok(V.rowAt(10 * R + 1, { count: 50, rowH: R, openIndex: 3, openExtra: 100 }) === 8, 'rowAt: açık satırın altındaki konum ek yükseklik kadar kayar');
    ok(V.quantize(57, 28) === 56 && V.quantize(0, 28) === 0, 'quantize');
    // 10k+ commit: çizilen satır sayısı sabit küçük
    let maxRows = 0;
    for (let off = 0; off < 12000 * R; off += 777 * R + 13) { const q = V.visibleRange({ count: 12000, rowH: R, offset: off, viewH: 900, openIndex: -1, openExtra: 0 }); maxRows = Math.max(maxRows, q.end - q.start); }
    ok(maxRows <= Math.ceil(900 / R) + 2 * V.OVERSCAN + 3, `12.000 commit'te her konumda ≤ ${maxRows} satır çizilir`);
    ok(V.VIRTUAL_MIN === 300 && Pg.HISTORY_MAX === 20000, 'sanallaştırma eşiği 300; bellek sınırı 20.000');
    // rastgele tutarlılık: toplam yükseklik her zaman sabit
    let bad = 0;
    for (let i = 0; i < 300; i++) {
      const count = 300 + Math.floor(Math.random() * 9000);
      const o = { count, rowH: R, offset: Math.floor(Math.random() * count * R), viewH: 200 + Math.floor(Math.random() * 1200), openIndex: Math.random() < 0.5 ? Math.floor(Math.random() * count) : -1, openExtra: Math.floor(Math.random() * 600) };
      const q = V.visibleRange(o);
      const extra = o.openIndex >= 0 ? o.openExtra : 0;
      const inside = o.openIndex >= q.start && o.openIndex < q.end ? 0 : 0; // açık satır çizilmiyorsa ek yükseklik boşluktadır
      const drawn = (q.end - q.start) * R + (o.openIndex >= q.start && o.openIndex < q.end ? extra : 0);
      if (q.before + drawn + q.after !== count * R + extra - inside || q.start < 0 || q.end > count || q.end <= q.start) bad++;
    }
    ok(bad === 0, 'rastgele 300 durum: toplam yükseklik ve sınırlar tutarlı', String(bad));

    // ---------- İki sürüm seçimi ----------
    ok(F.toggleVersion([], 'a').join() === 'a' && F.toggleVersion(['a'], 'b').join() === 'a,b' && F.toggleVersion(['a', 'b'], 'c').join() === 'b,c' && F.toggleVersion(['a', 'b'], 'a').join() === 'b', 'toggleVersion: en çok iki, üçüncü en eskiyi düşürür, tekrar tık kaldırır');
    const order = ['n3', 'n2', 'n1'];
    ok(F.orderPair(['n3', 'n1'], order).join() === 'n1,n3' && F.orderPair(['n1', 'n3'], order).join() === 'n1,n3', 'orderPair: sol eski, sağ yeni (seçim sırasından bağımsız)');
    ok(F.orderPair(['n1'], order) === null && F.orderPair(['x', 'n1'], order) === null && F.orderPair(['n1', 'n1'], order) === null, 'orderPair: eksik/bilinmeyen/aynı seçim null');

    // ---------- Stash adı: arayüz ve ana süreç aynı kuralı uygular ----------
    const samples = ['ok', '  pad  ', '', '   ', 'x'.repeat(200), 'x'.repeat(201), 'a\nb', 'a\u0000b', 'a\u007fb', 'tab\there', 'ünicode ✓', 5, null, undefined, {}];
    ok(samples.every((x) => S.cleanStashName(x) === gparse.cleanStashName(x)), 'cleanStashName: arayüz ve ana süreç eşdeğer');
    ok(S.stashLabel('On main: ad') === 'ad' && S.stashLabel('WIP on dev/x: abc1234 konu') === 'abc1234 konu' && S.stashLabel('serbest') === 'serbest', 'stashLabel dal önekini ayıklar');

    // ---------- Bisect hata/evre ----------
    ok(B.bisectPhase(null) === 'idle' && B.bisectPhase({ success: true, active: false }) === 'idle' && B.bisectPhase({ success: true, active: true, first: null }) === 'running' && B.bisectPhase({ success: true, active: true, first: { hash: 'a', subject: 's' } }) === 'done', 'bisectPhase');
    ok(B.bisectError({ stderr: 'dirty-tree' }) === Ui.t('ghxBisectDirty') && B.bisectError({ stderr: 'garip' }) === Ui.t('ghxBisectFail'), 'bisectError: bilinen kod çevrilir, bilinmeyen ham git çıktısı göstermez');

    // ---------- Metinler ----------
    const LANGS = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];
    const keys = Object.keys(Hist.GHX_TEXT);
    ok(keys.length >= 50 && keys.every((k) => LANGS.every((l) => typeof Hist.GHX_TEXT[k][l] === 'string' && Hist.GHX_TEXT[k][l].trim())), `${keys.length} anahtar 8 dilde dolu`);
    const ph = (s) => (String(s).match(/\{\w+\}/g) || []).sort().join(',');
    ok(keys.every((k) => LANGS.every((l) => ph(Hist.GHX_TEXT[k][l]) === ph(Hist.GHX_TEXT[k].en))), 'yer tutucular tüm dillerde aynı');
    Ui.setUiLang('tr');
    ok(Ui.t('ghxBisectTitle') === 'Hata avı (bisect)' && Ui.t('ghxStashCreate') === 'Stash oluştur', 'Türkçe çözülür');
    const src = ['GitHistoryFilter', 'GitStashPanel', 'GitBisectPanel', 'GitFileHistory'].map((n) => read(`src/components/${n}.tsx`)).join('\n') + read('src/services/gitBisect.ts') + read('src/components/GitPanel.tsx') + read('src/components/GitHistory.tsx');
    const unused = keys.filter((k) => !src.includes(k));
    ok(unused.length === 0, 'her yeni anahtar bileşenlerde kullanılıyor', unused.join(','));

    // ---------- Kablolama (kaynak denetimi) ----------
    const panel = read('src/components/GitPanel.tsx');
    ok(/<GitHistoryFilter/.test(panel) && /gitLog\(currentRepoPath, histAll \? 150 : 60, histAll, 0, logOpts\)/.test(panel) && /filterKey:/.test(panel), 'GitPanel: süzgeç ilk sayfaya ve sayfalamaya bağlı');
    ok(/<GitStashPanel/.test(panel) && /<GitBisectPanel/.test(panel) && /<GitFileHistory/.test(panel), 'GitPanel: stash, bisect, dosya geçmişi bileşenleri bağlı');
    ok(!/window\.confirm\(t\('scmStashDropConfirm'\)\)/.test(panel), 'stash silme window.confirm kullanmıyor');
    ok(/useConfirm/.test(read('src/components/GitStashPanel.tsx')) && /useConfirm/.test(read('src/components/GitBisectPanel.tsx')), 'stash silme ve bisect sıfırlama uygulama içi onay (useConfirm) ister');
    ok(!/window\.confirm|role="alert"/.test(read('src/components/GitStashPanel.tsx') + read('src/components/GitBisectPanel.tsx') + read('src/components/GitHistoryFilter.tsx') + read('src/components/GitFileHistory.tsx')), 'yeni bileşenlerde window.confirm ve role=alert yok');
    const hist = read('src/components/GitHistory.tsx');
    ok(/useRowWindow/.test(hist) && /aria-setsize/.test(hist) && /flat \? \[\]/.test(hist), 'GitHistory: sanallaştırma, aria-setsize/posinset ve düz (arama) kipi');
    ok(!/transition[^'"`]*\d+ms|duration-\[\d+/.test(read('src/components/GitStashPanel.tsx') + read('src/components/GitBisectPanel.tsx') + read('src/components/GitHistoryFilter.tsx')), 'yeni bileşenlerde sabit ms geçiş yok');
    ok(require('./_app-src.cjs').appLines() <= 2030, 'App.tsx satır bütçesi aşılmadı');
    const pre = read('electron-preload.cjs');
    ok(['git:stashRename', 'git:bisectState', 'git:bisectStart', 'git:bisectMark', 'git:bisectReset'].every((c) => pre.includes(`'${c}'`)) && /gitLog: \(repoPath, limit, all, skip, opts\)/.test(pre), 'preload: yeni kanallar ve gitLog opts');
  } finally {
    await vite.close();
  }
  console.log(fails ? `\n${fails} başarısız` : '\nTümü geçti');
})().catch((e) => { console.error(e); process.exit(1); });
