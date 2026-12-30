// Ürün/bakım testi: "Sorun bildir" taslak adresi (veri sızıntısı yok, şablonla uyum), "Yenilikler" sessiz rozet mantığı, menü/palet kablolaması, paketleme.
// Çalıştırma: node scripts/tests/product-support.test.cjs
const path = require('path');
const fs = require('fs');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');

(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const R = await vite.ssrLoadModule('/src/services/reportIssue.ts');
    // işletim sistemi ailesi: yalnız aile, sürüm/ayrıntı yok
    ok(R.detectOs('Win32', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)') === 'Windows', 'OS: Windows');
    ok(R.detectOs('MacIntel', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5)') === 'macOS', 'OS: macOS');
    ok(R.detectOs('Linux x86_64', 'Mozilla/5.0 (X11; Linux x86_64)') === 'Linux', 'OS: Linux');
    ok(R.detectOs('', '') === 'Other', 'OS: bilinmeyen');
    ok(R.detectChannel('1.35.0', true, undefined) === 'stable' && R.detectChannel('1.35.0', true, 'beta') === 'beta' && R.detectChannel('1.36.0-beta.3', true, 'stable') === 'beta', 'kanal: kararlı / beta (ayar ya da ön sürüm numarası)');
    ok(R.detectChannel('1.35.0', false, 'beta') === 'web' && R.detectChannel('', true, undefined) === 'dev', 'kanal: web / dev');
    // adres
    const info = { version: '1.35.0', os: 'Windows', channel: 'stable', desktop: true };
    const url = R.buildIssueUrl(info);
    const u = new URL(url);
    ok(u.origin === 'https://github.com' && u.pathname === '/orayyilmaz16/NovaCode-Studio/issues/new', 'adres: depo issue/new');
    ok([...u.searchParams.keys()].sort().join() === 'platform,template,version', 'yalnız template, version, platform alanları doldurulur', [...u.searchParams.keys()].join());
    ok(u.searchParams.get('version') === '1.35.0 (stable, Windows)' && u.searchParams.get('platform') === R.PLATFORM_DESKTOP_WINDOWS, 'sürüm + kanal + OS ailesi');
    ok(url.length < 400 && url.length <= 2048, 'adres kısa (ana süreç sınırı 2048)');
    const evil = R.buildIssueUrl({ ...info, version: '1.0.0\\n C:\\Users\\x\\secret <script>' });
    ok(new URL(evil).searchParams.get('version') === '1.0.0 (stable, Windows)' && new URL(R.buildIssueUrl({ ...info, version: 'C:\\Users\\x' })).searchParams.get('version') === 'dev (stable, Windows)', 'sürüm alanına yalnız sürüm biçimi girer (yol/etiket sızamaz)');
    ok(R.buildIssueUrl({ ...info, desktop: false, channel: 'web' }).includes('platform=Web') && new URL(R.buildIssueUrl({ ...info, os: 'Linux' })).searchParams.get('platform') === R.PLATFORM_OTHER, 'platform seçeneği: web / diğer');
    // şablonla uyum
    const yml = rd('.github/ISSUE_TEMPLATE/bug_report.yml');
    ok(new RegExp(`^\\s+id: version$`, 'm').test(yml) && /^\s+id: platform$/m.test(yml), 'şablonda version ve platform alan kimlikleri var');
    for (const opt of [R.PLATFORM_DESKTOP_WINDOWS, R.PLATFORM_WEB, R.PLATFORM_OTHER]) ok(yml.includes(`"${opt}"`), `şablon platform seçeneği birebir: ${opt}`);
    ok(fs.existsSync(path.join(root, '.github/ISSUE_TEMPLATE', R.ISSUE_TEMPLATE)), 'şablon dosyası var');
    // gizlilik
    const src = rd('src/services/reportIssue.ts');
    ok(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket/.test(src), 'gizlilik: taslak modülü ağ çağrısı yapmaz');
    ok(!/userAgent\s*[,)]?\s*\)?\s*;\s*$/m.test(src.split('buildIssueUrl')[1] || ''), 'ham userAgent adrese yazılmaz');
    // yalnız GitHub taslak adresi açılır
    let opened = 0; global.window = { electronAPI: { github: { openExternal: () => { opened++; return Promise.resolve({ success: true }); } } } };
    R.openIssueDraft('https://evil.example/issues/new?x=1'); R.openIssueDraft('https://github.com/orayyilmaz16/NovaCode-Studio/issues/new?template=x');
    ok(opened === 1, 'openIssueDraft: yalnız depo issue/new adresi açılır');
    delete global.window;

    // Yenilikler rozeti
    const W = await vite.ssrLoadModule('/src/services/whatsNew.ts');
    const mk = () => { const m = new Map(); return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); } }; };
    let s = mk();
    ok(W.noteLaunch(s, '1.35.0', true) === null && s.m.get(W.SEEN_KEY) === '1.35.0', 'ilk kurulum: rozet yok, sürüm kaydedilir');
    s = mk(); s.setItem(W.SEEN_KEY, '1.34.0');
    const p = W.noteLaunch(s, '1.35.0', true);
    ok(p && p.from === '1.34.0' && p.to === '1.35.0', 'güncelleme: rozet bekler', JSON.stringify(p));
    ok(W.noteLaunch(s, '1.35.0', true).to === '1.35.0', 'yeniden açılış (StrictMode/çökme): rozet korunur, yeniden üretilmez');
    W.clearPending(s); ok(W.noteLaunch(s, '1.35.0', true) === null, 'rozet kapatılınca bir daha çıkmaz');
    s = mk(); s.setItem(W.SEEN_KEY, '1.34.0');
    ok(W.noteLaunch(s, '1.35.0', false) === null && !s.m.has(W.PENDING_KEY) && s.m.get(W.SEEN_KEY) === '1.35.0', 'ayar kapalı: rozet yok, sürüm yine kaydedilir');
    s = mk(); s.m.set(W.PENDING_KEY, '{bozuk'); ok(W.readPending(s) === null, 'bozuk kayıt yok sayılır');
    s = mk(); s.m.set(W.PENDING_KEY, JSON.stringify({ from: '<img>', to: '1.2.3' })); ok(W.readPending(s) === null, 'geçersiz sürüm metni reddedilir');
    ok(W.readPending({ getItem() { throw new Error('x'); } }) === null, 'okuma hatası yutulur');
    // paketleme: notlar derlemeye gömülür (dist), release-notes build.files'a gerekmez
    const pkg = JSON.parse(rd('package.json'));
    ok(pkg.build.files.includes('dist/**/*'), 'build.files dist/**/* içerir (gömülü notlar dist içinde)');
    ok(/import\.meta\.glob\('\.\.\/\.\.\/release-notes\/v\*\.md'/.test(rd('src/services/whatsNew.ts')), 'notlar import.meta.glob ile derlemeye gömülür');
    const latest = fs.readdirSync(path.join(root, 'release-notes')).filter((f) => /^v\d/.test(f));
    ok(latest.length > 0 && latest.every((f) => /## T[uü]rk[cç]e/i.test(rd(`release-notes/${f}`)) && /## English/.test(rd(`release-notes/${f}`))), 'tüm sürüm notlarında tr + en bölümü var');
    // kablolama
    const menus = rd('src/services/appMenus.ts');
    ok(/mnReportIssue'\), onClick: requestReportIssue/.test(menus) && /id: 'reportIssue'[^\n]*requestReportIssue/.test(menus), 'Sorun bildir: Yardım menüsü + palet');
    ok(/t\('wnTab'\), onClick: requestWhatsNew/.test(menus) && /id: 'whatsNew'[^\n]*requestWhatsNew/.test(menus), 'Yenilikler: Yardım menüsü + palet');
    ok(!/issues\/new/.test(menus), 'menü eski doğrudan issue/new bağını kullanmıyor');
    const host = rd('src/components/ProductHost.tsx');
    ok(/role="dialog"/.test(host) && /aria-modal="true"/.test(host) && /useFocusTrap/.test(host) && !/role="alert"/.test(host), 'erişilebilirlik: dialog + odak tuzağı, canlı bölge yok');
    ok(/openIssueDraft\(buildIssueUrl\(info\)\)/.test(host) && !/useEffect\([^]*openIssueDraft/.test(host), 'taslak yalnız düğme tıklanınca açılır');
    // 8 dil
    const P = await vite.ssrLoadModule('/src/i18n/uiTextProduct.ts');
    const langs = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];
    ok(Object.entries(P.PRODUCT_TEXT).every(([, v]) => langs.every((l) => typeof v[l] === 'string' && v[l].trim())), '8 dil dolu');
    // Çökme raporu (30.12.2026): özet yalnız onay penceresinin gösterdiği metin, adres sınırı 2048 altında, başka alan eklenmez
    const crashText = 'NovaCode Studio çökme günlüğü (yerel)\n\n[2026-12-30T08:00:00.000Z] render-gone · v1.44.9 · win32\nError: boom (exit 1)\n  at a (main.js:10:5)\n  at b (main.js:20:7)\n\n[2026-12-29T08:00:00.000Z] main-exception · v1.44.9 · win32\nError: eski';
    const ex = R.crashExcerpt(crashText);
    ok(ex.startsWith('[2026-12-30') && !ex.includes('eski') && !ex.includes('çökme günlüğü (yerel)'), 'çökme özeti: yalnız en yeni kayıt, başlık ve eski kayıtlar yok');
    ok(R.crashExcerpt('') === '' && R.crashExcerpt('rastgele metin') === '', 'çökme özeti: boş/biçimsiz girdide boş döner');
    ok(R.crashExcerpt('[2026-12-30T08:00:00.000Z] x\n' + 'satır '.repeat(600), 300).length <= 305, 'çökme özeti: sınırda kırpılır');
    const withCrash = { ...info, crash: crashText };
    const cu = new URL(R.buildIssueUrl(withCrash));
    ok([...cu.searchParams.keys()].sort().join() === 'actual,platform,template,version', 'çökme taslağı: yalnız actual alanı eklenir', [...cu.searchParams.keys()].join());
    ok(cu.searchParams.get('actual') === R.fitCrash(withCrash) && cu.searchParams.get('actual').startsWith('[2026-12-30'), 'actual alanı onay penceresinin gösterdiği metinle aynıdır');
    const big = { ...info, crash: '[2026-12-30T08:00:00.000Z] k\n' + Array.from({ length: 200 }, (_, i) => `  at fn${i} (file${i}.js:${i}:${i}) "çok özel & karakter %"`).join('\n') };
    const bigUrl = R.buildIssueUrl(big);
    ok(bigUrl.length <= 2048 && bigUrl.length <= R.URL_BUDGET + 40, 'büyük özet kodlanmış adreste bile 2048 sınırının altında', String(bigUrl.length));
    ok(R.buildIssueUrl(info) === R.buildIssueUrl({ ...info, crash: undefined }) && !R.buildIssueUrl(info).includes('actual'), 'çökme yokken adres değişmez');
    const ph = rd('src/components/ProductHost.tsx'), st = rd('src/components/SettingsPage.tsx');
    ok(/fitCrash\(info\)/.test(ph) && /riCrashNote/.test(ph), 'onay penceresi özeti gösterir ve arındırma notunu yazar');
    ok(/requestReportCrash\(text\)/.test(st) && /data-crash-report/.test(st), 'Ayarlar çökme günlüğünde "Sorun olarak bildir" düğmesi onay penceresini açar (doğrudan açmaz)');
    ok(!/openIssueDraft/.test(st), 'Ayarlar sayfası taslağı kendisi açmaz');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\nTüm ürün/bakım testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
