// Yorumdan kod üretme (G33): inlineEdit hazır talimatı + yorum satırı tespiti + editör eylemi. Çalıştırma: node scripts/tests/from-comment.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const E = await vite.ssrLoadModule('/src/services/inlineEdit.ts');
    const I = E.FROM_COMMENT_INSTRUCTION;
    ok(I.length <= E.INSTR_MAX && /Keep the comment/.test(I) && /Do not touch other code/.test(I), 'talimat: yorum korunur, başka koda dokunulmaz, sınır içinde', String(I.length));
    ok(['// x', '  # x', '-- x', '; x', '/* x', ' * x'].every(E.isCommentLine) && !['const a = 1; // x', 'foo()', ''].some(E.isCommentLine), 'yorum satırı tespiti (satır sonu yorumu sayılmaz)');
    const d = { file: 'a.ts', lang: 'typescript', code: '// iki sayiyi topla' };
    const out = '// iki sayiyi topla\nfunction topla(a: number, b: number) { return a + b; }';
    const r = await E.inlineEdit(d, I, async (ctx) => ({ ok: true, text: out, ctx }));
    ok(r.ok && r.text.startsWith('// iki sayiyi topla\n'), 'uçtan uca: yorum korunur, uygulama altına eklenir');
    const ops = E.diffOps(d.code, r.text);
    ok(ops.filter((o) => o.t === '-').length === 0 && ops.filter((o) => o.t === '+').length === 1, 'fark yalnız eklenen satırdır');
    ok((await E.inlineEdit({ ...d, file: '/p/.env' }, I, async () => ({ ok: true, text: 'x' }))).error === 'secret', 'gizli dosyada çalışmaz');
  } finally { await vite.close(); }
  const ea = rd('src/components/EditorArea.tsx');
  ok(/id: 'nova\.fromComment'/.test(ea) && /inlineEditRun\(e, FROM_COMMENT_INSTRUCTION, true\)/.test(ea) && /lineIfEmpty && isCommentLine\(/.test(ea), 'editör: bağlam menüsü eylemi; seçim yoksa yalnız yorum satırı kullanılır');
  const tx = rd('src/i18n/uiTextAi.ts') + rd('src/i18n/uiTextAiRest.ts');
  ok((() => { const i = tx.indexOf('  fromCommentMenu: {'); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); })(), 'metin 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\nfrom-comment testleri geçti');
})();
