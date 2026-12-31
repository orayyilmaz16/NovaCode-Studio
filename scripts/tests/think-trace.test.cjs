// Düşünme izi (G46): src/services/thinkTrace.ts + sohbet/dışa aktarma/geçmiş bağlantıları. Çalıştırma: node scripts/tests/think-trace.test.cjs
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
    const T = await vite.ssrLoadModule('/src/services/thinkTrace.ts');
    const s1 = T.splitThink('<think>\nönce şunu düşün\n</think>\n\nSonuç: 42');
    ok(s1.length === 2 && s1[0].think && s1[0].text === 'önce şunu düşün' && !s1[0].open && !s1[1].think && s1[1].text.trim() === 'Sonuç: 42', 'tam blok: düşünme + yanıt');
    const s2 = T.splitThink('<think>hâlâ düşünüyor');
    ok(s2.length === 1 && s2[0].think && s2[0].open && s2[0].text === 'hâlâ düşünüyor', 'kapanmamış blok (akış) open=true');
    const s3 = T.splitThink('a <think>x</think> b <THINK>y</THINK> c');
    ok(s3.filter((x) => x.think).length === 2 && s3.map((x) => x.text).join('|') === 'a |x| b |y| c', 'çoklu blok ve büyük harf');
    ok(T.splitThink('düz metin').length === 1 && !T.splitThink('düz metin')[0].think && T.splitThink('')[0].text === '', 'etiketsiz metin tek parça; boş metin güvenli');
    ok(T.splitThink('<think></think>x').filter((x) => x.think)[0].text === '' && T.stripThink('<think></think>x') === 'x', 'boş blok');
    ok(T.stripThink('<think>gizli</think>\n\nCevap') === 'Cevap' && T.stripThink('<think>yarım') === '' && T.stripThink('etiket yok') === 'etiket yok', 'stripThink: blokları atar, başındaki boşluğu toparlar');
    ok(!T.stripThink('x <think>a</think> y <think>b').includes('think') , 'kapanmamış son blok da atılır');
    ok(T.hasThink('<Think>') && !T.hasThink('thinking about it'), 'hasThink');
    const big = '<think>' + 'a'.repeat(200000) + '</think>' + 'son';
    const t0 = Date.now(); const r = T.splitThink(big);
    ok(r.length === 2 && Date.now() - t0 < 500, 'büyük blok hızlı (ReDoS yok)');
    const A = await vite.ssrLoadModule('/src/services/aiClient.ts');
    const md = A.sessionToMarkdown({ id: 'x', title: 'T', mode: 'ask', createdAt: 1, updatedAt: 1, messages: [{ id: '1', role: 'user', text: 'soru' }, { id: '2', role: 'assistant', text: '<think>iç ses</think>\nyanıt' }, { id: '3', role: 'assistant', text: '<think>yalnız düşünce</think>' }] }, 'Sen', 'Nova');
    ok(md.includes('yanıt') && !md.includes('iç ses') && !md.includes('yalnız düşünce') && !md.includes('<think>') && md.match(/## Nova/g).length === 1, 'Markdown dışa aktarma düşünmeyi içermez');
    const C = await vite.ssrLoadModule('/src/services/chatTransfer.ts');
    const js = C.exportJson({ id: 'x', title: 'T', mode: 'ask', createdAt: 1, updatedAt: 1, messages: [{ id: '2', role: 'assistant', text: '<think>iç ses</think>\nyanıt' }] });
    ok(!js.includes('iç ses') && js.includes('yanıt'), 'JSON dışa aktarma düşünmeyi içermez');
  } finally { await vite.close(); }
  const ai = rd('src/components/AIAssistant.tsx') + rd('src/components/AIAssistantParts.tsx');
  ok(/data-think/.test(ai) && /<details/.test(ai) && /stripThink\(m\.text\)\} className="mt-1"/.test(ai) && /<CopyMsg text=\{stripThink\(m\.text\)\} \/>/.test(ai), 'arayüz: katlı blok ve kopyalamada hariç');
  ok(/: stripThink\(m\.text\), \/\/ eski düşünme/.test(ai), 'model geçmişinde eski düşünme izleri gönderilmez');
  const tx = rd('src/i18n/uiTextAi.ts') + rd('src/i18n/uiTextAiRest.ts');
  ok(['aiThinkDone', 'aiThinkBusy'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\nthink-trace testleri geçti');
})();
