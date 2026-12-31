// Belge yorumu üretici (G36): inlineEdit hazır talimatı + editör eylemi + kart otomatik çalıştırma. Çalıştırma: node scripts/tests/doc-gen.test.cjs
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
    const I = E.DOC_GEN_INSTRUCTION;
    ok(I.length <= E.INSTR_MAX, 'talimat modele eksiksiz gider (≤300 karakter)', String(I.length));
    ok(/none/.test(I) && /Do not change any code or existing comments/.test(I) && /unchanged/.test(I), 'talimat: yalnız eksik olanlara; kod ve var olan yorumlar değişmez; hepsi belgeliyse aynen döner');
    const d = { file: 'a.ts', lang: 'typescript', code: 'function topla(a, b) { return a + b; }' };
    let seen = '';
    const out = '```ts\n/** İki sayıyı toplar. */\nfunction topla(a, b) { return a + b; }\n```';
    const r = await E.inlineEdit(d, I, async (ctx) => { seen = ctx; return { ok: true, text: out }; });
    ok(r.ok && r.text.startsWith('/** İki sayıyı toplar. */') && seen.includes('Talimat: Add a documentation comment') && seen.includes('function topla'), 'uçtan uca: yorum eklenmiş öneri döner');
    const ops = E.diffOps(d.code, r.text);
    ok(ops.filter((o) => o.t === '-').length === 0 && ops.filter((o) => o.t === '+').length === 1, 'fark yalnız eklenen yorum satırıdır (kod satırı değişmez)');
    ok((await E.inlineEdit(d, I, async () => ({ ok: true, text: d.code }))).error === 'no-change', 'zaten belgeliyse değişiklik yok');
    ok((await E.inlineEdit({ ...d, file: '/p/.env' }, I, async () => ({ ok: true, text: 'x' }))).error === 'secret', 'gizli dosyada çalışmaz');
  } finally { await vite.close(); }
  const ea = rd('src/components/EditorArea.tsx');
  ok(/id: 'nova\.docGen'/.test(ea) && /inlineEditRun\(e, DOC_GEN_INSTRUCTION\)/.test(ea) && /precondition: 'editorHasSelection && !editorReadonly'/.test(ea.slice(ea.indexOf("nova.docGen"))), 'editör: bağlam menüsü eylemi, seçim şart, salt okunurda kapalı');
  const card = rd('src/components/InlineEditCard.tsx');
  ok(/if \(det\.preset\) startRun\(det, det\.preset\)/.test(card), 'kart hazır talimatla kendiliğinden çalışır, sonuç yine onaya sunulur');
  const tx = rd('src/i18n/uiTextAi.ts') + rd('src/i18n/uiTextAiRest.ts');
  ok((() => { const i = tx.indexOf('  docGenMenu: {'); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); })(), 'metin 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\ndoc-gen testleri geçti');
})();
