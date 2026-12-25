// Sohbet dalları (G40): chatBranch.branchAt/relatedBranches + arayüz bağlantıları. Çalıştırma: node scripts/tests/chat-dal.test.cjs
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
    const A = await vite.ssrLoadModule('/src/services/aiClient.ts');
    const mk = (id, role, text, x = {}) => ({ id, role, text, ...x });
    const s = { ...A.newSession('ask'), title: 'Sohbet', messages: [mk('1', 'user', 'a'), mk('2', 'assistant', 'b', { bookmark: true }), mk('3', 'user', 'c'), mk('4', 'assistant', 'd')] };
    const d = B.branchAt(s, '2', 'dal');
    ok(d && d.messages.length === 2 && d.messages[1].text === 'b' && d.branchOf === s.id && d.title === 'Sohbet (dal)' && d.id !== s.id, 'dal: iletiye kadar (dahil) kopyalanır, kök işaretlenir');
    ok(d.messages.every((m, i) => m.id !== s.messages[i].id) && !d.messages[1].bookmark && s.messages.length === 4 && s.messages[1].bookmark === true, 'kopya yeni kimlik alır; asıl sohbet değişmez; yer imi taşınmaz');
    const dd = B.branchAt(d, d.messages[0].id, 'dal');
    ok(dd.branchOf === s.id, 'dal dalı da aynı köke bağlanır');
    ok(B.branchAt(s, 'yok', 'x') === null && B.branchAt({ ...s, messages: [mk('1', 'assistant', 'x', { streaming: true })] }, '1', 'x') === null && B.branchAt({ ...s, messages: [mk('1', 'user', '  ')] }, '1', 'x') === null, 'bulunamayan/akan/boş ileti → null');
    const other = A.newSession('ask');
    const rel = B.relatedBranches([other, d, s, dd], d);
    ok(rel.length === 3 && rel[0].id === s.id && !rel.some((x) => x.id === other.id), 'ilişkili dallar: kök başta, ilgisiz sohbet yok');
    ok(B.relatedBranches([s, other], s).length === 0, 'dalı olmayan sohbette çubuk boş');
    const norm = A.normalizeSessions ? A.normalizeSessions([{ ...d, branchOf: 'x'.repeat(200) }, { ...dd }]) : null;
    if (norm) ok(norm[0].branchOf === undefined && norm[1].branchOf === s.id, 'depodan okurken branchOf doğrulanır (uzun/yanlış tür atılır)');
  } finally { await vite.close(); }
  const ai = rd('src/components/AIAssistant.tsx');
  ok(/data-branch-msg/.test(ai) && /const branchHere = /.test(ai) && /<BranchBar items=\{relatedBranches\(sessions, session\)\}/.test(ai), 'arayüz: ileti düğmesi ve dal çubuğu bağlı');
  const tx = rd('src/i18n/uiTextAiChat.ts');
  ok(['aiBranchHere', 'aiBranchName', 'aiBranchMade', 'aiBranchBar', 'aiBranchMain', 'aiBranchN'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\nchat-dal testleri geçti');
})();
