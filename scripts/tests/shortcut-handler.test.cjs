// Genel kısayol işleyicisi (src/services/shortcutHandler.ts, App.tsx'ten taşındı): tuş → eylem eşlemesi, terminal ve F tuşu davranışı.
// Çalıştırma: node scripts/tests/shortcut-handler.test.cjs
const { appSource } = require('./_app-src.cjs');
const path = require('path');
const fs = require('fs');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };

(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    globalThis.document = { body: { dataset: {} } }; // işleyici yalnız document.body.dataset.kbCapture'a bakar
    try { void globalThis.localStorage; } catch { /* yok */ }
    const { createShortcutHandler } = await vite.ssrLoadModule('/src/services/shortcutHandler.ts');
    const calls = [];
    const rec = (n) => (...a) => { calls.push([n, ...a]); };
    const base = {
      setPalette: rec('palette'), recordHabit: rec('habit'), pickSidebarForce: rec('sidebar'), currentRootPath: 'C:/p', toggleAI: rec('ai'), openProblems: rec('problems'),
      handleQuit: rec('quit'), setSidebarVisible: rec('sidebarVisible'), setShowLanding: rec('landing'), setShowSettings: rec('settings'), setShowBottomTerminal: rec('terminal'),
      openFiles: [{ id: 'f1', name: 'a.ts' }], activeFileId: 'f1', handleSaveFile: rec('save'), handleRunCode: rec('run'), setShowKeybindings: rec('keys'),
      handleOpenFolderDialog: rec('openFolder'), handleOpenFileDialog: rec('openFiles'), handleNewUntitled: rec('newFile'), reopenClosedTab: async () => { calls.push(['reopen']); },
      closeInGroup: rec('closeTab'), splitRef: { current: { focus: 'b' } }, cycleTab: rec('cycle'), doSplit: rec('split'), focusOtherGroup: rec('otherGroup'), closeSplitView: rec('closeSplit'),
      toggleFullScreen: rec('fullscreen'),
    };
    let act = base;
    const h = createShortcutHandler(() => act);
    const key = (k, o = {}, target) => { let prevented = false; h({ key: k, code: o.code ?? '', ctrlKey: !!o.ctrl, shiftKey: !!o.shift, altKey: !!o.alt, metaKey: false, target: target ?? { closest: () => null }, preventDefault: () => { prevented = true; } }); return prevented; };
    const last = () => calls[calls.length - 1]?.[0];

    ok(key('F1') && last() === 'palette' && calls.at(-1)[1] === '>', 'F1 komut paletini açar');
    ok(key('p', { ctrl: true }) && calls.some((c) => c[0] === 'palette' && c[1] === '') , 'Ctrl+P dosya paletini açar');
    calls.length = 0;
    ok(key('s', { ctrl: true }) && calls.some((c) => c[0] === 'save' && c[1].id === 'f1'), 'Ctrl+S etkin dosyayı kaydeder');
    calls.length = 0;
    ok(key('F11') && last() === 'fullscreen', 'F11 tam ekranı açar/kapatır');
    ok(key('F5') && calls.some((c) => c[0] === 'run'), 'F5 kodu çalıştırır');
    calls.length = 0;
    ok(key('w', { ctrl: true }) && calls.some((c) => c[0] === 'closeTab' && c[1] === 'f1' && c[2] === 'b'), 'Ctrl+W etkin sekmeyi odaktaki grupta kapatır');
    calls.length = 0;
    act = { ...base, openFiles: [{ id: 'f1' }] };
    key('Tab', { ctrl: true });
    ok(!calls.some((c) => c[0] === 'cycle'), 'tek sekmede Ctrl+Tab sekme değiştirmez');
    act = { ...base, currentRootPath: null };
    calls.length = 0;
    key('f', { ctrl: true, shift: true });
    ok(!calls.some((c) => c[0] === 'sidebar'), 'klasör yokken Ctrl+Shift+F arama panelini zorla açmaz');
    act = base;
    // terminalde yazarken Ctrl+N kabuğa aittir; ama paletli kısayollar (Ctrl+P) çalışır
    calls.length = 0;
    key('n', { ctrl: true }, { closest: (sel) => (sel === '[data-terminal]' ? {} : null) });
    ok(!calls.some((c) => c[0] === 'newFile'), 'terminal odağındayken Ctrl+N yeni dosya açmaz (kabuğa aittir)');
    calls.length = 0;
    key('n', { ctrl: true });
    ok(calls.some((c) => c[0] === 'newFile'), 'terminal dışında Ctrl+N yeni dosya açar');
    // tanımsız tuş sessizce yok sayılır
    calls.length = 0;
    ok(key('q') === false && calls.length === 0, 'eşleşmeyen tuş hiçbir şey yapmaz');
    const src = appSource();
    ok(/createShortcutHandler\(/.test(src) && !/case 'commandPalette'/.test(src), 'App.tsx işleyiciyi shortcutHandler.ts\'ten kullanır (gövde App içinde değil)');
  } finally {
    await vite.close();
  }
  if (fails) { console.error(`${fails} denetim BAŞARISIZ`); process.exit(1); }
  console.log('Kısayol işleyicisi testleri geçti');
})().catch((e) => { console.error('HATA', e.message); process.exit(1); });
