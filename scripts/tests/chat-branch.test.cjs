// İletiyi düzenle ve oradan yeniden üret (G41): src/services/chatBranch.ts + arayüz bağlantısı. Çalıştırma: node scripts/tests/chat-branch.test.cjs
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
    const B = await vite.ssrLoadModule('/src/services/chatBranch.ts');
    const s = { id: 's1', title: 'Hata', mode: 'agent', createdAt: 10, updatedAt: 20, pinned: true, messages: [
      { id: 'u1', role: 'user', text: 'ilk soru' },
      { id: 'a1', role: 'assistant', text: 'ilk cevap', tools: [{ id: 't1', name: 'read_file', status: 'ok' }], approvals: [{ id: 'p1', tool: 'write_file' }] },
      { id: 'u2', role: 'user', text: 'ikinci soru' },
      { id: 'a2', role: 'assistant', text: 'ikinci cevap', streaming: true },
      { id: 'u3', role: 'user', text: '🖼', imageCount: 1 }] };
    const r = B.editFromMessage(s, 'u2', 'eski');
    ok(r && r.text === 'ikinci soru' && r.current.messages.map((m) => m.id).join() === 'u1,a1', 'etkin sohbet düzenlenen iletinin öncesine kısalır');
    ok(r.current.id === 's1' && r.current.pinned === true && r.current.title === 'Hata' && r.current.mode === 'agent', 'etkin sohbet kimliği/sabitlemesi/başlığı korunur');
    ok(r.branch.id !== 's1' && r.branch.messages.length === 5 && r.branch.messages.every((m, i) => m.id !== s.messages[i].id && m.text === s.messages[i].text), 'eski dal tüm iletileri yeni kimliklerle kopyalar (hiçbir ileti kaybolmaz)');
    ok(r.branch.title === 'Hata (eski)' && r.branch.titleLocked === true && !r.branch.pinned && r.branch.mode === 'agent' && r.branch.createdAt === 10, 'eski dal: başlık soneki, kilitli, sabitsiz, aynı kip');
    ok(r.branch.messages.every((m) => !m.streaming), 'kopyada akış bayrağı kapalı');
    r.branch.messages[1].tools[0].status = 'x'; r.branch.messages[1].approvals[0].tool = 'y';
    ok(s.messages[1].tools[0].status === 'ok' && s.messages[1].approvals[0].tool === 'write_file', 'kopya özgün araç/onay kartlarını değiştirmez (derin kopya)');
    ok(B.editFromMessage(s, 'a1', 'x') === null && B.editFromMessage(s, 'yok', 'x') === null && B.editFromMessage(s, 'u3', 'x') === null, 'yalnız metinli kullanıcı iletisi düzenlenir (asistan/yok/görsel-only değil)');
    const first = B.editFromMessage(s, 'u1', 'eski');
    ok(first.current.messages.length === 0 && first.branch.messages.length === 5, 'ilk ileti düzenlenirse etkin sohbet boşalır, eski hâl dalda');
    ok(s.messages.length === 5 && s.title === 'Hata', 'girdi nesnesi değişmez');
    ok(B.editFromMessage({ ...s, title: 'x'.repeat(200) }, 'u2', 'eski').branch.title.length <= 70, 'dal başlığı sınırlı');
  } finally { await vite.close(); }
  const ai = rd('src/components/AIAssistant.tsx');
  ok(/const editMessage = \(msgId: string\) => \{\s*if \(busy\) return;/.test(ai) && /flatMap\(\(s\) => \(s\.id === session\.id \? \[r\.current, r\.branch\] : \[s\]\)\)/.test(ai) && /setInput\(r\.text\)/.test(ai), 'arayüz: yanıt sürerken kapalı; etkin sohbet + dal; metin giriş kutusuna');
  ok(/data-edit-msg disabled=\{busy\}/.test(ai), 'düzenle düğmesi kullanıcı iletisinde, meşgulken gizli');
  const tx = rd('src/i18n/uiTextAi.ts') + rd('src/i18n/uiTextAiRest.ts');
  ok(['aiEditMsg', 'aiBranchOld', 'aiEditedFrom'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\nchat-branch testleri geçti');
})();
