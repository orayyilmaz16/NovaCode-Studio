// Masaüstü (Electron) bellek denemesi: gerçek ana süreç + gerçek PTY terminali, YALITILMIŞ geçici profille. Terminal paneli (Ctrl+`) aç/kapa döngüsünde
// yığın, DOM düğümü ve dinleyici büyümesini ve ana süreç RSS'ini ölçer. Web denemesi (memory-soak.mjs) terminali açamadığı için bunu tamamlar.
//   npx electron scripts/memory-soak-desktop.cjs [--cycles 40] [--check]      (önce: npx vite build --outDir <geçici> otomatik yapılır)
// Güvenlik/gizlilik: geçici userData (gerçek profil ve çalışan electron:dev'e dokunmaz; tek örnek kilidi de ayrı), kendi seçtiği boş bağlantı noktasında
// yalnız 127.0.0.1 statik sunucu, ağa çıkmaz, iş bitince geçici klasör silinir. Kural: docs/brain/actions/performance.md
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const v8 = require('v8');
const vm = require('vm');
v8.setFlagsFromString('--expose-gc'); // ana süreçte zorla GC: RSS büyümesi gerçek sızıntı mı, tembel çöp toplama mı ayırt edilir
const mainGc = () => { try { vm.runInNewContext('gc')(); } catch { /* gc yok */ } };

const ROOT = path.join(__dirname, '..');
const argv = process.argv.slice(2);
const CYCLES = Number((argv[argv.indexOf('--cycles') + 1])) || 40;
const WARM = 5;
const SCEN = argv.includes('--scenario') ? argv[argv.indexOf('--scenario') + 1] : ''; // '' = terminal oturumu döngüsü · 'editor' = yeni sekme aç/kapat (Ctrl+N / Ctrl+W) · 'tabs' = çok sekme (--tabs N)
// Web denemesindeki tavanlarla aynı mantık (ısınma → son); PTY/xterm eklendiği için yığın tavanı gevşektir
const LIMITS = { heap_kb: 4096, nodes: 200, listeners: 40, mainRss_mb: 60 };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-soak-desktop-'));
app.setPath('userData', path.join(work, 'profile'));
const ws = path.join(work, 'calisma'); fs.mkdirSync(ws, { recursive: true }); fs.mkdirSync(path.join(work, 'profile'), { recursive: true });
fs.writeFileSync(path.join(work, 'profile', 'recent-folders.json'), JSON.stringify([ws])); // karşılama sayfasındaki "son klasörler" listesi: terminal bir çalışma klasörü ister
const cleanup = () => { try { fs.rmSync(work, { recursive: true, force: true }); } catch { /* geçici klasör */ } };

/** Derleme klasöründeki dosyaların URL → mutlak yol tablosu (açılışta bir kez). İstek yolu ASLA dosya yoluna çevrilmez, tabloda aranır (path traversal yok). */
function indexDir(dir, base = '') {
  const out = new Map();
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { for (const [k, v] of indexDir(path.join(dir, e.name), base + '/' + e.name)) out.set(k, v); }
    else if (e.isFile()) out.set(base + '/' + e.name, path.join(dir, e.name));
  }
  return out;
}

