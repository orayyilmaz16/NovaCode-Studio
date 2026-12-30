// Açılış CPU profili (renderer): gerçek ana süreç + derlenmiş arayüz, YALITILMIŞ geçici profil, 127.0.0.1 statik sunucu. Sayfa yüklenirken V8 örnekleyici çalışır;
// `nova-interactive` işareti gelince durur, kendi süresi en yüksek fonksiyonları dosya/işlev bazında yazar (yalnız kod adı ve ms; kullanıcı verisi yok).
//   npx electron scripts/boot-profile.cjs [--top 25] [--minify]     (varsayılan: sembol adları için minify kapalı derleme)
// Kural: docs/brain/actions/performance.md. Pencere görünür/gösterilir (görünmezken kare çizilmez, ölçüm gerçeği yansıtmaz).
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const argv = process.argv.slice(2);
const TOP = Number(argv[argv.indexOf('--top') + 1]) || 25;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-bootprof-'));
app.setPath('userData', path.join(work, 'profile')); fs.mkdirSync(path.join(work, 'profile'), { recursive: true });
const cleanup = () => { try { fs.rmSync(work, { recursive: true, force: true }); } catch { /* geçici klasör */ } };

function indexDir(dir, base = '') {
  const out = new Map();
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { for (const [k, v] of indexDir(path.join(dir, e.name), base + '/' + e.name)) out.set(k, v); }
    else if (e.isFile()) out.set(base + '/' + e.name, path.join(dir, e.name));
  }
  return out;
}

const LOADED = new Map(); // istenen dosya → bayt (açılışta inen parçalar)
function serve(root) {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.wasm': 'application/wasm' };
  const files = indexDir(root);
  return new Promise((ok) => {
    const srv = http.createServer((req, res) => {
      let p = (req.url || '/').split('?')[0];
      try { p = decodeURIComponent(p); } catch { res.writeHead(400); res.end(); return; }
      if (p.endsWith('/')) p += 'index.html';
      const target = files.get(p);
      if (!target) { res.writeHead(404); res.end(); return; }
      try { LOADED.set(p, fs.statSync(target).size); } catch { /* yok */ }
      res.writeHead(200, { 'content-type': types[path.extname(target)] || 'application/octet-stream' });
      fs.createReadStream(target).pipe(res);
    }).listen(0, '127.0.0.1', () => ok({ srv, port: srv.address().port }));
  });
}

(async () => {
  let srv;
  try {
    const dist = path.join(work, 'dist');
    const vite = path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
    const b = spawnSync('node', [vite, 'build', ...(argv.includes('--minify') ? [] : ['--minify', 'false']), '--outDir', dist, '--emptyOutDir'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    if (b.status !== 0) throw new Error('vite build düştü: ' + String(b.stderr || b.error).slice(0, 300));
    const s = await serve(dist); srv = s.srv;
    process.env.NOVA_DEV_PORT = String(s.port);
    require(path.join(ROOT, 'electron-main.cjs'));
    await app.whenReady();
    let win = null;
    for (let i = 0; i < 200 && !win; i++) { win = BrowserWindow.getAllWindows().find((w) => !w.isDestroyed()); if (!win) await sleep(25); }
    if (!win) throw new Error('pencere açılmadı');
    win.webContents.setBackgroundThrottling(false); win.showInactive();
    const dbg = win.webContents.debugger; dbg.attach('1.3');
    const S = (m, p) => dbg.sendCommand(m, p || {});
    await S('Profiler.enable'); await S('Profiler.setSamplingInterval', { interval: 100 });
    await S('Profiler.start');
    win.webContents.reloadIgnoringCache(); // profil sayfa yüklenmeden önce çalışıyor: ilk yükleme dahil tüm açılış örneklenir
    let ia = 0;
    for (let i = 0; i < 200 && !ia; i++) { await sleep(50); try { ia = (await S('Runtime.evaluate', { expression: "(performance.getEntriesByName('nova-interactive')[0]||{}).startTime||0", returnByValue: true })).result.value || 0; } catch { /* yükleniyor */ } }
    const { profile } = await S('Profiler.stop');
    const nodes = new Map(profile.nodes.map((n) => [n.id, n]));
    const self = new Map();
    const dt = profile.timeDeltas; let total = 0;
    profile.samples.forEach((id, i) => { const d = (dt[i] || 0) / 1000; total += d; self.set(id, (self.get(id) || 0) + d); });
    const agg = new Map();
    for (const [id, ms] of self) {
      const n = nodes.get(id); const cf = n.callFrame; const file = (cf.url || '(native)').split('/').slice(-2).join('/').split('?')[0];
      const k = `${cf.functionName || '(anonim)'} · ${file}`; agg.set(k, (agg.get(k) || 0) + ms);
    }
    const byFile = new Map(); for (const [k, ms] of agg) { const f = k.split(' · ')[1]; byFile.set(f, (byFile.get(f) || 0) + ms); }
    console.log(`Açılış profili: etkileşime hazır ${Math.round(ia)} ms · örneklenen toplam ${Math.round(total)} ms`);
    const list = [...LOADED].filter(([k]) => /\.(js|css)$/.test(k)), sum = list.reduce((a, [, v]) => a + v, 0);
    console.log(`Açılışta inen betik/stil: ${list.length} dosya, ${(sum / 1024).toFixed(0)} KB ham. En büyükler:`);
    for (const [k, v] of list.sort((a, b) => b[1] - a[1]).slice(0, 12)) console.log(`  ${String((v / 1024).toFixed(0)).padStart(6)} KB  ${k}`);
    console.log('Dosya bazında kendi süresi (ms):');
    for (const [f, ms] of [...byFile].sort((a, b) => b[1] - a[1]).slice(0, 10)) console.log(`  ${String(Math.round(ms)).padStart(6)}  ${f}`);
    console.log(`İşlev bazında ilk ${TOP}:`);
    for (const [k, ms] of [...agg].sort((a, b) => b[1] - a[1]).slice(0, TOP)) console.log(`  ${String(Math.round(ms)).padStart(6)}  ${k}`);
    cleanup(); srv.close(); app.exit(0);
  } catch (e) { console.error('profil düştü: ' + (e && e.message)); cleanup(); try { srv && srv.close(); } catch { /* */ } app.exit(3); }
})();
