// Panel yerleşim kararları (src/services/panelLayout.ts): kenar çubuğu aç/kapat, Zen anlık görüntüsü, YZ düğmesi, sağ panel yerleşimi.
// Çalıştırma: node scripts/tests/panel-layout.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const ROOT = path.join(__dirname, '..', '..');
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

(async () => {
  const file = path.join(ROOT, 'src', 'services', 'panelLayout.ts');
  const { transformWithOxc } = await import('vite');
  const out = await transformWithOxc(fs.readFileSync(file, 'utf8'), file, { lang: 'ts' });
  const m = await import('data:text/javascript;base64,' + Buffer.from(out.code).toString('base64'));
  const { pickSidebarTab, zenToggle, closeInlineAi, aiToggleAction, isRightPanelOverlay } = m;

  // kenar çubuğu
  let r = pickSidebarTab({ tab: 'files', visible: true }, 'files');
  ok(r.visible === false && r.tab === 'files' && !r.leaveSurfaces && !r.recordHabit && !r.refreshGit, 'açık etkin sekmeye tekrar basmak kapatır, yan etki yok');
  r = pickSidebarTab({ tab: 'files', visible: false }, 'files');
  ok(r.visible === true && r.leaveSurfaces && !r.recordHabit, 'kapalıyken aynı sekme açar; "files" alışkanlık saymaz');
  r = pickSidebarTab({ tab: 'files', visible: true }, 'search');
  ok(r.tab === 'search' && r.visible && r.leaveSurfaces && r.recordHabit && !r.refreshGit, 'başka sekmeye geçer, alışkanlık sayılır, git yenilenmez');
  r = pickSidebarTab({ tab: 'search', visible: true }, 'git');
  ok(r.tab === 'git' && r.refreshGit && r.recordHabit, 'git sekmesi açılınca durum yenilenir');
  r = pickSidebarTab({ tab: 'git', visible: true }, 'git', true);
  ok(r.visible === true && r.tab === 'git' && !r.refreshGit && r.leaveSurfaces, 'force: açık sekme kapanmaz; git yenilemesi çağırana bırakılır');
  r = pickSidebarTab({ tab: 'files', visible: false }, 'mcp', true);
  ok(r.tab === 'mcp' && r.visible && r.recordHabit, 'force: kapalı kenar çubuğunu açar');

  // Zen
  const cur = { sidebar: true, terminal: true, right: 'ai' };
  let z = zenToggle(false, cur, null);
  ok(z.zen === true && eq(z.apply, { sidebar: false, terminal: false, right: null }) && eq(z.snap, cur), 'Zen girişi: her şey gizlenir, önceki düzen saklanır');
  cur.sidebar = false;
  ok(z.snap.sidebar === true, 'saklanan düzen sonradan değişen nesneden etkilenmez (kopya)');
  const back = zenToggle(true, { sidebar: false, terminal: false, right: null }, z.snap);
  ok(back.zen === false && back.snap === null && eq(back.apply, { sidebar: true, terminal: true, right: 'ai' }), 'Zen çıkışı: saklanan düzen geri gelir, saklık temizlenir');
  const noSnap = zenToggle(true, { sidebar: true, terminal: false, right: 'preview' }, null);
  ok(noSnap.zen === false && eq(noSnap.apply, { sidebar: true, terminal: false, right: 'preview' }), 'saklı düzen yoksa çıkış mevcut düzeni değiştirmez');

  // YZ
  ok(closeInlineAi('ai') === null && closeInlineAi('preview') === 'preview' && closeInlineAi(null) === null, 'ajan açılırken yalnız satır içi YZ kapanır, önizleme kalır');
  ok(aiToggleAction(true, true) === 'focus-agent' && aiToggleAction(true, false) === 'focus-agent', 'ajan penceresi açıksa ona odaklanılır');
  ok(aiToggleAction(false, true) === 'close' && aiToggleAction(false, false) === 'open', 'pencere yoksa panel aç/kapat');

  // sağ panel yerleşimi
  const base = { compactLeft: false, vw: 1600, activityBarVisible: true, sidebarShown: true, sidebarWidth: 260, rightPanel: 'ai', previewWidth: 480, aiWidth: 420 };
  ok(isRightPanelOverlay(base) === false, 'geniş pencere: sağ panel yanına dizilir');
  ok(isRightPanelOverlay({ ...base, vw: 900 }) === true, 'dar pencere: editöre 300 px kalmıyorsa üstüne biner');
  ok(isRightPanelOverlay({ ...base, compactLeft: true }) === true, 'sol taraf sıkışıkken her zaman biner');
  // sınır: gereken tam genişlik = 56 + (260+10) + min(420, round(vw*0.4)) + 324
  const need = 56 + 270 + 420 + 324; // vw ≥ 1050 için 0,4·vw ≥ 420
  ok(isRightPanelOverlay({ ...base, vw: need }) === false && isRightPanelOverlay({ ...base, vw: need - 1 }) === true, 'sınır değeri tam (gerekenden 1 px az → biner)');
  ok(isRightPanelOverlay({ ...base, rightPanel: 'preview', vw: need }) === true, 'önizleme genişliği (480) kullanılır, YZ (420) değil');
  ok(isRightPanelOverlay({ ...base, sidebarShown: false, activityBarVisible: false, vw: 1000 }) === false, 'etkinlik/kenar çubuğu yokken aynı pencere sığar');

  console.log(fails ? `\n${fails} hata` : '\npanel-layout testleri geçti');
})().catch((e) => { console.error(e); process.exit(1); });
