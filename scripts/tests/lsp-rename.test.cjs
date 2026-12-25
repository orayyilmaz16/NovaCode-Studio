// Çalışma alanı yeniden adlandırma önizlemesi: electron/dev/lsp-edit.cjs (WorkspaceEdit süzgeci) + src/services/lspRename.ts (uygulama/önizleme) + bağlantılar.
// Çalışma: node scripts/tests/lsp-rename.test.cjs
const fs = require('fs');
const path = require('path');
const E = require('../../electron/dev/lsp-edit.cjs');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const deps = { toPath: (u) => (u.startsWith('file:///') ? u.slice(7) : null), insideRoot: (p) => (p.startsWith('/proj/') ? p : null) };
const te = (sl, sc, el, ec, t) => ({ range: { start: { line: sl, character: sc }, end: { line: el, character: ec } }, newText: t });
(async () => {
  ok(E.validNewName('yeniAd') && E.validNewName('a_b1') && !E.validNewName('') && !E.validNewName('a b') && !E.validNewName('a\nb') && !E.validNewName('a\u0000') && !E.validNewName('x'.repeat(201)) && !E.validNewName(5), 'yeni ad doğrulaması: tek sözcük, denetim karakteri/boşluk yok, ≤200');
  let r = E.mapWorkspaceEdit({ changes: { 'file:///proj/a.py': [te(0, 4, 0, 7, 'bar')], 'file:///proj/b.py': [te(2, 0, 2, 3, 'bar'), te(5, 1, 5, 4, 'bar')], 'file:///etc/passwd': [te(0, 0, 0, 1, 'x')], 'http://x/y': [te(0, 0, 0, 1, 'x')] } }, deps);
  ok(r.ok && r.files.length === 2 && r.dropped === 2 && r.files[1].edits.length === 2 && r.files[0].edits[0].text === 'bar', 'changes: kök içi 2 dosya; kök dışı + dosya olmayan URI atılır ve sayılır');
  r = E.mapWorkspaceEdit({ documentChanges: [{ textDocument: { uri: 'file:///proj/a.py', version: 1 }, edits: [te(0, 0, 0, 1, 'z')] }] }, deps);
  ok(r.ok && r.files[0].path === '/proj/a.py', 'documentChanges (yalnız metin düzenlemesi) kabul');
  ok(E.mapWorkspaceEdit({ documentChanges: [{ kind: 'rename', oldUri: 'a', newUri: 'b' }] }, deps).reason === 'resource-ops' && E.mapWorkspaceEdit({ documentChanges: [{ kind: 'delete', uri: 'file:///proj/a' }] }, deps).reason === 'resource-ops', 'dosya oluştur/sil/taşı reddedilir');
  ok(E.mapWorkspaceEdit(null, deps).reason === 'empty' && E.mapWorkspaceEdit({}, deps).reason === 'empty' && E.mapWorkspaceEdit({ changes: { 'file:///etc/x': [te(0, 0, 0, 1, 'a')] } }, deps).reason === 'empty', 'boş / yalnız kök dışı → empty');
  ok(E.mapWorkspaceEdit({ changes: { 'file:///proj/a': [{ range: { start: { line: -1, character: 0 }, end: { line: 0, character: 0 } }, newText: 'x' }] } }, deps).reason === 'invalid-edit' && E.mapWorkspaceEdit({ changes: { 'file:///proj/a': [te(0, 0, 0, 1, 'x\u0000')] } }, deps).reason === 'invalid-edit' && E.mapWorkspaceEdit({ changes: { 'file:///proj/a': [te(0, 0, 0, 1, 'x'.repeat(10001))] } }, deps).reason === 'invalid-edit' && E.mapWorkspaceEdit({ changes: { 'file:///proj/a': [{ range: null, newText: 'x' }] } }, deps).reason === 'invalid-edit', 'bozuk konum / NUL / aşırı uzun metin / aralıksız → invalid-edit');
  const many = {}; for (let i = 0; i < 201; i++) many[`file:///proj/f${i}.py`] = [te(0, 0, 0, 1, 'a')];
  ok(E.mapWorkspaceEdit({ changes: many }, deps).reason === 'too-many' && E.mapWorkspaceEdit({ changes: { 'file:///proj/a': Array.from({ length: 5001 }, () => te(0, 0, 0, 1, 'a')) } }, deps).reason === 'too-many', '200 dosya / 5000 düzenleme sınırı');
  const lsp = rd('electron/dev/lsp.cjs');
  ok(/'textDocument\/rename'\]\)/.test(lsp) && /validNewName\(params\.newName\)/.test(lsp) && /mapWorkspaceEdit\(out, \{ toPath, insideRoot \}\)/.test(lsp) && /workspaceEdit: \{ documentChanges: false \}/.test(lsp), 'ana süreç: rename izinli, ad doğrulanır, sonuç süzülür, documentChanges kapalı');

  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const L = await vite.ssrLoadModule('/src/services/lspRename.ts');
    const ed = (sl, sc, el, ec, text) => ({ sl, sc, el, ec, text });
    const src = 'foo = 1\nprint(foo + foo)\nbar()\n';
    let a = L.applyEdits(src, [ed(0, 0, 0, 3, 'baz'), ed(1, 6, 1, 9, 'baz'), ed(1, 12, 1, 15, 'baz')]);
    ok(a.ok && a.text === 'baz = 1\nprint(baz + baz)\nbar()\n', 'düzenlemeler uygulanır (sıra bağımsız)');
    a = L.applyEdits(src, [ed(1, 12, 1, 15, 'q'), ed(0, 0, 0, 3, 'q')]);
    ok(a.ok && a.text === 'q = 1\nprint(foo + q)\nbar()\n', 'ters sıralı düzenleme de doğru');
    ok(!L.applyEdits(src, [ed(0, 0, 0, 5, 'x'), ed(0, 3, 0, 6, 'y')]).ok, 'çakışan aralıklar reddedilir');
    ok(!L.applyEdits(src, [ed(9, 0, 9, 1, 'x')]).ok && !L.applyEdits(src, [ed(0, 99, 0, 100, 'x')]).ok && !L.applyEdits(src, [ed(0, 3, 0, 1, 'x')]).ok && !L.applyEdits(src, [ed(0, -1, 0, 1, 'x')]).ok, 'satır/sütun dışı ve ters aralık reddedilir');
    ok(L.applyEdits('a\r\nfoo\r\n', [ed(1, 0, 1, 3, 'bar')]).text === 'a\r\nbar\r\n', 'CRLF korunur');
    ok(L.applyEdits('x', [ed(0, 1, 0, 1, 'y')]).text === 'xy' && L.applyEdits('x\n', [ed(1, 0, 1, 0, 'z')]).text === 'x\nz', 'satır sonuna / son boş satıra ekleme');
    ok(L.applyEdits('a😀b', [ed(0, 3, 0, 4, 'X')]).text === 'a😀X', 'UTF-16 sütunları (emoji 2 birim)');
    ok(L.applyEdits(src, []).text === src, 'boş düzenleme listesi metni değiştirmez');
    const pv = L.previewLines(src, [ed(1, 6, 1, 9, 'baz'), ed(1, 12, 1, 15, 'baz'), ed(0, 0, 0, 3, 'baz')]);
    ok(pv.length === 2 && pv[0].line === 1 && pv[0].after === 'baz = 1' && pv[1].line === 2 && pv[1].before === 'print(foo + foo)' && pv[1].after === 'print(baz + baz)', 'önizleme: satır bazlı önce/sonra, aynı satırdaki düzenlemeler birlikte');
    ok(L.previewLines(src, [ed(0, 0, 1, 2, 'x')])[0].after === '', 'çok satırlı düzenlemede "sonra" boş');
    ok(L.previewLines('x\n'.repeat(500), Array.from({ length: 500 }, (_, i) => ed(i, 0, i, 1, 'y'))).length === 200, 'önizleme en çok 200 satır');
    const dlg = rd('src/components/RenamePreview.tsx');
    ok(/modifiedPaths\.some/.test(dlg) && /blocked/.test(dlg) && /pushEditOperations/.test(dlg) && /applyEdits\(text, f\.edits\)\.ok/.test(dlg) && !/innerHTML/.test(dlg), 'diyalog: kaydedilmemiş dosyalar atlanır, etkin dosya geri alınabilir, uyuşmayan dosya elenir');
    ok(/RenamePreview modifiedPaths/.test(rd('src/components/EditorArea.tsx')) && /nova:rename-preview/.test(rd('src/services/appMenus.ts')), 'EditorArea ve palette bağlı');
    const tx = rd('src/i18n/uiTextEditor.ts');
    ok(['rnTitle', 'rnName', 'rnPreview', 'rnApply', 'rnClose', 'rnUnsupported', 'rnBadName', 'rnNoEdits', 'rnResourceOps', 'rnTooMany', 'rnSummary', 'rnUnsaved', 'rnDropped', 'rnDone', 'rnFailed'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\nlsp-rename testleri geçti');
})();