const REQUESTED = new Set(); // --log-requests: istenen dosya yolları (paket küçültme denemesi: hangi kopya dosyaları hiç istenmiyor?)
function serve(root) {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.wasm': 'application/wasm' };
  const files = indexDir(root);
  return new Promise((ok) => {
    const srv = http.createServer((req, res) => {
      let p = (req.url || '/').split('?')[0];
      try { p = decodeURIComponent(p); } catch { res.writeHead(400); res.end(); return; }
      if (p.endsWith('/')) p += 'index.html';
      const target = files.get(p);
      REQUESTED.add(p);
      if (!target) { res.writeHead(404); res.end(); return; }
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
    const b = spawnSync('node', [vite, 'build', '--minify', 'false', '--outDir', dist, '--emptyOutDir'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    if (b.status !== 0) throw new Error('vite build düştü: ' + String(b.stderr || b.error).slice(0, 300));
    const s = await serve(dist); srv = s.srv;
    process.env.NOVA_DEV_PORT = String(s.port); // paketlenmemiş sürümde geliştirme kaynağı olarak bu sunucu kullanılır
    require(path.join(ROOT, 'electron-main.cjs'));
    await app.whenReady();
    let win = null;
    for (let i = 0; i < 100 && !win; i++) { win = BrowserWindow.getAllWindows().find((w) => !w.isDestroyed()); if (!win) await sleep(200); }
    if (!win) throw new Error('pencere açılmadı');
    if (win.webContents.isLoading()) await new Promise((r) => win.webContents.once('did-finish-load', r));
    await sleep(5000);
    // Pencere görünür ve arka plan kısıtlaması kapalı olmalı: çerçeve çizilmezse CSS geçişleri/animasyonları bitmez ve kaldırılan öğeleri zaman çizelgesi tutar (sahte sızıntı)
    win.webContents.setBackgroundThrottling(false); win.showInactive(); await sleep(500);
    const dbg = win.webContents.debugger; dbg.attach('1.3');
    const S = (m, p) => dbg.sendCommand(m, p || {});
    await S('Runtime.enable'); await S('HeapProfiler.enable'); await S('Memory.getDOMCounters');
    const press = async (k, modifiers = 0) => {
      const code = k === '`' ? 'Backquote' : `Key${k.toUpperCase()}`, vk = k === '`' ? 192 : k.toUpperCase().charCodeAt(0);
      await S('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: k, code, windowsVirtualKeyCode: vk, modifiers });
      await S('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, modifiers });
    };
    const evalJs = async (expr) => (await S('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result.value;
    const measure = async () => {
      await S('HeapProfiler.collectGarbage'); await S('HeapProfiler.collectGarbage');
      const h = await S('Runtime.getHeapUsage'), d = await S('Memory.getDOMCounters');
      mainGc(); mainGc(); const mu = process.memoryUsage();
      return { heap: h.usedSize, nodes: d.nodes, listeners: d.jsEventListeners, mainRss: mu.rss, mainHeap: mu.heapUsed, mainExt: mu.external + mu.arrayBuffers, ptyProcs: app.getAppMetrics().length, xterms: await evalJs("document.querySelectorAll('[data-terminal] .xterm').length"), tabs: await evalJs("document.querySelectorAll('[data-terminal] [role=tab]').length"), termNodes: await evalJs("(document.querySelector('[data-terminal]')||{querySelectorAll:()=>[]}).querySelectorAll('*').length") };
    };
    const clickJs = (expr) => evalJs(`(() => { const el = ${expr}; if (!el) return false; el.click(); return true; })()`);
    // Koda hiçbir değer gömülmez (kod enjeksiyonu kalıbı yok): tohumlanan tek son klasörün adı sabit ('calisma')
    const opened0 = await clickJs("[...document.querySelectorAll('button[title]')].find((b) => /calisma$/.test(b.title))");
    await sleep(2500);
    if (!SCEN) { await press('`', 2); await sleep(3000); } // terminal paneli: ilk PTY oturumu çalışma klasöründe kendiliğinden açılır
    const KILL = "[...document.querySelectorAll('[data-terminal] button[aria-label]')].find((b) => /sonland|kill terminal|beenden|terminate|terminar|terminer|sonlandır/i.test(b.getAttribute('aria-label')))";
    const count = () => evalJs("document.querySelectorAll('[data-terminal] .xterm').length");
    const opened = await count();
    // --quit-terminals <N>: N terminal açıkken pencereyi kapatıp süreç bitene kadar geçen süreyi ölçer (kapanış yolu: kapat isteği → kancalar → taskkill → çıkış)
    if (argv.includes('--quit-terminals')) {
      const QN = Math.max(1, Math.min(30, Number(argv[argv.indexOf('--quit-terminals') + 1]) || 10));
      for (let i = 1; i < QN; i++) { await evalJs("window.dispatchEvent(new CustomEvent('nova:term', { detail: { action: 'new' } })), 1"); await sleep(500); }
      await sleep(2000);
      const live = await count();
      const t0 = process.hrtime.bigint();
      process.on('exit', () => { console.log(`Kapanış: ${live} terminal açıkken kapat → süreç çıkışı ${Math.round(Number(process.hrtime.bigint() - t0) / 1e6)} ms`); });
      win.close();
      setTimeout(() => { console.error('Kapanış 15 sn içinde bitmedi'); cleanup(); app.exit(4); }, 15000).unref();
      return;
    }
    // --scenario tabs --tabs <N>: N sekme açar (Ctrl+N), bellek/DOM'u ve 20 rastgele sekme geçişinin (tıklama → sonraki kare) gecikmesini ölçer
    if (SCEN === 'tabs') {
      const TN = Math.max(5, Math.min(300, Number(argv[argv.indexOf('--tabs') + 1]) || 100));
      const m0 = await measure();
      for (let i = 0; i < TN; i++) { await press('n', 2); await sleep(120); }
      await sleep(1500);
      const tabs = await evalJs("document.querySelectorAll('[role=tab]').length");
      const lat = await evalJs("(async () => { const tabs = [...document.querySelectorAll('[role=tab]')]; const out = []; for (let i = 0; i < 20 && tabs.length; i++) { const el = tabs[(i * 7919) % tabs.length]; const t = performance.now(); el.click(); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); out.push(performance.now() - t); } out.sort((a, b) => a - b); return { p50: out[Math.floor(out.length / 2)], max: out[out.length - 1] }; })()");
      const m1 = await measure();
      console.log(`Çok sekme: ${tabs} sekme açık · yığın ${(m0.heap / 1048576).toFixed(1)} → ${(m1.heap / 1048576).toFixed(1)} MB · DOM ${m0.nodes} → ${m1.nodes} · sekme geçişi p50 ${Math.round(lat.p50)} ms, en çok ${Math.round(lat.max)} ms · ana süreç RSS ${Math.round(m0.mainRss / 1048576)} → ${Math.round(m1.mainRss / 1048576)} MB`);
      cleanup(); srv.close(); app.exit(0); return;
    }
    const tabs0 = await evalJs("document.querySelectorAll('[role=tab]').length");
    const series = []; let warm = null, hWarm = null;
    let snapOut = null;
    dbg.on('message', (_e, m, p) => { if (m === 'HeapProfiler.addHeapSnapshotChunk' && snapOut) snapOut.write(p.chunk); });
    const snap = async (tag) => {
      const dir = argv[argv.indexOf('--snapshot') + 1]; if (!argv.includes('--snapshot') || !dir) return;
      fs.mkdirSync(dir, { recursive: true }); snapOut = fs.createWriteStream(path.join(dir, `heap-${tag}.heapsnapshot`));
      await S('HeapProfiler.collectGarbage'); await S('HeapProfiler.takeHeapSnapshot', { reportProgress: false });
      await new Promise((r) => snapOut.end(r)); snapOut = null;
    };
    const histo = () => evalJs("(() => { const h = {}; for (const e of document.body.querySelectorAll('*')) { const k = e.tagName.toLowerCase() + '.' + String(e.getAttribute('class') || '').split(/\\s+/).slice(0, 3).join('.'); h[k] = (h[k] || 0) + 1; } return h; })()");
    for (let c = 1; c <= CYCLES; c++) {
      if (SCEN === 'editor') { await press('n', 2); await sleep(400); await press('w', 2); await sleep(300); } // yeni sekme aç + kapat
      else {
      await evalJs("window.dispatchEvent(new CustomEvent('nova:term', { detail: { action: 'new' } })), 1"); await sleep(900); // yeni PTY oturumu + xterm
      await clickJs(KILL); await sleep(600);
      }                                                                           // oturumu sonlandır (xterm sökülür, PTY kapanır)
      if (c === WARM || c === CYCLES || c % 5 === 0) { const m = await measure(); series.push({ cycle: c, ...m }); if (c === WARM) { warm = m; hWarm = await histo(); await snap('warm'); } }
    }
    await snap('end');
    const finalXterm = await count();
    if (SCEN) console.log(`Döngü sonunda açık sekme: ${await evalJs("document.querySelectorAll('[role=tab]').length")} (başlangıç: ${tabs0}) · Monaco modeli: ${await evalJs("(window.monaco && window.monaco.editor ? window.monaco.editor.getModels().length : -1)")}`);
    const hEnd = await histo();
    if (argv.includes('--histo')) { const top = Object.keys(hEnd).map((k) => [k, hEnd[k] - ((hWarm || {})[k] || 0)]).filter(([, d]) => d > 0).sort((a, b) => b[1] - a[1]).slice(0, 8); console.log('DOM artışı en çok olan öğeler (ısınma → son): ' + JSON.stringify(top)); }
    const last = series[series.length - 1];
    const g = { heap_kb: Math.round((last.heap - warm.heap) / 1024), nodes: last.nodes - warm.nodes, listeners: last.listeners - warm.listeners, mainRss_mb: Math.round((last.mainRss - warm.mainRss) / 1048576) };
    console.log(`Masaüstü bellek denemesi: ${CYCLES} döngü, açılışta .xterm: ${opened} (klasör açıldı: ${opened0}), döngü sonunda: ${finalXterm}`);
    for (const m of series) console.log(`  döngü ${String(m.cycle).padStart(3)}  yığın ${(m.heap / 1048576).toFixed(1)} MB · DOM ${m.nodes} · dinleyici ${m.listeners} · ana süreç RSS ${(m.mainRss / 1048576).toFixed(0)} MB (yığın ${(m.mainHeap / 1048576).toFixed(0)}, harici ${(m.mainExt / 1048576).toFixed(0)}) · Electron süreç ${m.ptyProcs} · .xterm ${m.xterms} · sekme ${m.tabs} · terminal düğümü ${m.termNodes}`);
    console.log(`Büyüme (${WARM}. → ${CYCLES}. döngü): ${JSON.stringify(g)} · tavan ${JSON.stringify(LIMITS)}`);
    const bad = Object.entries(LIMITS).filter(([k, l]) => g[k] > l);
    let code = 0;
    if (!opened && !SCEN) { console.error('UYARI: terminal paneli açılmadı (.xterm yok; klasör açılamadı ya da PTY başlamadı), deneme geçersiz'); code = 2; }
    if (argv.includes('--check') && bad.length) { for (const [k, l] of bad) console.error(`SIZINTI ŞÜPHESİ: ${k} büyümesi ${g[k]} (tavan ${l})`); code = 1; }
    if (argv.includes('--log-requests')) { const g = {}; for (const r of REQUESTED) { const k = r.split('/').slice(0, r.startsWith('/vs/') ? 3 : 2).join('/'); g[k] = (g[k] || 0) + 1; } console.log('İstenen yollar (özet): ' + JSON.stringify(g)); }
    if (process.env.NOVA_PERF_IPC === '1') app.emit('will-quit'); // app.exit() will-quit'i atlar; IPC yük özeti (NOVA_PERF_IPC_FILE) burada yazılır
    cleanup(); srv.close(); app.exit(code);
  } catch (e) { console.error('deneme düştü: ' + (e && e.message)); cleanup(); try { srv && srv.close(); } catch { /* */ } app.exit(3); }
})();
