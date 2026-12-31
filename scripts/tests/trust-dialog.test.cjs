// Klasör güveni arayüzü testi (src/components/TrustDialog.tsx + src/services/trustService.ts).
// Vite SSR ile gerçek .ts/.tsx yüklenir, bileşen react-dom/server ile çizilir; ana süreç köprüsü (window.electronAPI.trust) taklit edilir.
// Denetler: güvenilmeyen klasörde pencere açılır, erişilebilirlik (alertdialog/aria-modal), klasör adı kaçışlı (XSS yok),
// "Kısıtlı modda aç" sonrası rozet, ana süreç reddederse güven verilmez (kapalı varsayılan), başka klasörün olayı durumu değiştirmez, 8 dil.
const fs = require('fs');
const path = require('path');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const LANGS = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];

(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    // Ana süreç köprüsü: grant yanıtı test içinde değiştirilir; onChange dinleyicisi yakalanır
    let grantReply = { trusted: true };
    let grantCalls = 0;
    let restrictReply = { success: true, trusted: false };
    let onChange = null;
    const store = new Map();
    globalThis.window = {
      localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) },
      addEventListener() {}, removeEventListener() {}, setTimeout, clearTimeout,
      electronAPI: { trust: { onChange: (cb) => { onChange = cb; }, grant: async () => { grantCalls++; return grantReply; }, restrict: async () => restrictReply } },
    };
    globalThis.localStorage = globalThis.window.localStorage;

    const Ui = await vite.ssrLoadModule('/src/i18n/uiText.ts');
    await vite.ssrLoadModule('/src/i18n/uiTextTheme.ts');
    const T = await vite.ssrLoadModule('/src/services/trustService.ts');
    const C = await vite.ssrLoadModule('/src/components/TrustDialog.tsx');
    const React = require('react');
    const { renderToStaticMarkup } = require('react-dom/server');
    const dialog = () => renderToStaticMarkup(React.createElement(C.TrustDialog));
    const badge = () => renderToStaticMarkup(React.createElement(C.TrustBadge));
    const t = (k) => Ui.t(k);
    // React çıktısındaki metin kaçışı (& < > " ')
    const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');

    // Başlangıç: klasör yok → hiçbir şey çizilmez
    ok(dialog() === '' && badge() === '', 'klasör yokken pencere ve rozet yok');

    // Güvenilen klasör → pencere yok
    T.trustOnOpen('C:\\work\\guvenli', true);
    ok(dialog() === '' && badge() === '', 'güvenilen klasörde pencere ve rozet yok');

    // Alan yok (web / eski ana süreç) → güvenilir sayılır
    T.trustOnOpen('/web/proje', undefined);
    ok(T.getTrust().trusted === true && dialog() === '', 'trusted alanı yoksa (web) güvenilir, pencere yok');

    // Güvenilmeyen klasör → pencere açılır
    T.trustOnOpen('C:\\Users\\x\\indirilen-proje', false);
    let html = dialog();
    ok(/role="alertdialog"/.test(html) && /aria-modal="true"/.test(html), 'güvenilmeyen klasörde alertdialog (aria-modal) açılır');
    ok(html.includes('>indirilen-proje<') && !html.includes('>C:\\Users'), 'yalnız klasör adı gösterilir (tam yol yalnız title)');
    ok(['trTrust', 'trRestrictedBtn', 'trBody'].every((k) => html.includes(esc(t(k)))), 'Güven ve Kısıtlı modda aç düğmeleri, açıklama metni var');
    ok(badge() !== '', 'kısıtlı modda durum çubuğu rozeti görünür');

    // Varsayılan güvenli seçim: odak ve birincil vurgu "Kısıtlı modda aç"ta, "Güvenli" etiketiyle; Güven ikincil
    const btnR = /<button[^>]*data-trust="restricted"[^>]*>/.exec(html);
    const btnG = /<button[^>]*data-trust="grant"[^>]*>/.exec(html);
    ok(!!btnR && !!btnG, 'iki seçenek de var (data-trust)');
    ok(btnR && /bg-indigo-600/.test(btnR[0]) && btnG && !/bg-indigo-600/.test(btnG[0]), 'birincil vurgu Kısıtlı modda aç düğmesinde');
    ok(btnR && btnG && btnR.index > btnG.index, 'Kısıtlı modda aç sağda (birincil konum)');
    // SSR autoFocus basmaz: odak kararı kaynaktan denetlenir (tek autoFocus, Kısıtlı modda aç düğmesinde)
    const dsrc = fs.readFileSync(path.join(root, 'src/components/TrustDialog.tsx'), 'utf8');
    const focused = dsrc.split('\n').filter((l) => /\bautoFocus\b/.test(l));
    ok(focused.length === 1 && /data-trust="restricted"/.test(focused[0]) && /closeTrustPrompt/.test(focused[0]), 'varsayılan odak (Enter) Kısıtlı modda aç; Güven odak almaz');
    ok(html.includes(esc(t('trSafeTag'))), '"Güvenli" etiketi görünür');
    ok(['trAccessOn', 'trAccessOff', 'trCapEdit', 'trCapLsp', 'trCapDebug', 'trCapGitWrite', 'trCapTasks'].every((k) => html.includes(esc(t(k)))), 'kısıtlı modda açık/kapalı erişim listesi gösterilir');
    const acc = (tr) => renderToStaticMarkup(React.createElement(C.TrustAccess, { trusted: tr }));
    ok((acc(false).match(/lucide-lock/g) || []).length === 5 && !/lucide-lock/.test(acc(true)), 'erişim listesi: kısıtlıyken 5 kilit, güvenilirken hepsi açık');

    // XSS: klasör adı kaçışlı çizilir
    T.trustOnOpen('/tmp/<img src=x onerror=alert(1)>', false);
    html = dialog();
    ok(!/<img/i.test(html) && html.includes('&lt;img'), 'klasör adındaki HTML kaçışlı çizilir (XSS yok)');

    // "Kısıtlı modda aç" → pencere kapanır, kısıtlı kalır, rozet görünür
    T.trustOnOpen('/proj/a', false);
    T.closeTrustPrompt();
    ok(dialog() === '' && T.getTrust().trusted === false && badge() !== '', 'Kısıtlı modda aç: pencere kapanır, güven verilmez, rozet kalır');
    T.openTrustPrompt();
    ok(dialog() !== '', 'rozete tıklamak (openTrustPrompt) pencereyi yeniden açar');

    // Seçim hatırlanır: aynı klasör tekrar açılınca sormaz (büyük/küçük harf ve sondaki ayraç fark etmez), başka klasör sorar
    T.closeTrustPrompt();
    T.trustOnOpen('/PROJ/A/', false);
    ok(dialog() === '' && T.getTrust().trusted === false && badge() !== '', 'Kısıtlı modda aç seçilen klasör yeniden açılınca sormaz, kısıtlı kalır');
    ok(JSON.parse(store.get('nova.trust.restricted') || '[]').includes('/proj/a'), 'seçim yalnız yerelde (localStorage) tutulur');
    T.trustOnOpen('/proj/yeni', false);
    ok(dialog() !== '', 'ilk kez açılan güvenilmeyen klasör sorar');
    T.trustOnOpen('/proj/a', false);

    // Ana süreç reddederse güven verilmez (kapalı varsayılan)
    grantReply = { trusted: false };
    ok((await T.grantTrust()) === false && T.getTrust().trusted === false && grantCalls === 1, 'ana süreç reddederse güven verilmez');
    grantReply = null;
    ok((await T.grantTrust()) === false && T.getTrust().trusted === false, 'ana süreç yanıtı yoksa güven verilmez');
    grantReply = { trusted: true };
    ok((await T.grantTrust()) === true && T.getTrust().trusted === true && dialog() === '' && badge() === '', 'ana süreç onaylarsa güvenilir olur, pencere ve rozet kalkar');
    ok(!JSON.parse(store.get('nova.trust.restricted') || '[]').includes('/proj/a'), 'güven verilince kısıtlı seçimi unutulur');

    // Ayarlar → Kısıtlı moda al
    ok((await T.restrictTrust()) === true && T.getTrust().trusted === false && dialog() === '' && badge() !== '', 'restrictTrust: güven kalkar, pencere açılmaz, rozet görünür');
    T.trustOnOpen('/proj/a', false);
    ok(dialog() === '', 'kısıtlı moda alınan klasör sonraki açılışta sormaz');
    restrictReply = { success: false, trusted: true };
    T.trustOnOpen('/proj/c', true);
    ok((await T.restrictTrust()) === false && T.getTrust().trusted === true, 'ana süreç başarısızsa güven durumu değişmez');
    restrictReply = { success: true, trusted: false };

    // Ana süreç olayı: başka klasörün güven değişimi açık klasörü etkilemez
    T.trustOnOpen('/proj/b', false);
    ok(typeof onChange === 'function', 'ana süreç güven olayına abone olunur');
    onChange({ root: '/proj/baska', trusted: true });
    ok(T.getTrust().trusted === false && T.getTrust().root === '/proj/b', 'başka klasörün güven olayı açık klasörü güvenilir yapmaz');
    onChange({ root: '/proj/b', trusted: true });
    ok(T.getTrust().trusted === true && T.getTrust().prompt === false, 'aynı klasörün güven olayı (ajan onayı vb.) uygulanır, pencere kapanır');
    onChange({ root: '/proj/b', trusted: false });
    ok(T.getTrust().trusted === false && dialog() === '', 'ayarlardan geri alma: güven kalkar, pencere kendiliğinden açılmaz');

    // 8 dil: güven metinleri dolu
    const src = (fs.readFileSync(path.join(root, 'src/i18n/uiTextTheme.ts'), 'utf8') + fs.readFileSync(path.join(root, 'src/i18n/uiTextThemeOpts.ts'), 'utf8'));
    for (const k of ['trTitle', 'trBody', 'trTrust', 'trRestrictedBtn', 'trBadge', 'trBadgeTip', 'trSafeTag', 'trAccessOn', 'trAccessOff', 'trCapEdit', 'trCapGitRead', 'trCapChat', 'trCapLsp', 'trCapDebug', 'trCapTasks', 'trCapGitWrite', 'trCapAgentAuto', 'trCurFolder', 'trStateTrusted', 'trMakeRestricted', 'trRestrictConfirm', 'trNoFolder']) {
      const m = new RegExp('\\n  ' + k + ': \\{([\\s\\S]*?)\\n  \\}').exec(src);
      ok(!!m && LANGS.every((l) => new RegExp('\\b' + l + ": ['\"][^'\"]+['\"]").test(m[1])), `i18n 8 dil: ${k}`);
    }
  } finally {
    await vite.close();
  }
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm güven arayüzü testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
