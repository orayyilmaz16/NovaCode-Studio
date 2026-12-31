// Satır içi düzenleme (G31): src/services/inlineEdit.ts, ai-prompts 'code-edit', EditorArea/InlineEditCard bağlantıları. Çalıştırma: node scripts/tests/inline-edit.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const P = require(path.join(root, 'electron/ai/ai-prompts.cjs'));
(async () => {
  const ep = P.buildExplainPrompt('code-edit', 'en');
  ok(/ONLY the complete edited snippet/.test(ep) && /unchanged/.test(ep) && /English/.test(ep) && !/kod inceleme/.test(ep), 'ai istemi: yalnız düzenlenmiş kod, uygulanamazsa aynen');
  ok(Object.prototype.hasOwnProperty.call(P.CODE_ASK, 'code-edit'), 'ai:explain beyaz listesinde');
  const h = rd('electron/ai/ai.cjs');
  ok(/kind === 'code-edit' \? 1400 : 600/.test(h), 'düzenleme için daha geniş çıktı sınırı');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const E = await vite.ssrLoadModule('/src/services/inlineEdit.ts');
    ok(E.buildInlineContext('/p/.env', 'ts', 'A=1234', 'sil') === null && E.buildInlineContext('a.ts', 'ts', 'x = 1', '   ') === null && E.buildInlineContext('a.ts', 'ts', '', 'x') === null, 'bağlam: gizli dosya, boş talimat/seçim reddedilir');
    const c = E.buildInlineContext('/p/src/a.ts', 'ts', 'let x = 1;', 'x\nyi 2 yap');
    ok(c === 'Talimat: x yi 2 yap\nDosya: a.ts\nDil: ts\n\nKod:\nlet x = 1;', 'bağlam biçimi (yol yalnız dosya adı, talimat tek satır)', c);
    ok(E.buildInlineContext('a.ts', 'ts', 'abc', 'y'.repeat(900)).split('\n')[0].length === 'Talimat: '.length + 300, 'talimat 300 karakterle sınırlı');
    ok(E.parseEditResult('Tabii:\n```ts\nlet x = 2;\n```\nAçıklama', 'let x = 1;') === 'let x = 2;', 'kod çiti içi alınır, açıklama atılır');
    ok(E.parseEditResult('let x = 2;', 'let x = 1;') === 'let x = 2;' && E.parseEditResult('```\n\n```', 'a') === null && E.parseEditResult('  ', 'a') === null, 'çitsiz yanıt kabul; boş yanıt null');
    ok(E.parseEditResult('```js\na\nb\n```', 'x\ny\n') === 'a\nb\n' && E.parseEditResult('```js\na\nb\n```', 'x\r\ny') === 'a\r\nb', 'satır sonu düzeni seçimden alınır');
    ok(E.parseEditResult('```js\na\nb', 'x') === 'a\nb', 'kapanmamış çit (kesik yanıt) yine okunur');
    const ops = E.diffOps('a\nb\nc', 'a\nB\nc\nd');
    ok(ops.map((o) => o.t + o.s).join('|') === ' a|-b|+B| c|+d', 'satır farkı', ops.map((o) => o.t + o.s).join('|'));
    ok(!E.hasChange(E.diffOps('a\r\nb', 'a\nb')) && E.hasChange(ops), 'satır sonu farkı değişiklik sayılmaz');
    const mk = (text) => async () => ({ ok: true, text });
    const d = { file: 'a.ts', lang: 'ts', code: 'let x = 1;' };
    const r1 = await E.inlineEdit(d, 'x 2 olsun', mk('```ts\nlet x = 2;\n```'));
    ok(r1.ok && r1.text === 'let x = 2;', 'uçtan uca: öneri döner');
    ok((await E.inlineEdit(d, 'a', mk('let x = 1;'))).error === 'no-change', 'değişiklik yoksa no-change');
    ok((await E.inlineEdit(d, 'a', mk('x'.repeat(3000)))).error === 'truncated', 'çıktı sınırına ulaşan yanıt kesik sayılır, uygulanmaz');
    ok((await E.inlineEdit({ ...d, code: 'x'.repeat(1501) }, 'a', mk('y'))).error === 'too-long', 'uzun seçim modele gitmez');
    let called = 0;
    ok((await E.inlineEdit({ ...d, file: '/p/id_rsa' }, 'a', async () => { called++; return { ok: true, text: 'z' }; })).error === 'secret' && called === 0, 'gizli dosya modele gitmez');
    ok((await E.inlineEdit(d, 'a', async () => ({ ok: false, error: 'no-model' }))).error === 'no-model' && (await E.inlineEdit(d, 'a', async () => ({ ok: false, error: 'boom' }))).error === 'failed', 'model hataları eşlenir');
  } finally { await vite.close(); }
  const ea = rd('src/components/EditorArea.tsx');
  ok(/KeyK, mon\.KeyMod\.CtrlCmd \| mon\.KeyCode\.KeyI/.test(ea) && /!editorReadonly/.test(ea) && /m\.getValueInRange\(sel\) !== code\) return false/.test(ea) && /executeEdits\('nova\.inlineEdit'/.test(ea) && /pushUndoStop/.test(ea), 'editör: Ctrl+K Ctrl+I, salt okunur değil, bayat seçimde uygulanmaz, geri alınabilir');
  ok(/groupId === 'a' && <InlineEditCard \/>/.test(ea), 'kart yalnız ana grupta');
  const card = rd('src/components/InlineEditCard.tsx');
  ok(/data-inline-diff/.test(card) && /iedAccept/.test(card) && /iedReject/.test(card) && /iedRetry/.test(card) && !/dangerouslySetInnerHTML/.test(card), 'kart: fark, kabul/ret/yeniden dene; HTML basılmaz');
  const tx = rd('src/i18n/uiTextAi.ts') + rd('src/i18n/uiTextAiRest.ts');
  ok(['iedTitle', 'iedPlaceholder', 'iedRun', 'iedAccept', 'iedReject', 'iedRetry', 'iedUndoHint', 'iedTooLong', 'iedTruncated', 'iedNoChange', 'iedStale', 'iedMenu'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\ninline-edit testleri geçti');
})();
