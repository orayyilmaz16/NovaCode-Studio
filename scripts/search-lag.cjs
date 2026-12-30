#!/usr/bin/env node
// Büyük kökte ana süreç olay döngüsü gecikmesi: dosya listesi + metin araması + dosya adı araması sırasında ana süreç ne kadar tıkanıyor?
//   node scripts/search-lag.cjs [--files 20000] [--check]      Kural: docs/brain/actions/performance.md (eşik: tek gecikme > 100 ms ise aramayı worker'a taşı)
// Gizlilik: yalnız sentetik geçici dosyalar (os.tmpdir), gerçek proje/kullanıcı verisi okunmaz; iş bitince silinir. Çıktı yalnız süredir.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { monitorEventLoopDelay } = require('perf_hooks');
const search = require('../electron/workspace/search.cjs');

const argv = process.argv.slice(2);
const FILES = Math.max(500, Math.min(100000, Number(argv[argv.indexOf('--files') + 1]) || 20000));
const LIMIT_MS = 100; // tek gecikme tavanı (max)
const ms = (t0) => Math.round(Number(process.hrtime.bigint() - t0) / 1e5) / 10;

(async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-lag-'));
  try {
    const line = 'const value = computeSomething(argument); // NovaCode sentetik satır\n';
    const body = line.repeat(30);
    const per = 40, dirs = Math.ceil(FILES / per);
    for (let d = 0; d < dirs; d++) {
      const dir = path.join(root, 'src', `g${d % 50}`, `m${d}`);
      fs.mkdirSync(dir, { recursive: true });
      for (let f = 0; f < per && d * per + f < FILES; f++) fs.writeFileSync(path.join(dir, `f${f}.ts`), body + (d === 7 && f === 3 ? '// needle_xyz\n' : ''));
    }
    const h = monitorEventLoopDelay({ resolution: 1 });
    const rows = [];
    const phase = async (name, fn) => {
      h.reset(); h.enable(); const t = process.hrtime.bigint();
      const res = await fn(); const dur = ms(t); h.disable();
      rows.push({ name, ms: dur, p50: +(h.percentile(50) / 1e6).toFixed(1), p99: +(h.percentile(99) / 1e6).toFixed(1), max: +(h.max / 1e6).toFixed(1), res });
    };
    await phase('dosya listesi', async () => (await search.listFiles(root, undefined, true)).length);
    await phase('metin arama', async () => { const r = await search.searchText(root, { query: 'needle_xyz' }); return r && (r.results ? r.results.length : r.length); });
    await phase('dosya adı arama', async () => { const r = await search.searchFiles(root, 'f3.ts'); return Array.isArray(r) ? r.length : (r && r.length); });
    console.log(`Sentetik ağaç: ${FILES} dosya`);
    for (const r of rows) console.log(`  ${r.name.padEnd(16)} ${String(r.ms).padStart(8)} ms · döngü gecikmesi p50 ${r.p50} · p99 ${r.p99} · en çok ${r.max} ms`);
    const worst = Math.max(...rows.map((r) => r.max));
    console.log(`En kötü tek gecikme: ${worst} ms (tavan ${LIMIT_MS} ms)`);
    if (argv.includes('--check') && worst > LIMIT_MS) { console.error('TAKILMA: arama ana süreci tıkıyor, worker_threads değerlendirilmeli'); process.exitCode = 1; }
  } finally { try { fs.rmSync(root, { recursive: true, force: true }); } catch { /* geçici klasör */ } }
})();
