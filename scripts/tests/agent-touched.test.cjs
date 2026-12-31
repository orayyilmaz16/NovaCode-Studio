// Ajan değişiklik rozetleri (G65): src/services/agentTouched.ts + bağlantılar. Çalıştırma: node scripts/tests/agent-touched.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const A = await vite.ssrLoadModule('/src/services/agentTouched.ts');
    let n = 0; const un = A.subscribeAgentTouched(() => n++);
    A.setAgentTouched(['C:\\p\\a.ts', 'c:/p/A.ts', 'C:\\p\\b.ts', 5, '', null]);
    ok(A.getAgentTouched().length === 2 && n === 1, 'tekrar (ayraç/harf farkı) ve geçersiz girdi elenir; abone bilgilendirilir');
    ok(A.isAgentTouched('C:/p/a.ts') && A.isAgentTouched('c:\\P\\B.TS') && !A.isAgentTouched('C:/p/c.ts') && !A.isAgentTouched(undefined) && !A.isAgentTouched(''), 'rozet sorgusu: ayraç ve harf duyarsız');
    ok(A.nextAgentTouched() === 'C:\\p\\a.ts' && A.nextAgentTouched() === 'C:\\p\\b.ts' && A.nextAgentTouched() === 'C:\\p\\a.ts', 'sıradaki dosya döngüsel');
    A.setAgentTouched(['/x/y.ts']);
    ok(A.getAgentTouched().length === 1 && !A.isAgentTouched('C:/p/a.ts') && A.nextAgentTouched() === '/x/y.ts', 'yeni tur öncekinin yerini alır, imleç sıfırlanır');
    A.clearAgentTouched();
    ok(A.getAgentTouched().length === 0 && A.nextAgentTouched() === null && !A.isAgentTouched('/x/y.ts'), 'temizleme');
    A.setAgentTouched(undefined); A.setAgentTouched(Array.from({ length: 500 }, (_, i) => '/f' + i));
    ok(A.getAgentTouched().length === 200, 'en çok 200 yol');
    const before = n; un(); A.clearAgentTouched();
    ok(n === before, 'abonelikten çıkınca bildirim yok');
    const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8');
    ok(/setAgentTouched\(ev\.changed\)/.test(rd('src/components/AIAssistant.tsx')) && /data-agent-touched>/.test(rd('src/components/AIAssistant.tsx')) && /nextAgentTouched\(\)/.test(rd('src/components/AIAssistant.tsx')), 'sohbet: tur sonunda küme güncellenir, "sıradakini incele" çubuğu');
    ok(/isAgentTouched\(item\.path\)/.test(rd('src/components/FileTree.tsx')) && /useAgentTouched\(\)/.test(rd('src/components/FileTree.tsx')), 'gezgin: dosya rozeti');
    ok(/emit\(\{ type: 'done', usage: total, changed: \[\.\.\.ctx\.changed\] \}\)/.test(rd('electron/ai/ai.cjs')), 'ana süreç değişen dosyaları done olayında gönderir');
    const tx = rd('src/i18n/uiTextAi.ts') + rd('src/i18n/uiTextAiRest.ts');
    ok(['aiTouchedTip', 'aiTouchedReview', 'aiTouchedDismiss'].every((k) => { const i = tx.indexOf(`  ${k}: {`); if (i < 0) return false; const b = tx.slice(i, tx.indexOf('\n  },', i)); return ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(b)); }), 'metinler 8 dilde');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\nagent-touched testleri geçti');
})();
