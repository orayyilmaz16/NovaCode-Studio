// Bağlam penceresi göstergesi: electron/ai/model-info.cjs (ağsız, sahte fetch) + src/services/contextMeter.ts + bağlantılar.
// Çalışma: node scripts/tests/context-meter.test.cjs
const fs = require('fs');
const path = require('path');
const M = require('../../electron/ai/model-info.cjs');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
(async () => {
  ok(M.parseContextLength({ model_info: { 'general.architecture': 'llama', 'llama.context_length': 131072 } }) === 131072, 'context_length okunur');
  ok(M.parseContextLength({ model_info: { 'qwen2.context_length': '32768' } }) === 32768, 'metin sayı da kabul');
  ok([null, {}, { model_info: null }, { model_info: { 'x.context_length': 10 } }, { model_info: { 'x.context_length': 1e12 } }, { model_info: { 'x.context_length': 'abc' } }, { model_info: { 'context_length_x': 4096 } }].every((j) => M.parseContextLength(j) === null), 'yok / aralık dışı / sayı değil → null');
  const calls = [];
  const fakeOk = async (url, o) => { calls.push([url, o]); return { ok: true, json: async () => ({ model_info: { 'a.context_length': 8192 } }) }; };
  const r = await M.modelContext({ base: 'http://127.0.0.1:11434', model: 'qwen2.5-coder:7b', fetchImpl: fakeOk });
  ok(r.success && r.context === 8192 && calls[0][0] === 'http://127.0.0.1:11434/api/show' && JSON.parse(calls[0][1].body).model === 'qwen2.5-coder:7b', 'istek /api/show, gövdede yalnız model adı');
  for (const bad of ['', '../x', 'a b', 'x'.repeat(101), 5, null, '-x', 'a;b']) {
    const n = calls.length; const rr = await M.modelContext({ base: 'http://x', model: bad, fetchImpl: fakeOk });
    if (rr.success || calls.length !== n) { ok(false, 'geçersiz model adı reddedilmeli: ' + String(bad)); }
  }
  ok(true, 'geçersiz model adları ağ isteği yapılmadan reddedilir');
  ok(!(await M.modelContext({ base: 'http://x', model: 'm', fetchImpl: async () => ({ ok: false }) })).success && !(await M.modelContext({ base: 'http://x', model: 'm', fetchImpl: async () => { throw new Error('x'); } })).success, 'HTTP hatası / ağ hatası → başarısız (çökmez)');
  const ai = rd('electron/ai/ai.cjs');
  ok(/ai:modelContext/.test(ai) && /isLoopback\(base\)/.test(ai.slice(ai.indexOf('ai:modelContext'), ai.indexOf('ai:modelContext') + 400)), 'IPC yalnız loopback');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const C = await vite.ssrLoadModule('/src/services/contextMeter.ts');
    ok(C.contextState(0, 4096) === null && C.contextState(10, null) === null && C.contextState(10, 0) === null && C.contextState(NaN, 10) === null, 'veri yoksa gösterge yok');
    ok(C.contextState(1000, 4000).level === 'ok' && C.contextState(3200, 4000).level === 'warn' && C.contextState(4000, 4000).level === 'full' && C.contextState(9000, 4000).pct === 225, 'eşikler: %80 uyarı, %100 dolu');
    ok(C.lastPromptTokens([{ usage: { in: 5 } }, { }, { usage: { in: 120 } }, { usage: null }]) === 120 && C.lastPromptTokens(undefined) === 0 && C.lastPromptTokens([]) === 0, 'son yanıtın giriş token\'ı');
    const mk = (role, n) => ({ role, text: 'x'.repeat(Math.round(n * 3.5)) });
    const hist = [mk('user', 1000), mk('assistant', 1000), mk('user', 1000), mk('assistant', 1000), mk('user', 500)];
    ok(C.trimHistory(hist, 0).dropped === 0 && C.trimHistory(hist, 100000).dropped === 0 && C.trimHistory(hist, NaN).dropped === 0, 'kısaltma: bütçe kapalı/yeterliyse dokunulmaz');
    let tr = C.trimHistory(hist, 2700);
    ok(tr.dropped === 2 && tr.messages.length === 3 && tr.messages[0].role === 'user', 'kısaltma: en eski iletiler atılır, geçmiş kullanıcı iletisiyle başlar');
    tr = C.trimHistory(hist, 1800);
    ok(tr.dropped === 4 && tr.messages.length === 1 && tr.messages[0] === hist[4], 'kısaltma: yeni istek (son ileti) bütçeyi aşsa da hep kalır');
    tr = C.trimHistory([mk('assistant', 10), mk('assistant', 10), mk('user', 10)], 30);
    ok(tr.messages[0].role === 'user', 'kısaltma: yanıtla başlayan kalıntı atılır');
    ok(hist.length === 5 && C.trimHistory([mk('user', 5)], 1).dropped === 0, 'kısaltma: kaynak liste değişmez, tek ileti korunur');
    const set = JSON.parse(rd('src/services/settingsSchema.json')).settings.find((x) => x.id === 'aiCtxBudget');
    ok(set && set.default === 0 && set.options[0].value === 0 && /trimHistory\(/.test(rd('src/components/AIAssistant.tsx')) && /'aiCtxBudget'/.test(rd('src/components/AIAssistant.tsx')), 'ayar varsayılan kapalı ve AIAssistant bağlı');
    const ai2 = rd('src/components/AIAssistant.tsx');
    ok(/data-ai-ctx-meter/.test(ai2) && /modelContext\?\.\(model\)/.test(ai2), 'AIAssistant: gösterge bağlı');
    const tx = rd('src/i18n/uiTextAi.ts') + rd('src/i18n/uiTextAiRest.ts');
    ok(['aiCtxMeter', 'aiCtxMeterTip', 'aiCtxMeterWarn'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\ncontext-meter testleri geçti');
})();
