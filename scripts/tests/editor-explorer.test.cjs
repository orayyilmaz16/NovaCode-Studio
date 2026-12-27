// Editör + gezgin üçüncü tur: gezgin tür süzgeci, sekme grupları, "Kaydedilmedi" işaretinin geri alınca kalkması, girinti çevirme geri alma,
// arama kapsam önayarları, kalıcı "yalnız değişenler" ayarı ve değişen dosyalar gezintisi.
// Çalıştırma: node scripts/tests/editor-explorer.test.cjs
const { appSource } = require('./_app-src.cjs');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const LANGS = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];

(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    // ---- 1) Gezgin tür süzgeci
    const TF = await vite.ssrLoadModule('/src/services/treeFilter.ts');
    const p1 = TF.parseTreeFilter('ext:ts auth');
    ok(p1.exts.join() === 'ts' && p1.text === 'auth' && p1.active, 'süzgeç: ext:ts + ad parçası');
    ok(TF.parseTreeFilter('ext:TS,tsx , .md').exts.join() === 'ts,tsx' || TF.parseTreeFilter('ext:TS,tsx .md').exts.join() === 'ts,tsx,md', 'süzgeç: virgüllü ext, büyük harf küçülür, .md eklenir');
    ok(TF.parseTreeFilter('.md').exts.join() === 'md' && TF.parseTreeFilter('.md').text === '', 'süzgeç: ".md" dosya türüdür');
    ok(TF.parseTreeFilter('ext:').active === false && TF.parseTreeFilter('   ').active === false && TF.parseTreeFilter('ext:*.ts').exts.join() === 'ts', 'süzgeç: boş ext etkin değil, "*." soyulur');
    ok(TF.parseTreeFilter('src/a.b').text === 'src/a.b' && TF.parseTreeFilter('src/a.b').exts.length === 0, 'süzgeç: yol benzeri metin tür sayılmaz');
    ok(TF.parseTreeFilter(Array.from({ length: 20 }, (_, i) => `ext:e${i}`).join(' ')).exts.length === 8, 'süzgeç: en çok 8 tür');
    ok(TF.matchesExt('A.TS', ['ts']) && !TF.matchesExt('a.tsx', ['ts']) && TF.matchesExt('x.test.ts', ['test.ts']) && TF.matchesExt('.gitignore', ['gitignore']) && TF.matchesExt('x', []), 'süzgeç: ada göre tür eşleşmesi (çok noktalı ve nokta-dosya dahil)');
    const ft = rd('src/components/FileTree.tsx') + rd('src/components/fileTreeParts.tsx');
    ok(/parseTreeFilter\(filter\)/.test(ft) && /matchesExt\(it\.name, pf\.exts, pf\.notExts\)/.test(ft) && /eeFilterPh/.test(ft) && /ednFilterHelp/.test(ft), 'gezgin: filtre kutusu tür süzgecini kullanır, ipucu var');

    // ---- 3) Kaydedilmedi işareti
    const D = await vite.ssrLoadModule('/src/services/dirtyState.ts');
    const file = (extra) => ({ id: 'a', name: 'a.ts', path: 'C:/r/a.ts', type: 'file', content: 'saved', isModified: true, ...(extra || {}) });
    ok(D.isCleanAgain(file(), 'saved') && !D.isCleanAgain(file(), 'saved ') && !D.isCleanAgain(file(), 'saved\r\n'), 'kirli: yalnız birebir aynı içerik temiz sayılır (satır sonu farkı temiz değil)');
    ok(!D.isCleanAgain(file({ path: undefined }), 'saved') && !D.isCleanAgain(file({ externalChange: true }), 'saved') && !D.isCleanAgain(file({ missing: true }), 'saved') && !D.isCleanAgain(file({ diff: {} }), 'saved') && !D.isCleanAgain(file({ content: undefined }), ''), 'kirli: adsız/diskle çakışan/silinmiş/fark/içeriksiz sekmeye dokunulmaz');
    const mk = (f) => { const ref = { current: [f] }; let state = [f]; return { ref, setOpen: (fn) => { state = fn(state); }, get state() { return state; } }; };
    let h = mk(file());
    ok(D.settleDirty(h.ref, h.setOpen, 'a', 'saved') === true && h.ref.current[0].isModified === false && h.state[0].isModified === false, 'kirli: kayıtlı içeriğe dönünce bayrak ref ve durumda kalkar');
    h = mk(file());
    ok(D.settleDirty(h.ref, h.setOpen, 'a', 'edited') === false && h.ref.current[0].isModified === true, 'kirli: farklı içerikte dokunulmaz');
    h = mk(file({ isModified: false }));
    ok(D.settleDirty(h.ref, h.setOpen, 'a', 'saved') === true && h.ref.current[0].isModified === false, 'kirli: zaten temizse yeniden kirli işaretlenmez');
    ok(D.settleDirty(h.ref, h.setOpen, 'yok', 'x') === false, 'kirli: bilinmeyen sekme');
    const app = appSource();
    ok(/settleDirty\(openFilesRef, setOpenFiles, id, newContent\)\) markDirty\(id\)/.test(app), 'App: içerik bildirimi önce settleDirty, olmazsa markDirty');
    const sv = rd('src/services/useSaveFile.ts');
    ok(/isModified: typedMeanwhile/.test(sv), 'kaydetme yolu: yazma sürerken yazıldıysa kirli kalır (değişmedi)');

    // ---- 4) Girinti çevirme + geri alma
    const U = await vite.ssrLoadModule('/src/services/indentUndo.ts');
    // Sahte model: alternatif sürüm kimliği + olay; undo/redo sürümü ve olayı elle tetikler (Monaco: kimlik olaydan ÖNCE güncellenir)
    const fake = (opts) => { let v = 1; const ls = []; const o = { ...opts }; return {
      m: { getOptions: () => ({ ...o }), updateOptions: (x) => Object.assign(o, x), getAlternativeVersionId: () => v, onDidChangeContent: (cb) => { ls.push(cb); return { dispose() {} }; } },
      edit: () => { v++; ls.forEach((f) => f()); }, goto: (n) => { v = n; ls.forEach((f) => f()); }, o };
    };
    let fk = fake({ insertSpaces: true, tabSize: 4 });
    await U.trackIndentConversion(fk.m, () => { fk.edit(); fk.o.insertSpaces = false; }); // Monaco: metni çevirir, sonra seçeneği değiştirir
    ok(fk.o.insertSpaces === false, 'girinti: çevirme sonrası seçenek yeni değerde');
    fk.goto(1);
    ok(fk.o.insertSpaces === true && fk.o.tabSize === 4, 'girinti: geri alınca seçenek eski haline döner (Ctrl+S sessiz yeniden çevirmez)');
    fk.goto(2);
    ok(fk.o.insertSpaces === false, 'girinti: yinelenince yeni değere döner');
    fk = fake({ insertSpaces: true, tabSize: 4 });
    await U.trackIndentConversion(fk.m, () => { fk.o.insertSpaces = false; }); // metin değişmedi
    fk.goto(1); fk.goto(5);
    ok(fk.o.insertSpaces === false, 'girinti: metin değişmediyse izleme kurulmaz, kullanıcının seçimi korunur');
    fk = fake({ insertSpaces: true, tabSize: 2 });
    await U.trackIndentConversion(fk.m, async () => { fk.edit(); await Promise.resolve(); fk.o.insertSpaces = false; fk.o.tabSize = 8; });
    fk.goto(7); ok(fk.o.insertSpaces === false && fk.o.tabSize === 8, 'girinti: kimlik çevirme ya da başka düzenlemeye ait değilse seçeneğe dokunulmaz');
    fk.goto(1); ok(fk.o.insertSpaces === true && fk.o.tabSize === 2, 'girinti: tabSize da geri gelir; eylem eşzamansız olsa da');
    const br = rd('src/services/editorBridge.ts');
    ok(/trackIndentConversion\(m as unknown as IndentModel/.test(br) && /getAlternativeVersionId/.test(br), 'editorBridge: convertIndent izlemeyi kullanır');

    // ---- 2) Sekme grupları
    const T = await vite.ssrLoadModule('/src/services/tabSets.ts');
    const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), raw: m }; };
    let st = mem();
    let r = T.saveSet(st, '  Hata   ayıklama ', ['C:/r/a.ts', 'C:/r/b.ts', 'C:/r/a.ts'], 'C:/r/b.ts', 5);
    ok(r.ok && r.sets.length === 1 && r.sets[0].name === 'Hata ayıklama' && r.sets[0].paths.length === 2 && r.sets[0].active === 'C:/r/b.ts' && !r.replaced, 'gruplar: kaydet (ad kırpılır, yollar tekilleşir, etkin korunur)');
    r = T.saveSet(st, 'HATA AYIKLAMA', ['C:/r/c.ts']);
    ok(r.ok && r.replaced && r.sets.length === 1 && r.sets[0].paths.join() === 'C:/r/c.ts', 'gruplar: aynı ad (büyük/küçük harf duyarsız) üzerine yazar');
    ok(!T.saveSet(st, '', ['C:/r/a.ts']).ok && T.saveSet(st, '', ['x']).reason === 'name' && T.saveSet(st, 'x', []).reason === 'empty', 'gruplar: ad ve dosya zorunlu');
    ok(T.loadSets(st).length === 1 && JSON.stringify([...st.raw.values()]).includes('c.ts'), 'gruplar: depodan geri okunur');
    ok(T.deleteSet(st, 'hata ayıklama').length === 0 && T.loadSets(st).length === 0, 'gruplar: tek tek sil');
    for (let i = 0; i < T.MAX_SETS; i++) T.saveSet(st, 'g' + i, ['C:/r/' + i]);
    ok(T.saveSet(st, 'yeni', ['C:/r/x']).reason === 'full' && T.saveSet(st, 'G3', ['C:/r/y']).ok, 'gruplar: sınır dolunca yeni ad reddedilir, mevcut ad güncellenir');
    T.forgetAllSets(st);
    ok(st.getItem(T.TAB_SETS_KEY) === null && T.loadSets(st).length === 0, 'gruplar: tümünü unut anahtarı siler');
    ok(T.loadSets({ getItem: () => '{bozuk', setItem() {}, removeItem() {} }).length === 0 && T.loadSets(null).length === 0 && T.saveSet(null, 'a', ['x']).reason === 'storage', 'gruplar: bozuk/yok depo çökertmez');
    const dirty = T.sanitizeSets([{ name: 'a', paths: ['x', 5, '', 'y\0z'] }, { name: 'a', paths: ['q'] }, { name: '', paths: ['q'] }, { name: 'b', paths: [] }, null, 'x', { name: 'c', paths: Array.from({ length: 80 }, (_, i) => 'p' + i), active: 'zzz' }]);
    ok(dirty.length === 2 && dirty[0].paths.join() === 'x' && dirty[1].paths.length === T.MAX_PATHS && dirty[1].active === undefined, 'gruplar: bozuk kayıtlar ayıklanır, sınırlar uygulanır');
    ok(T.isUnderRoot('C:\\R\\src\\a.ts', 'c:/r') && !T.isUnderRoot('C:/rx/a.ts', 'C:/r') && !T.isUnderRoot('C:/r', 'C:/r') && !T.isUnderRoot('C:/r/a', null), 'gruplar: kök içi denetimi (ayraç/harf duyarsız, kardeş klasör değil)');
    ok(T.pathsToSave([{ path: 'C:/r/a.ts' }, { path: 'C:/r/b.ts', diff: {} }, { path: 'D:/out/c.ts' }, {}], 'C:/r').join() === 'C:/r/a.ts', 'gruplar: fark, adsız ve kök dışı sekmeler kaydedilmez');
    const opened = [];
    const rs = await T.restoreSet({ name: 'g', paths: ['C:/r/a.ts', 'C:/r/gone.ts', 'C:/r/b.ts', 'D:/out/c.ts'], active: 'C:/r/a.ts', at: 0 }, {
      root: 'C:/r', wait: async () => {}, open: (p) => opened.push(p), existing: async (ps) => new Set(ps.filter((p) => !p.includes('gone'))),
    });
    ok(rs.opened === 2 && rs.missing === 2 && opened.join() === 'C:/r/b.ts,C:/r/a.ts', 'gruplar: geri yükle yok olan/kök dışı dosyayı atlar, etkin sekmeyi sona bırakır');
    const op2 = [];
    const rs2 = await T.restoreSet({ name: 'g', paths: ['C:/r/a.ts'], at: 0 }, { root: 'C:/r', wait: async () => {}, open: (p) => op2.push(p), existing: async () => null });
    ok(rs2.opened === 1 && op2.length === 1, 'gruplar: varlık denetlenemezse (null) hepsi denenir');
    const dlg = rd('src/components/TabSetsDialog.tsx');
    ok(/role="dialog"/.test(dlg) && /aria-modal="true"/.test(dlg) && /useFocusTrap/.test(dlg) && /data-autofocus/.test(dlg) && /htmlFor="tabset-name"/.test(dlg) && !/role="alert"/.test(dlg), 'pencere: erişilebilir (dialog, modal, odak tuzağı, etiketli alan), role=alert yok');
    ok(/aria-label=\{fill\(t\('eeTsDelete'\)/.test(dlg) && /aria-label=\{fill\(t\('eeTsRestore'\)/.test(dlg), 'pencere: satır düğmeleri adlı');
    ok(!/role="alert"|role="status"/.test(rd('src/components/EditorNavHost.tsx')) && /aria-hidden="true"/.test(rd('src/components/EditorNavHost.tsx')), 'ana bilgi kutusu canlı bölge değil (duyuru announcer ile)');
    ok(!/fetch\(|sendBeacon|XMLHttpRequest|electronAPI\.(track|analytics)/.test(rd('src/services/tabSets.ts') + dlg), 'KVKK: sekme grupları ağa/analitiğe gitmez');
    ok(/localStorage/.test(dlg) && !/localStorage/.test(rd('src/services/tabSets.ts').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')), 'KVKK: depo yalnız pencerede localStorage, servis saf');
    const ec = rd('src/services/editorToolCommands.ts');
    ok(/TAB_SETS_EVENT/.test(ec) && /CHANGED_NAV_EVENT/.test(ec) && /eeNextChanged/.test(ec) && /eePrevChanged/.test(ec), 'palet: sekme grupları ve değişen dosya gezinti komutları var');
    ok(/EditorNavHost/.test(app) && /<EditorNavHost openFiles/.test(app), 'App: EditorNavHost bağlı');
    // pencereyi gerçek React ile çiz (SSR): Türkçe etiketler, boş durum
    globalThis.window = { localStorage: mem(), addEventListener() {}, removeEventListener() {} };
    globalThis.localStorage = globalThis.window.localStorage;
    const Ui = await vite.ssrLoadModule('/src/i18n/uiText.ts');
    Ui.setUiLang('tr');
    await vite.ssrLoadModule('/src/i18n/uiTextEdExplorer.ts');
    const React = require('react');
    const { renderToStaticMarkup } = require('react-dom/server');
    const Dlg = await vite.ssrLoadModule('/src/components/TabSetsDialog.tsx');
    const html = renderToStaticMarkup(React.createElement(Dlg.default, { openFiles: [], rootPath: 'C:/r', onClose() {}, onMessage() {} }));
    ok(/Sekme grupları/.test(html) && /Kayıtlı grup yok/.test(html) && /Açık sekmeleri kaydet/.test(html) && /<label[^>]*for="tabset-name"/.test(html), 'pencere çizimi: başlık, boş durum, kaydet düğmesi, etiket (tr)');
    ok(/disabled=""[^>]*>Tümünü unut/.test(html), 'pencere çizimi: grup yokken "Tümünü unut" kapalı');

    // ---- 6) Değişen dosyalar gezintisi + kalıcı ayar
    const N = await vite.ssrLoadModule('/src/services/changedNav.ts');
    const gs = { isRepo: true, files: [
      { path: 'src/b.ts', index: '', worktree: 'M' }, { path: 'src/a.ts', index: 'A', worktree: '' }, { path: 'old.ts', index: '', worktree: 'D' },
      { path: 'newdir/', index: '', worktree: 'U', untracked: true }, { path: 'README.md', index: '', worktree: 'M' }, { path: 'staged-del.ts', index: 'D', worktree: '' },
    ] };
    ok(N.changedRelPaths(gs).join() === 'README.md,src/a.ts,src/b.ts', 'değişenler: silinen ve klasör kayıtları dosya listesine girmez, sıralı');
    ok(N.changedRelPaths(gs, true).join() === 'newdir/,README.md,src/a.ts,src/b.ts', 'değişenler: arama için izlenmeyen klasör de dahil');
    ok(N.changedRelPaths({ isRepo: false, files: gs.files }).length === 0 && N.changedRelPaths(null).length === 0, 'değişenler: depo değilse boş');
    const abs = N.changedAbsPaths(gs, 'C:\\proj\\');
    ok(abs[1] === 'C:\\proj\\src\\a.ts' && N.changedAbsPaths(gs, '/p')[1] === '/p/src/a.ts' && N.changedAbsPaths(gs, null).length === 0, 'değişenler: mutlak yol kökün ayraç biçimini korur');
    const L = ['/p/README.md', '/p/src/a.ts', '/p/src/b.ts'];
    ok(N.stepChanged(L, '/p/src/a.ts', 'next').path === '/p/src/b.ts' && N.stepChanged(L, '/p/src/b.ts', 'next').path === '/p/README.md', 'gezinti: sonraki, sonda başa sarar');
    ok(N.stepChanged(L, '/p/README.md', 'prev').path === '/p/src/b.ts' && N.stepChanged(L, '/P/SRC/B.TS', 'prev').index === 1, 'gezinti: önceki, başta sona sarar; yol harf duyarsız');
    ok(N.stepChanged(L, null, 'next').index === 0 && N.stepChanged(L, null, 'prev').index === 2 && N.stepChanged([], '/x', 'next') === null, 'gezinti: etkin dosya yoksa uçtan başlar, liste boşsa null');
    ok(N.stepChanged(L, '/p/src/aa.ts', 'next').path === '/p/src/b.ts' && N.stepChanged(L, '/p/src/aa.ts', 'prev').path === '/p/src/a.ts', 'gezinti: listede olmayan etkin dosyanın alfabetik komşusuna gider');
    const sch = JSON.parse(rd('src/services/settingsSchema.json'));
    const ent = sch.settings ? sch.settings.find((s) => s.id === 'treeChangedOnly') : (Array.isArray(sch) ? sch : Object.values(sch).find(Array.isArray) || []).find((s) => s.id === 'treeChangedOnly');
    ok(ent && ent.type === 'toggle' && ent.default === false && ent.category === 'files' && ent.desc === true, 'ayar: treeChangedOnly şemada (varsayılan kapalı, Dosyalar)');
    ok(/useSettingValue\('treeChangedOnly'\) === true/.test(ft) && /set\('treeChangedOnly', !changedOnly\)/.test(ft) && !/setChangedOnly/.test(ft), 'gezgin: yalnız değişenler görünümü kalıcı ayara bağlı');
    ok(/changedOnly && gitOn && gitRepo !== false/.test(ft) && /gitRepo=\{gitStatus\.isRepo\}/.test(app), 'gezgin: depo değilse kalıcı ayar ağacı boşaltmaz');
    const EE = await vite.ssrLoadModule('/src/i18n/uiTextEdExplorer.ts');
    ok(Ui.t('set_treeChangedOnly') !== 'set_treeChangedOnly' && Ui.t('setDesc_treeChangedOnly') !== 'setDesc_treeChangedOnly', 'ayar: etiket ve açıklama metni var');
    ok(!/role="alert"/.test(rd('src/components/EditorNavHost.tsx')), 'EditorNavHost: canlı bölgeye role=alert verilmez');

    // ---- 5) Arama önayarları
    const P = await vite.ssrLoadModule('/src/services/searchPresets.ts');
    const G = require(path.join(root, 'electron/workspace/search-glob.cjs'));
    ok(P.PRESET_MAX === G.MAX_PATTERNS, 'önayar: üst sınır ana süreç desen sınırıyla aynı');
    ok(P.relUnderRoot('C:\\Proj\\src\\a.ts', 'c:/proj') === 'src/a.ts' && P.relUnderRoot('C:/projx/a', 'C:/proj') === null && P.relUnderRoot('C:/proj', 'C:/proj') === null, 'önayar: kök göreli yol (kardeş klasör değil)');
    const plan = P.presetInclude(['README.md', 'src/a.ts', 'newdir/', 'a,b.ts', 'x{y}.ts', '.gitignore', 'src/a.ts']);
    ok(plan.include === './README.md,src/a.ts,newdir/**,./.gitignore' && plan.count === 4 && plan.skipped === 2 && !plan.capped, 'önayar: kökteki dosya "./ad", klasör "dir/**", özel karakterli ad atlanır, yinelenen tekilleşir', plan.include);
    const big = P.presetInclude(Array.from({ length: 150 }, (_, i) => `d/f${i}.ts`));
    ok(big.count === P.PRESET_MAX && big.capped, 'önayar: üst sınırda kesilir ve bildirilir');
    const f = G.makeScopeFilter(plan.include, '');
    ok(f('README.md') && !f('docs/README.md') && f('src/a.ts') && !f('lib/src/a.ts') && f('newdir/x/y.txt') && f('.gitignore') && !f('sub/.gitignore'), 'önayar: ana süreç süzgeci yalnız tam olarak o dosyaları eşler (kökteki dosya her derinlikte değil)');
    ok(!G.makeScopeFilter(P.NO_MATCH_INCLUDE, '')('README.md') && !G.makeScopeFilter(P.NO_MATCH_INCLUDE, '')('a/b.ts'), 'önayar: boş kaynak hiçbir dosyayla eşleşmez (tüm projeyi aramaz)');
    ok(JSON.stringify(G.parseGlobList('./docs/, ./a/b.ts, ./x.ts')) === '["docs/","a/b.ts","./x.ts"]', 'glob: bölülü "./" soyulur (eski davranış), tek ad "./" ile köke bağlanır');
    ok(P.changedAvailability({ isRepo: false, locked: true, files: [] }) === 'locked' && P.changedAvailability({ isRepo: false }) === 'norepo' && P.changedAvailability({ isRepo: true, files: [] }) === 'none' && P.changedAvailability({ isRepo: true, files: [{ path: 'a' }] }) === 'ok' && P.changedAvailability(undefined) === 'norepo', 'önayar: Git ile değişenler kullanılabilirlik (oturum yok / depo değil / değişiklik yok / hazır)');
    ok(P.presetSource('open', { openPaths: ['C:/r/a.ts', 'D:/x.ts'], root: 'C:/r', changedRel: [] }).join() === 'a.ts' && P.presetSource('changed', { openPaths: [], root: 'C:/r', changedRel: ['z.ts'] }).join() === 'z.ts', 'önayar: kaynak seçimi');
    const sp = rd('src/components/SearchPanel.tsx');
    ok(/changedAvailability\(gitStatus\)/.test(sp) && /disabled=\{off && preset !== id\}/.test(sp) && /aria-pressed=\{preset === id\}/.test(sp) && /eeChangedLocked/.test(sp), 'arama paneli: önayar düğmeleri aria-pressed, oturum yoksa kapalı ve nedeni yazılı');
    ok(/openPaths=\{/.test(app) && /gitStatus=\{gitStatus\}/.test(app), 'App: arama paneline açık sekme yolları ve Git durumu verilir');
    ok(!/getGitStatus|electronAPI/.test(rd('src/services/searchPresets.ts') + rd('src/services/changedNav.ts')), 'önayar/gezinti servisleri IPC çağırmaz (kilide dokunulmaz)');

    // ---- 8 dil
    const keys = Object.keys(EE.EE_TEXT);
    ok(keys.length >= 35, `sözlük ${keys.length} anahtar`);
    for (const k of keys) {
      const miss = LANGS.filter((l) => typeof EE.EE_TEXT[k][l] !== 'string' || !EE.EE_TEXT[k][l].trim());
      ok(miss.length === 0, `${k}: 8 dil dolu`, miss.join());
      const ph = (s) => (String(s).match(/\{[a-z]\w*\}/g) || []).sort().join(',');
      ok(LANGS.every((l) => ph(EE.EE_TEXT[k][l]) === ph(EE.EE_TEXT[k].en)), `${k}: yer tutucular aynı`);
    }
  } finally { await vite.close(); }
  if (fails) { console.error(`${fails} denetim BAŞARISIZ`); process.exit(1); }
  console.log('Editör + gezgin üçüncü tur testleri geçti');
})();
