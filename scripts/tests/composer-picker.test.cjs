// Sohbet girişi "/" ve "@" seçicisi: tetikleyici algılama, süzme, yerleştirme, bahsetme ipucu.
// Çalıştırma: node scripts/tests/composer-picker.test.cjs
const path = require('path');
const ok = (c, m) => { if (!c) process.exitCode = 1; console.log(c ? 'ok  ' : 'FAIL', m); };
(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const P = await vite.ssrLoadModule('/src/services/composerPicker.ts');
    const d = (t, c = t.length) => P.detectTrigger(t, c);
    ok(d('/ne')?.kind === 'slash' && d('/ne').query === 'ne', '/ girişin başında komut');
    ok(d('merhaba /ne') === null, '/ cümle ortasında tetiklemez (yol/URL karışmaz)');
    ok(d('src/a.ts') === null, 'yol içindeki / tetiklemez');
    ok(d('bak @src/ap')?.kind === 'at' && d('bak @src/ap').query === 'src/ap', '@ boşluktan sonra');
    ok(d('@')?.query === '' && d('@').kind === 'at', 'yalnız @ boş sorgu');
    ok(d('mail a@b.co') === null, 'e-posta içindeki @ tetiklemez');
    ok(d('/new x') === null, 'boşluktan sonra komut seçici kapanır');
    ok(d('a @x b', 4)?.query === 'x', 'imleç ortadaysa o sözcük');
    const items = [
      { id: '1', kind: 'file', label: 'src/App.tsx', insert: '@src/App.tsx', hint: '' },
      { id: '2', kind: 'file', label: 'src/components/AIAssistant.tsx', insert: '@src/components/AIAssistant.tsx', hint: '' },
      { id: '3', kind: 'tool', label: 'github/create_issue', insert: '@github/create_issue', hint: '', toolName: 'mcp__github__create_issue' },
      { id: '4', kind: 'command', label: 'new', insert: '/new', hint: '' }
    ];
    ok(P.filterItems(items, 'app')[0].label === 'src/App.tsx', 'dosya adı başı öne çıkar');
    ok(P.filterItems(items, 'zzz').length === 0, 'eşleşmeyen boş');
    ok(P.filterItems(items, 'cri').some((i) => i.id === '3'), 'içeren eşleşir');
    ok(P.filterItems(items, '', 2).length === 2, 'sınır uygulanır');
    const r = P.applyPick('bak @sr lütfen', { kind: 'at', query: 'sr', start: 4, end: 7 }, '@src/App.tsx');
    ok(r.text === 'bak @src/App.tsx lütfen' && r.caret === 4 + '@src/App.tsx'.length + 1, 'yerleştirme, çift boşluk yok, imleç sonda');
    ok(P.applyPick('/ne', { kind: 'slash', query: 'ne', start: 0, end: 3 }, '/new').text === '/new ', 'komut + boşluk');
    const m = P.findMentions('incele @src/App.tsx ve @github/create_issue, @kimse', items);
    ok(m.files.join() === 'src/App.tsx' && m.tools.join() === 'mcp__github__create_issue', 'yalnız bilinen bahsetmeler');
    ok(P.mentionHint('merhaba', items) === '', 'bahsetme yoksa ipucu boş');
    ok(/src\/App\.tsx/.test(P.mentionHint('@src/App.tsx', items)) && !/content/i.test(P.mentionHint('@src/App.tsx', items)), 'ipucu yalnız yol içerir, içerik değil');
  } finally { await vite.close(); }
})();
