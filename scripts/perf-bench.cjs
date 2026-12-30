#!/usr/bin/env node
// Performans ölçümü. Kural: docs/brain/actions/performance.md
//   node scripts/perf-bench.cjs fs [--check]        dosya işleme: gezinme, arama, 10 MB okuma (yalnız Node; CI'da çalışır)
//   node scripts/perf-bench.cjs startup --exe <yol> [--check]   paketli uygulamanın açılış/kapanış süresi (yerel; pencere ekran dışında açılır)
// --check: scripts/perf-baseline.json tavanlarını aşarsa 1 ile çıkar. --write-baseline: ölçümü taban olarak yazar (tavan = ölçüm x 3, CI gürültüsü için).
// --key <ad>: taban bölümü (varsayılan: mod adı). CI'daki yavaş runner için `startup_ci` ayrıdır, yerel `startup` tabanı bozulmaz.
// --summary: GITHUB_STEP_SUMMARY varsa ölçümü iş özetine tablo olarak yazar (CI).
// KVKK: yalnız süreler; sentetik geçici dosyalar kullanılır, gerçek proje/kullanıcı verisi okunmaz.
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const { between } = require('../electron/app/perf.cjs');

const BASE_FILE = path.join(__dirname, 'perf-baseline.json');
const args = process.argv.slice(2);
const mode = args[0] === 'startup' ? 'startup' : 'fs';
const flag = (n) => args.includes(n);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : ''; };
const key = opt('--key') || mode;
const ms = (t0) => Math.round(Number(process.hrtime.bigint() - t0) / 1e5) / 10;

