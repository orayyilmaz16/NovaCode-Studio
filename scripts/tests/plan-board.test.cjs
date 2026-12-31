// Ajan görev panosu (G1): src/services/agentPlan.ts düzenleme/ilerleme mantığı + PlanApproval bağlantısı. Çalıştırma: node scripts/tests/plan-board.test.cjs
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
    const P = await vite.ssrLoadModule('/src/services/agentPlan.ts');
    const base = P.parsePlanSteps('1. oku\n2. yaz\n3. test et');
    ok(base.length === 3, 'plan ayrıştırılır');
    const a = P.addStep(base, '  belge\nekle ');
    ok(a.length === 4 && a[3].n === 4 && a[3].text === 'belge ekle', 'adım ekle: yeni numara, satır sonu tek satıra iner');
    ok(P.addStep(base, 'x').length === 3 && P.addStep(base, '   ').length === 3, 'çok kısa/boş adım eklenmez');
    const full = Array.from({ length: 20 }, (_, i) => ({ n: i + 1, text: 'adım ' + i }));
    ok(P.addStep(full, 'yeni adım').length === 20, 'en çok 20 adım');
    ok(P.removeStep(a, 2).map((s) => s.n).join() === '1,3,4', 'adım sil');
    ok(P.moveStep(a, 3, -1).map((s) => s.n).join() === '1,3,2,4' && P.moveStep(a, 1, -1).map((s) => s.n).join() === '1,2,3,4' && P.moveStep(a, 4, 1).map((s) => s.n).join() === '1,2,3,4' && P.moveStep(a, 9, 1).length === 4, 'taşı: sınırlarda ve bilinmeyen numarada değişmez');
    const ap = P.applyPrompt(P.moveStep(a, 3, -1), new Set([1, 2, 3, 4]));
    ok(ap.indexOf('3. test et') < ap.indexOf('2. yaz'), 'uygulama istemi düzenlenmiş sırayı izler');
    ok(/STEP <number>: done/.test(ap) && /blocked - <short reason>/.test(ap), 'istem ilerleme satırı ister');
    const pr = P.parseProgress('Başladım\nSTEP 1: done\n- **STEP 2**: blocked - izin yok\nSTEP 9: done\nSTEP 1: blocked — sonradan', [1, 2, 3]);
    ok(pr.get(1).state === 'blocked' && pr.get(1).note === 'sonradan' && pr.get(2).state === 'blocked' && pr.get(2).note === 'izin yok' && !pr.has(9) && pr.size === 2, 'ilerleme satırları: sonraki ezer, bilinmeyen numara atılır', JSON.stringify([...pr]));
    ok(P.parseProgress('metin STEP 1: done ortada', [1]).size === 0, 'satır başında olmayan işaret sayılmaz');
    const sel = new Set([1, 2, 3]);
    const g = (started, running, txt) => [...P.stepStates(a, sel, started, running, txt)].map(([n, v]) => n + v.state).join();
    ok(g(false, false, '') === '1todo,2todo,3todo,4skipped', 'başlamadan: yapılacak; seçilmeyen atlandı');
    ok(g(true, true, '') === '1doing,2todo,3todo,4skipped', 'çalışırken ilk adım sürüyor');
    ok(g(true, true, 'STEP 1: done') === '1done,2doing,3todo,4skipped', 'biten adımın ardından sıradaki sürüyor');
    ok(g(true, false, 'STEP 1: done\nSTEP 2: blocked - x') === '1done,2blocked,3todo,4skipped', 'ajan durunca doing kalmaz; engelli gösterilir');
  } finally { await vite.close(); }
  const pa = rd('src/components/PlanApproval.tsx');
  ok(/data-plan-add/.test(pa) && /moveStep\(steps/.test(pa) && /removeStep\(steps/.test(pa) && /stepStates\(steps, chosen, done, busy, followText\)/.test(pa), 'bileşen: ekle/sil/taşı ve canlı durum bağlı');
  ok(/followText=\{allMsgs\.slice\(mi \+ 1\)/.test(rd('src/components/AIAssistant.tsx')), 'sohbet plandan sonraki ajan yanıtlarını panoya verir');
  const tx = rd('src/i18n/uiTextAi.ts') + rd('src/i18n/uiTextAiRest.ts');
  ok(['aiPlanAdd', 'aiPlanRemove', 'aiPlanUp', 'aiPlanDown', 'aiPlanTodo', 'aiPlanDoing', 'aiPlanDone', 'aiPlanBlocked', 'aiPlanSkipped'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  console.log(fails ? `\n${fails} test başarısız` : '\nplan-board testleri geçti');
})();
