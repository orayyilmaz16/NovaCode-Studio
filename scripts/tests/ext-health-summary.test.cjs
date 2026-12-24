// Eklenti sağlık özeti (durum komutu): çalışma süresi biçimi, izin özeti, host sayaçları ve durum satırı bağı.
// Çalışma: node scripts/tests/ext-health-summary.test.cjs
const fs = require('fs');
const path = require('path');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const rd = (p) => fs.readFileSync(path.join(root, p), 'utf8');
(async () => {
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const P = await vite.ssrLoadModule('/src/services/extSandboxPolicy.ts');
    ok(P.formatUptime(0) === '0:00' && P.formatUptime(45_000) === '0:45' && P.formatUptime(725_000) === '12:05' && P.formatUptime(7_509_000) === '2:05:09', 'çalışma süresi: m:ss ve h:mm:ss');
    ok(P.formatUptime(-5) === '0:00' && P.formatUptime(NaN) === '0:00' && P.formatUptime(999) === '0:00', 'çalışma süresi: negatif/NaN/1 sn altı → 0:00');
    ok(P.permSummary([], 'yok') === 'yok' && P.permSummary(['workspace.read', 'workspace.search'], 'yok') === 'workspace.read, workspace.search', 'izin özeti: boşsa "yok", doluysa kimlikler');
    ok(P.permSummary(['workspace.read', 'rm -rf /', '<b>x</b>'], 'yok') === 'workspace.read' && P.permSummary(['__proto__'], 'yok') === 'yok', 'izin özeti: bilinmeyen/zararlı değerler gösterilmez');
    // Host: sahte ortamla örnek oluşturmadan summaries() boş liste ve süreler
    const H = await vite.ssrLoadModule('/src/services/extSandboxHost.ts');
    const host = new H.ExtHost({ readActive: () => null, canRead: async () => false, onMessage() {}, onStopped() {} });
    ok(Array.isArray(host.summaries()) && host.summaries().length === 0, 'summaries: çalışan eklenti yokken boş');
    const hs = fs.readFileSync(path.join(root, 'src/services/extSandboxHost.ts'), 'utf8');
    ok(/if \(!ok\) inst\.errors\+\+/.test(hs) && /startedAt: Date\.now\(\), errors: 0/.test(hs), 'host: reddedilen her çağrı sayılır; başlangıç zamanı tutulur');
    ok(/summaries\(now: number = Date\.now\(\)\)/.test(hs) && /filter\(\(i\) => i\.state === 'ready'\)/.test(hs) && !/summaries[^}]*\.text|summaries[^}]*result/.test(hs), 'summaries yalnız hazır eklentileri döndürür; içerik/çıktı alanı yok');
    const rt = rd('src/services/extSandboxRuntime.ts');
    ok(/healthExtra\(m\.name, sums\)/.test(rt) && /host\.summaries\(\)/.test(rt), 'durum komutu sağlık özetini satıra ekler');
    const tx = rd('src/i18n/uiTextExtSandbox.ts'); const i = tx.indexOf('esbStatusExtra:'); const blk = tx.slice(i, i + 1600);
    ok(['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'].every((l) => new RegExp(`\\b${l}:`).test(blk.slice(0, blk.search(/\n\s*\},?\s*\n/)))), 'esbStatusExtra 8 dilde');
  } finally { await vite.close(); }
  console.log(fails ? `\n${fails} test başarısız` : '\next-health-summary testleri geçti');
})();
