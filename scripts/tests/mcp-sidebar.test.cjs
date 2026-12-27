// MCP hızlı kenar çubuğu testleri: özet/rozet/hızlı eylem mantığı, dış depo (abonelik, hata dayanıklılığı), panel ve simge çıktısı,
// 8 dilde metin bütünlüğü ve App entegrasyonunun (etkinlik çubuğu, panel, menü, komut paleti) kayma koruması.
// Çalıştırma: node scripts/tests/mcp-sidebar.test.cjs
const { appSource } = require('./_app-src.cjs');
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

const srv = (o = {}) => ({ id: 'user:a', name: 'a', source: 'user', transport: 'stdio', target: 'x', state: 'stopped', error: '', attempt: 0, disabled: false, trusted: true, tools: [], resources: [], templates: [], prompts: [], oauth: false, signedIn: false, sampling: false, elicitation: false, canSubscribe: false, allowPrivate: false, sse: false, info: null, ...o });
const tool = (n) => ({ name: n, description: n });

(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const M = await vite.ssrLoadModule('/src/services/mcpSummary.ts');

    // ---- özet / rozet
    ok(M.summarize([]).level === 'none' && M.badge(M.summarize([])) === null, 'özet: sunucu yoksa rozet yok');
    const sOk = M.summarize([srv({ id: 'a', state: 'ready', tools: [tool('x'), tool('y')] }), srv({ id: 'b', state: 'stopped' })]);
    ok(sOk.total === 2 && sOk.running === 1 && sOk.tools === 2 && sOk.level === 'ok' && sOk.attention === 0, 'özet: çalışan ve araç sayısı', JSON.stringify(sOk));
    ok(M.badge(sOk).text === '1' && M.badge(sOk).level === 'ok', 'rozet: ilgi yoksa çalışan sayısı (yeşil)');
    const sWarn = M.summarize([srv({ state: 'ready' }), srv({ id: 'b', state: 'auth' }), srv({ id: 'c', trusted: false })]);
    ok(sWarn.level === 'warn' && sWarn.attention === 2 && M.badge(sWarn).text === '2', 'özet: giriş bekleyen ve güvensiz sunucu ilgi ister (sarı)', JSON.stringify(sWarn));
    const sErr = M.summarize([srv({ state: 'ready' }), srv({ id: 'b', state: 'error' }), srv({ id: 'c', state: 'auth' })]);
    ok(sErr.level === 'error' && sErr.attention === 2, 'özet: hata kırmızıya baskındır');
    const sDis = M.summarize([srv({ disabled: true, state: 'error', trusted: false }), srv({ id: 'b', disabled: true, state: 'ready', tools: [tool('x')] })]);
    ok(sDis.level === 'none' && sDis.attention === 0 && sDis.running === 0 && sDis.total === 2, 'özet: devre dışı sunucular ilgi istemez ve çalışıyor sayılmaz');
    ok(M.badge({ total: 200, running: 150, attention: 0, tools: 0, level: 'ok' }).text === '99+', 'rozet: 99 üstü "99+"');
    ok(M.summarize([srv({ state: 'starting' })]).level === 'none', 'özet: yalnız bağlanan sunucu rozet çıkarmaz');

    // ---- hızlı eylem
    const qa = (o) => M.quickAction(srv(o));
    ok(qa({ disabled: true }) === 'none', 'eylem: devre dışı → yok');
    ok(qa({ trusted: false }) === 'trust' && qa({ trusted: false, state: 'ready' }) === 'trust', 'eylem: güvensiz → güven (başlatmadan önce)');
    ok(qa({ state: 'auth' }) === 'login', 'eylem: giriş bekliyor → giriş');
    ok(qa({ state: 'ready' }) === 'stop' && qa({ state: 'starting' }) === 'stop', 'eylem: çalışan/bağlanan → durdur');
    ok(qa({ state: 'stopped' }) === 'start' && qa({ state: 'error' }) === 'start', 'eylem: durmuş/hatalı → başlat');

    // ---- dış depo
    const S = await vite.ssrLoadModule('/src/services/mcpStore.ts');
    global.window = {};
    ok(S.mcpAvailable() === false, 'depo: mcp API yoksa kullanılamaz (web)');
    S._resetMcpStore();
    let evCb = null;
    let listCalls = 0;
    let failList = false;
    global.window = { electronAPI: { mcp: { list: async () => { listCalls++; if (failList) throw new Error('kapalı'); return { servers: [srv({ id: 'x', name: 'x', state: 'ready' })], errors: [] }; }, onEvent: (cb) => { evCb = cb; return () => {}; } } } };
    ok(S.mcpAvailable() === true, 'depo: mcp API varsa kullanılabilir');
    let n1 = 0;
    const un1 = S.subscribeMcp(() => n1++);
    await new Promise((r) => setTimeout(r, 20));
    ok(listCalls === 1 && S.getMcpServers().length === 1 && n1 === 1, 'depo: ilk aboneliğe liste yüklenir ve bildirilir');
    const un2 = S.subscribeMcp(() => {});
    ok(listCalls === 1, 'depo: ikinci abonelik yeniden yüklemez (tek abonelik)');
    const snap = S.getMcpServers();
    ok(S.getMcpServers() === snap, 'depo: anlık görüntü değişmedikçe aynı referans (gereksiz çizim yok)');
    evCb({ type: 'state', servers: [srv({ id: 'x' }), srv({ id: 'y' })] });
    ok(S.getMcpServers().length === 2 && n1 === 2 && S.getMcpServers() !== snap, 'depo: durum olayı listeyi yeniler');
    evCb({ type: 'give-up', id: 'x', error: 'e' });
    evCb({ type: 'approval', id: '1' });
    ok(n1 === 2, 'depo: ilgisiz olaylar bildirim yapmaz');
    failList = true;
    await S.refreshMcp();
    ok(S.getMcpServers().length === 2, 'depo: liste okuma hatası mevcut durumu bozmaz ve fırlatmaz');
    un1(); un2();
    evCb({ type: 'state', servers: [] });
    ok(n1 === 2, 'depo: abonelik iptalinden sonra bildirim gelmez');

    // ---- sunucu tarafı çıktı: panel ve simge
    const R = require('react-dom/server');
    const React = require('react');
    const P = await vite.ssrLoadModule('/src/components/McpPanel.tsx');
    const A = await vite.ssrLoadModule('/src/components/McpActivity.tsx');
    const ce = React.createElement;
    const h = (C, p) => R.renderToString(ce(C, p));
    global.window = {};
    const web = h(P.McpPanel, { onOpenSettings() {} });
    ok(!/<ul/.test(web) && !/border-dashed/.test(web), 'panel: mcp API yokken (web) liste ve boş kart yok, yalnız bilgi metni');
    global.window = { electronAPI: { mcp: { list: async () => ({ servers: [], errors: [] }), onEvent: () => () => {} } } };
    S._resetMcpStore();
    const empty = h(P.McpPanel, { onOpenSettings() {} });
    ok(/border-dashed/.test(empty) && !/<ul/.test(empty), 'panel: boş durumda "sunucu ekle" kartı');
    S._setMcpServers([srv({ id: 'u:a', name: 'alfa', state: 'ready', tools: [tool('t1')] }), srv({ id: 'u:b', name: 'beta', trusted: false }), srv({ id: 'u:c', name: 'gama', state: 'error', error: 'bozuk' }), srv({ id: 'u:d', name: 'delta', disabled: true })]);
    const full = h(P.McpPanel, { onOpenSettings() {} });
    ok((full.match(/<li/g) || []).length === 4, 'panel: her sunucu bir satır');
    ok(/aria-label="alfa"/.test(full) && /aria-label="beta"/.test(full) && /aria-expanded="false"/.test(full), 'panel: satırlar erişilebilir ad ve açık/kapalı durumu taşır');
    ok(/data-state="ready"/.test(full) && /data-state="error"/.test(full) && /data-state="stopped"/.test(full), 'panel: durum noktaları (hazır/hata/durmuş-devre dışı)');
    ok(/1\/4/.test(full) && /role="status"/.test(full), 'panel: özet satırı (çalışan/toplam) duyurulur');
    ok(/text-rose-300/.test(full), 'panel: hata varken uyarı kırmızı');
    const buttons = (full.match(/<button[^>]*aria-label="[^"]*: (alfa|beta|gama|delta)"/g) || []).length;
    ok(buttons === 3, 'panel: hızlı eylem düğmesi devre dışı sunucuda yok (3 / 4)', String(buttons));
    ok(!/role="alert"/.test(full), 'panel: başlangıçta hata iletisi yok');
    const icon = h(A.McpActivityIcon, { label: 'MCP' });
    ok(/<svg/.test(icon) && /bg-rose-500/.test(icon) && />2</.test(icon), 'simge: hata baskınken kırmızı rozet ve ilgi bekleyen sayısı', icon.slice(0, 300));
    S._setMcpServers([srv({ state: 'ready' })]);
    ok(/bg-emerald-500/.test(h(A.McpActivityIcon, { label: 'MCP' })), 'simge: yalnız çalışan varsa yeşil rozet');
    S._setMcpServers([]);
    const none = h(A.McpActivityIcon, { label: 'MCP' });
    ok(!/min-w-4/.test(none) && /sr-only/.test(none), 'simge: sunucu yokken rozet yok, ekran okuyucu etiketi var');

    // ---- 8 dil bütünlüğü
    const T = await vite.ssrLoadModule('/src/i18n/uiTextMcp.ts');
    const LANGS = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];
    const keys = Object.keys(T.MCP_TEXT).filter((k) => /^mcpPanel/.test(k));
    ok(keys.length >= 8, 'metin: panel anahtarları tanımlı', String(keys.length));
    const holes = [];
    for (const k of keys) {
      const d = T.MCP_TEXT[k];
      for (const l of LANGS) if (!d[l] || !String(d[l]).trim()) holes.push(`${k}.${l}`);
      const ph = (l) => (String(d[l]).match(/\{\w+\}/g) || []).sort().join(',');
      for (const l of LANGS) if (ph(l) !== ph('tr')) holes.push(`${k}.${l} yer tutucu`);
    }
    ok(holes.length === 0, 'metin: 8 dilin hepsi dolu ve yer tutucular tutarlı', holes.join(' '));
    const act = fs.readFileSync(path.join(root, 'src/i18n/uiText.ts'), 'utf8');
    ok(/actMcp: \{\s*tr: "[^"]+", en: "[^"]+", de: "[^"]+", ru: "[^"]+", ar: "[^"]+", es: "[^"]+", fr: "[^"]+", az: "[^"]+"/.test(act), 'metin: actMcp 8 dilde (açılışta gerekir, ana sözlükte)');

    // ---- App entegrasyonu kayma koruması
    const app = appSource() + fs.readFileSync(path.join(root, 'src/services/appMenus.ts'), 'utf8') + fs.readFileSync(path.join(root, 'src/services/panelLayout.ts'), 'utf8') + fs.readFileSync(path.join(root, 'src/services/usePanelState.ts'), 'utf8') + fs.readFileSync(path.join(root, 'src/components/ActivityBar.tsx'), 'utf8'); // etkinlik çubuğu ActivityBar.tsx'e taşındı (22.12.2026); menü/palet appMenus.ts'e (15.12.2026), sekme türü ve karar mantığı panelLayout.ts'e taşındı (18.12.2026)
    ok((app.match(/'debug' \| 'mcp'/g) || []).length === 1 && /useState<SidebarTab>\('files'\)/.test(app), 'App: kenar çubuğu sekme türü tek yerde (SidebarTab) tanımlı, "mcp" içerir ve durum onu kullanır');
    ok(/(pickSidebar|onPick)\('mcp'\)/.test(app) && /McpActivityIcon/.test(app) && /activeSidebarTab === 'mcp'/.test(app), 'App: etkinlik çubuğu düğmesi ve panel dalı var');
    ok(/L\.pickSidebarForce\('mcp'\)/.test(app) && /id: 'mcp'/.test(app), 'App: Görünüm menüsü ve komut paleti girdisi var');
    const usage = fs.readFileSync(path.join(root, 'src/services/useUsageTracking.ts'), 'utf8'); // App.tsx'ten ayrıldı (14.12.2026)
    ok(/activeSidebarTab !== 'mcp'/.test(usage), 'useUsageTracking: "mcp" izinli analitik olayı olmadığı için sayılmaz');
    const analytics = fs.readFileSync(path.join(root, 'electron/app/analytics.cjs'), 'utf8');
    ok(!/panel_mcp/.test(analytics), 'analitik: izinli olay listesi değişmedi (KVKK kapsamı genişlemedi)');
  } finally {
    delete global.window;
    await vite.close();
  }
  console.log(fails ? `\n${fails} test BAŞARISIZ` : '\nTüm MCP kenar çubuğu testleri geçti');
})().catch((e) => { console.error(e); process.exitCode = 1; });
