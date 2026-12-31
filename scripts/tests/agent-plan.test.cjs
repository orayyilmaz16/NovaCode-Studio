// Ajan planı onayı (/plan) ve test üretme (/tests): src/services/agentPlan.ts + AIAssistant/PlanApproval bağlantıları.
// Çalışma: node scripts/tests/agent-plan.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const A = await vite.ssrLoadModule('/src/services/agentPlan.ts');
    const reply = 'Plan:\n1. Read config\n2) **Add** the flag\n```\n3. not a step\n```\n3. Run tests\n- bullet\n';
    const st = A.parsePlanSteps(reply);
    ok(st.map((s) => s.n).join() === '1,2,3' && st[1].text === 'Add the flag', 'numaralı adımlar çıkarılır (1. ve 2), kalın işaret atılır, kod çiti içi yok sayılır', JSON.stringify(st));
    ok(A.parsePlanSteps('1. tek adım').length === 0 && A.parsePlanSteps('merhaba').length === 0 && A.parsePlanSteps(null).length === 0, 'tek adım / düz metin / null → plan yok');
    const many = Array.from({ length: 40 }, (_, i) => `${(i % 99) + 1}. adım ${i}`).join('\n');
    ok(A.parsePlanSteps(many).length === A.MAX_PLAN_STEPS, 'en çok 20 adım');
    ok(A.applyPrompt(st, new Set()) === null, 'hiç seçilmediyse uygulama isteği yok');
    const p = A.applyPrompt(st, new Set([1, 3]));
    ok(/ONLY these steps/.test(p) && /1\. Read config\n3\. Run tests/.test(p) && /Skip these steps[^]*2\. Add the flag/.test(p), 'yalnız seçilenler uygulanır, seçilmeyenler açıkça atlanır');
    ok(!/Skip these steps/.test(A.applyPrompt(st, new Set([1, 2, 3]))), 'hepsi seçiliyse atlama bölümü yok');
    const pp = A.planPrompt('X yap');
    ok(/Do NOT modify files, do NOT run commands/.test(pp) && pp.endsWith('Task: X yap'), 'plan isteği: değiştirme/komut yasak, görev sonda');
    const tg = A.testGenPrompt('src/a.ts', '  function f(){}  ', 'sınır durumları');
    ok(/selected code/.test(tg) && /function f\(\)\{\}/.test(tg) && /Run|run it/.test(tg) && /fix the TEST first/.test(tg), 'test üretme: seçim, çalıştır, önce testi düzelt');
    const big = A.testGenPrompt('a.ts', 'x'.repeat(9000), '');
    ok(big.length < 7200, 'seçim 6000 karakterle sınırlı');
    ok(/the file "a\.ts"/.test(A.testGenPrompt('a.ts', '', '')) && /the active file/.test(A.testGenPrompt('', '', '')), 'seçim yoksa dosya adı / etkin dosya');
    const ai = rd('src/components/AIAssistant.tsx');
    ok(/name === 'plan' && mode === 'agent'/.test(ai) && /name === 'tests' && mode === 'agent'/.test(ai) && /!isSecretFileName\(activeFile\) \? getSelectedText\(\) : ''\, rest\.trim\(\)\.slice\(0, 200\)\)/.test(ai) && /<PlanApproval /.test(ai), 'AIAssistant: yalnız ajan kipinde; gizli dosyada seçim modele gitmez; plan onayı bağlı');
    const tx = rd('src/i18n/uiTextAi.ts') + rd('src/i18n/uiTextAiRest.ts');
    ok(['aiPlanTitle', 'aiPlanApply', 'aiPlanSent'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'plan metinleri 8 dilde');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\nagent-plan testleri geçti');
})();
