// Sohbet oturumu token toplamı (src/services/chatUsage.ts) ve AIAssistant bağı.
// Çalışma: node scripts/tests/chat-usage.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const U = await vite.ssrLoadModule('/src/services/chatUsage.ts');
    const t1 = U.sessionUsage([{ usage: { in: 100, out: 40 } }, { text: 'kullanıcı' }, { usage: { in: 50, out: 10 } }]);
    ok(t1.in === 150 && t1.out === 50 && t1.n === 2, 'toplam: usage olan iletiler toplanır, olmayanlar atlanır', JSON.stringify(t1));
    const t2 = U.sessionUsage([{ usage: { in: -5, out: NaN } }, { usage: { in: '9', out: Infinity } }, { usage: null }, null, undefined, { usage: { in: 2.9, out: 1 } }]);
    ok(t2.in === 2 && t2.out === 1 && t2.n === 1, 'geçersiz değerler (negatif, NaN, metin, Infinity, null) 0 sayılır; ondalık aşağı yuvarlanır', JSON.stringify(t2));
    ok(U.sessionUsage(undefined).n === 0 && U.sessionUsage([]).in === 0, 'boş/undefined oturum sıfır');
    ok(U.compactCount(0) === '0' && U.compactCount(999) === '999' && U.compactCount(1000) === '1k' && U.compactCount(1234) === '1.2k' && U.compactCount(12345) === '12k' && U.compactCount(1_250_000) === '1.3M' && U.compactCount(-1) === '0' && U.compactCount(NaN) === '0', 'kısa sayı biçimi: 999, 1k, 1.2k, 12k, 1.3M, geçersiz → 0');
    const ai = fs.readFileSync(path.join(root, 'src/components/AIAssistant.tsx'), 'utf8');
    ok(/sessionUsage\(session\?\.messages\)/.test(ai) && /data-ai-usage-total/.test(ai) && /usageTotal\.n > 0/.test(ai), 'AIAssistant: oturum toplamı yalnız kullanım verisi varken gösterilir');
    const src = fs.readFileSync(path.join(root, 'src/services/chatUsage.ts'), 'utf8');
    ok(!/\.text\b|\.content\b/.test(src.replace(/\/\/.*$/gm, '')), 'servis ileti içeriğini okumaz (yalnız usage sayıları)');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\nchat-usage testleri geçti');
})();
