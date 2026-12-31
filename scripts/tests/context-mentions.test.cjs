// Sohbet @-bağlam anmaları: @diff / @errors / @selection / @klasör (src/services/contextMentions.ts, composerPicker.ts) + git diff süzgeci.
// Çalıştırma: node scripts/tests/context-mentions.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const D = require(path.join(root, 'electron/git/diff-text.cjs'));
const { SECRET_FILE } = require(path.join(root, 'electron/security/secret-files.cjs'));
const fakeToken = 'gh' + 'p_' + 'a1B2c3D4e5F6g7H8i9J0k1L2m3N4o5P6q7R8';
(async () => {
  // 1) git diff süzgeci
  const blk = (n, body) => `diff --git a/${n} b/${n}\nindex 1..2 100644\n--- a/${n}\n+++ b/${n}\n@@ -1 +1 @@\n-${body}\n+${body}2\n`;
  const raw = blk('src/a.ts', 'x') + blk('.env', 'SECRET=1') + blk('keys/id.pem', 'k') + blk('src/b.ts', 'y');
  let r = D.filterDiff(raw, SECRET_FILE);
  ok(r.files === 2 && r.dropped === 2 && r.text.includes('src/a.ts') && r.text.includes('src/b.ts') && !r.text.includes('SECRET=1') && !r.text.includes('id.pem'), 'gizli dosya blokları (.env, .pem) atılır', JSON.stringify(r).slice(0, 200));
  r = D.filterDiff(blk('a.txt', 'x'.repeat(500)) + blk('b.txt', 'y'), SECRET_FILE, 300);
  ok(r.truncated && r.text.length <= 300, 'boyut sınırı: keser ve işaretler');
  ok(D.filterDiff('', SECRET_FILE).text === '' && D.filterDiff(null, SECRET_FILE).files === 0 && D.filterDiff('rastgele metin', SECRET_FILE).files === 0, 'boş / diff olmayan girdi');
  ok(D.filterDiff(blk('.git/config', 'x'), SECRET_FILE).dropped === 1, '.git altı atılır');
  const g = fs.readFileSync(path.join(root, 'electron/git/git.cjs'), 'utf8');
  ok(/git:diffText/.test(g) && /filterDiff\(r\.stdout, SECRET_FILE\)/.test(g) && /'--no-ext-diff'/.test(g) && /'--no-textconv'/.test(g), 'IPC: dış fark/textconv kapalı, gizli dosya süzgeci bağlı');

  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const C = await vite.ssrLoadModule('/src/services/contextMentions.ts');
    const P = await vite.ssrLoadModule('/src/services/composerPicker.ts');
    ok(JSON.stringify(C.findCtxMentions('bak @diff ve @errors, sonra @diff')) === '["diff","errors"]' && C.findCtxMentions('@diffusion @errorsx a@diff').length === 0 && C.findCtxMentions('@selection.')[0] === 'selection' && C.findCtxMentions('@diff')[0] === 'diff', 'anma ayrıştırma: tam sözcük, tekrarsız, noktalama sonrası');
    const dirs = C.deriveDirs(['src/a/x.ts', 'src/a/y.ts', 'src/b/z.ts', 'README.md', 'docs/g/h/i.md']);
    ok(dirs[0] === 'src/' || dirs[0] === 'docs/' ? true : false, 'klasörler türetilir (sığ olan önce)', dirs.join());
    ok(dirs.includes('src/a/') && dirs.includes('docs/g/h/') && !dirs.includes('README.md/') && dirs.indexOf('src/') < dirs.indexOf('src/a/'), 'iç içe klasörler, dosya yok');
    ok(C.deriveDirs(Array.from({ length: 1000 }, (_, i) => `d${i}/f.txt`), 50).length === 50, 'klasör sayısı sınırlı');
    ok(C.folderListing('src/a/', ['src/a/x.ts', 'src/ab/y.ts', 'src/a/b/z.ts']) === 'src/a/x.ts\nsrc/a/b/z.ts' && C.folderListing('x/', Array.from({ length: 100 }, (_, i) => `x/${i}`), 5).includes('(+95)'), 'klasör listesi: önek tuzağı yok, sınırlı');
    const pt = C.problemsText([{ path: 'C:\\p\\src\\a.ts', severity: 'error', message: 'kötü\n  hata', line: 3, col: 4 }, { path: 'C:\\p\\src\\b.ts', severity: 'info', message: 'bilgi', line: 1, col: 1 }, { path: '/dış/c.ts', severity: 'warning', message: 'w', line: 2, col: 2 }], 'C:\\p');
    ok(pt === 'src/a.ts:3:4 error kötü hata\n/dış/c.ts:2:2 warning w', 'sorunlar: kök yola göreli, info atlanır, satır sonları sıkıştırılır', pt);
    ok(C.problemsText(Array.from({ length: 100 }, (_, i) => ({ path: `a${i}`, severity: 'error', message: 'm', line: 1, col: 1 }))).split('\n').length === 40, 'sorunlar en çok 40 satır');
    const fb = C.formatCtxBlock('diff', 'token = ' + fakeToken + '\n```\nzararlı çit');
    ok(!fb.includes(fakeToken) && fb.startsWith('[@diff]\n```diff') && !/```[^d\n]/.test(fb.slice(15, -5)) && fb.trimEnd().endsWith('```'), 'blok: sır maskeli, iç çit etkisizleştirilir');
    ok(C.formatCtxBlock('errors', '   ') === '' && C.formatCtxBlock('diff', 'x'.repeat(7000)).includes('1000 chars cut'), 'boş içerik boş blok; 6000 karakterde kesilir');

    // Seçici entegrasyonu
    const items = [{ id: 'd', kind: 'file', label: 'src/a/', insert: '@src/a/', hint: '' }, { id: 'f', kind: 'file', label: 'src/a/x.ts', insert: '@src/a/x.ts', hint: '' }, { id: 'c', kind: 'ctx', label: 'diff', insert: '@diff', hint: '' }, { id: 'c2', kind: 'ctx', label: 'errors', insert: '@errors', hint: '' }, { id: 'f2', kind: 'file', label: 'docs/d.md', insert: '@docs/d.md', hint: '' }];
    const m = P.findMentions('incele @src/a/ ve @src/a/x.ts, @diff', items);
    ok(m.folders.join() === 'src/a/' && m.files.join() === 'src/a/x.ts', 'anma: klasör ve dosya ayrılır; ctx öğeleri dosya sayılmaz', JSON.stringify(m));
    ok(/Referenced folders/.test(P.mentionHint('bak @src/a/', items)) && P.mentionHint('@diff', items) === '', 'ipucu: klasör eklenir, ctx anması ipucu üretmez (içerik ayrıca toplanır)');
    const grp = P.buildPickGroups(items, { kind: 'at', query: 'd', start: 0, end: 2 });
    ok(grp.some((x) => x.kind === 'ctx' && x.items[0].label === 'diff') && grp.some((x) => x.kind === 'file'), '@ seçicisinde bağlam grubu ve dosya/klasör grubu');
    ok(!P.buildPickGroups(items, { kind: 'at', query: 'srv/x', start: 0, end: 6 }).some((x) => x.kind === 'ctx'), 'sunucu/araç sorgusunda bağlam grubu çıkmaz');

    // G70: sürükle-bırak
    const PA = await vite.ssrLoadModule('/src/services/problemAsk.ts');
    const sec = PA.SECRET_PATH_RE;
    ok(C.mentionFromDrop('C:\\p\\src\\a.ts', 'C:\\p', false, sec) === '@src/a.ts' && C.mentionFromDrop('/p/src/', '/p/', true, sec) === '@src/' && C.mentionFromDrop('/p/src/lib', '/p', true, sec) === '@src/lib/', 'bırakma: göreli @anma, klasör sonu "/", Windows yolu');
    ok(C.mentionFromDrop('/dis/a.ts', '/p', false, sec) === null && C.mentionFromDrop('/p/../x/a.ts', '/p', false, sec) === null && C.mentionFromDrop('/pp/a.ts', '/p', false, sec) === null && C.mentionFromDrop('/p/a.ts', undefined, false, sec) === null, 'çalışma klasörü dışı / .. / önek tuzağı / kök yok → null');
    ok(C.mentionFromDrop('/p/.env', '/p', false, sec) === null && C.mentionFromDrop('/p/k/id_rsa', '/p', false, sec) === null && C.mentionFromDrop('/p/a b.ts', '/p', false, sec) === null && C.mentionFromDrop('/p/@x.ts', '/p', false, sec) === null, 'gizli dosya, boşluk ve @ içeren yol reddedilir');
    ok(C.appendMention('', '@a') === '@a ' && C.appendMention('bak', '@a') === 'bak @a ' && C.appendMention('bak ', '@a') === 'bak @a ' && C.appendMention('x @a y', '@a') === 'x @a y', 'anma eklenir; tekrar eklenmez');
    const ai = fs.readFileSync(path.join(root, 'src/components/AIAssistant.tsx'), 'utf8');
    ok(/await gatherCtx\(raw\)/.test(ai) && /buildContext\(\) \+ extraCtx \+ mentionHint/.test(ai) && /gitDiffText/.test(ai) && /formatCtxBlock\(id, body\)/.test(ai), 'AIAssistant: gönderimde bağlam toplanır ve modele eklenir');
    ok(/getData\(NOVA_PATH_MIME\)/.test(ai) && /setData\(NOVA_PATH_MIME/.test(fs.readFileSync(path.join(root, 'src/components/FileTree.tsx'), 'utf8')) && /setData\(NOVA_PATH_MIME/.test(fs.readFileSync(path.join(root, 'src/components/EditorArea.tsx'), 'utf8')), 'gezgin + sekme sürükler, sohbet bırakmayı alır');
    const pre = fs.readFileSync(path.join(root, 'electron-preload.cjs'), 'utf8');
    ok(/gitDiffText: \(repoPath\) => ipcRenderer\.invoke\('git:diffText', String\(repoPath\)\)/.test(pre), 'preload köprüsü');
    const tx = (fs.readFileSync(path.join(root, 'src/i18n/uiTextAi.ts'), 'utf8') + fs.readFileSync(path.join(root, 'src/i18n/uiTextAiRest.ts'), 'utf8'));
    ok(['aiPickGroupCtx', 'aiCtxDiffHint', 'aiCtxErrorsHint', 'aiCtxSelectionHint', 'aiPickFolderHint'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\ncontext-mentions testleri geçti');
})();
