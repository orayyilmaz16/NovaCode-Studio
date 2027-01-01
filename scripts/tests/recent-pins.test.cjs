// src/services/recentPins.ts: son projeleri sabitleme (PR9).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };
(async () => {
  const root = path.join(__dirname, '..', '..');
  const { createServer } = await import('vite');
  const vite = await createServer({ root, configFile: false, logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
  try {
    const P = await vite.ssrLoadModule('/src/services/recentPins.ts');
    ok(P.sanitizePins(['a', 'a', '', 5, null, 'b\nc', 'x'.repeat(2000), 'ok']).join() === 'a,ok', 'bozuk, yinelenen, denetim karakterli ve aşırı uzun yol atılır');
    ok(P.sanitizePins('x').length === 0 && P.sanitizePins(Array.from({ length: 30 }, (_, i) => 'p' + i)).length === P.MAX_PINS, 'dizi değilse boş; en çok 10 sabit');
    let p = P.togglePin([], 'a'); p = P.togglePin(p, 'b');
    ok(p.join() === 'b,a' && P.togglePin(p, 'b').join() === 'a', 'sabitleme başa ekler, ikinci tıklama kaldırır');
    const list = [{ path: 'x' }, { path: 'a' }, { path: 'y' }, { path: 'b' }];
    ok(P.orderRecent(list, ['b', 'a']).map((f) => f.path).join() === 'b,a,x,y', 'sabitlenenler sabitleme sırasıyla önce, gerisi gelen sırayla');
    ok(P.orderRecent(list, ['gone', 'a']).map((f) => f.path).join() === 'a,x,y,b' && P.orderRecent(list, []).length === 4, 'listede olmayan sabit yok sayılır, öğe kaybolmaz/çoğalmaz');
    const keys = JSON.parse(fs.readFileSync(path.join(root, 'scripts/storage-keys.json'), 'utf8'));
    ok(keys['nova.recent.pinned.v1']?.tur === 'icerik', 'depo anahtarı içerik sınıfında (yolda kullanıcı adı olabilir; yerel, KVKK)');
    const lp = fs.readFileSync(path.join(root, 'src/components/LandingPage.tsx'), 'utf8');
    ok(/orderRecent\(recentFolders, pins\)/.test(lp) && /storePins\(next\)/.test(lp) && /aria-pressed=\{pins\.includes\(f\.path\)\}/.test(lp), 'karşılama: sıralama, kaydetme ve erişilebilir düğme bağlı');
    console.log(`recent-pins: ${n} denetim geçti`);
  } finally { await vite.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
