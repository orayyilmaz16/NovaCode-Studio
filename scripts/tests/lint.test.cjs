// Biome lint kapısı (PROJE-YOL-HARITASI E2): hata düzeyi kural 0; React kural uyarıları scripts/lint-baseline.json tabanını aşmaz.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const root = path.join(__dirname, '..', '..');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };
const bin = path.join(root, 'node_modules', '@biomejs', 'biome', 'bin', 'biome');
if (!fs.existsSync(bin)) { console.log('ok   biome kurulu değil (devDependency yok): atlandı'); process.exit(0); }
const base = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'lint-baseline.json'), 'utf8'));
let out = '';
try { out = execFileSync(process.execPath, [bin, 'lint', '--max-diagnostics=2000', '--reporter=json'], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }); }
catch (e) { out = String(e.stdout || ''); }
let j = null;
try { j = JSON.parse(out); } catch { /* aşağıda hata */ }
ok(!!j, 'biome çıktısı okundu');
if (j) {
  ok(j.summary.errors === 0, `hata düzeyi bulgu yok (${j.summary.errors})`);
  const cnt = {};
  for (const d of j.diagnostics) if (d.severity === 'warning' && d.category) cnt[d.category] = (cnt[d.category] || 0) + 1;
  for (const k of Object.keys(cnt)) ok(k in base && cnt[k] <= base[k], `${k}: ${cnt[k]} ≤ taban ${base[k] ?? 'yok'}`);
  for (const k of Object.keys(base).filter((x) => !x.startsWith('_'))) {
    if ((cnt[k] || 0) < base[k]) console.log(`not  ${k} tabandan az (${cnt[k] || 0} < ${base[k]}): scripts/lint-baseline.json tabanını düşür`);
  }
}
process.exit(fails ? 1 : 0);
