// Fark editörü satır seçimi (kenar çubuğu), sayfalı satır listesi, ortak onay penceresi, çakışma çözücü arayüzü: jsdom'suz SSR + saf mantık + sahte Monaco/IPC.
// Çalıştırma: node scripts/tests/git-gutter.test.cjs
const fs = require('fs');
const path = require('path');

let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');

(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const store = new Map();
    globalThis.window = { localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) }, setTimeout, clearTimeout };
    globalThis.localStorage = globalThis.window.localStorage;
    const React = require('react');
    const { renderToStaticMarkup } = require('react-dom/server');
    const U = await vite.ssrLoadModule('/src/i18n/uiText.ts');
    U.setUiLang('tr');
    const t = U.t;
    const P = await vite.ssrLoadModule('/src/services/diffLinePick.ts');
    const G = await vite.ssrLoadModule('/src/services/diffGutter.ts');
    const A = await vite.ssrLoadModule('/src/services/diffHunksActions.ts');
    const M = await vite.ssrLoadModule('/src/services/conflictModel.ts');
    const DH = await vite.ssrLoadModule('/src/components/DiffHunks.tsx');
    const CR = await vite.ssrLoadModule('/src/components/ConflictResolver.tsx');
    const html = (el) => renderToStaticMarkup(el);

    // ---------- Saf eşleme ----------
    const hunks = [
      { oldStart: 2, oldLines: 2, newStart: 2, newLines: 3, removed: 2, added: 3 }, // r: orijinal 2,3  a: değişen 2,3,4
      { oldStart: 9, oldLines: 0, newStart: 10, newLines: 1, removed: 0, added: 1 }, // yalnız ekleme (değişen 10)
      { oldStart: 20, oldLines: 1, newStart: 19, newLines: 0, removed: 1, added: 0 } // yalnız silme (özgün 20)
    ];
    const map = P.buildPickMap(hunks);
    ok(map.order.length === 7 && map.added.size === 4 && map.removed.size === 3, 'buildPickMap: 7 satır (3 blok), eklenen/kaldırılan ayrı haritalarda');
    ok(P.targetAt(map, 'modified', 3).key === '0:a:1' && P.targetAt(map, 'original', 3).key === '0:r:1' && P.targetAt(map, 'modified', 10).key === '1:a:0' && P.targetAt(map, 'original', 20).key === '2:r:0', 'targetAt: değişen/özgün taraf satır numarası doğru hedefe gider');
    ok(P.targetAt(map, 'modified', 1) === undefined && P.targetAt(map, 'original', 4) === undefined && P.targetAt(map, 'modified', 19) === undefined, 'değişmemiş satır seçilemez');
    let s = P.toggleKey(new Set(), '0:a:1');
    ok(s.has('0:a:1') && !P.toggleKey(s, '0:a:1').has('0:a:1'), 'toggleKey aç/kapat (girdiyi değiştirmez)');
    const rg = P.addRange(new Set(), map.order, '0:r:1', '1:a:0');
    ok(rg.added === 5 && rg.picked.has('0:a:2') && rg.picked.has('0:r:1') && rg.picked.has('1:a:0') && !rg.picked.has('0:r:0'), 'addRange: çapa ile hedef arası dahil (sırayla)', [...rg.picked].join());
    const rg2 = P.addRange(new Set(['0:r:1']), map.order, null, '1:a:0');
    ok(rg2.added === 1 && rg2.picked.size === 2, 'addRange: çapa yoksa tek satır');
    ok(P.addRange(new Set(), map.order, 'x', 'y').added === 0, 'addRange: bilinmeyen anahtar → değişmez');
    const sel = P.toSelection(['1:a:0', '0:a:2', '0:a:0', '0:r:1', 'saçma', '0:r:0']);
    ok(JSON.stringify(sel) === JSON.stringify([{ h: 0, r: [0, 1], a: [0, 2] }, { h: 1, r: [], a: [0] }]), 'toSelection: blok başına sıralı, geçersiz anahtar yok sayılır', JSON.stringify(sel));
    const pr = P.pruneKeys(new Set(['0:a:2', '0:a:3', '5:r:0', '2:r:0']), hunks);
    ok(pr.size === 2 && pr.has('0:a:2') && pr.has('2:r:0'), 'pruneKeys: artık var olmayan blok/satır düşer');
    const big = P.buildPickMap([{ oldStart: 0, oldLines: 0, newStart: 1, newLines: 5000, removed: 0, added: 5000 }]);
    ok(big.order.length === 5000 && P.targetAt(big, 'modified', 4999).key === '0:a:4998', '5000 satırlık blok eşlenir (satır metni gerekmez)');
    const many = P.addRange(new Set(), big.order, '0:a:0', '0:a:4999');
    ok(many.picked.size === 5000, 'büyük blokta aralık seçimi');

    // ---------- Sahte Monaco: kenar çubuğu kancaları ----------
    const mkEditor = () => {
      const e = { decos: [], handlers: [], actions: [], pos: { lineNumber: 1 } };
      e.createDecorationsCollection = () => ({ set: (d) => { e.decos = d; }, clear: () => { e.decos = []; } });
      e.onMouseDown = (cb) => { e.handlers.push(cb); return { dispose: () => { e.handlers = e.handlers.filter((x) => x !== cb); } }; };
      e.addAction = (a) => { e.actions.push(a); return { dispose: () => { e.actions = e.actions.filter((x) => x !== a); } }; };
      e.getPosition = () => e.pos;
      return e;
    };
    const mod = mkEditor();
    const orig = mkEditor();
    const calls = [];
    const ctl = G.attachDiffGutter({ getModifiedEditor: () => mod, getOriginalEditor: () => orig }, { toggle: 'T', range: 'R', apply: 'A', clear: 'C' }, {
      onToggle: (tg, range) => calls.push(['toggle', tg.key, range]), onNoLine: () => calls.push(['none']), onApply: () => calls.push(['apply']), onClear: () => calls.push(['clear'])
    });
    ctl.render(map, new Set(['0:a:1']), 'ipucu');
    ok(mod.decos.length === 4 && orig.decos.length === 3, 'dekorasyon: değişen tarafta 4, özgün tarafta 3 satır kutusu');
    const dOn = mod.decos.find((d) => d.range.startLineNumber === 3);
    ok(/nova-pick-on/.test(dOn.options.glyphMarginClassName) && dOn.options.className === 'nova-pick-line' && !/nova-pick-on/.test(mod.decos.find((d) => d.range.startLineNumber === 2).options.glyphMarginClassName), 'seçili satır dolu kutu + satır vurgusu; diğerleri boş kutu');
    mod.handlers[0]({ target: { type: 2, position: { lineNumber: 3 } }, event: { shiftKey: false } });
    mod.handlers[0]({ target: { type: 2, position: { lineNumber: 4 } }, event: { shiftKey: true } });
    mod.handlers[0]({ target: { type: 6, position: { lineNumber: 3 } }, event: { shiftKey: false } }); // kenar çubuğu dışı
    mod.handlers[0]({ target: { type: 2, position: { lineNumber: 1 } }, event: { shiftKey: false } }); // değişmemiş satır
    orig.handlers[0]({ target: { type: 2, position: { lineNumber: 20 } }, event: { shiftKey: false } });
    ok(JSON.stringify(calls) === JSON.stringify([['toggle', '0:a:1', false], ['toggle', '0:a:2', true], ['toggle', '2:r:0', false]]), 'fare: yalnız kenar çubuğu + seçilebilir satır; Shift = aralık; sol tarafta kaldırılan satır', JSON.stringify(calls));
    const act = (e, id) => e.actions.find((a) => a.id === id);
    ok(mod.actions.length === 4 && orig.actions.length === 4, 'her iki editörde 4 klavye eylemi (seç, aralık, uygula, temizle)');
    ok(act(mod, 'nova.git.pick.modified').keybindings[0] === 10 && act(mod, 'nova.git.pickRange.modified').keybindings[0] === (1024 | 10) && act(mod, 'nova.git.pickApply.modified').keybindings[0] === (2048 | 3) && act(mod, 'nova.git.pickClear.modified').keybindings[0] === 9, 'tuşlar: Boşluk, Shift+Boşluk, Ctrl+Enter, Esc');
    calls.length = 0;
    mod.pos = { lineNumber: 4 }; act(mod, 'nova.git.pick.modified').run();
    mod.pos = { lineNumber: 1 }; act(mod, 'nova.git.pick.modified').run();
    mod.pos = { lineNumber: 2 }; act(mod, 'nova.git.pickRange.modified').run();
    act(mod, 'nova.git.pickApply.modified').run(); act(mod, 'nova.git.pickClear.modified').run();
    ok(JSON.stringify(calls) === JSON.stringify([['toggle', '0:a:2', false], ['none'], ['toggle', '0:a:0', true], ['apply'], ['clear']]), 'klavye: imleç satırı seç; değişmemiş satırda bildirim; aralık; uygula; temizle', JSON.stringify(calls));
    ctl.dispose();
    ok(mod.handlers.length === 0 && mod.actions.length === 0 && orig.actions.length === 0 && mod.decos.length === 0, 'dispose: olaylar, eylemler ve dekorasyonlar temizlenir');

    // ---------- Sahneleme istekleri (sahte IPC) ----------
    const sent = [];
    const api = {
      gitApplyLines: async (repo, o) => { sent.push(['lines', repo, o]); return o.path === 'stale.txt' ? { success: false, stdout: '', stderr: 'stale' } : o.path === '.env' ? { success: false, stdout: '', stderr: 'secret-file' } : { success: true, stdout: '', stderr: '', lines: 3, eol: o.path === 'crlf.txt' ? 'mismatch' : undefined }; },
      gitApplyHunks: async (repo, o) => { sent.push(['hunks', repo, o]); return o.path === 'x' ? { success: false, stdout: '', stderr: 'trust-required' } : { success: true, stdout: '', stderr: '' }; }
    };
    let r = await A.applyLinesRequest(api, '/r', { path: 'a.txt', mode: 'stage', stamp: 's'.repeat(64), selection: P.toSelection(['0:a:1', '1:a:0']), count: 2 });
    ok(r.ok && r.msg === t('glApplied').replace('{n}', '3') && sent[0][2].selection.length === 2 && sent[0][2].mode === 'stage' && sent[0][2].stamp.length === 64, 'applyLinesRequest: çok bloklu seçim tek istekte, damga ile');
    r = await A.applyLinesRequest(api, '/r', { path: 'crlf.txt', mode: 'stage', stamp: 's', selection: [{ h: 0, a: [0] }], count: 1 });
    ok(r.ok && r.msg.includes(t('gwEolMismatch')), 'satır sonu uyarısı iletiye eklenir');
    r = await A.applyLinesRequest(api, '/r', { path: 'stale.txt', mode: 'stage', stamp: 's', selection: [{ h: 0, a: [0] }], count: 1 });
    ok(!r.ok && r.msg === t('scmHunkStale'), 'eski damga → "liste eskidi" iletisi');
    r = await A.applyLinesRequest(api, '/r', { path: '.env', mode: 'stage', stamp: 's', selection: [{ h: 0, a: [0] }], count: 1 });
    ok(!r.ok && r.msg === t('gwSecretFile'), 'gizli dosya iletisi');
    r = await A.applyLinesRequest({ gitApplyLines: async () => { throw new Error('x'); } }, '/r', { path: 'a', mode: 'discard', stamp: 's', selection: [], count: 0 });
    ok(!r.ok && r.msg === t('glPatchFail'), 'IPC hatası yakalanır');
    r = await A.applyHunksRequest(api, '/r', { path: 'x', staged: false, indices: [0], stamp: 's' });
    ok(!r.ok && r.msg === t('scmHunkTrust'), 'applyHunksRequest: güvenilmeyen çalışma alanı iletisi');
    ok((await A.applyHunksRequest(api, '/r', { path: 'y', staged: true, indices: [0, 1], stamp: 's' })).ok, 'applyHunksRequest başarı');

    // ---------- DiffHunksView (SSR) ----------
    const h0 = (o) => ({ oldStart: 2, oldLines: 1, newStart: 2, newLines: 2, added: 2, removed: 1, preview: 'x', ...o });
    const baseProps = { res: { success: true, supported: true, kind: 'modify', stamp: 's'.repeat(64), hunks: [h0({ removedLines: ['eski'], addedLines: ['yeni1', 'yeni2'] })] }, staged: false, open: true, busy: null, msg: '', live: '', hasLinesApi: true, hasPagingApi: true, lineOpen: null, picked: new Set(), page: null, gutterPicked: new Set(), gutterEnabled: true, onToggleOpen() {}, onApply() {}, onOpenLines() {}, onFlip() {}, onSetPicked() {}, onApplyLines() {}, onApplyGutter() {}, onClearGutter() {}, onPage() {} };
    const view = (o) => html(React.createElement(DH.DiffHunksView, { ...baseProps, ...o }));
    ok(view({ res: null }) === '' && view({ res: { success: false } }) === '', 'view: yanıt yokken ya da hata varken hiçbir şey çizmez');
    ok(/data-gutter-live/.test(view({})) && (view({}).match(/data-gutter-live/g) || []).length === 1, 'tek duyuru bölgesi (data-gutter-live)');
    ok(/role="status"[^>]*class="sr-only"[^>]*data-gutter-live/.test(view({ live: 'Satır seçildi' })) && /Satır seçildi/.test(view({ live: 'Satır seçildi' })), 'duyuru bölgesi role=status, görünmez, metni taşır');
    ok(!/role="alert"/.test(view({ msg: 'x' })), 'role=alert kullanılmaz');
    ok(view({ res: { success: true, supported: false, reason: 'binary' } }).includes(t('scmHunksUnsupported')), 'desteklenmeyen dosya iletisi');
    const v1 = view({});
    ok(/aria-expanded="false"/.test(v1) && v1.includes(t('glExpandLines')), 'blok satırı: satır seçimi düğmesi aria-expanded');
    ok(!/ggtCount|ggtHint/.test(v1) && !v1.includes(t('ggtHint')), 'seçim yokken kenar çubuğu çubuğu görünmez');
    const v2 = view({ gutterPicked: new Set(['0:a:0', '0:a:1', '0:r:0']), live: 'x' });
    ok(/role="group"[^>]*aria-label="Fark editöründe seçilen satırlar"/.test(v2) && v2.includes('3 satır seçili') && v2.includes(t('ggtStage')) && v2.includes(t('ggtDiscard')) && v2.includes(t('ggtClear')) && v2.includes(t('ggtHint')), 'seçim varken: sayı, sahnele, geri al, temizle, klavye ipucu');
    const v3 = view({ gutterPicked: new Set(['0:a:0']), staged: true });
    ok(v3.includes(t('ggtUnstage')) && !v3.includes(t('ggtDiscard')), 'sahnelenmiş tarafta: sahneden çıkar, geri al yok');
    const v4 = view({ gutterPicked: new Set(['0:a:0']), res: { ...baseProps.res, kind: 'new' } });
    ok(!v4.includes(t('ggtDiscard')), 'yeni dosyada geri al sunulmaz');
    ok(view({ inline: true }).includes(t('ggtInlineNote')) && !view({ inline: false }).includes(t('ggtInlineNote')), 'satır içi görünümde kaldırılan satır notu');
    ok(!view({ gutterEnabled: false, gutterPicked: new Set(['0:a:0']) }).includes(t('ggtHint')), 'editör yoksa kenar çubuğu çubuğu yok');
    const v5 = view({ lineOpen: 0, picked: new Set(['a:1']) });
    ok((v5.match(/data-line=""/g) || []).length === 3 && /aria-expanded="true"/.test(v5) && v5.includes('checked=""'), 'satır listesi: 3 onay kutusu, seçili olan işaretli');
    ok(/aria-label="Eklenen satır: yeni1"/.test(v5) || v5.includes('yeni1'), 'onay kutusu satır metniyle adlandırılır');
    // Büyük blok: satır yok, sayfa var
    const bigRes = { ...baseProps.res, hunks: [h0({ oldLines: 300, newLines: 500, added: 500, removed: 300, removedLines: undefined, addedLines: undefined })] };
    const vb = view({ res: bigRes });
    ok(!/disabled=""[^>]*aria-expanded|aria-expanded[^>]*disabled=""/.test(vb), 'büyük blokta satır düğmesi sayfalama varken etkin');
    ok(/disabled=""/.test(view({ res: bigRes, hasPagingApi: false })), 'sayfalama API yoksa büyük blokta düğme kapalı');
    const page = { h: 0, offset: 100, total: 800, loading: false, error: false, items: [{ k: 'r', n: 100, text: 'kaldırılan-100' }, { k: 'a', n: 0, text: 'eklenen-0' }] };
    const vp = view({ res: bigRes, lineOpen: 0, page });
    ok(vp.includes('Sayfa 2 / 8') && vp.includes('kaldırılan-100') && vp.includes('eklenen-0') && vp.includes(t('ggtPrev')) && vp.includes(t('ggtNext')) && vp.includes(t('ggtSelPage')) && vp.includes(t('ggtBigHunk')), 'sayfalı panel: sayfa 2/8, satırlar, önceki/sonraki, sayfayı seç, açıklama');
    ok(/disabled=""[^>]*>Önceki sayfa|Önceki sayfa<\/button>/.test(vp) && !/Önceki sayfa<\/button><span[^>]*>[^<]*<\/span><button[^>]*disabled=""[^>]*>Sonraki/.test(vp), 'ilk sayfada "önceki" kapalı, ortada "sonraki" açık');
    const vlast = view({ res: bigRes, lineOpen: 0, page: { ...page, offset: 700 } });
    ok(/disabled=""[^>]*>Sonraki sayfa/.test(vlast), 'son sayfada "sonraki" kapalı');
    ok(view({ res: bigRes, lineOpen: 0, page: { ...page, error: true, items: [] } }).includes(t('ggtLoadFail')), 'sayfa yüklenemedi iletisi');
    ok(view({ res: bigRes, lineOpen: 0, page: { ...page, loading: true } }).includes('animate-spin'), 'yüklenirken dönen gösterge');

    // ---------- Kaynak denetimi ----------
    const dh = rd('src/components/DiffHunks.tsx');
    ok(!/window\.confirm/.test(dh) && /useConfirm\(\)/.test(dh) && /\{dialog\}/.test(dh), 'DiffHunks: window.confirm yok, ortak onay penceresi');
    ok(/confirm\(t\('glDiscardConfirm'\)[\s\S]{0,120}danger: true/.test(dh), 'geri al onayı tehlike kipinde');
    const gp = rd('src/components/GitPanel.tsx');
    ok(!/window\.confirm/.test(gp) && /useConfirm\(\)/.test(gp) && /\{dialog\}/.test(gp), 'GitPanel: window.confirm yok, ortak onay penceresi');
    ok(/keepConflicts: true/.test(gp) && /ConflictResolver/.test(gp) && /gcfOpen/.test(gp), 'GitPanel: çakışma çözücü ve keepConflicts bağlı');
    const ea = rd('src/components/EditorArea.tsx');
    ok(/diffEditor=\{diffEd\}/.test(ea) && /setDiffEd\(e\)/.test(ea) && /glyphMargin: !!activeFile\.diff\.source/.test(ea), 'EditorArea: fark editörü DiffHunks\'a verilir, kenar çubuğu açık');
    const css = rd('src/style.css');
    ok(/\.nova-pick-on::before/.test(css) && !/box-shadow[^;]*nova-pick/.test(css), 'kenar çubuğu kutusu CSS: tek vurgu, gölge yok');
    ok(!/transition:\s*[^;]*\d+m?s/.test(css.slice(css.indexOf('Fark editörü satır seçimi'))), 'yeni CSS\'te sabit ms geçişi yok');
    const pre = rd('electron-preload.cjs');
    for (const ch of ['git:hunkLines', 'git:conflictList', 'git:conflictRead', 'git:conflictResolve', 'git:conflictUndo', 'git:conflictContinue', 'git:conflictAbort']) ok(pre.includes(`'${ch}'`), `preload: ${ch}`);

    // ---------- Çakışma çözücü modeli ----------
    ok(M.emptyChoices(3).every((x) => x === null) && M.emptyChoices(-1).length === 0, 'emptyChoices');
    ok(M.unresolvedCount(['ours', null, 'both', null]) === 2, 'unresolvedCount');
    ok(JSON.stringify(M.setOne(['ours', null], 1, 'theirs')) === '["ours","theirs"]', 'setOne');
    ok(JSON.stringify(M.setAll([null, 'ours', null], 'base', [true, false, false])) === '["base","ours",null]', 'setAll base yalnız tabanı olan bloklarda');
    ok(JSON.stringify(M.setAll([null, null], 'both')) === '["both","both"]', 'setAll both');
    ok(M.errorKey('stale') === 'gcfStale' && M.errorKey('markers-left') === 'gcfMarkersStage' && M.errorKey('unsupported-action') === 'gcfWholeOnly' && M.errorKey('zzz') === 'gcfFail' && M.errorKey('conflicts') === 'gcfNeedAll', 'errorKey eşlemesi');
    ok(M.hasOperation('merge') && M.hasOperation('rebase') && !M.hasOperation('other') && !M.hasOperation(null), 'hasOperation: stash (other) için sürdür/iptal yok');
    ok(M.blockLevel('text') && !M.blockLevel('binary') && !M.blockLevel('secret') && !M.blockLevel('deleted-by-us') && !M.blockLevel('special'), 'blockLevel: yalnız düz metin');
    ok(JSON.stringify(M.progress({ files: [{}, {}], resolved: ['a'] })) === '{"done":1,"total":3}' && M.progress(null).total === 0, 'progress');
    for (const k of ['merge', 'cherry-pick', 'revert', 'rebase', 'other']) ok(t(M.OPERATION_KEY[k]) !== M.OPERATION_KEY[k], `işlem adı çözülür: ${k}`);
    for (const k of ['text', 'binary', 'deleted-by-us', 'deleted-by-them', 'special', 'secret']) ok(t(M.KIND_KEY[k]) !== M.KIND_KEY[k], `tür adı çözülür: ${k}`);

    // ---------- Çakışma çözücü bileşenleri (SSR) ----------
    const block = { line: 12, labelOurs: 'HEAD', labelTheirs: 'feat', ours: ['MAIN2'], theirs: ['FEAT2'], base: null, before: ['a1'], after: ['a3'], truncated: false };
    const bv = (o) => html(React.createElement(CR.ConflictBlockView, { block, index: 0, total: 2, choice: null, onChoose() {}, ...o }));
    let b = bv({});
    ok(/role="radiogroup"[^>]*aria-label="Blok 1 için seçim"/.test(b) && (b.match(/role="radio"/g) || []).length === 3 && (b.match(/aria-checked="false"/g) || []).length === 3, 'blok: radyo grubu, 3 seçenek (bizimki/onlarınki/ikisi), hiçbiri seçili değil');
    ok(b.includes('MAIN2') && b.includes('FEAT2') && b.includes('a1') && b.includes('a3') && b.includes('HEAD') && b.includes('feat') && b.includes('Blok 1 / 2 · satır 12'), 'blok: iki taraf, bağlam, etiketler, başlık');
    ok(/dir="ltr"/.test(b), 'kod her zaman soldan sağa');
    b = bv({ choice: 'theirs' });
    ok(/aria-checked="true"[^>]*data-choice="theirs"|data-choice="theirs"[^>]*aria-checked="true"/.test(b) && /border-indigo-500/.test(b), 'seçili seçenek aria-checked=true ve vurgulu');
    b = bv({ block: { ...block, base: ['ORTAK'] } });
    ok((b.match(/role="radio"/g) || []).length === 4 && b.includes('ORTAK') && b.includes(t('gcfBase')), 'ortak atası olan blokta 4. seçenek (Ortak ata)');
    ok(!/role="(status|alert)"/.test(b), 'blok görünümünde canlı bölge yok');
    const tw = html(React.createElement(CR.ThreeWayView, { three: { base: 'b1\nb2', ours: 'o1', theirs: 't1' } }));
    ok(tw.includes('b2') && tw.includes('o1') && tw.includes('t1') && tw.includes(t('gcfColBase')) && tw.includes(t('gcfColOurs')) && tw.includes(t('gcfColTheirs')) && /role="group"/.test(tw), 'üç yönlü: üç sütun, başlıklar');
    ok(html(React.createElement(CR.ThreeWayView, { three: { base: null, ours: null, theirs: null } })).includes(t('gcfThreeNA')), 'üç yönlü: içerik yoksa açıklama');
    const crSrc = rd('src/components/ConflictResolver.tsx');
    ok(/role="dialog"/.test(crSrc) && /aria-modal="true"/.test(crSrc) && /aria-labelledby="gcf-title"/.test(crSrc) && /useFocusTrap\(root, true/.test(crSrc), 'çözücü: dialog + aria-modal + başlık bağı + odak tuzağı');
    ok(!/role="alert"/.test(crSrc) && (crSrc.match(/role="status"/g) || []).length === 1, 'çözücü: tek canlı bölge (status), alert yok');
    ok(!/window\.confirm|dangerouslySetInnerHTML/.test(crSrc), 'çözücü: window.confirm ve HTML basma yok');

    // ---------- Metinler: 8 dilde, yer tutucular tutarlı ----------
    const langs = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];
    for (const [file, exp] of [['uiTextGitGutter', 'GGT_TEXT'], ['uiTextGitConflict', 'GCF_TEXT']]) {
      const mod2 = await vite.ssrLoadModule(`/src/i18n/${file}.ts`);
      const dict = mod2[exp];
      const keys = Object.keys(dict);
      let bad = [];
      for (const k of keys) {
        const ph = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
        for (const l of langs) {
          if (typeof dict[k][l] !== 'string' || !dict[k][l].trim()) bad.push(`${k}.${l} boş`);
          else if (ph(dict[k][l]) !== ph(dict[k].tr)) bad.push(`${k}.${l} yer tutucu uyuşmuyor`);
        }
      }
      ok(keys.length > 10 && bad.length === 0, `${file}: ${keys.length} anahtar x 8 dil dolu, yer tutucular aynı`, bad.slice(0, 5).join('; '));
    }
  } finally {
    await vite.close();
  }
  console.log(fails ? `\n${fails} başarısız` : '\nTümü geçti');
})();
