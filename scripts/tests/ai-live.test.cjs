// Ajan çıktısı erişilebilirliği (G79): akan metin canlı bölgede değil; yalnız onay/bitiş duyurulur; Alt+Y / Alt+N klavye kararı ve sınırları.
// Çalıştırma: node scripts/tests/ai-live.test.cjs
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
    const L = await vite.ssrLoadModule('/src/services/aiLive.ts');
    const ev = (key, o = {}) => ({ key, altKey: true, ctrlKey: false, metaKey: false, shiftKey: false, ...o });
    ok(L.keyDecision(ev('y')) === 'allow' && L.keyDecision(ev('N')) === 'deny', 'Alt+Y onay, Alt+N ret (büyük/küçük harf)');
    ok(L.keyDecision(ev('y', { altKey: false })) === null && L.keyDecision(ev('y', { ctrlKey: true })) === null && L.keyDecision(ev('n', { shiftKey: true })) === null && L.keyDecision(ev('a')) === null, 'Alt tek başına değilse ya da başka tuşsa karar yok');
    const msgs = [
      { id: 'm1', role: 'assistant', text: '', approvals: [{ id: 'a1', tool: 'write_file', summary: 's', preview: '', decided: 'allow' }] },
      { id: 'm2', role: 'assistant', text: '', approvals: [{ id: 'a2', tool: 'run_command', summary: 'npm test', preview: '' }, { id: 'a3', tool: 'edit_lines', summary: 'x', preview: '' }] },
    ];
    const p = L.firstPending(msgs);
    ok(p && p.msgId === 'm2' && p.approval.id === 'a2', 'en eski karar bekleyen onay seçilir');
    ok(L.firstPending([{ id: 'x', role: 'user', text: '' }]) === null && L.firstPending([msgs[0]]) === null, 'bekleyen yoksa null');
    const A = (o) => ({ id: 'i', tool: 'edit_lines', summary: '', preview: '', ...o });
    ok(L.canKeyAllow(A({})) && L.canKeyAllow(A({ tool: 'write_file' })) && L.canKeyAllow(A({ tool: 'mcp', server: 's', mcpTool: 't' })), 'düşük riskli düzenleme ve MCP klavyeyle onaylanabilir');
    ok(!L.canKeyAllow(A({ tool: 'run_command' })) && !L.canKeyAllow(A({ risk: 'secret' })) && !L.canKeyAllow(A({ tool: 'mcp', destructive: true })) && !L.canKeyAllow(A({ tool: 'bilinmeyen' })), 'komut, riskli, yıkıcı ve bilinmeyen araç yalnız düğmeyle');
    ok(L.clipSummary('a\n  b\t c') === 'a b c' && L.clipSummary('x'.repeat(200)).length === L.LIVE_SUMMARY_MAX && L.clipSummary('x'.repeat(200)).endsWith('…'), 'duyuru özeti tek satır ve kısa');
  } finally { await vite.close(); }
  const ai = rd('src/components/AIAssistant.tsx');
  ok(!/aria-live/.test(ai), 'sohbet akışında canlı bölge yok (akan metin okutulmaz)');
  ok(/announce\(t\('aiLiveApproval'\)[^\n]*'assertive'\)/.test(ai) && /announce\(t\('aiLiveDone'\)\)/.test(ai), 'onay ve bitiş duyurulur');
  ok(/keyDecision\(e\)/.test(ai) && /canKeyAllow\(pend\.approval\)/.test(ai) && /aiLiveNeedClick/.test(ai), 'klavye kararı bağlı; onay sınırı uygulanır');
  const txt = rd('src/i18n/uiTextAi.ts') + rd('src/i18n/uiTextAiRest.ts');
  ok(['aiLiveApproval', 'aiLiveDone', 'aiLiveNeedClick'].every((k) => { const i = txt.indexOf(`  ${k}: {`); if (i < 0) return false; const b = txt.slice(i, txt.indexOf('\n  },', i) + 1); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((x) => new RegExp(`\\b${x}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\nai-live testleri geçti');
})();
