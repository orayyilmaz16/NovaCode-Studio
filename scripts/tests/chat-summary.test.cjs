// Uzun sohbet özeti (G23): src/services/chatSummary.ts + istem + ayar + arayüz bağlantıları. Çalıştırma: node scripts/tests/chat-summary.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const P = require(path.join(root, 'electron/ai/ai-prompts.cjs'));
(async () => {
  ok(Object.prototype.hasOwnProperty.call(P.CODE_ASK, 'chat-summary') && /invent nothing/.test(P.buildExplainPrompt('chat-summary', 'tr')) && /Language: Türkçe/.test(P.buildExplainPrompt('chat-summary', 'tr')), 'istem: uydurma yok, özetle/birleştir, dil seçimi');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const S = await vite.ssrLoadModule('/src/services/chatSummary.ts');
    const m = (id, role, text) => ({ id, role, text });
    const tok = 'gh' + 'p_' + 'A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7r8';
    const dropped = [m('1', 'user', `anahtar ${tok} ile dene`), m('2', 'assistant', '<think>gizli düşünce</think>Tamam, denedim.'), m('3', 'user', '   ')];
    const inp = S.buildSummaryInput(dropped, null);
    ok(inp && !inp.includes(tok) && !inp.includes('gizli düşünce') && inp.includes('KULLANICI:') && inp.includes('ASİSTAN: Tamam') && !inp.includes('KULLANICI: \n'), 'girdi: sır maskelenir, düşünme izi atılır, boş ileti geçilir', inp);
    ok(S.buildSummaryInput([m('1', 'user', ' ')], null) === null && S.buildSummaryInput([], null) === null, 'yalnız boş iletiler → null');
    ok(S.buildSummaryInput([m('1', 'user', ' ')], { text: 'eski', upTo: '0' }) === null, 'yeni içerik yoksa yalnız önceki özetle de çağrılmaz');
    ok(S.buildSummaryInput([m('1', 'user', 'x')], { text: 'eski özet', upTo: '0' }).startsWith('ÖNCEKİ ÖZET: eski özet'), 'önceki özet birleştirmek için girdiye eklenir');
    const long = Array.from({ length: 40 }, (_, i) => m(String(i), 'user', ('k' + i + ' ').repeat(400)));
    const li = S.buildSummaryInput(long, null);
    ok(li.length <= S.SUMMARY_IN_MAX && li.includes('k39'), 'uzun girdi sınırlanır, en yeni kısım korunur');
    let seen = '';
    const r1 = await S.summarize(dropped, null, async (c) => { seen = c; return { ok: true, text: '  • hedef: test  ' }; });
    ok(r1 && r1.text === '• hedef: test' && r1.upTo === '3' && !seen.includes(tok), 'özet: kırpılmış metin, upTo son atılan ileti, model temiz girdi alır');
    ok((await S.summarize(dropped, null, async () => ({ ok: false, error: 'failed' }))) === null && (await S.summarize(dropped, null, async () => ({ ok: true, text: '   ' }))) === null, 'model hatası/boş yanıt → null (düz kırpmaya dönülür)');
    ok((await S.summarize(dropped, null, async () => ({ ok: true, text: 'a'.repeat(5000) }))).text.length === S.SUMMARY_OUT_MAX, 'saklanan özet 1500 karakterle sınırlı');
    // artımlı plan
    const d3 = [m('a', 'user', '1'), m('b', 'assistant', '2'), m('c', 'user', '3')];
    ok(S.planSummary({ text: 't', upTo: 'c' }, d3).reuse === true, 'plan: tüm atılanlar kapsanıyorsa yeniden kullan');
    const inc = S.planSummary({ text: 't', upTo: 'a' }, d3);
    ok(!inc.reuse && inc.fresh.map((x) => x.id).join() === 'b,c' && inc.prev.text === 't', 'plan: sonradan atılanlar önceki özetle birleştirilir');
    const stale = S.planSummary({ text: 't', upTo: 'zzz' }, d3);
    ok(!stale.reuse && stale.fresh.length === 3 && stale.prev === null, 'plan: kapsanan ileti yoksa sıfırdan');
    ok(!S.planSummary(null, d3).reuse, 'plan: özet yoksa özetlenir');
    const ws = S.withSummary([m('x', 'user', 'soru')], { text: 'özet', upTo: 'c' }, '[Özet]');
    ok(ws.length === 2 && ws[0].role === 'user' && ws[0].text === '[Özet]\nözet' && ws[1].text === 'soru' && S.withSummary([m('x', 'user', 's')], null, 'L').length === 1, 'özet modele ilk ileti olarak eklenir; yoksa değişmez');
  } finally { await vite.close(); }
  const ai = rd('src/components/AIAssistant.tsx');
  ok(/values\.aiCtxSummary && trimmed\.dropped/.test(ai) && /planSummary\(session\.summary, droppedMsgs\)/.test(ai) && /withSummary\(trimmed\.messages\.map/.test(ai) && /'aiCtxSummary'/.test(ai) && /<SummaryCard summary=\{session\.summary\}/.test(ai), 'sohbet: ayar açıkken özetlenir, özet modele eklenir, kart görünür');
  const sch = JSON.parse(rd('src/services/settingsSchema.json'));
  const st = JSON.stringify(sch).match(/"id":\s*"aiCtxSummary"[^}]*/);
  ok(st && /"default":\s*false/.test(st[0]) && /"type":\s*"toggle"/.test(st[0]), 'ayar kapalı varsayılan (toggle)');
  ok(/summary: s\.summary && typeof s\.summary\.text === 'string'/.test(rd('src/services/aiClient.ts')), 'depodan okurken özet doğrulanır');
  const tx = rd('src/i18n/uiTextAiChat.ts');
  ok(['aiSumTitle', 'aiSumEdited', 'aiSumDelete', 'aiSumHint', 'aiSumLabel', 'aiSumBusy'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\nchat-summary testleri geçti');
})();