async function benchFs() {
  const search = require('../electron/workspace/search.cjs');
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-bench-'));
  try {
    const line = 'const value = computeSomething(argument); // NovaCode sentetik satır\n';
    const out = {};
    // 10 MB dosya ağaçtan ÖNCE yazılıp okunur: binlerce küçük dosya yazımı virüs tarayıcısını meşgul edip ölçümü bozabiliyor.
    const bigFile = path.join(root, 'big.log');
    // Log biçimli içerik: kod benzeri metin Windows Defender'ı tetikleyip ilk okumayı dakikalarca bekletiyordu (ortam etkisi, uygulama değil).
    let n = 0; let i = 0; const parts = [];
    while (n < 10 * 1024 * 1024) { const l = `2026-12-06 10:00:${i % 60} INFO istek tamamlandi sure=${i % 900} ms kimlik=${(i * 7919) % 100000}\n`; parts.push(l); n += l.length; i++; }
    fs.writeFileSync(bigFile, parts.join(''));
    let t = process.hrtime.bigint();
    const buf = await fs.promises.readFile(bigFile, 'utf8');
    out.read10mb_ms = ms(t); out.read10mb_lines = buf.split('\n').length;
    fs.unlinkSync(bigFile);

    // Sentetik ağaç: 60 klasör x 25 dosya (1.500) + yok sayılan node_modules (1.000)
    for (let d = 0; d < 60; d++) {
      const dir = path.join(root, 'src', `m${d}`, 'inner');
      fs.mkdirSync(dir, { recursive: true });
      for (let f = 0; f < 25; f++) fs.writeFileSync(path.join(dir, `f${f}.ts`), line.repeat(40) + (f === 7 ? '// needle_xyz\n' : ''));
    }
    const nm = path.join(root, 'node_modules', 'big');
    fs.mkdirSync(nm, { recursive: true });
    for (let f = 0; f < 1000; f++) fs.writeFileSync(path.join(nm, `x${f}.js`), 'x');

    t = process.hrtime.bigint();
    const files = await search.listFiles(root, undefined, true);
    out.walk_ms = ms(t); out.walk_files = files.length;

    t = process.hrtime.bigint();
    const r = await search.searchText(root, { query: 'needle_xyz' });
    out.search_ms = ms(t); out.search_hits = r.results.length;
    return out;
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
}

function benchStartup() {
  const exe = opt('--exe') || ['release/win-unpacked/NovaCode Studio.exe', 'release/linux-unpacked/novacode-studio', 'release/mac/NovaCode Studio.app/Contents/MacOS/NovaCode Studio'].map((p) => path.join(__dirname, '..', p)).find((p) => fs.existsSync(p));
  if (!exe || !fs.existsSync(exe)) { console.log('Paketli uygulama bulunamadı. Önce `npm run electron:build` çalıştır ya da --exe <yol> ver. Atlandı.'); return null; }
  const runs = [];
  // Ayrı userData: açık bir NovaCode örneği tek örnek kilidini tutarken ölçüm örneği hemen çıkıyordu (ölçüm yazılmıyordu); kullanıcı verisine de dokunulmaz.
  const userData = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-perf-ud-'));
  const N = Math.max(1, Math.min(30, Number(opt('--runs')) || 3)); // --runs <n>: koşu sayısı (varsayılan 3)
  for (let i = 0; i < N; i++) { // ilk çalışma soğuk (disk önbelleği, V8 önbelleği boş); en iyi ve ilk ayrı raporlanır
    const file = path.join(os.tmpdir(), `nova-perf-${process.pid}-${i}.json`);
    const t = process.hrtime.bigint();
    spawnSync(exe, [`--user-data-dir=${userData}`], { env: { ...process.env, NOVA_PERF: '1', NOVA_PERF_EXIT: '1', NOVA_HEADLESS: '1', NOVA_PERF_FILE: file }, timeout: 60000, stdio: 'ignore' });
    const total = ms(t);
    let rep = null;
    try { rep = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* ölçüm yazılmadı */ }
    try { fs.unlinkSync(file); } catch { /* yok */ }
    if (!rep) { console.log(`Çalışma ${i + 1}: ölçüm dosyası yazılmadı (uygulama açılamadı ya da NOVA_PERF desteklemiyor).`); continue; }
    runs.push({
      to_ready_ms: between(rep, 'main-start', 'ready-to-show'),
      to_loaded_ms: between(rep, 'main-start', 'did-finish-load'),
      deferred_ms: between(rep, 'app-ready', 'deferred-modules-done'),
      interactive_ms: (rep.spans.find((s) => s.name === 'interactive') || {}).ms ?? null,
      quit_hooks_ms: rep.spans.filter((s) => s.name.startsWith('quit:')).reduce((a, s) => a + s.ms, 0),
      process_total_ms: total,
    });
  }
  try { fs.rmSync(userData, { recursive: true, force: true }); } catch { /* geçici klasör */ }
  if (!runs.length) return null;
  const vals = (k) => runs.map((r) => r[k]).filter((v) => v != null);
  const best = (k) => (vals(k).length ? Math.min(...vals(k)) : null);
  const warm = runs.slice(1), pick = (k, p) => { const v = warm.map((r) => r[k]).filter((x) => x != null).sort((a, b) => a - b); return v.length ? v[Math.min(v.length - 1, Math.ceil(p * v.length) - 1)] : null; };
  return { cold: runs[0], best: { to_ready_ms: best('to_ready_ms'), to_loaded_ms: best('to_loaded_ms'), deferred_ms: best('deferred_ms'), quit_hooks_ms: best('quit_hooks_ms'), process_total_ms: best('process_total_ms'), ...(vals('interactive_ms').length ? { interactive_ms: best('interactive_ms') } : {}) },
    // Sıcak koşular (ilk soğuk hariç): p50/p95. Yalnız --runs >= 4 anlamlı.
    ...(warm.length >= 3 ? { warm: Object.fromEntries(['to_ready_ms', 'to_loaded_ms', 'interactive_ms', 'process_total_ms'].map((k) => [k, { p50: pick(k, 0.5), p95: pick(k, 0.95) }])) } : {}) };
}

(async () => {
  const result = mode === 'fs' ? await benchFs() : benchStartup();
  if (!result) return;
  console.log(JSON.stringify(result, null, 2));
  let base = {};
  try { base = JSON.parse(fs.readFileSync(BASE_FILE, 'utf8')); } catch { /* taban yok */ }
  // --out <dosya>: ölçümü JSON olarak yazar (CI sürüm başına saklar; C1: kararlılık verisi). Yalnız süre ve sürüm/ref, kişisel veri yok.
  const oi = process.argv.indexOf('--out');
  if (oi >= 0 && process.argv[oi + 1] && mode === 'startup') {
    fs.writeFileSync(process.argv[oi + 1], JSON.stringify({ ref: process.env.RELEASE_REF || process.env.GITHUB_SHA || '', at: new Date().toISOString(), platform: process.platform, best: result.best, cold: result.cold }, null, 2) + '\n');
  }
  if (flag('--summary') && process.env.GITHUB_STEP_SUMMARY && mode === 'startup') {
    const flatS = result.best, c = (base[key] && base[key].ceiling_ms) || {};
    const rows = Object.keys(flatS).map((k) => `| ${k} | ${flatS[k]} | ${result.cold[k]} | ${c[k] != null ? c[k] : '—'} |`);
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, ['', `### Açılış süresi (paketli uygulama, taban: \`${key}\`)`, '', '| ölçü | en iyi (ms) | soğuk (ms) | tavan (ms) |', '|---|---|---|---|', ...rows, ''].join('\n'));
  }
  if (flag('--write-baseline')) {
    const flat = mode === 'fs' ? result : result.best;
    const ceil = {};
    for (const [k, v] of Object.entries(flat)) if (k.endsWith('_ms')) ceil[k] = Math.max(50, Math.round(v * 3));
    base[key] = { measured: flat, ceiling_ms: ceil, at: new Date().toISOString().slice(0, 10) };
    fs.writeFileSync(BASE_FILE, JSON.stringify(base, null, 2) + '\n');
    console.log('Taban yazıldı:', BASE_FILE);
    return;
  }
  if (flag('--check')) {
    const ceil = base[key] && base[key].ceiling_ms;
    if (!ceil) { console.log('Taban yok (--write-baseline ile oluştur); denetim atlandı.'); return; }
    const flat = mode === 'fs' ? result : result.best;
    const bad = Object.entries(ceil).filter(([k, c]) => flat[k] != null && flat[k] > c);
    if (bad.length) { for (const [k, c] of bad) console.error(`BÜTÇE AŞILDI: ${k} = ${flat[k]} ms (tavan ${c} ms)`); process.exit(1); }
    console.log('Performans bütçesi içinde.');
  }
})().catch((e) => { console.error(e && e.message); process.exit(1); });
