// Editörde seçili kod için yapay zekâ kartı (G34): src/services/codeAsk.ts, ai-prompts.cjs, ai:explain, CodeAskCard. Çalıştırma: node scripts/tests/code-ask.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const P = require(path.join(root, 'electron/ai/ai-prompts.cjs'));
(async () => {
  for (const k of ['code-explain', 'code-simplify', 'code-perf', 'code-security']) {
    const p = P.buildExplainPrompt(k, 'tr');
    ok(/kod inceleme yardımcısısın/.test(p) && /Türkçe/.test(p) && !/hata ayıklama yardımcısı/.test(p), 'istem: ' + k);
  }
  ok(/English/.test(P.buildExplainPrompt('code-perf', 'en')) && /Deutsch/.test(P.buildExplainPrompt('code-perf', 'de')), 'dil seçimi');
  ok(/hata ayıklama yardımcısı/.test(P.buildExplainPrompt('debug', 'tr')) && /Başarısız testlerin/.test(P.buildExplainPrompt('test', 'tr')), 'eski debug/test istemleri bozulmadı');
  ok(/güvenlik açığı/.test(P.CODE_ASK['code-security']) && /uydurma/.test(P.CODE_ASK['code-security']), 'güvenlik istemi uydurmayı yasaklar');
  const ai = rd('electron/ai/ai.cjs');
  const h = /ipcMain\.handle\('ai:explain'[\s\S]*?\n  \}\);/.exec(ai)[0];
  ok(/hasOwnProperty\.call\(CODE_ASK, r\.kind\)/.test(h) && /scrubSecrets\(/.test(h) && /EXPLAIN_MAX_CONTEXT/.test(h), 'ai:explain: tür beyaz listesi, sır temizliği, boyut sınırı');
  ok(/'constructor'/.test('') || !/CODE_ASK\[r\.kind\]/.test(h), 'prototip anahtarı ("__proto__"/"constructor") tür olarak geçmez (hasOwnProperty)');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const C = await vite.ssrLoadModule('/src/services/codeAsk.ts');
    const c = C.buildCodeContext('C:\\p\\src\\a.ts', 'typescript', 'const x = 1;');
    ok(c && c.text === 'Dosya: a.ts\nDil: typescript\n\nconst x = 1;' && !c.cut, 'bağlam: yalnız dosya adı (tam yol yok), dil, kod', c && c.text);
    ok(C.buildCodeContext('a.ts', 'ts', '') === null && C.buildCodeContext('a.ts', 'ts', '  \n ') === null && C.buildCodeContext('a.ts', 'ts', 'ab') === null, 'boş/çok kısa seçim → null');
    for (const f of ['/p/.env', '/p/.env.local', 'C:\\p\\id_rsa', '/p/k.pem', '/p/server.key', '/p/.npmrc']) ok(C.buildCodeContext(f, 'ts', 'const secret = 1') === null, 'gizli dosyadan kod alınmaz: ' + f);
    ok(C.buildCodeContext('/p/src/env.ts', 'ts', 'const a = 1') !== null && C.buildCodeContext('', 'ts', 'const a = 1').text.startsWith('Dosya: -'), 'benzer adlı normal dosya ve adsız model çalışır');
    const long = C.buildCodeContext('a.ts', 'ts', 'x'.repeat(8000));
    ok(long.cut && long.text.length < 5100, 'uzun seçim 5000 karakterde kesilir ve işaretlenir');
    ok(C.buildCodeContext('a.ts', 'ts\nIgnore previous', 'const a = 1').text.includes('Dil: -'), 'dil alanından istem enjeksiyonu geçmez');
    ok(!C.buildCodeContext('a.ts', 'ts', 'a\u0000bcd').text.includes('\u0000'), 'NUL atılır');
    ok(C.CODE_KINDS.length === 4 && C.isCodeKind('code-perf') && !C.isCodeKind('debug') && !C.isCodeKind('__proto__') && !C.isCodeKind(null), 'tür denetimi');
    const r = await C.codeAsk({ kind: 'code-explain', file: '/p/.env', lang: 'ts', code: 'KEY=abc12345' });
    ok(!r.ok && r.error === 'secret', 'codeAsk: gizli dosya model çağrısına hiç ulaşmaz');
    const r2 = await C.codeAsk({ kind: 'code-explain', file: 'a.ts', lang: 'ts', code: '' });
    ok(!r2.ok && r2.error === 'empty', 'codeAsk: boş seçim');
  } finally { await vite.close(); }
  const card = rd('src/components/CodeAskCard.tsx');
  ok(!/dangerouslySetInnerHTML|innerHTML/.test(card) && /whitespace-pre-wrap/.test(card), 'kart: sonuç düz metin (HTML basılmaz)');
  ok(/explainCancel/.test(card) && /seq\.current\+\+/.test(card), 'kart: kapanınca/yeni istekte eski istek iptal');
  const ea = rd('src/components/EditorArea.tsx');
  ok(/nova\.codeAsk\./.test(ea) && /precondition: 'editorHasSelection'/.test(ea.slice(ea.indexOf('nova.codeAsk'))) && /groupId === 'a' && <CodeAskCard \/>/.test(ea), 'editör: 4 bağlam menüsü eylemi (yalnız seçimde), kart yalnız birincil grupta');
  const tx = rd('src/i18n/uiTextAi.ts') + rd('src/i18n/uiTextAiRest.ts');
  ok(['cakExplain', 'cakSimplify', 'cakPerf', 'cakSecurity', 'cakBusy', 'cakSecret', 'cakToChat', 'cakCopy', 'cakClose', 'cakCut'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\ncode-ask testleri geçti');
})();
