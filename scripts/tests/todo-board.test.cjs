// TODO panosu (G66): src/services/todoSearch.ts + SearchPanel.tsx. Çalıştırma: node scripts/tests/todo-board.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const T = await vite.ssrLoadModule('/src/services/todoSearch.ts');
    const p = T.parseTodo;
    ok(JSON.stringify(p('  // TODO(ayse): önbelleği temizle')) === '{"tag":"TODO","owner":"ayse","note":"önbelleği temizle"}', 'sahipli TODO çözülür');
    ok(p('# FIXME bozuk').tag === 'FIXME' && p('# FIXME bozuk').owner === undefined && p('# FIXME bozuk').note === 'bozuk', 'sahipsiz FIXME');
    ok(p('/* HACK - geçici */').note === 'geçici' && p('<!-- XXX: sil -->').note === 'sil', 'HACK/XXX ve kapanış işaretleri temizlenir');
    ok(p('<!-- TODO: x --!>').note === 'x', 'HTML yorumu --!> ile de kapanır')
    ok(p('const todoList = []') === null && p('TODOS') === null && p('') === null, 'küçük harf / ek harfli / boş satır TODO değil');
    ok(p('TODO ' + 'x'.repeat(900)).note.length === 300, 'not 300 karakterle sınırlı');
    const hits = [{ text: 'TODO(a): bir' }, { text: 'FIXME iki' }, { text: 'TODO(B): üç' }, { text: 'düz satır' }, { text: 'HACK(a) dört' }];
    ok(T.filterTodos(hits, new Set()).length === 4, 'süzgeçsiz: yalnız çözülebilenler');
    ok(T.filterTodos(hits, new Set(['TODO'])).length === 2 && T.filterTodos(hits, new Set(['TODO', 'FIXME'])).length === 3, 'etiket süzgeci');
    ok(T.filterTodos(hits, new Set(), 'b').length === 1 && T.filterTodos(hits, new Set(['TODO']), 'A').length === 1 && T.filterTodos(hits, new Set(), 'yok').length === 0 && T.filterTodos(hits, new Set(), ' a ').length === 2, 'sahip süzgeci: büyük/küçük harf duyarsız, tam eşleşme');
    const pr = T.buildTodoPrompt('Çöz.', 'src/a.ts', 12, p('TODO(ali): ```kötü``` not'));
    ok(pr === "Çöz.\n\nsrc/a.ts:12 TODO(ali): '''kötü''' not", 'istem: yer + not, kod çiti etkisiz', pr);
    ok(new RegExp(T.TODO_QUERY).test('x TODO y') && T.TODO_TAGS.length === 4, 'sorgu ve etiket listesi');
    const sp = fs.readFileSync(path.join(root, 'src/components/SearchPanel.tsx'), 'utf8');
    ok(/data-todo-filter/.test(sp) && /data-todo-solve/.test(sp) && /askAssistant\(buildTodoPrompt\(/.test(sp) && /'agent'\)/.test(sp) && /regex && query === TODO_QUERY/.test(sp), 'panel: yalnız TODO aramasında süzgeç ve ajanla çöz');
    const tx = (fs.readFileSync(path.join(root, 'src/i18n/uiTextAi.ts'), 'utf8') + fs.readFileSync(path.join(root, 'src/i18n/uiTextAiRest.ts'), 'utf8'));
    ok(['srTodoSolve', 'srTodoPrompt', 'srTodoOwner'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\ntodo-board testleri geçti');
})();
