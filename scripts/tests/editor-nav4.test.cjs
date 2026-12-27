// Editör + gezgin dördüncü tur: değişen dosya gezintisi (izlenmeyen klasör, alt klasör öneki), sekme grubu klasör kapsamı + "mevcut sekmeleri kapat",
// tür süzgeci dışlama / "yalnız klasörler", "son N dakikada değişenler" önayarı, değişen gezinti kısayolları, snippet gizli değer uyarısı,
// büyük dosya salt okunur parça görünümü, tembel yükleme ve 8 dilli sözlük. Çalıştırma: node scripts/tests/editor-nav4.test.cjs
const { appSource } = require('./_app-src.cjs');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const LANGS = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];

(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    // ---- 1) Git yolları: alt klasör öneki ve izlenmeyen klasör
    const G = await vite.ssrLoadModule('/src/services/gitScope.ts');
    const N = await vite.ssrLoadModule('/src/services/changedNav.ts');
    ok(G.workspaceRel('paket/ui/a.ts', 'paket/ui/') === 'a.ts' && G.workspaceRel('paket/ui/x/b.ts', 'paket/ui') === 'x/b.ts', 'önek: depo köküne göreli yol çalışma klasörüne çevrilir');
    ok(G.workspaceRel('baska/a.ts', 'paket/ui/') === null && G.workspaceRel('PAKET/UI/a.ts', 'paket/ui/') === 'a.ts', 'önek: klasör dışı yol atlanır, büyük/küçük harf duyarsız');
    ok(G.workspaceRel('a.ts', '') === 'a.ts' && G.workspaceRel('a\\b.ts', undefined) === 'a/b.ts', 'önek yoksa yol aynen (ayraç düzeltilir)');
    const gs = { isRepo: true, prefix: 'paket/ui/', files: [
      { path: 'paket/ui/a.ts', index: ' ', worktree: 'M' }, { path: 'paket/ui/yeni/', untracked: true }, { path: 'paket/core/c.ts', index: 'M', worktree: ' ' },
      { path: 'paket/ui/silinen.ts', index: ' ', worktree: 'D' }, { path: 'README.md', untracked: true }] };
    ok(N.changedRelPaths(gs).join() === 'a.ts', 'değişenler: yalnız çalışma klasörü içindekiler, silinen ve klasör kaydı yok');
    ok(N.changedRelPaths(gs, true).join() === 'a.ts,yeni/', 'değişenler (arama): izlenmeyen klasör önekten arındırılmış dahil');
    ok(N.changedAbsPaths(gs, 'C:\\p\\ui').join() === 'C:\\p\\ui\\a.ts', 'mutlak yollar: kökün ayraç biçimi korunur');
    ok(N.untrackedDirAbs(gs, 'C:\\p\\ui').join() === 'C:\\p\\ui\\yeni' && N.untrackedDirAbs(gs, null).length === 0, 'izlenmeyen klasörler mutlak yol (sondaki ayraç yok)');
    const decor = G.buildGitDecor(gs, 'C:\\p\\ui');
    ok(decor['c:/p/ui/a.ts'] === 'M' && decor['c:/p/ui/yeni'] === 'U' && !Object.keys(decor).some((k) => /core|readme/.test(k)), 'gezgin işareti: dosya harfi, izlenmeyen klasör U, klasör dışı yok');
    ok(Object.keys(G.buildGitDecor(gs, 'C:\\p\\ui', false)).length === 0 && Object.keys(G.buildGitDecor({ isRepo: false, files: gs.files }, 'C:\\p')).length === 0, 'gezgin işareti: kapalıyken ya da depo değilse boş');
    const tree = [{ id: '1', name: 'a.ts', type: 'file', path: '/r/dir/a.ts' }, { id: '2', name: 'sub', type: 'folder', path: '/r/dir/sub', children: [{ id: '3', name: 'b.md', type: 'file', path: '/r/dir/sub/b.md' }, { id: '4', name: 'x.js', type: 'file', path: '/r/dir/sub/x.js', ignored: true }, { id: '5', name: 'nm', type: 'folder', path: '/r/dir/nm', ignored: true, children: [{ id: '6', name: 'z.js', type: 'file', path: '/r/dir/nm/z.js' }] }] }];
    ok(N.flattenFiles(tree).join() === '/r/dir/a.ts,/r/dir/sub/b.md', 'klasör düzleştirme: ignored dosya ve klasör atlanır');
    ok(N.flattenFiles(tree, 1).length === 1, 'klasör düzleştirme: üst sınır');
    const seen = [];
    const ex = await N.expandUntracked(['/r/dir', '/r/bad'], async (d) => { seen.push(d); if (d.endsWith('bad')) throw new Error('x'); return tree; });
    ok(ex.files.length === 2 && !ex.capped && seen.length === 2, 'klasör genişletme: hatalı klasör atlanır, diğerleri okunur');
    const many = Array.from({ length: 700 }, (_, i) => ({ id: `f${i}`, name: `f${i}.ts`, type: 'file', path: `/r/d/f${i}.ts` }));
    const ex2 = await N.expandUntracked(['/r/d', '/r/d2'], async () => many);
    ok(ex2.files.length === N.EXPAND_FILE_CAP && ex2.capped === true, 'klasör genişletme: 500 dosyada durur ve belirtir');
    ok(N.mergePaths(['/a/B.ts', '/a/c.ts'], ['/a/b.ts', '/a/d.ts']).join() === '/a/B.ts,/a/c.ts,/a/d.ts', 'birleştirme: ayraç/harf duyarsız tekilleştirir, sıralar');
    const CF = await vite.ssrLoadModule('/src/services/changedFilter.ts');
    const pr = CF.pruneToChanged([{ id: 'd', name: 'yeni', type: 'folder', path: '/r/yeni', lazy: true, children: [] }, { id: 'e', name: 'x.ts', type: 'file', path: '/r/x.ts' }], { '/r/yeni': 'U' });
    ok(pr.length === 1 && pr[0].name === 'yeni', 'yalnız değişenler: izlenmeyen klasör içeriğiyle kalır');
    // git gerçekten alt klasör önekini "alt/klasör/" biçiminde veriyor mu (ana süreç bu çıktıya güveniyor)
    let gitOk = true; let prefix = '';
    try {
      const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-pref-'));
      execFileSync('git', ['init', '-q'], { cwd: tmp });
      fs.mkdirSync(path.join(tmp, 'a', 'b'), { recursive: true });
      prefix = execFileSync('git', ['rev-parse', '--show-prefix'], { cwd: path.join(tmp, 'a', 'b') }).toString().trim();
      fs.rmSync(tmp, { recursive: true, force: true });
    } catch { gitOk = false; }
    if (gitOk) ok(prefix === 'a/b/', 'git rev-parse --show-prefix: "a/b/" biçimi');
    const gsrc = rd('electron/git/git.cjs');
    ok(/'rev-parse', '--show-prefix'/.test(gsrc) && /prefix: prefixRes\.success/.test(gsrc), 'ana süreç: git:status önek döndürür');
    ok(/buildGitDecor/.test(appSource()) && /expandUntracked/.test(rd('src/components/EditorNavHost.tsx')), 'App gezgin işaretini, gezinti klasör genişletmeyi kullanır');

    // ---- 2) Sekme grupları: klasör kapsamı + mevcut sekmeleri kapat
    const T = await vite.ssrLoadModule('/src/services/tabSets.ts');
    const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) }; };
    const st = mem();
    ok(T.saveSet(st, 'G', ['C:/p1/a.ts'], undefined, 1, 'C:/p1').ok && T.saveSet(st, 'G', ['C:/p2/b.ts'], undefined, 2, 'C:/p2').ok && T.saveSet(st, 'G', ['C:/x/c.ts'], undefined, 3, null).ok, 'kapsam: aynı ad farklı klasör/kapsamsız ayrı kayıttır');
    ok(T.loadSets(st).length === 3, 'kapsam: üç kayıt korunur (üzerine yazılmaz)');
    const r2 = T.saveSet(st, 'g', ['C:/p1/z.ts'], undefined, 4, 'c:\\p1\\');
    ok(r2.ok && r2.replaced === true && r2.sets.length === 3, 'kapsam: aynı klasör (ayraç/harf duyarsız) aynı adı günceller');
    const v1 = T.visibleSets(T.loadSets(st), 'C:/p1');
    ok(v1.shown.length === 2 && v1.hidden === 1 && v1.shown.every((s) => !s.root || T.normRoot(s.root) === 'c:/p1'), 'görünürlük: bu klasörün + kapsamsız gruplar, başkasınınkiler gizli (sayılır)');
    ok(T.visibleSets(T.loadSets(st), null).shown.length === 1 && T.visibleSets(T.loadSets(st), null).hidden === 2, 'görünürlük: klasör açık değilken yalnız kapsamsız gruplar');
    ok(T.deleteSet(st, 'G', 'C:/p2').length === 2 && T.loadSets(st).some((s) => !s.root) && T.loadSets(st).some((s) => T.normRoot(s.root) === 'c:/p1'), 'silme: yalnız o klasörün grubu gider');
    ok(T.deleteSet(st, 'g').length === 0, 'silme: kapsam verilmezse aynı adlı hepsi gider (eski davranış)');
    const bad = T.sanitizeSets([{ name: 'a', paths: ['/x'], root: 5 }, { name: 'a', paths: ['/x'], root: '/r' }, { name: 'a', paths: ['/x'], root: '/r' }]);
    ok(bad.length === 2 && !('root' in bad[0]) && bad[1].root === '/r', 'bozuk kayıt: geçersiz root atılır, aynı ad+kapsam tekilleşir');
    const log = [];
    const deps = (extra) => ({ existing: async (p) => new Set(p), open: (p) => log.push('open:' + p), wait: async () => {}, root: 'C:/p', ...extra });
    const set = { name: 'g', paths: ['C:/p/a.ts', 'C:/p/b.ts', 'C:/yok/c.ts'], active: 'C:/p/a.ts', at: 0 };
    let r = await T.restoreSet(set, deps({}));
    ok(r.opened === 2 && r.missing === 1 && !r.cancelled && log.join() === 'open:C:/p/b.ts,open:C:/p/a.ts', 'geri yükle: varsayılan mevcut sekmelere dokunmaz, etkin sona');
    log.length = 0; let keepArg = null;
    r = await T.restoreSet(set, deps({ closeOthers: async (k) => { keepArg = k; log.push('close'); return true; } }));
    ok(log[0] === 'close' && keepArg.join() === 'C:/p/a.ts,C:/p/b.ts' && r.opened === 2, 'geri yükle: önce grup dışını kapatır, korunacaklar yalnız bulunanlar');
    log.length = 0;
    r = await T.restoreSet(set, deps({ closeOthers: async () => false }));
    ok(r.cancelled === true && r.opened === 0 && log.length === 0, 'geri yükle: kirli sekme onayında vazgeçilirse hiçbir şey açılmaz/kapanmaz');
    log.length = 0; let called = false;
    r = await T.restoreSet({ ...set, paths: ['C:/yok/c.ts'] }, deps({ closeOthers: async () => { called = true; return true; } }));
    ok(!called && r.opened === 0, 'geri yükle: açılacak dosya yoksa "hepsini kapat" çalışmaz (veri kaybı yok)');
    const app = appSource();
    ok(/const closeExcept = async \(keep/.test(app) && /confirmDirty\(drop\.filter\(\(f\) => f\.isModified && !f\.diff\)\)/.test(app) && /closeTabs=\{closeExcept\}/.test(app), 'App: grup dışı kapatma kirli sekmeyi Kaydet/Kaydetme/İptal ile sorar');
    const dlg = rd('src/components/TabSetsDialog.tsx');
    ok(/saveSet\(store\(\), name, paths, activePath, Date\.now\(\), folderOnly \? rootPath : null\)/.test(dlg) && /closeOthers: closeOld && closeTabs/.test(dlg) && /r\.cancelled/.test(dlg), 'pencere: "yalnız bu klasör" ve "sekmeleri kapat" seçenekleri bağlı, vazgeçme işlenir');

    // ---- 3) Tür süzgeci: dışlama ve yalnız klasörler
    const TF = await vite.ssrLoadModule('/src/services/treeFilter.ts');
    let p = TF.parseTreeFilter('-ext:map');
    ok(p.notExts.join() === 'map' && p.exts.length === 0 && p.active && !p.foldersOnly, 'süzgeç: -ext:map dışlar ve etkin');
    p = TF.parseTreeFilter('ext:ts -.map,x -ext:SPEC,test.ts auth');
    ok(p.exts.join() === 'ts' && p.notExts.join() === 'spec,test.ts' && p.text === 'auth' && TF.parseTreeFilter('-.map').notExts.join() === 'map', 'süzgeç: -.uzantı, büyük harf, virgüllü dışlama, ad parçası bir arada');
    ok(TF.parseTreeFilter('is:folder src').foldersOnly && TF.parseTreeFilter('is:folder src').text === 'src' && TF.parseTreeFilter('IS:DIRS').foldersOnly && !TF.parseTreeFilter('is:file').foldersOnly, 'süzgeç: is:folder/dir, "is:file" ad parçasıdır');
    ok(TF.parseTreeFilter('-').text === '-' && TF.parseTreeFilter('-foo').text === '-foo' && TF.parseTreeFilter('-ext:').active === false, 'süzgeç: yalın "-" ve "-foo" ad parçası, boş -ext: etkin değil');
    ok(TF.parseTreeFilter(Array.from({ length: 20 }, (_, i) => `-ext:e${i}`).join(' ')).notExts.length === 8, 'süzgeç: en çok 8 dışlama');
    ok(!TF.matchesExt('a.map', [], ['map']) && TF.matchesExt('a.ts', [], ['map']) && !TF.matchesExt('a.ts', ['ts'], ['ts']) && TF.matchesExt('a.ts', ['ts'], ['map']) && !TF.matchesExt('a.min.js.map', [], ['map']), 'süzgeç: dışlama istenen türle çakışırsa dışlama kazanır');
    const ft = rd('src/components/FileTree.tsx') + rd('src/components/fileTreeParts.tsx');
    ok(/pf\.foldersOnly \|\|/.test(ft) && /pf\.foldersOnly \? !!q/.test(ft) && /ednFilterHelp/.test(ft), 'gezgin: klasör modunda dosya yok, klasörler ad parçasına göre süzülür');

    // ---- 4) Son N dakikada değişenler
    const R = await vite.ssrLoadModule('/src/services/recentChanged.ts');
    const S = await vite.ssrLoadModule('/src/services/searchPresets.ts');
    ok(R.clampMinutes(15) === 15 && R.clampMinutes(7) === 60 && R.clampMinutes('5') === 60 && R.clampMinutes(NaN) === 60 && R.RECENT_MINUTES.join() === '5,15,60,240,1440', 'süre: yalnız seçilebilir değerler, bozuk değer 60');
    const now = 1_000_000_000_000;
    const stats = { '/r/new.ts': [now - 60_000, 5], '/r/old.ts': [now - 3 * 3600_000, 5], '/r/newer.ts': [now - 1000, 5], '/r/future.ts': [now + 30_000, 5], '/r/far.ts': [now + 3600_000, 5], '/r/nan.ts': [NaN, 1] };
    ok(R.pickRecent(stats, now, 5).join() === '/r/future.ts,/r/newer.ts,/r/new.ts', 'son 5 dk: en yeni önce, 1 dk saat farkı tolere, uzak gelecek/NaN dışarıda');
    ok(R.pickRecent(stats, now, 240).includes('/r/old.ts') && !R.pickRecent(stats, now, 60).includes('/r/old.ts') && R.pickRecent(undefined, now, 5).length === 0, 'süre aralığı sınırı çalışır, boş girdi güvenli');
    let statArg = null;
    const rdeps = { now: () => now, readDir: async () => tree, statMany: async (ps) => { statArg = ps; return { success: true, stats: { '/r/dir/a.ts': [now - 1000, 1], '/r/dir/sub/b.md': [now - 99 * 60_000, 1] } }; } };
    const fr = await R.findRecent('/r', 60, rdeps);
    ok(fr.ok && fr.rel.join() === 'dir/a.ts' && fr.scanned === 2 && !fr.capped && statArg.join() === '/r/dir/a.ts,/r/dir/sub/b.md', 'findRecent: ağaç bir kez taranır, tek statMany, kök göreli sonuç');
    const big = Array.from({ length: R.RECENT_SCAN_CAP + 10 }, (_, i) => ({ id: `${i}`, name: `f${i}`, type: 'file', path: `/r/f${i}` }));
    let nStat = 0;
    const fb = await R.findRecent('/r', 60, { now: () => now, readDir: async () => big, statMany: async (ps) => { nStat = ps.length; return { success: true, stats: {} }; } });
    ok(fb.ok && fb.capped === true && fb.scanned === R.RECENT_SCAN_CAP && nStat === R.RECENT_SCAN_CAP, 'findRecent: 5000 dosyada durur, statMany üst sınırını aşmaz, belirtir');
    ok((await R.findRecent('/r', 60, { ...rdeps, readDir: async () => { throw new Error('x'); } })).ok === false && (await R.findRecent('/r', 60, { ...rdeps, statMany: async () => ({ success: false }) })).ok === false, 'findRecent: okuma/stat hatası ok:false');
    ok((await R.findRecent('/r', 60, { ...rdeps, readDir: async () => [] })).rel.length === 0, 'findRecent: boş klasör');
    ok(S.presetSource('recent', { openPaths: [], root: '/r', changedRel: [], recentRel: ['a.ts', 'b/c.ts'] }).join() === 'a.ts,b/c.ts' && S.presetSource('recent', { openPaths: [], root: '/r', changedRel: [] }).length === 0, 'önayar kaynağı: recent');
    ok(R.RECENT_SCAN_CAP === 5000 && /paths\.length > 5000/.test(rd('electron/workspace/fs-ipc.cjs')), 'tarama sınırı fs:statMany üst sınırıyla aynı');
    const sp = rd('src/components/SearchPanel.tsx');
    ok(/\['recent', 'ednSrRecent', !rootPath\]/.test(sp) && /findRecent\(rootPath, recentMin/.test(sp) && /clampMinutes\(Number\(e\.target\.value\)\)/.test(sp) && /recentSeq/.test(sp), 'arama paneli: önayar, süre seçici, eski yanıt koruması bağlı');
    ok(!/role="alert"/.test(sp.slice(sp.indexOf("preset === 'recent'"))) , 'arama paneli: yeni bölgelerde role=alert yok');

    // ---- 5) Kısayollar
    const K = await vite.ssrLoadModule('/src/services/keybindings.ts');
    const base = K.resolveBindings({});
    ok(base.changedNext === 'Ctrl+Alt+PageDown' && base.changedPrev === 'Ctrl+Alt+PageUp', 'kısayol: varsayılan Ctrl+Alt+PageDown/PageUp');
    ok(Object.keys(K.findConflicts(base)).length === 0 && K.checkAssignable('Ctrl+Alt+PageDown').ok && K.normalizeCombo('ctrl+alt+pagedown') === 'Ctrl+Alt+PageDown', 'kısayol: çakışma yok, atanabilir, normalleşir');
    ok(K.commandForEvent({ key: 'PageDown', code: 'PageDown', ctrlKey: true, altKey: true }, base, 'app') === 'changedNext' && K.commandForEvent({ key: 'PageUp', code: 'PageUp', ctrlKey: true, altKey: true }, base, 'app') === 'changedPrev', 'kısayol: tuş olayı komuta çözülür');
    const as = K.assign({}, 'changedNext', 'Ctrl+Alt+K');
    ok(as.ok === true && K.assign({}, 'changedNext', 'Ctrl+S').ok === false && K.assign({}, 'changedNext', 'Ctrl+S').conflicts.join() === 'save', 'kısayol: çakışma denetimi (Ctrl+S kayda ait), serbest tuş atanır');
    ok(K.assign({}, 'changedPrev', null).ok && K.resolveBindings(K.assign({}, 'changedPrev', null).overrides).changedPrev === null, 'kısayol: kaldırılabilir');
    const SH = await vite.ssrLoadModule('/src/services/shortcutSheet.ts');
    ok(SH.GROUP_OF.changedNext === 'nav' && SH.GROUP_OF.changedPrev === 'nav', 'hızlı başvuru: değişen gezinti "gezinme" grubunda');
    ok(/case 'changedNext': case 'changedPrev'/.test(rd('src/services/shortcutHandler.ts')) && /CHANGED_NAV_EVENT/.test(rd('src/services/shortcutHandler.ts')), 'işleyici: kısayol gezinti olayını gönderir');
    ok(/changedNext/.test(rd('src/components/KeybindingsEditor.tsx')) === false && /COMMANDS/.test(rd('src/components/KeybindingsEditor.tsx')), 'kısayol düzenleyicisi komut kataloğundan okur (elle liste yok)');

    // ---- 6) Snippet gizli değer uyarısı
    const SIO = await vite.ssrLoadModule('/src/services/snippetsIo.ts');
    ok(SIO.exportNeedsConfirm(true, false) === true && SIO.exportNeedsConfirm(true, true) === false && SIO.exportNeedsConfirm(false, false) === false, 'dışa aktar: iz varsa ilk tıklamada uyarı, ikincide izin; iz yoksa onay yok');
    const SS = await vite.ssrLoadModule('/src/services/secretScan.ts');
    ok(SS.hasSecret(JSON.stringify({ A: { body: ['api', 'key'].join('_') + ' = ' + 'abcdefgh'.repeat(2) } })) && !SS.hasSecret('{"Log":{"prefix":"clg","body":["console.log($1);"]}}'), 'gizli değer taraması: anahtar atamasını yakalar, normal parçayı değil');
    const ed = rd('src/components/SnippetsEditor.tsx');
    ok(/exportNeedsConfirm\(secret, armed\)/.test(ed) && /hasSecret\(r\.text\)/.test(ed) && /ednSnSecret/.test(ed), 'editör: dışa ve içe aktarmada uyarır');
    ok(!/role="alert"/.test(ed), 'editör: uyarı canlı bölge değil (role=alert yok)');

    // ---- 7) Büyük dosya
    const L = await vite.ssrLoadModule('/src/services/largeFile.ts');
    ok(L.LARGE_FILE_BYTES === 5 * 1024 * 1024 && /MAX_OPEN_BYTES = 5 \* 1024 \* 1024/.test(rd('electron/workspace/fs-ipc.cjs')), 'eşik: ana süreç dosya sınırıyla aynı (5 MB)');
    ok(L.formatBytes(0) === '0 B' && L.formatBytes(1536) === '1.5 KB' && L.formatBytes(5 * 1024 * 1024) === '5 MB' && L.formatBytes(-1) === '0 B' && L.formatBytes(NaN) === '0 B', 'biçim: bayt');
    ok(L.jumpTarget(1000, 50).offset === 500 && L.jumpTarget(1000, 50).skipPartial && L.jumpTarget(1000, 0).skipPartial === false && L.jumpTarget(1000, 999).offset === 999 && L.jumpTarget(1000, -5).offset === 0 && L.jumpTarget(1000, NaN).offset === 0 && L.jumpTarget(0, 50).offset === 0, 'atlama: yüzde sınırlanır, 0 hizalama istemez');
    ok(L.endTarget(1000).offset === 0 && !L.endTarget(1000).skipPartial && L.endTarget(1_000_000).offset === 1_000_000 - L.LARGE_CHUNK && L.endTarget(1_000_000).skipPartial, 'son parça konumu');
    ok(L.prevTarget([], 0) === null && L.prevTarget([10, 20], 30).offset === 20 && L.prevTarget([10, 20], 30).stack.join() === '10' && L.prevTarget([], 500000).offset === 500000 - L.LARGE_CHUNK && L.prevTarget([], 500000).skipPartial && L.prevTarget([], 1000).offset === 0 && !L.prevTarget([], 1000).skipPartial, 'önceki parça: yığın, yoksa bir parça geri (satır başına hizalı)');
    ok(L.percentAt(50, 100) === 50 && L.percentAt(1, 0) === 100 && L.percentAt(200, 100) === 100, 'yüzde');
    ok(L.wantsLargeView('large', false) && !L.wantsLargeView('large', true) && !L.wantsLargeView('binary', false) && !L.wantsLargeView(undefined, false), 'yalnız yerel ve "büyük" nedeniyle açılır; ikili/uzak/hata açılmaz');
    // parça okuyucu: gerçek dosya
    const C = require(path.join(root, 'electron/workspace/chunk-read.cjs'));
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-chunk-'));
    const f1 = path.join(dir, 'a.txt');
    const lines = Array.from({ length: 4000 }, (_, i) => `satır ${i} çğüşöı€ ${'x'.repeat(i % 40)}`);
    const body = lines.join('\n') + '\n';
    fs.writeFileSync(f1, body);
    const size = fs.statSync(f1).size;
    let off = 0; let acc = ''; let pages = 0; let gap = false;
    while (off < size && pages < 1000) { const r = await C.readChunk(f1, off, 8192); if (!r.success || r.end <= off || r.start !== off) { gap = true; break; } acc += r.text; off = r.end; pages++; }
    ok(!gap && acc === body && pages > 5, `parça okuma: ileri sayfalama dosyayı eksiksiz ve satır sınırında verir (${pages} parça)`);
    const tail = await C.readChunk(f1, size - 5000, 5000, { skipPartial: true });
    ok(tail.success && tail.end === size && /^satır \d+ /.test(tail.text) && body.endsWith(tail.text), 'parça okuma: sona atlama satır başına hizalı, dosya sonunda biter');
    const mid = await C.readChunk(f1, Math.floor(size / 2), 4096, { skipPartial: true });
    ok(mid.success && /^satır \d+ /.test(mid.text) && Buffer.from(body).subarray(mid.start, mid.end).toString('utf8') === mid.text && mid.text.endsWith('\n'), 'parça okuma: ortaya atlama satır başına hizalı, bayt konumları tutarlı');
    const back = await C.readChunk(f1, mid.start - 4096, 4096, { skipPartial: true });
    ok(back.success && back.end === mid.start, 'parça okuma: önceki parça tam olarak mevcut parçanın başında biter');
    ok((await C.readChunk(f1, size + 100, 4096)).text === '' && (await C.readChunk(f1, -50, 99999999)).start === 0 && (await C.readChunk(f1, 'x', 'y')).success === true, 'parça okuma: konum/uzunluk sınırlanır');
    ok((await C.readChunk(f1, 0, 99999999)).end - 0 <= C.MAX_CHUNK, 'parça okuma: en çok 256 KB');
    const f2 = path.join(dir, 'tek-satir.txt');
    fs.writeFileSync(f2, 'ç'.repeat(300000)); // satır sonu yok, 2 baytlık karakterler
    const one = await C.readChunk(f2, 0, 65535);
    ok(one.success && Buffer.from(one.text, 'utf8').length === one.end - one.start && !one.text.includes('\uFFFD'), 'parça okuma: satır sonu yoksa UTF-8 karakterini bölmez');
    const one2 = await C.readChunk(f2, one.end + 1, 65535, { skipPartial: true });
    ok(one2.success && !one2.text.includes('\uFFFD'), 'parça okuma: dev satırın ortasından başlamak karakteri bozmaz');
    const f3 = path.join(dir, 'bin.dat');
    fs.writeFileSync(f3, Buffer.from([65, 66, 0, 67, 68]));
    ok((await C.readChunk(f3, 0, 1024)).error === 'binary-file', 'parça okuma: ikili dosya reddedilir');
    const f4 = path.join(dir, 'bom.txt');
    fs.writeFileSync(f4, Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from('merhaba\n')]));
    ok((await C.readChunk(f4, 0, 1024)).text === 'merhaba\n', 'parça okuma: BOM atılır');
    ok((await C.readChunk(dir, 0, 1024)).error === 'not-file', 'parça okuma: klasör okunmaz');
    fs.rmSync(dir, { recursive: true, force: true });
    const fsipc = rd('electron/workspace/fs-ipc.cjs');
    const block = fsipc.slice(fsipc.indexOf("ipcMain.handle('fs:readChunk'"), fsipc.indexOf("ipcMain.handle('fs:readChunk'") + 900);
    ok(/typeof filePath !== 'string'/.test(block) && /isRemote\(filePath\)/.test(block) && /withinWorkspace\(filePath\)/.test(block) && /approvedFiles\.has/.test(block) && /readChunk\(filePath, Number\(offset\), Number\(length\)/.test(block), 'IPC: tür denetimi, uzak ret, yol doğrulaması (çalışma klasörü ya da onaylı dosya), sayısal girdi');
    ok(/readChunk: \(filePath, offset, length, opts\) => ipcRenderer\.invoke\('fs:readChunk'/.test(rd('electron-preload.cjs')) && /readChunk: \(filePath: string/.test(rd('src/types.ts')) && /largeView\?: boolean/.test(rd('src/types.ts')), 'köprü: preload ve tipler');
    ok(!/writeFile|createFile|deleteItem/.test(rd('src/components/LargeFileView.tsx')) && !/writeFile|appendFile|createWriteStream/.test(rd('electron/workspace/chunk-read.cjs')), 'büyük dosya görünümünde ve okuyucuda yazma yolu yok');
    ok(/if \(file\.largeView\) return true;/.test(rd('src/services/useSaveFile.ts')), 'kaydetme: büyük dosya görünümü asla yazılmaz (boş içerik diski ezmesin)');
    ok(/wantsLargeView\(r\.reason, !!remoteRef\.current\)/.test(app) && /largeView: true/.test(app), 'App: ≥5 MB yerel dosya büyük dosya görünümüyle açılır');
    const ea = rd('src/components/EditorArea.tsx');
    ok(/activeFile\?\.largeView && activeFile\.path/.test(ea) && /const LargeFileView = lazy\(/.test(ea), 'EditorArea: büyük dosya görünümü tembel yüklenir');
    const lv = rd('src/components/LargeFileView.tsx');
    ok(/aria-readonly="true"/.test(lv) && /aria-live="polite"/.test(lv) && !/role="status"|role="alert"/.test(lv) && /tabIndex=\{0\}/.test(lv) && /ednLfInfo/.test(lv) && /dir="ltr"/.test(lv), 'erişilebilirlik: salt okunur odaklanabilir bölge, canlı bölge role olmadan, düzen LTR');
    const SV = rd('src/services/appHelpers.ts');
    ok(/reason: r\.error === 'file-too-large' \? 'large'/.test(SV), 'okuma sonucu "large" nedenini hâlâ verir');

    // ---- 8) Tembel yükleme (açılış paketi)
    ok(!/^import \{ (NotebookView|DbView|DiffHunks) \}/m.test(ea) && /const NotebookView = lazy\(/.test(ea) && /const DbView = lazy\(/.test(ea) && /const DiffHunks = lazy\(/.test(ea), 'açılış: not defteri, SQLite ve diff parçaları görünümü tembel yüklenir');
    ok(/<Suspense fallback=\{null\}><DbView /.test(ea) && /<Suspense fallback=\{null\}><NotebookView /.test(ea) && /<Suspense fallback=\{null\}>\s*<DiffHunks/.test(ea), 'açılış: tembel bileşenler Suspense içinde');

    // ---- 9) Sözlük
    const D = await vite.ssrLoadModule('/src/i18n/uiTextEdNav.ts');
    const keys = Object.keys(D.EDN_TEXT);
    ok(keys.length >= 25 && keys.every((k) => k.startsWith('edn')), `sözlük: ${keys.length} anahtar, "edn" önekli`);
    const hold = (s) => (s.match(/\{[a-z]\}/g) || []).sort().join('');
    for (const k of keys) {
      const d = D.EDN_TEXT[k];
      ok(LANGS.every((l) => typeof d[l] === 'string' && d[l].trim().length > 0) && LANGS.every((l) => hold(d[l]) === hold(d.tr)), `${k}: 8 dil dolu, yer tutucular aynı`);
    }
    const U = await vite.ssrLoadModule('/src/i18n/uiText.ts');
    U.setUiLang('tr');
    ok(U.t('ednTsCloseOld').includes('sekmeleri kapat') && U.t('ednLfTitle').includes('Büyük dosya'), 'sözlük: t() ile okunur');
    U.setUiLang('en');
    ok(/Close tabs/.test(U.t('ednTsCloseOld')), 'sözlük: dil değişince güncel');
    U.setUiLang('tr');
  } finally {
    await vite.close();
  }
  console.log(fails ? `\n${fails} denetim BAŞARISIZ` : '\neditor-nav4 testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
