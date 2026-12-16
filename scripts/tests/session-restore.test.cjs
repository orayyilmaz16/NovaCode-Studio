// Oturum geri yükleme testi: useSessionPersistence (App.tsx'ten taşınan kanca) gerçek koduyla çalışır.
// React kancaları küçük bir taklitle değiştirilir (useState/useRef/useEffect), böylece restoreSession/persistSession/dismissRestore
// arayüz açmadan sınanır. Gerçek .ts dosyaları Vite SSR yükleyicisiyle yüklenir (services.test.cjs ile aynı yöntem).
// Çalıştırma: node scripts/tests/session-restore.test.cjs
const path = require('path');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m, `beklenen ${JSON.stringify(b)}, gelen ${JSON.stringify(a)}`);

const REACT_STUB = `
  export const useState = (v) => { let s = typeof v === 'function' ? v() : v; return [s, (n) => { s = typeof n === 'function' ? n(s) : n; }]; };
  export const useRef = (v) => ({ current: v });
  export const useEffect = () => {};
  export default { useState, useRef, useEffect };
`;

(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const reactStub = {
    name: 'react-stub',
    enforce: 'pre',
    resolveId: (id) => (id === 'react' ? '\0react-stub' : null),
    load: (id) => (id === '\0react-stub' ? REACT_STUB : null)
  };
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', plugins: [reactStub], ssr: { noExternal: ['react'] }, server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const store = new Map();
    const ls = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
    const disk = { '/r/a.ts': 'disk a', '/r/b.ts': 'disk b' }; // /r/gone.ts diskte yok
    const opened = [];
    globalThis.window = {
      localStorage: ls, setTimeout, clearTimeout, addEventListener() {}, removeEventListener() {},
      electronAPI: { openRecentFolder: async (p) => (p === '/r' ? { rootPath: '/r', rootName: 'r', tree: [] } : { error: 'yok' }), readFile: true }
    };

    const S = await vite.ssrLoadModule('/src/services/session.ts');
    const H = await vite.ssrLoadModule('/src/services/useSessionPersistence.ts');

    const mk = (over = {}) => {
      const st = { openFiles: [], active: undefined, landing: true, settings: true, split: 'ilk', loading: [], logs: [], applied: [], live: new Map(), untitled: { current: 0 } };
      const ctx = {
        activeFileId: null, currentRootName: 'r', currentRootPath: '/r', openFiles: [], liveTick: 0, split: null,
        remoteRef: { current: null }, rootPathRef: { current: '/r' }, openFilesRef: { current: [] }, splitRef: { current: null },
        liveContent: { current: st.live }, untitledCounter: st.untitled,
        addLog: (type, text) => st.logs.push([type, text]),
        applyWorkspace: (r) => st.applied.push(r.rootPath),
        readText: async (p) => (p in disk ? { ok: true, text: disk[p], error: '' } : { ok: false, text: '', error: 'ENOENT: no such file' }),
        setIsLoadingProject: (v) => st.loading.push(v),
        setOpenFiles: (fn) => { st.openFiles = typeof fn === 'function' ? fn(st.openFiles) : fn; },
        setSplitRaw: (v) => { st.split = v; },
        setActiveFileId: (v) => { st.active = v; },
        setShowLanding: (v) => { st.landing = v; },
        setShowSettings: (v) => { st.settings = v; },
        ...over
      };
      return { st, ctx, hook: H.useSessionPersistence(ctx) };
    };

    // Kaydet → yükle gidiş dönüşü
    const files = [
      { id: '/r/a.ts', name: 'a.ts', path: '/r/a.ts', type: 'file', language: 'typescript', content: 'disk a' },
      { id: '/r/b.ts', name: 'b.ts', path: '/r/b.ts', type: 'file', language: 'typescript', content: 'disk b', isModified: true },
      { id: '/r/gone.ts', name: 'gone.ts', path: '/r/gone.ts', type: 'file', language: 'typescript', content: 'x', isModified: true },
      { id: '/r/gone2.ts', name: 'gone2.ts', path: '/r/gone2.ts', type: 'file', language: 'typescript', content: 'y' },
      { id: 'untitled-1', name: 'Adsız-1', type: 'file', language: 'plaintext', content: 'not', isModified: true }
    ];
    const live = { '/r/b.ts': 'b değişti', '/r/gone.ts': 'gone taslak', 'untitled-1': 'adsız not' };
    // persistSession kancanın kendi ref'lerinden okur
    const w = mk({ activeFileId: '/r/b.ts', openFilesRef: { current: files }, liveContent: { current: new Map(Object.entries(live)) } });
    w.hook.persistSession(true);
    const saved = S.loadSession();
    ok(!!saved && S.isRestorable(saved), 'persistSession: oturum yazıldı ve geri yüklenebilir');
    eq(saved.tabs.map((t) => t.name), ['a.ts', 'b.ts', 'gone.ts', 'gone2.ts', 'Adsız-1'], 'persistSession: sekmeler sırayla saklandı');

    // Uzak oturum yazılmaz (yerel oturum ezilmesin)
    const before = JSON.stringify(S.loadSession());
    mk({ remoteRef: { current: { host: 'h' } }, openFilesRef: { current: [{ id: 'ssh://h/x', name: 'x', path: 'ssh://h/x', type: 'file', content: '1', isModified: true }] } }).hook.persistSession(true);
    eq(JSON.stringify(S.loadSession()), before, 'persistSession: uzak oturum yerel kaydı ezmez');

    // restoreSession
    const r = mk();
    await r.hook.restoreSession(saved);
    eq(r.st.applied, ['/r'], 'restoreSession: klasör yeniden açıldı (applyWorkspace)');
    eq(r.st.loading, [true, false], 'restoreSession: yükleniyor durumu açılıp kapandı');
    eq(r.st.openFiles.map((f) => f.name), ['a.ts', 'b.ts', 'gone.ts', 'Adsız-1'], 'restoreSession: diskte olmayan ve taslaksız sekme atlanır, taslaklı kalır');
    const byName = Object.fromEntries(r.st.openFiles.map((f) => [f.name, f]));
    ok(byName['a.ts'].content === 'disk a' && !byName['a.ts'].isModified, 'restoreSession: temiz sekme diskten okunur');
    ok(byName['b.ts'].isModified === true && r.st.live.get('/r/b.ts') === 'b değişti', 'restoreSession: değişmiş sekme taslağını canlı içeriğe koyar, işaretlenir');
    ok(byName['gone.ts'].missing === true && r.st.live.get('/r/gone.ts') === 'gone taslak', 'restoreSession: silinmiş dosyanın taslağı korunur, "missing" işaretlenir');
    ok(byName['Adsız-1'].isModified === true && /^untitled-/.test(byName['Adsız-1'].id) && r.st.untitled.current === 1, 'restoreSession: adsız sekme yeni kimlik alır, sayaç artar');
    eq(r.st.active, '/r/b.ts', 'restoreSession: etkin sekme geri gelir');
    ok(r.st.landing === false && r.st.settings === false, 'restoreSession: karşılama ve ayarlar kapanır');
    ok(r.st.split === null, 'restoreSession: bölünmüş düzen yoksa tek grup');

    // Aynı kimlikli sekme iki kez eklenmez
    r.st.openFiles = [{ id: '/r/a.ts', name: 'a.ts', type: 'file' }];
    await r.hook.restoreSession(saved);
    eq(r.st.openFiles.filter((f) => f.id === '/r/a.ts').length, 1, 'restoreSession: açık sekme kopyalanmaz');

    // Klasör açılamazsa hata günlüğe düşer, sekmeler yine de gelir
    const e = mk();
    await e.hook.restoreSession({ ...saved, root: '/yok' });
    ok(e.st.logs.length === 1 && e.st.logs[0][0] === 'error', 'restoreSession: klasör açılamazsa hata günlüğe yazılır');
    ok(e.st.openFiles.length > 0, 'restoreSession: klasör açılamasa da sekmeler geri gelir');

    // API yoksa (tarayıcı): yalnız taslaklı sekmeler gelir, dosya okunamaz
    const apiSaved = globalThis.window.electronAPI;
    globalThis.window.electronAPI = undefined;
    const br = mk();
    await br.hook.restoreSession(saved);
    eq(br.st.openFiles.map((f) => f.name), ['b.ts', 'gone.ts', 'Adsız-1'], 'restoreSession: tarayıcıda temiz sekmeler atlanır, taslaklılar kalır');
    globalThis.window.electronAPI = apiSaved;

    // Boş oturum: hiçbir şey açılmaz
    const em = mk();
    await em.hook.restoreSession({ ...saved, tabs: [] });
    ok(em.st.openFiles.length === 0 && em.st.landing === true, 'restoreSession: boş oturum karşılamayı kapatmaz');

    // dismissRestore oturumu siler
    mk().hook.dismissRestore();
    eq(S.loadSession(), null, 'dismissRestore: kayıtlı oturum silinir');
  } finally {
    await vite.close();
  }
  console.log(fails ? `${fails} test başarısız` : 'tüm testler geçti');
})().catch((e) => { console.error(e); process.exit(1); });
