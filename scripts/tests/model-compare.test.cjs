// Yanıt karşılaştırma (G42): src/services/modelCompare.ts, 'compare' istemi, panel bağlantısı, 8 dil. Çalıştırma: node scripts/tests/model-compare.test.cjs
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
    const globalThis_ = globalThis; globalThis_.window = { electronAPI: { ai: { explain: async (req) => { calls.push(req); return req.model === 'bad:1b' ? { success: false, error: 'failed' } : { success: true, text: `yanıt ${req.model}\nortak` }; } } }, setTimeout, clearTimeout };
    globalThis_.localStorage = { getItem: () => null, setItem() {} };
    var calls = [];
    const M = await vite.ssrLoadModule('/src/services/modelCompare.ts');
    ok(M.validCompareModel('qwen2.5-coder:7b') && !M.validCompareModel('a b') && !M.validCompareModel('x'.repeat(61)) && !M.validCompareModel('../x;'), 'model adı doğrulanır');
    ok(M.cleanQuestion('  ' + 'a'.repeat(2000)).length === M.COMPARE_MAX_QUESTION && M.cleanQuestion(null) === '', 'soru kırpılır');
    const d = M.lineDiff('Merhaba\nortak\nsadece a', 'merhaba \nORTAK\nsadece b\nbir de b');
    ok(d.common === 2 && d.onlyA.join() === 'sadece a' && d.onlyB.length === 2 && d.similarity === 50, 'satır farkı: büyük/küçük harf ve boşluk duyarsız', JSON.stringify(d));
    ok(M.lineDiff('', '').similarity === 0, 'boş yanıtlar');
    ok(await M.compareModels('', 'a', 'b') === null && await M.compareModels('s', 'a', 'a') === null && await M.compareModels('s', 'bad name', 'b') === null && calls.length === 0, 'geçersiz girdide model çağrılmaz');
    const r = await M.compareModels('Nedir?', 'm1:7b', 'm2:3b');
    ok(r.a.ok && r.b.ok && calls.length === 2 && calls[0].model === 'm1:7b' && calls[1].model === 'm2:3b' && calls[0].kind === 'compare', 'iki model sırayla, her biri kendi modeliyle sorulur', JSON.stringify(calls));
    const r2 = await M.compareModels('Nedir?', 'm1:7b', 'bad:1b');
    ok(r2.a.ok && !r2.b.ok && r2.b.error === 'failed', 'bir model düşerse diğer yanıt korunur');
  } finally { await vite.close(); }
  const pr = require(path.join(root, 'electron/ai/ai-prompts.cjs'));
  ok(Object.prototype.hasOwnProperty.call(pr.CODE_ASK, 'compare') && /at most 12 short lines/.test(pr.buildExplainPrompt('compare', 'tr')), "ai:explain 'compare' türünü kabul eder");
  const ai = rd('electron/ai/ai.cjs');
  ok(/preferModel: r\.model/.test(ai) && /preferredModel\(preferModel/.test(ai) && /scrubSecrets\(String\(r\.context/.test(ai), 'ana süreç: model yalnız kurulu+güvenli adsa, soru sır maskeli');
  const mgr = rd('src/components/OllamaManager.tsx');
  ok(/ModelComparePanel models=/.test(mgr) && /length >= 2/.test(mgr), 'iki+ model kuruluyken görünür');
  ok(!/writeFile|saveSettings|gitCommit/.test(rd('src/components/ModelComparePanel.tsx')), 'panel hiçbir şey kaydetmez/uygulamaz');
  const txt = rd('src/i18n/uiTextAiPreview.ts');
  const keys = ['mcTitle', 'mcQuestion', 'mcModelA', 'mcModelB', 'mcRun', 'mcBusy', 'mcFailed', 'mcSimilar', 'mcCopy', 'mcCopied', 'mcNote'];
  ok(keys.every((k) => { const i = txt.indexOf(`  ${k}: {`); if (i < 0) return false; const b = txt.slice(i, txt.indexOf('\n  },', i) + 1); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((x) => new RegExp(`\\b${x}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\nmodel-compare testleri geçti');
})();
