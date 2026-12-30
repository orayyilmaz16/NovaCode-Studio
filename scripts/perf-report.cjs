// Açılış geçmişi özeti: son açılışların ve kapanışların süre dağılımı (yerel `perf-history.json`; yalnız ms, kişisel veri yok).
// Kullanım: npm run perf:report [-- --file <yol>] [--json]   Varsayılan: kullanıcı veri klasörü (dev: electron:dev ile aynı).
// Kural: docs/brain/actions/performance.md
const fs = require('fs');
const os = require('os');
const path = require('path');
const perf = require('../electron/app/perf.cjs');

const argv = process.argv.slice(2);
const opt = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined; };

function defaultFile() {
  const name = 'novacode-studio', product = 'NovaCode Studio';
  const base = process.platform === 'win32' ? (process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'))
    : process.platform === 'darwin' ? path.join(os.homedir(), 'Library', 'Application Support')
    : (process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config'));
  return [path.join(base, product), path.join(base, name)].map((d) => path.join(d, 'perf-history.json')).find((f) => fs.existsSync(f)) || path.join(base, product, 'perf-history.json');
}

function render(sum) {
  const L = { ready_ms: 'pencere hazır', loaded_ms: 'sayfa yüklendi', deferred_ms: 'ertelenmiş modüller', fcp_ms: 'ilk boyama', interactive_ms: 'etkileşime hazır', quit_ms: 'kapanış kancaları' };
  const lines = [`Açılış geçmişi: ${sum.count} kayıt (${sum.cold} soğuk, özete girmez)`];
  for (const m of perf.METRICS) {
    const x = sum.metrics[m];
    lines.push(x ? `  ${L[m].padEnd(20)} p50 ${String(x.p50).padStart(7)} ms · p95 ${String(x.p95).padStart(7)} ms · en iyi ${String(x.min).padStart(7)} · en kötü ${String(x.max).padStart(7)}  (n=${x.n})` : `  ${L[m].padEnd(20)} veri yok`);
  }
  return lines.join('\n');
}

if (require.main === module) {
  const file = opt('--file') || defaultFile();
  if (!fs.existsSync(file)) { console.log('Açılış geçmişi yok (uygulama henüz açılmamış ya da eski sürüm). Dosya: perf-history.json'); process.exit(0); }
  const sum = perf.summarize(perf.loadHistory(file));
  console.log(argv.includes('--json') ? JSON.stringify(sum, null, 2) : render(sum));
}

module.exports = { render };
