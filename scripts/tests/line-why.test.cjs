// Commit geçmişi soru-cevap (G56): src/services/lineWhy.ts + istem + kart/menü bağlantıları. Çalıştırma: node scripts/tests/line-why.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const P = require(path.join(root, 'electron/ai/ai-prompts.cjs'));
(async () => {
  ok(Object.prototype.hasOwnProperty.call(P.CODE_ASK, 'line-why') && /yalnız commit iletisine ve farka dayan/.test(P.CODE_ASK['line-why']) && /Dil: Türkçe/.test(P.buildExplainPrompt('line-why', 'tr')), 'istem: yalnız ileti ve farka dayanır, niyet tahmini işaretlenir, dil seçimi');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const W = await vite.ssrLoadModule('/src/services/lineWhy.ts');
    const before = 'a\nb\nc\nd\ne\nf\ng\nh\n'; const after = 'a\nb\nc\nd\nE2\nf\ng\nh\n';
    const d = W.compactDiff(before, after);
    ok(!d.big && d.text.includes('- e') && d.text.includes('+ E2') && !d.text.includes('big'), 'fark: yalnız değişen satırlar ve bağlam');
    ok(W.compactDiff('x', 'x').text === '' && !W.compactDiff('x', 'x').big, 'fark yoksa boş');
    const big = W.compactDiff(Array.from({ length: 900 }, (_, i) => 'a' + i).join('\n'), Array.from({ length: 900 }, (_, i) => 'b' + i).join('\n'));
    ok(big.big && big.text === '', 'çok geniş değişimde ayrıntı verilmez (O(n²) korunur)');
    const tok = 'gh' + 'p_' + 'A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7r8';
    const bl = { hash: 'abc12345', author: 'Ayşe', ts: Date.UTC(2026, 11, 3, 12), summary: 'fix: zaman aşımı' };
    const c = W.buildWhyContext('/p/src/a.ts', 42, `  const t = "${tok}";`, bl, before, after);
    ok(c && c.text.includes('Dosya: a.ts') && c.text.includes('Satır 42') && c.text.includes('abc12345 · Ayşe · 03.12.2026') && c.text.includes('İleti: fix: zaman aşımı') && !c.text.includes(tok), 'bağlam: dosya, satır, commit, yazar, GG.AA.YYYY, ileti; sır maskelenir', c && c.text);
    ok(W.buildWhyContext('/p/.env', 1, 'x', bl, '', '') === null && W.buildWhyContext('/p/a.ts', 1, 'x', { hash: '' }, '', '') === null, 'gizli dosya ve blame yoksa null');
    ok(W.buildWhyContext('/p/a.ts', 1, 'x', bl, 'a\n', 'a\n').text.includes('metin farkı yok'), 'farksız commit bildirilir');
    // lineWhy akışı: sahte electronAPI + sahte model
    let asked = '';
    globalThis.window = { electronAPI: {
      gitBlameLine: async (r, rel, l) => (rel === 'src/a.ts' && l === 5 ? { success: true, ...bl } : { success: true, none: true }),
      gitDiffFile: async (r, o) => (o.ref === 'abc12345' && o.path === 'src/a.ts' ? { success: true, original: before, modified: after } : { success: false }),
      ai: { explain: async (req) => { asked = req.context; return { success: true, text: 'Zaman aşımı için değişti.' }; } },
    } };
    const ok1 = await W.lineWhy({ file: 'C:/p/src/a.ts', root: 'C:/p', line: 5, lineText: 'E2' });
    ok(ok1.ok && /Zaman aşımı/.test(ok1.text) && /\+ E2/.test(asked), 'uçtan uca: blame → fark → model');
    ok((await W.lineWhy({ file: 'C:/p/src/a.ts', root: 'C:/p', line: 9, lineText: 'x' })).error === 'none', 'geçmişi olmayan satır → none');
    ok((await W.lineWhy({ file: 'D:/baska/a.ts', root: 'C:/p', line: 5, lineText: 'x' })).error === 'nogit', 'depo dışı dosya → nogit');
    ok((await W.lineWhy({ file: 'C:/p/.env', root: 'C:/p', line: 1, lineText: 'x' })).error === 'secret', 'gizli dosya → secret (git çağrılmaz)');
    delete globalThis.window;
  } finally { await vite.close(); }
  const ea = rd('src/components/EditorArea.tsx');
  ok(/id: 'nova\.lineWhy'/.test(ea) && /kind: 'line-why'/.test(ea) && /where: \{ root: rootPath, line: pos\.lineNumber \}/.test(ea), 'editör: bağlam menüsü eylemi, depo kökü ve satır ile');
  const card = rd('src/components/CodeAskCard.tsx');
  ok(/'line-why': 'lwTitle'/.test(card) && /'lwNone'/.test(card) && !/dangerouslySetInnerHTML/.test(card), 'kart: başlık ve hata iletileri; düz metin');
  ok(/hasOwnProperty\.call\(CODE_ASK, r\.kind\)/.test(rd('electron/ai/ai.cjs')), 'ai:explain tür beyaz listesi');
  const tx = rd('src/i18n/uiTextAi.ts') + rd('src/i18n/uiTextAiRest.ts');
  ok(['lwMenu', 'lwTitle', 'lwNone', 'lwNoGit'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\nline-why testleri geçti');
})();
