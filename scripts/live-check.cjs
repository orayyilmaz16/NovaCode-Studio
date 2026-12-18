#!/usr/bin/env node
// Canlı özellik denetimi: GERÇEK Electron'u ayrı profil ve geçici çalışma klasörüyle, ekran dışı pencerede açar (NOVA_HEADLESS=1) ve CDP ile
// notebook (.ipynb çalıştırma), SQLite görüntüleyici, .http istemcisi (CodeLens + yanıt sekmesi) ve defter içinde Mermaid'i sürer.
// Gerekir: vite dev sunucusu 5173'te (yoksa bu betik başlatır ve sonunda kapatır). Ağ: yalnız 127.0.0.1 üzerinde kendi başlattığı sunucu; Python gerekir (yoksa notebook adımı atlanır).
// Gizlilik: geçici profil ve klasör, gerçek kullanıcı verisi yok. Çalıştırma: node scripts/live-check.cjs [çıktı-dizini]
const { spawn, spawnSync } = require('child_process');
const fs = require('fs');
const http = require('http');
const net = require('net');
const os = require('os');
const path = require('path');
const WebSocket = require('ws');

const root = path.join(__dirname, '..');
const outDir = path.resolve(process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'nova-live-')));
fs.mkdirSync(outDir, { recursive: true });
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-live-profile-'));
const ws0 = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'nova-live-ws-')));
fs.writeFileSync(path.join(profile, 'recent-folders.json'), JSON.stringify([ws0])); // klasör yalnız "son klasörler" listesinden açılabilir (güvenlik kuralı)
const PORT = 9633 + Math.floor(Math.random() * 300);
// Koda gömülecek değer: JSON + HTML/JS'te sorun çıkaran karakterler kaçırılır (CodeQL js/bad-code-sanitization)
const lit = (v) => JSON.stringify(v).replace(/[<>/\u2028\u2029]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (c, m, extra) => { if (!c) fails++; console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const listening = (port) => new Promise((res) => { const s = net.connect(port, '127.0.0.1'); s.on('connect', () => { s.destroy(); res(true); }); s.on('error', () => res(false)); });
const hasPython = ['python', 'python3', 'py'].some((c) => { try { return spawnSync(c, ['--version']).status === 0; } catch { return false; } });

(async () => {
  // Çalışma klasörü içeriği
  const api = http.createServer((req, res) => { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end('{"merhaba":"dünya","n":1}'); });
  await new Promise((r) => api.listen(0, '127.0.0.1', r));
  const apiPort = api.address().port;
  fs.writeFileSync(path.join(ws0, 'demo.ipynb'), JSON.stringify({ cells: [
    { cell_type: 'markdown', metadata: {}, source: ['# Başlık\n', '```mermaid\n', 'graph TD\n', 'A[Başla] --> B[Bitir]\n', '```'] },
    { cell_type: 'code', metadata: {}, source: 'x = 2', outputs: [], execution_count: null },
    { cell_type: 'code', metadata: {}, source: 'print(x * 21)', outputs: [], execution_count: null },
  ], metadata: {}, nbformat: 4, nbformat_minor: 5 }));
  try {
    const { DatabaseSync } = require('node:sqlite');
    const db = new DatabaseSync(path.join(ws0, 'veri.db'));
    db.exec("create table uye(id integer primary key, ad text); insert into uye values (1,'Ada'),(2,'Can');");
    db.close();
  } catch { /* node:sqlite yok: SQLite adımı atlanır */ }
  fs.writeFileSync(path.join(ws0, 'api.http'), `@host = http://127.0.0.1:${apiPort}\n\nGET {{host}}/ornek\nAccept: application/json\n`);

  const kids = [];
  if (!(await listening(5173))) {
    const v = spawn(process.execPath, [path.join(root, 'node_modules', 'vite', 'bin', 'vite.js'), '--port', '5173', '--strictPort'], { cwd: root, env: { ...process.env, BROWSER: 'none' }, stdio: 'ignore' });
    kids.push(v);
    for (let i = 0; i < 60 && !(await listening(5173)); i++) await sleep(500);
  }
  const electron = require('electron');
  const app = spawn(electron, ['.', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--disable-features=CalculateNativeWinOcclusion', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'], { cwd: root, env: { ...process.env, NOVA_HEADLESS: '1' }, stdio: 'ignore' });
  kids.push(app);
  const cleanup = () => {
    for (const k of kids) { try { k.kill(); } catch { /* kapalı */ } }
    api.close();
    for (const d of [profile, ws0]) { try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* kilitli */ } }
  };
  try {
    let target = null;
    for (let i = 0; i < 80 && !target; i++) {
      await sleep(500);
      try { const list = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); target = list.find((t) => t.type === 'page' && /localhost:5173/.test(t.url) && !/window=agent/.test(t.url)); } catch { /* henüz açılmadı */ }
    }
    if (!target) throw new Error('Electron penceresi açılmadı');
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((r, j) => { ws.on('open', r); ws.on('error', j); });
    let id = 0; const pend = new Map();
    ws.on('message', (d) => { const m = JSON.parse(d); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
    const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 300)); return r.result.result.value; };
    const waitFor = async (expr, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (await ev(expr)) return true; } catch { /* sayfa yükleniyor */ } await sleep(300); } return false; };
    const shot = async (name) => { await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 800, deviceScaleFactor: 1, mobile: false }); const r = await send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(outDir, name + '.png'), Buffer.from(r.result.data, 'base64')); };
    await send('Runtime.enable'); await send('Page.enable');
    ok(await waitFor('!!window.electronAPI && !!window.electronAPI.notebook && !!window.electronAPI.sqlite && !!window.electronAPI.httpClient && document.body.innerText.length > 50', 40000), 'uygulama açıldı, notebook/sqlite/httpClient köprüleri var');

    const wsJson = lit(ws0);
    const opened = await ev(`(async () => { const r = await window.electronAPI.openRecentFolder(${wsJson}); let g = null; try { g = await window.electronAPI.trust.grant(); } catch (e) { g = String(e); } return JSON.stringify({ err: r && r.error, keys: Object.keys(r || {}), g }); })()`);
    const od = JSON.parse(opened);
    console.log('     klasör açma:', opened);
    ok(!od.err, 'geçici çalışma klasörü açıldı');
    const openFile = (f) => ev(`window.dispatchEvent(new CustomEvent('nova:open-file', { detail: { path: ${lit(path.join(ws0, f))} } })); true`);

    // 1) Notebook + Mermaid (defter içindeki markdown hücresinde)
    await openFile('demo.ipynb');
    ok(await waitFor(`document.querySelectorAll('textarea').length >= 2`, 15000), 'defter görünümü açıldı (kod hücreleri var)');
    ok(await waitFor(`!!document.querySelector('img[alt="Mermaid"]')`, 40000), 'defterdeki mermaid bloğu diyagram (img) olarak çizildi');
    if (hasPython) {
      await ev(`document.querySelector('.sticky button').click(); true`); // Tümünü çalıştır
      ok(await waitFor(`[...document.querySelectorAll('pre')].some(p => p.innerText.trim() === '42')`, 30000), 'defter çalıştırıldı: x = 2 sonrası print(x*21) → 42 (durum hücreler arasında kaldı)');
      const counts = await ev(`[...document.querySelectorAll('div.font-mono')].map(d => d.innerText.trim()).filter(t => /^\\[.\\]$/.test(t))`);
      ok(counts.join() === '[1],[2]', 'yürütme sayaçları [1],[2]', counts.join());
    } else console.log('atlandı: Python yok, defter çalıştırma denenmedi');
    await shot('01-notebook');
    // düzenleme → kirli sekme
    await ev(`(() => { const ta = document.querySelectorAll('textarea')[0]; const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; set.call(ta, 'x = 3'); ta.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
    await sleep(700);
    // Ctrl+S ile kaydet → dosyada yeni kaynak
    await ev(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 's', ctrlKey: true, bubbles: true })); true`);
    let saved = false;
    for (let i = 0; i < 20 && !saved; i++) { await sleep(300); try { saved = /x = 3/.test(fs.readFileSync(path.join(ws0, 'demo.ipynb'), 'utf8')); } catch { /* yazılıyor */ } }
    ok(saved, 'hücre düzenlemesi Ctrl+S ile .ipynb dosyasına yazıldı');
    if (saved) { const j = JSON.parse(fs.readFileSync(path.join(ws0, 'demo.ipynb'), 'utf8')); ok(j.nbformat === 4 && Array.isArray(j.cells[1].source), 'kaydedilen dosya geçerli nbformat 4'); }

    // Dışarıdan değişiklik: dosya diskte başka araçla değişince açık defter yenilenir (kaydedilmemiş düzenleme yokken)
    {
      await sleep(1500); // uygulamanın kendi yazımını yoksayma penceresi (800 ms) geçsin
      const j = JSON.parse(fs.readFileSync(path.join(ws0, 'demo.ipynb'), 'utf8'));
      j.cells[1].source = ['x = 99\n'];
      fs.writeFileSync(path.join(ws0, 'demo.ipynb'), JSON.stringify(j));
      const refreshed = await waitFor(`[...document.querySelectorAll('textarea')].some(t => t.value.trim() === 'x = 99')`, 15000);
      ok(refreshed, 'dışarıdan değişen defter açık görünümde yenilendi', JSON.stringify(await ev(`[...document.querySelectorAll('textarea')].map(t => t.value)`).catch(() => null)));
    }

    // 2) SQLite görüntüleyici
    if (fs.existsSync(path.join(ws0, 'veri.db'))) {
      const before = fs.statSync(path.join(ws0, 'veri.db')).size;
      await openFile('veri.db');
      ok(await waitFor(`[...document.querySelectorAll('td')].some(td => td.innerText === 'Ada')`, 20000), 'SQLite görüntüleyici açıldı, ilk tablonun satırları görünüyor');
      await ev(`(() => { const ta = [...document.querySelectorAll('textarea')].pop(); const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; set.call(ta, 'select count(*) as n from uye'); ta.dispatchEvent(new Event('input', { bubbles: true })); ta.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true })); return true; })()`);
      ok(await waitFor(`[...document.querySelectorAll('th')].some(th => th.innerText === 'n') && [...document.querySelectorAll('td')].some(td => td.innerText === '2')`, 15000), 'Ctrl+Enter ile sorgu çalıştı (count = 2)');
      await shot('02-sqlite');
      ok(fs.statSync(path.join(ws0, 'veri.db')).size === before, 'veritabanı dosyası değişmedi');
    }

    // 3) .http istemcisi (CodeLens)
    await openFile('api.http');
    // Nadiren (4 koşuda 1) sağlayıcı kaydı model açılışından geç kalır ve CodeLens hiç çizilmez: bir kez başka dosyaya geçip geri dön, sonra yine bekle
    let lens = await waitFor(`!!document.querySelector('.codelens-decoration a')`, 15000);
    if (!lens) { await openFile('demo.ipynb'); await sleep(500); await openFile('api.http'); lens = await waitFor(`!!document.querySelector('.codelens-decoration a')`, 20000); console.log('     (CodeLens ilk denemede çizilmedi; sekme değişimiyle yeniden denendi)'); }
    ok(lens, '.http dosyasında CodeLens "İsteği gönder" göründü');
    await shot('03-http-codelens');
    // Monaco CodeLens tıklamayı mousedown/mouseup/click dizisiyle alır (tek .click() yetmez)
    await ev(`(() => { const a = document.querySelector('.codelens-decoration a'); for (const t of ['mousedown', 'mouseup', 'click']) a.dispatchEvent(new MouseEvent(t, { bubbles: true, cancelable: true, view: window })); return true; })()`);
    const gotTab = await waitFor(`document.body.innerText.includes('response-200.http')`, 20000);
    await shot('04-http-response');
    ok(gotTab, 'yanıt "response-200.http" sekmesinde açıldı', await ev(`document.body.innerText.slice(0, 300)`).catch(() => ''));
    if (gotTab) {
      const txt = await ev(`(async () => { const ed = window.monaco?.editor?.getModels?.().find(m => /^HTTP 200/.test(m.getValue())); return ed ? ed.getValue() : ''; })()`).catch(() => '');
      if (txt) { ok(/HTTP 200/.test(txt) && /"merhaba": "dünya"/.test(txt), 'yanıt gövdesi JSON girintili ve doğru', txt.slice(0, 200)); }
      else console.log('     (yanıt metni Monaco modelinden okunamadı; ekran görüntüsüne bak)');
    }
    // Şablondan yeni proje penceresi: açılır, beş şablon var, geçersiz ad hata verir (yerel diyalog açılmaz)
    await ev(`window.dispatchEvent(new CustomEvent('nova:new-project')); true`);
    ok(await waitFor(`!!document.querySelector('[role="dialog"] [role="radiogroup"]')`, 15000), 'şablon penceresi açıldı');
    ok((await ev(`document.querySelectorAll('[role="dialog"] [role="radio"]').length`)) === 9, 'dokuz şablon listelendi');
    ok((await ev(`document.querySelector('[role="dialog"] button.bg-indigo-500').disabled`)) === true, 'ad boşken "Oluştur" kapalı');
    await ev(`(() => { const i = document.getElementById('tpl-name'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, '../kotu'); i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
    ok((await ev(`document.querySelector('[role="dialog"] button.bg-indigo-500').disabled`)) === true, 'geçersiz ad ("../kotu") reddedildi, düğme kapalı');
    await shot('04-yeni-proje');
    await ev(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); true`);
    ok(await waitFor(`!document.querySelector('[role="dialog"] [role="radiogroup"]')`, 8000), 'Esc ile pencere kapandı');
    ws.close();
  } finally { cleanup(); }
  console.log(fails ? `\n${fails} canlı denetim BAŞARISIZ (ekran görüntüleri: ${outDir})` : `\nCanlı denetimler geçti (ekran görüntüleri: ${outDir})`);
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
