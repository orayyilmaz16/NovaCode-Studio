// Ajan görev panosu (G30): sütunlara ayırma (src/services/agentKanban.ts), pano bileşeni bağlantısı, 8 dil. Çalıştırma: node scripts/tests/agent-kanban.test.cjs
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
    const K = await vite.ssrLoadModule('/src/services/agentKanban.ts');
    const run = (id, status, s, e = 0) => ({ runId: id, label: id, status, step: 1, startedAt: s, endedAt: e, files: [], conflicts: [], error: '' });
    const g = K.groupKanban([run('a', 'running', 30), run('b', 'approval', 20), run('c', 'done', 5, 100), run('d', 'error', 6, 200), run('e', 'cancelled', 7, 150), run('f', 'running', 10)]);
    ok(g.running.map((r) => r.runId).join() === 'f,a', 'sürüyor: en eski başlayan önce');
    ok(g.review.map((r) => r.runId).join() === 'b', 'onay bekleyen "inceleme" sütununda');
    ok(g.done.map((r) => r.runId).join() === 'd,e,c', 'bitti (hata/iptal dahil): en yeni biten önce', g.done.map((r) => r.runId).join());
    ok(K.KANBAN_COLUMNS.join() === 'running,review,done', 'sütun sırası');
    const e = K.groupKanban([]);
    ok(!e.running.length && !e.review.length && !e.done.length, 'boş liste');
  } finally { await vite.close(); }
  const pane = rd('src/components/AgentBoardPane.tsx');
  ok(/KanbanView runs=\{runs\}/.test(pane) && /aria-pressed=\{view === v\}/.test(pane) && /nova\.agentBoard\.view/.test(pane), 'pano: liste/pano geçişi, seçim yerelde tutulur');
  ok(!/ai\?\.cancel/.test(rd('src/components/AgentBoardPane.tsx').split('function KanbanView')[1].split('export function AgentBoardPane')[0]), 'kanban kartları yalnız gösterir (durdurma/eylem yok)');
  const txt = rd('src/i18n/uiTextAgentBoard.ts');
  const keys = ['abViewList', 'abViewBoard', 'abColRunning', 'abColReview', 'abColDone', 'abColEmpty', 'abConflictBadge'];
  ok(keys.every((k) => { const i = txt.indexOf(`  ${k}: {`); if (i < 0) return false; const b = txt.slice(i, txt.indexOf('\n  },', i) + 1); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((x) => new RegExp(`\\b${x}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\nagent-kanban testleri geçti');
})();
