#!/usr/bin/env node
// Gerçek uygulamayla uçtan uca sınama: gerçek ana süreç + gerçek preload, derlenmiş arayüz (dist/), Chrome DevTools Protokolü ile sürülür.
// Kapsam: (1) Markdown önizlemesinden "HTML olarak dışa aktar" (indirme, betik yok, CSP, anlamsal başlık),
// (2) Çalışma alanı araması + düzenle/Ctrl+S ile kaydet (gerçek dosya sistemi), (3) Snippet içe aktarma (geçerli / bozuk / >256 KB), kaydetme (diske yazılır), dışa aktarma (içerik aynı).
// Çalıştırma: npm run build && npm run e2e:live      (yerel; CI'da çalışmaz: ekran/Electron gerekir)
// Gizlilik ve güvenlik: geçici kullanıcı profili ve geçici klasörler (gerçek veriye dokunmaz); yalnız 127.0.0.1'e bağlanır; dışarı ağ isteği yok;
// iş bitince kendi başlattığı süreçleri (sunucu, uygulama) kapatır ve geçici dosyaları siler. Yeni bağımlılık yok (ws ve electron zaten var).
// Kural: docs/brain/actions/qa-automation.md
const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const WebSocket = require('ws');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.E2E_PORT || 5173); // başka bir geliştirme sunucusu 5173'teyse E2E_PORT=<boş port> ver (ana süreç NOVA_DEV_PORT ile aynı kaynağa bakar)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.wasm': 'application/wasm' };
let fails = 0;
const ok = (c, m, x) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (x || '')); };

/** dist/ içindeki dosyaların URL → mutlak yol tablosu (açılışta taranır); istekteki metin hiçbir zaman dosya yolu olarak kullanılmaz. */
function distTable(dir = DIST, base = '') {
  const t = new Map();
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) for (const [k, v] of distTable(path.join(dir, e.name), `${base}/${e.name}`)) t.set(k, v);
    else if (e.isFile()) t.set(`${base}/${e.name}`, path.join(dir, e.name));
  }
  return t;
}

/** dist/ klasörünü yalnız 127.0.0.1:5173'te sunar; tabloda olmayan istek 404 alır (yol dışına çıkış mümkün değil). */
function serveDist() {
  const table = distTable();
  const srv = http.createServer((req, res) => {
    let u = '/';
    try { u = decodeURIComponent((req.url || '/').split('?')[0]); } catch { res.writeHead(400); return res.end(); }
    const f = table.get(u === '/' ? '/index.html' : u);
    if (!f) { res.writeHead(404); return res.end(); }
    fs.readFile(f, (e, buf) => {
      if (e) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); res.end(buf);
    });
  });
  return new Promise((resolve, reject) => { srv.once('error', reject); srv.listen(PORT, '127.0.0.1', () => resolve(srv)); });
}

/** Koşul sağlanana dek (en çok `ms`) 250 ms aralıkla bekler; sabit sleep yerine kullanılır (yük altında kararsızlığı önler). */
const waitFor = async (fn, ms = 8000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* henüz hazır değil */ } await sleep(250); } return false; };

/** "Bu klasöre güveniyor musun?" penceresini bekler ve KISITLI modu seçer (kalıcı güven verilmez); pencerenin kapandığını doğrular.
 *  Sabit bekleme yetmez: pencere geç çıkarsa tıklama boşa gider ve sonraki tüm girdileri yutar (gerçek uygulamada görülen kararsızlık). */
async function dismissTrust(app) {
  const open = () => app.ev(`[...document.querySelectorAll('[role=dialog],[role=alertdialog]')].some((d) => /güveniyor musun/i.test(d.innerText))`);
  if (!(await waitFor(open, 10000))) return true; // pencere hiç çıkmadıysa (güven önceden verilmiş) sorun yok
  for (let i = 0; i < 3 && (await open()); i++) { await app.click('Kısıtlı modda aç\nGüvenli'); await waitFor(async () => !(await open()), 4000); }
  return !(await open());
}

/** Geçici klasörü siler; kapanan Electron tutamaçlarını bırakana dek kısa süre yeniden dener. */
const rmTmp = (p) => { try { fs.rmSync(p, { recursive: true, force: true, maxRetries: 8, retryDelay: 400 }); } catch { /* sonraki temizlikte silinir */ } };

async function launch(recent = [], seed = {}) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-e2e-'));
  if (recent.length) fs.writeFileSync(path.join(profile, 'recent-folders.json'), JSON.stringify(recent)); // ana süreç açılışta okur
  for (const [name, text] of Object.entries(seed)) fs.writeFileSync(path.join(profile, name), text); // ör. ai-trust.json (güvenilen klasör)
  const port = 9600 + Math.floor(Math.random() * 300);
  // Örtülü/arka plandaki pencere çizilmezse Monaco satırları boş kalır (Ctrl+S denetimi 2 kez dalgalandı, 22.12.2026): çizimi sürdür
  const RENDER_FLAGS = ['--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-features=CalculateNativeWinOcclusion'];
  const child = spawn(require('electron'), [ROOT, `--user-data-dir=${profile}`, `--remote-debugging-port=${port}`, ...RENDER_FLAGS], { stdio: 'ignore', env: { ...process.env, NOVA_HEADLESS: '1', NOVA_DEV_PORT: String(PORT) }, cwd: ROOT });
  let page;
  for (let i = 0; i < 80 && !page; i++) {
    try { const l = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); page = l.find((t) => t.type === 'page' && new RegExp(`localhost:${PORT}`).test(t.url)); } catch { /* henüz yok */ }
    if (!page) await sleep(500);
  }
  const exited = new Promise((r) => child.once('exit', r));
  const close = async () => {
    try { execFileSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' }); } catch { try { child.kill(); } catch { /* kapalı */ } }
    await Promise.race([exited, sleep(8000)]); await sleep(1500); // bir sonraki açılış çakışmasın, tutamaçlar bıraksın
  };
  if (!page) { close(); throw new Error('uygulama penceresi açılmadı (npm run build yapıldı mı?)'); }
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => ws.on('open', r));
  let seq = 0; const pend = new Map();
  ws.on('message', (m) => { const d = JSON.parse(m); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } });
  const send = (method, params = {}, sessionId) => new Promise((r) => { const i = ++seq; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) })); });
  const ctxs = new Map(); // yürütme bağlamları (çerçeve içi değerlendirme için): id -> { frameId, origin, isDefault }
  ws.on('message', (m) => { const d = JSON.parse(m); if (d.method === 'Runtime.executionContextCreated') ctxs.set(d.params.context.id, d.params.context); else if (d.method === 'Runtime.executionContextDestroyed') ctxs.delete(d.params.executionContextId); else if (d.method === 'Runtime.executionContextsCleared') ctxs.clear(); });
  const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 300)); return r.result.result.value; };
  const realClick = async (x, y) => { for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); };
  /** Sayfada işlev çalıştırır; argümanlar koda GÖMÜLMEZ, değer olarak geçer (kod enjeksiyonu yok). */
  let globalId = null;
  const call = async (fn, ...args) => {
    if (!globalId) globalId = (await send('Runtime.evaluate', { expression: 'globalThis' })).result.result.objectId;
    const r = await send('Runtime.callFunctionOn', { objectId: globalId, functionDeclaration: fn, arguments: args.map((value) => ({ value })), returnByValue: true, awaitPromise: true });
    if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 300));
    return r.result.result.value;
  };
  /** Metne ya da aria-label/title'a göre öğeyi bulur, GERÇEK fare olayıyla tıklar (düz click() ağaç/pano öğelerinde yetmez). */
  const click = async (txt) => {
    const pos = await call(`function (txt) { const e = [...document.querySelectorAll('button,[role=button],[role=treeitem],div,span')].find((x) => x.children.length < 4 && !x.disabled && ((x.innerText || '').trim() === txt || x.getAttribute('aria-label') === txt || x.title === txt)); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) }; }`, txt);
    if (!pos) return false; await realClick(pos.x, pos.y); return true;
  };
  /** Metni İÇEREN en küçük (yaprağa en yakın) görünür öğeye gerçek fare ile tıklar; argüman koda gömülmez. */
  const clickContaining = async (txt) => {
    const pos = await call(`function (txt) { let best = null; for (const e of document.querySelectorAll('div,span,button,li,[role=treeitem]')) { const t = (e.innerText || ''); if (!t.includes(txt)) continue; const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) continue; if (!best || t.length < best.t) best = { t: t.length, x: Math.round(r.x + Math.min(r.width / 2, 120)), y: Math.round(r.y + r.height / 2) }; } return best ? { x: best.x, y: best.y } : null; }`, txt);
    if (!pos) return false; await realClick(pos.x, pos.y); return true;
  };
  const key = async (k, mods = 0, code = k) => { for (const type of ['rawKeyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, modifiers: mods, key: k, code, windowsVirtualKeyCode: k.length === 1 ? k.toUpperCase().charCodeAt(0) : 13 }); };
  ws.on('message', (m) => { const d = JSON.parse(m); if (d.method === 'Runtime.consoleAPICalled' && process.env.E2E_DEBUG) console.log('  [konsol]', d.params.args.map((x) => x.value ?? x.description).join(' ').slice(0, 300)); });
  await send('Page.enable'); await send('Runtime.enable'); await send('DOM.enable');
  return { send, ev, call, click, clickContaining, key, profile, ctxs, close: async () => { try { ws.close(); } catch { /* kapalı */ } await close(); } };
}

async function markdownExport() {
  console.log('\n== Markdown HTML dışa aktarma ==');
  const wsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-e2e-ws-'));
  const dl = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-e2e-dl-'));
  fs.writeFileSync(path.join(wsDir, 'notes.md'), '# Başlık\n\nMerhaba **dünya** needle.\n\n[bağlantı](https://example.com/x)\n\n<script>window.__pwned=1</script>\n\n<img src=x onerror="window.__pwned=2">\n');
  const dir = path.basename(wsDir);
  const app = await launch([wsDir]);
  try {
    await sleep(4000);
    await app.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: dl });
    ok(await app.click(dir), 'son açılanlardan klasör açıldı'); await sleep(2500);
    ok(await dismissTrust(app), 'güven penceresi kısıtlı modla kapatıldı (kalıcı güven verilmedi)');
    ok(await app.click('notes.md'), 'dosya açıldı'); await sleep(2500);
    ok(await app.click('HTML önizleme'), 'önizleme açıldı'); await sleep(3000);
    ok(await app.ev(`document.body.innerText.includes('Merhaba dünya')`), 'önizleme içeriği çizildi');
    ok(await app.click('HTML olarak dışa aktar'), 'dışa aktar tıklandı'); await sleep(3000);
    const files = fs.readdirSync(dl);
    ok(files.length === 1 && /\.html$/.test(files[0]), 'tek .html dosyası indi', JSON.stringify(files));
    const h = files[0] ? fs.readFileSync(path.join(dl, files[0]), 'utf8') : '';
    ok(/needle/.test(h) && /<strong>dünya<\/strong>/.test(h), 'içerik ve biçim korundu');
    ok(/<h1[^>]*>Başlık/.test(h), 'başlık anlamsal <h1>');
    ok(!/<script/i.test(h) && !/<img[^>]*onerror/i.test(h), 'betik ve etkin onerror yok (yalnız kaçışlı metin)');
    ok(/Content-Security-Policy" content="default-src 'none'/.test(h), "sayfada CSP default-src 'none'");
    ok((await app.ev('String(window.__pwned)')) === 'undefined', 'uygulamada betik çalışmadı');
  } finally { await app.close(); rmTmp(wsDir); rmTmp(dl); rmTmp(app.profile); }
}

async function searchAndSave() {
  console.log('\n== Çalışma alanı araması ve düzenle-kaydet ==');
  const wsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-e2e-ws-'));
  const file = path.join(wsDir, 'notes.md');
  fs.writeFileSync(file, 'ilk satir\nsaman needle burada\n');
  fs.writeFileSync(path.join(wsDir, 'baska.txt'), 'bunda aranan kelime yok\n');
  const app = await launch([wsDir]);
  try {
    await sleep(4000);
    await app.click(path.basename(wsDir)); await sleep(2500);
    ok(await dismissTrust(app), 'güven penceresi kısıtlı modla kapatıldı (kalıcı güven verilmedi)');
    await app.key('f', 10, 'KeyF'); await sleep(1200); // Ctrl+Shift+F
    await app.send('Input.insertText', { text: 'needle' }); await app.key('Enter');
    await waitFor(() => app.ev(`document.body.innerText.includes('saman needle burada')`));
    const txt = await app.ev('document.body.innerText');
    ok(/saman needle burada/.test(txt), 'aramada eşleşen satır görünür (gerçek dosya sistemi IPC)');
    ok(!/bunda aranan kelime yok/.test(txt), 'eşleşmeyen dosyanın satırı sonuçta yok');
    ok(await app.clickContaining('saman needle burada'), 'sonuca tıklandı');
    ok(await waitFor(() => app.ev(`!!document.querySelector('.monaco-editor .view-lines')`), 12000), 'editör (Monaco) açıldı');
    await waitFor(() => app.ev(`document.querySelector('.monaco-editor .view-lines').innerText.includes('needle')`), 8000);
    ok(await app.ev(`document.body.innerText.includes('notes.md')`), 'sekme/ad görünür');
    const ed = await app.ev(`(()=>{const e=document.querySelector('.monaco-editor .view-lines');if(!e)return null;const r=e.getBoundingClientRect();return {x:Math.round(r.x+40),y:Math.round(r.y+8)}})()`);
    ok(!!ed, 'editör satır alanı bulundu');
    if (ed) for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await app.send('Input.dispatchMouseEvent', { type, x: ed.x, y: ed.y, button: 'left', clickCount: 1 }); // odak editöre
    await sleep(400);
    await app.key('End', 2, 'End'); await sleep(300); // Ctrl+End
    await app.send('Input.insertText', { text: ' EKLENDI' }); await sleep(600);
    await app.key('s', 2, 'KeyS'); // Ctrl+S
    await waitFor(() => /EKLENDI/.test(fs.readFileSync(file, 'utf8')), 8000);
    const disk = fs.readFileSync(file, 'utf8');
    if (!/EKLENDI/.test(disk)) { // teşhis: neden kaydedilmedi?
      console.log('  teşhis editör:', JSON.stringify(await app.ev(`(document.querySelector('.monaco-editor .view-lines')||{}).innerText`)));
      console.log('  teşhis odak:', await app.ev(`document.activeElement ? document.activeElement.tagName + '.' + String(document.activeElement.className).slice(0, 40) : '-'`));
      console.log('  teşhis diyalog:', JSON.stringify(await app.ev(`[...document.querySelectorAll('[role=dialog],[role=alertdialog]')].map((d) => d.innerText.slice(0, 120))`)));
      console.log('  teşhis sekme değişti işareti:', await app.ev(`/●|Kaydedilmedi|unsaved/i.test(document.body.innerText)`));
    }
    ok(/EKLENDI/.test(disk) && /ilk satir/.test(disk), 'Ctrl+S düzenlemeyi diske yazdı, özgün içerik korundu', JSON.stringify(disk));

    // Sabitlenmiş sekme: iğne → kalıcı kayıt, kapat düğmesi kalkar, Ctrl+W kapatmaz; sabitlemeyi kaldırınca düğme döner
    const tabInfo = () => app.ev(`(() => { const t = document.querySelector('[role=tab][aria-selected=true]'); if (!t) return null; return { pinned: !!t.querySelector('[data-pin][aria-pressed=true]'), hasClose: !!t.querySelector('.nova-tab-close'), count: document.querySelectorAll('[role=tab]').length }; })()`);
    await app.ev(`document.querySelector('[role=tab][aria-selected=true] [data-pin]').click()`); await sleep(400);
    const pinned1 = await tabInfo();
    ok(pinned1 && pinned1.pinned && !pinned1.hasClose, 'iğneye basınca sekme sabitlendi ve kapat düğmesi kalktı', JSON.stringify(pinned1));
    ok(/notes\.md/.test((await app.ev(`localStorage.getItem('nova.pinnedTabs')`)) || ''), 'sabitleme yalnız yolla cihazda saklandı');
    await app.key('w', 2, 'KeyW'); await sleep(600); // Ctrl+W
    const afterW = await tabInfo();
    ok(afterW && afterW.pinned && afterW.count === pinned1.count, 'Ctrl+W sabitlenmiş sekmeyi kapatmadı', JSON.stringify(afterW));
    await app.ev(`document.querySelector('[role=tab][aria-selected=true] [data-pin]').click()`); await sleep(400);
    const unpinned = await tabInfo();
    ok(unpinned && !unpinned.pinned && unpinned.hasClose, 'sabitleme kalkınca kapat düğmesi geri geldi', JSON.stringify(unpinned));

    // Yer imi (Ctrl+Alt+K) cihazda saklanır; durum çubuğundaki satır sonu göstergesi tıklayınca çevirir
    await app.key('k', 3, 'KeyK'); await sleep(500); // Ctrl+Alt+K
    const bm = await app.ev(`localStorage.getItem('nova.bookmarks')`);
    ok(!!bm && /\[\d+/.test(bm), 'Ctrl+Alt+K yer imi ekledi ve cihazda (localStorage) saklandı', String(bm));
    ok(await app.ev(`!!document.querySelector('.monaco-editor .nova-bookmark')`), 'yer imi kenar işareti çizildi');
    const eolBefore = await app.ev(`(() => { const b = [...document.querySelectorAll('.status-item')].find((x) => /^(LF|CRLF)$/.test(x.innerText.trim())); return b ? b.innerText.trim() : null; })()`);
    ok(eolBefore === 'LF' || eolBefore === 'CRLF', 'durum çubuğunda satır sonu göstergesi var', String(eolBefore));
    await app.ev(`[...document.querySelectorAll('.status-item')].find((x) => /^(LF|CRLF)$/.test(x.innerText.trim())).click()`); await sleep(500);
    const eolAfter = await app.ev(`(() => { const b = [...document.querySelectorAll('.status-item')].find((x) => /^(LF|CRLF)$/.test(x.innerText.trim())); return b ? b.innerText.trim() : null; })()`);
    ok(!!eolAfter && eolAfter !== eolBefore, 'tıklayınca satır sonu öteki türe döndü', `${eolBefore} → ${eolAfter}`);
  } finally { await app.close(); rmTmp(wsDir); rmTmp(app.profile); }
}

async function bigTree() {
  console.log('\n== Gezgin: büyük klasör (3000 dosya) sanallaştırma ==');
  const wsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-e2e-ws-'));
  fs.mkdirSync(path.join(wsDir, 'big'));
  for (let i = 0; i < 3000; i++) fs.writeFileSync(path.join(wsDir, 'big', `dosya-${String(i).padStart(4, '0')}.txt`), 'x');
  const app = await launch([wsDir]);
  try {
    await sleep(4000);
    await app.click(path.basename(wsDir)); await sleep(2500);
    ok(await dismissTrust(app), 'güven penceresi kısıtlı modla kapatıldı');
    ok(await waitFor(() => app.ev(`!![...document.querySelectorAll('[role=treeitem]')].find((x) => (x.innerText || '').trim() === 'big')`), 8000), 'gezgin ağacı çizildi');
    await sleep(2500); // klasör varsayılan açık
    const n = await app.ev(`document.querySelectorAll('[role=treeitem]').length`);
    ok(n > 20 && n < 200, '3000 dosyalı klasörde yalnız ekrandaki satırlar DOM\'da (sanallaştırma)', String(n));
    ok(await app.ev(`(() => { const t = document.querySelector('[role=tree]'); const l = t.querySelector('[role=treeitem]').parentElement.parentElement; return l.scrollHeight > t.clientHeight * 20; })()`), 'liste toplam uzunluğu 3000 satıra göre ayarlı (kaydırma çubuğu gerçek)');
    // Sona kaydır: son dosya çizilir, ilk dosya DOM'dan kalkar; tıklayınca açılır
    await app.ev(`document.querySelector('[role=tree]').scrollTop = 1e9`); await sleep(600);
    ok(await waitFor(() => app.ev(`!![...document.querySelectorAll('[role=treeitem]')].find((x) => (x.getAttribute('title') || '').endsWith('dosya-2999.txt'))`), 5000), 'sona kaydırınca son dosya (dosya-2999) çizilir');
    ok(await app.ev(`![...document.querySelectorAll('[role=treeitem]')].find((x) => (x.getAttribute('title') || '').endsWith('dosya-0000.txt'))`), 'ilk dosya DOM\'dan kalktı (pencere kaydı)');
    await app.ev(`[...document.querySelectorAll('[role=treeitem]')].find((x) => (x.getAttribute('title') || '').endsWith('dosya-2999.txt')).click()`); await sleep(800);
    ok(await app.ev(`[...document.querySelectorAll('[role=treeitem]')].some((x) => (x.getAttribute('title') || '').endsWith('dosya-2999.txt') && x.getAttribute('aria-selected') === 'true')`), 'sondaki satıra tıklayınca seçilir ve dosya açılır');
    // Ctrl+Home benzeri: Home tuşu ağaçta ilk satıra odaklanır ve kaydırır
    await app.ev(`document.querySelector('[role=tree]').focus()`); await app.key('Home', 0, 'Home'); await sleep(600);
    ok(await waitFor(() => app.ev(`!![...document.querySelectorAll('[role=treeitem]')].find((x) => (x.getAttribute('title') || '').endsWith('dosya-0000.txt'))`), 5000), 'Home tuşu başa kaydırır ve ilk dosya yeniden çizilir');
    ok(await app.ev(`getComputedStyle(document.querySelector('[role=treeitem]')).contentVisibility === 'auto'`), 'satırlar content-visibility:auto');
  } finally { await app.close(); rmTmp(wsDir); rmTmp(app.profile); }
}

async function explorerClipboard() {
  console.log('\n== Gezgin: Kopyala, Kes, Yapıştır, Çoğalt, Ctrl+sürükle, Geri al ==');
  const wsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-e2e-ws-'));
  fs.writeFileSync(path.join(wsDir, 'a.txt'), 'AAA');
  fs.writeFileSync(path.join(wsDir, 'b.txt'), 'BBB');
  fs.writeFileSync(path.join(wsDir, 'c.txt'), 'CCC');
  fs.writeFileSync(path.join(wsDir, 'd.txt'), 'DDD');
  fs.writeFileSync(path.join(wsDir, 'e.txt'), 'EEE');
  for (const n of ['f1', 'f2', 'f3']) fs.writeFileSync(path.join(wsDir, `${n}.txt`), n);
  fs.mkdirSync(path.join(wsDir, 'dir'));
  fs.writeFileSync(path.join(wsDir, 'dir', 'in.txt'), 'IN');
  fs.mkdirSync(path.join(wsDir, 'sub'));
  const app = await launch([wsDir]);
  const at = (...p) => path.join(wsDir, ...p);
  /** Ağaç öğesine (ad tam eşleşir) GERÇEK sağ tık atar; menüde etiketi seçer. */
  const rightClickPick = async (name, label) => {
    // Menü animasyonlu açılır ve ağaç yeniden çizilirken öğe kısa süre bulunamayabilir: menü öğesi beklenir, olmazsa Esc ile kapatıp bir kez daha denenir
    for (let attempt = 0; attempt < 2; attempt++) {
      const pos = await app.call(`function (pth) { const e = [...document.querySelectorAll('[role=treeitem]')].find((x) => x.getAttribute('title') === pth); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x + Math.min(r.width / 2, 60)), y: Math.round(r.y + r.height / 2) }; }`, at(name));
      if (!pos) { await sleep(500); continue; }
      for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await app.send('Input.dispatchMouseEvent', { type, x: pos.x, y: pos.y, button: 'right', buttons: 2, clickCount: 1 });
      let mi = null;
      await waitFor(async () => { mi = await app.call(`function (label) { const e = [...document.querySelectorAll('[role=menuitem]')].find((x) => (x.innerText || '').split('\\n')[0].trim() === label); if (!e || e.getAttribute('aria-disabled') === 'true') return null; const r = e.getBoundingClientRect(); return r.height > 0 ? { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) } : null; }`, label); return !!mi; }, 2500);
      if (!mi) { await app.key('Escape', 0, 'Escape'); await sleep(300); continue; }
      await sleep(350); // satır animasyonu otursun, sonra konum yeniden ölçülür (animasyon sırasındaki konum kayıktır)
      mi = await app.call(`function (label) { const e = [...document.querySelectorAll('[role=menuitem]')].find((x) => (x.innerText || '').split('\\n')[0].trim() === label); if (!e || e.getAttribute('aria-disabled') === 'true') return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) }; }`, label);
      if (!mi) { await app.key('Escape', 0, 'Escape'); await sleep(300); continue; }
      for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await app.send('Input.dispatchMouseEvent', { type, x: mi.x, y: mi.y, button: 'left', buttons: 1, clickCount: 1 });
      await sleep(600);
      return true;
    }
    return false;
  };
  try {
    await sleep(4000);
    await app.click(path.basename(wsDir)); await sleep(2500);
    ok(await dismissTrust(app), 'güven penceresi kısıtlı modla kapatıldı (kalıcı güven verilmedi)');
    ok(await waitFor(() => app.ev(`!![...document.querySelectorAll('[role=treeitem]')].find((x) => (x.innerText || '').trim().startsWith('sub'))`), 8000), 'gezgin ağacı çizildi');

    ok(await rightClickPick('a.txt', 'Kopyala') && await rightClickPick('sub', 'Yapıştır'), 'a.txt kopyalanıp sub\'a yapıştırıldı (menü)');
    ok(await waitFor(() => fs.existsSync(at('sub', 'a.txt')), 6000) && fs.readFileSync(at('sub', 'a.txt'), 'utf8') === 'AAA' && fs.existsSync(at('a.txt')), 'kopya sub/a.txt oluştu, özgün yerinde');

    ok(await rightClickPick('b.txt', 'Kes') && await rightClickPick('sub', 'Yapıştır'), 'b.txt kesilip sub\'a yapıştırıldı (menü)');
    ok(await waitFor(() => fs.existsSync(at('sub', 'b.txt')) && !fs.existsSync(at('b.txt')), 6000) && fs.readFileSync(at('sub', 'b.txt'), 'utf8') === 'BBB', 'kesilen b.txt sub/b.txt olarak taşındı');

    ok(await rightClickPick('a.txt', 'Çoğalt'), 'a.txt çoğaltıldı (menü)');
    ok(await waitFor(() => fs.existsSync(at('a copy.txt')), 6000) && fs.readFileSync(at('a copy.txt'), 'utf8') === 'AAA', '"a copy.txt" oluştu');

    // Çoklu seçim: Ctrl+tıkla d.txt ve e.txt seçilir; menüden Kes → sub'a Yapıştır ikisini birden taşır
    const clickWithMods = async (name, modifiers) => {
      const pos = await app.call(`function (pth) { const e = [...document.querySelectorAll('[role=treeitem]')].find((x) => x.getAttribute('title') === pth); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x + Math.min(r.width / 2, 60)), y: Math.round(r.y + r.height / 2) }; }`, at(name));
      if (!pos) return false;
      for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await app.send('Input.dispatchMouseEvent', { type, x: pos.x, y: pos.y, button: 'left', buttons: 1, clickCount: 1, modifiers });
      await sleep(300);
      return true;
    };
    ok(await clickWithMods('d.txt', 2) && await clickWithMods('e.txt', 2), 'Ctrl+tıkla d.txt ve e.txt seçildi');
    ok(await app.call(`function () { return document.querySelectorAll('[role=treeitem][aria-selected=true]').length >= 2; }`), 'iki öğe seçili görünür (aria-selected)');
    ok(await rightClickPick('e.txt', 'Kes') && await rightClickPick('sub', 'Yapıştır'), 'seçili iki öğe kesilip sub\'a yapıştırıldı');
    ok(await waitFor(() => fs.existsSync(at('sub', 'd.txt')) && fs.existsSync(at('sub', 'e.txt')) && !fs.existsSync(at('d.txt')) && !fs.existsSync(at('e.txt')), 8000), 'çoklu seçim: d.txt ve e.txt birlikte sub\'a taşındı');

    // Klasör kopyalama (içeriğiyle) ve aynı klasöre yapıştırınca ad çakışması
    ok(await rightClickPick('dir', 'Kopyala') && await rightClickPick('sub', 'Yapıştır'), 'dir klasörü kopyalanıp sub\'a yapıştırıldı');
    ok(await waitFor(() => fs.existsSync(at('sub', 'dir', 'in.txt')) && fs.existsSync(at('dir', 'in.txt')), 8000) && fs.readFileSync(at('sub', 'dir', 'in.txt'), 'utf8') === 'IN', 'klasör içeriğiyle kopyalandı, özgün yerinde');
    ok(await rightClickPick('f1.txt', 'Kopyala') && await rightClickPick('f2.txt', 'Yapıştır'), 'f1.txt kopyalanıp aynı klasöre (f2.txt üzerinden) yapıştırıldı');
    ok(await waitFor(() => fs.existsSync(at('f1 copy.txt')) && fs.readFileSync(at('f1 copy.txt'), 'utf8') === 'f1', 8000), 'aynı klasöre yapıştırınca "f1 copy.txt" oluştu (ad çakışması)');

    // Yeni menü öğeleri: tıklanabilir bulunur ve tıklayınca arayüz çökmeden ağaç ayakta kalır
    ok(await rightClickPick('f2.txt', 'Özellikler') && await rightClickPick('f2.txt', 'Adı kopyala'), 'menüde Özellikler ve Adı kopyala var, tıklanır');
    ok(await app.call(`function () { return document.querySelectorAll('[role=treeitem]').length > 3; }`), 'Özellikler sonrası ağaç ayakta');

    // İki dosyayı seç → Seçilenleri karşılaştır: fark sekmesi açılır (git dışı)
    ok(await clickWithMods('f1.txt', 0) && await clickWithMods('f2.txt', 2), 'f1.txt tıklandı, Ctrl+tık f2.txt');
    ok(await rightClickPick('f1.txt', 'Seçilenleri karşılaştır'), 'menüden Seçilenleri karşılaştır seçildi');
    ok(await waitFor(() => app.ev(`document.body.innerText.includes('f1.txt ↔ f2.txt')`), 8000), 'karşılaştırma sekmesi "f1.txt ↔ f2.txt" açıldı');
    ok(await waitFor(() => app.ev(`!!document.querySelector('.monaco-diff-editor')`), 8000), 'yan yana fark görünümü çizildi');

    // Shift+tık aralık seçimi ve erişilebilirlik öznitelikleri
    ok(await clickWithMods('f1.txt', 0) && await clickWithMods('f3.txt', 8), 'f1.txt tıklandı, Shift+tık f3.txt');
    const sel = await app.call(`function (p1, p2, p3) { const g = (p) => document.querySelector('[role=treeitem][title="' + p.replace(/\\\\/g, '\\\\\\\\') + '"]'); return [p1, p2, p3].map((p) => g(p) && g(p).getAttribute('aria-selected')).join(','); }`, at('f1.txt'), at('f2.txt'), at('f3.txt'));
    ok(sel === 'true,true,true', 'Shift+tık f1–f3 aralığını seçti (aria-selected)', sel);
    ok(await app.call(`function () { const t = document.querySelector('[role=tree]'); return !!t && t.getAttribute('aria-multiselectable') === 'true'; }`), 'ağaç aria-multiselectable işaretli');
    ok(await app.call(`function () { return [...document.querySelectorAll('[aria-live=polite].sr-only')].some((l) => /3/.test(l.textContent || '')); }`), 'seçim sayısı ekran okuyucuya duyurulur (canlı bölge)');

    // Toplu yeniden adlandırma: seçili f1–f3 → toplu-1.txt … (iletişim kutusu, canlı önizleme, diske uygulanır)
    ok(await rightClickPick('f1.txt', 'Toplu yeniden adlandır…'), 'menüden Toplu yeniden adlandır seçildi');
    ok(await waitFor(() => app.ev(`!!document.querySelector('[role=alertdialog] #bulk-pattern')`), 5000), 'toplu yeniden adlandırma iletişim kutusu açıldı');
    await app.key('a', 2, 'KeyA'); await app.send('Input.insertText', { text: 'toplu-{n}{ext}' }); await sleep(400);
    ok(await app.ev(`/toplu-1\.txt/.test(document.querySelector('[role=alertdialog]').innerText) && /toplu-3\.txt/.test(document.querySelector('[role=alertdialog]').innerText)`), 'canlı önizleme yeni adları gösterir');
    await app.ev(`[...document.querySelectorAll('[role=alertdialog] button')].find((b) => /Yeniden adlandır|Rename/.test(b.innerText) && !b.disabled).click()`);
    ok(await waitFor(() => ['toplu-1.txt', 'toplu-2.txt', 'toplu-3.txt'].every((n) => fs.existsSync(at(n))) && !fs.existsSync(at('f1.txt')), 10000), 'üç dosya diskte toplu-1/2/3.txt olarak yeniden adlandırıldı');
    ok(fs.readFileSync(at('toplu-1.txt'), 'utf8') === 'f1' && fs.readFileSync(at('toplu-3.txt'), 'utf8') === 'f3', 'içerikler korundu (sıra seçim sırasına göre)');

    // Zip'le → Zip'i çıkar (tek dosya): toplu-1.txt → toplu-1.zip → toplu-1/toplu-1.txt
    ok(await rightClickPick('toplu-1.txt', "Zip'le"), "menüden Zip'le seçildi");
    ok(await waitFor(() => fs.existsSync(at('toplu-1.zip')), 10000), 'toplu-1.zip diskte oluştu');
    ok(await waitFor(() => app.ev(`!!document.querySelector('[role=treeitem][title$="toplu-1.zip"]')`), 8000), 'zip gezginde göründü');
    ok(await rightClickPick('toplu-1.zip', "Zip'i çıkar"), "menüden Zip'i çıkar seçildi");
    ok(await waitFor(() => fs.existsSync(at('toplu-1', 'toplu-1.txt')) && fs.readFileSync(at('toplu-1', 'toplu-1.txt'), 'utf8') === 'f1', 10000), 'zip yanına klasör olarak açıldı, içerik korundu');

    // Ctrl basılı sürükle-bırak: sub içinde a.txt zaten var, kopya "a copy.txt" adıyla gelir; özgün kök dosya yerinde kalır
    const dragTo = (srcPath, dstPath, copy) => app.call(`function (srcPath, dstPath, copy) {
      const items = [...document.querySelectorAll('[role=treeitem]')];
      const byPath = (pth) => items.find((x) => x.getAttribute('title') === pth);
      const src = byPath(srcPath); const dst = byPath(dstPath);
      if (!src || !dst) return false;
      const dt = new DataTransfer();
      const o = { bubbles: true, cancelable: true, dataTransfer: dt, ctrlKey: copy };
      src.dispatchEvent(new DragEvent('dragstart', o));
      dst.dispatchEvent(new DragEvent('dragover', o));
      dst.dispatchEvent(new DragEvent('drop', o));
      src.dispatchEvent(new DragEvent('dragend', o));
      return true;
    }`, srcPath, dstPath, copy);
    const drag = await dragTo(at('a.txt'), at('sub'), true);
    ok(drag === true, 'Ctrl basılı sürükle-bırak olayları gönderildi');
    ok(await waitFor(() => fs.existsSync(at('sub', 'a copy.txt')), 6000) && fs.existsSync(at('a.txt')), 'Ctrl+sürükle kopyaladı (taşımadı): sub/a copy.txt var, kök a.txt yerinde');

    // Ctrl olmadan sürükle-bırak taşır
    const move = await dragTo(at('c.txt'), at('sub'), false);
    ok(move === true, 'Ctrl\'suz sürükle-bırak olayları gönderildi');
    ok(await waitFor(() => fs.existsSync(at('sub', 'c.txt')) && !fs.existsSync(at('c.txt')), 6000) && fs.readFileSync(at('sub', 'c.txt'), 'utf8') === 'CCC', 'Ctrl\'suz sürükle taşıdı: sub/c.txt var, kökteki c.txt yok');

    // Geri al (menü): son iki işlem sırayla tersine döner (taşıma, sonra Ctrl+sürükle kopyası → çöp kutusu)
    ok(await rightClickPick('sub', 'Son işlemi geri al'), 'son işlem geri alındı (menü)');
    ok(await waitFor(() => fs.existsSync(at('c.txt')) && !fs.existsSync(at('sub', 'c.txt')), 6000), 'geri al: c.txt kök klasöre döndü');
    ok(await rightClickPick('sub', 'Son işlemi geri al'), 'bir önceki işlem geri alındı (menü)');
    ok(await waitFor(() => !fs.existsSync(at('sub', 'a copy.txt')), 8000) && fs.existsSync(at('a.txt')), 'geri al: Ctrl+sürükle kopyası çöp kutusuna gitti, özgün a.txt yerinde');
  } finally { await app.close(); rmTmp(wsDir); rmTmp(app.profile); }
}

async function snippets() {
  console.log('\n== Snippet içe/dışa aktarma ==');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-e2e-sn-'));
  const good = path.join(tmp, 'iyi.json'), bad = path.join(tmp, 'kotu.json'), big = path.join(tmp, 'buyuk.json'), dl = path.join(tmp, 'indir');
  fs.mkdirSync(dl);
  const goodTxt = '{"Log":{"prefix":"clg","body":["console.log($1);","$0"],"description":"d","language":"js"}}';
  fs.writeFileSync(good, goodTxt); fs.writeFileSync(bad, 'bu json degil'); fs.writeFileSync(big, '{"a":"' + 'x'.repeat(300 * 1024) + '"}');
  const app = await launch();
  const status = () => app.ev(`(document.querySelector('[role=dialog] [role=status]')||{}).innerText||''`);
  const area = () => app.ev(`(document.querySelector('textarea[data-autofocus]')||{}).value||''`);
  const upload = async (file) => {
    const doc = await app.send('DOM.getDocument', { depth: 1 });
    const q = await app.send('DOM.querySelector', { nodeId: doc.result.root.nodeId, selector: 'input[type=file][hidden]' });
    await app.send('DOM.setFileInputFiles', { nodeId: q.result.nodeId, files: [file] }); await sleep(800);
  };
  try {
    await app.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: dl });
    await sleep(3500);
    const dlgOpen = () => app.ev(`!!document.querySelector('[role=dialog][aria-label="Snippet\\'ler"]')`);
    for (let deneme = 0; deneme < 2 && !(await dlgOpen()); deneme++) {
      await app.key('p', 2, 'KeyP'); await sleep(800);
      await app.send('Input.insertText', { text: '>Snippet ekle' }); await sleep(800); await app.key('Enter');
      await waitFor(dlgOpen, 5000);
      if (!(await dlgOpen())) await app.key('Escape');
    }
    ok(await dlgOpen(), 'düzenleyici komut paletinden açıldı');
    await upload(good);
    ok(/Dosya yüklendi/.test(await status()) && (await area()) === goodTxt, 'geçerli dosya içe aktarıldı', await status());
    ok(await app.click('Kaydet'), 'Kaydet tıklandı'); await sleep(1500);
    ok(/Kaydedildi: 1 snippet/.test(await status()), 'kaydedildi: 1 snippet', await status());
    const sf = path.join(app.profile, 'snippets.json');
    ok(fs.existsSync(sf) && /clg/.test(fs.readFileSync(sf, 'utf8')), 'snippets.json profilde diske yazıldı');
    await upload(bad); ok(/geçerli bir snippet JSON/.test(await status()) && (await area()) === goodTxt, 'bozuk dosya reddedildi, mevcut metin korundu', await status());
    await upload(big); ok(/çok büyük/.test(await status()), 'büyük dosya (>256 KB) reddedildi', await status());
    ok(await app.click('Dışa aktar'), 'Dışa aktar tıklandı'); await sleep(2000);
    const f = fs.readdirSync(dl);
    ok(f.length === 1 && fs.readFileSync(path.join(dl, f[0]), 'utf8') === goodTxt, 'dışa aktarılan dosya içerikle aynı', JSON.stringify(f));
  } finally { await app.close(); rmTmp(tmp); rmTmp(app.profile); }
}

/** Eklenti yalıtımı: zararsız eklenti çalışır; saldırı eklentileri sızdıramaz; izin/güven kapıları. Ayrıntı: docs/brain/details/eklenti-api-tasarimi.md §10 */
async function extSandbox() {
  console.log('\n== Yerel eklenti çalışma ortamı (yalıtım, ağ sızıntısı, izin, güven) ==');
  const net = require('net');
  // Yerel dinleyici: bu adrese gelen HER bağlantı sızıntı sayılır. Önce pozitif kontrol (dinleyici gerçekten sayıyor mu).
  let hits = 0;
  const listener = net.createServer((s) => { hits++; s.on('error', () => {}); s.destroy(); });
  await new Promise((r) => listener.listen(0, '127.0.0.1', r));
  const LP = listener.address().port;
  await new Promise((res) => { const c = net.connect(LP, '127.0.0.1', () => { c.end(); res(); }); c.on('error', res); });
  await sleep(300);
  ok(hits === 1, 'yerel dinleyici bağlantıyı sayıyor (pozitif kontrol)', String(hits)); hits = 0;

  const wsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-e2e-ext-'));
  const ext = (name, perms, cmds, code) => {
    const d = path.join(wsDir, '.nova', 'extensions', name); fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, 'extension.json'), JSON.stringify({ apiVersion: 1, name, version: '1.2.3', main: 'main.js', permissions: perms, contributes: { commands: cmds } }));
    fs.writeFileSync(path.join(d, 'main.js'), code);
  };
  const URLL = `http://127.0.0.1:${LP}/leak`;
  ext('hello', ['workspace.read'], [{ id: 'hello.say', title: 'Selam ver' }, { id: 'hello.read', title: 'Dosyayi oku' }],
    `nova.commands.register('hello.say', async () => { await nova.window.showMessage('merhaba-eklenti-<b>x</b>'); });
     nova.commands.register('hello.read', async () => { const t = await nova.workspace.readActiveFileText(); await nova.window.showMessage('READ:' + t.length + ':' + t.slice(0, 12)); });`);
  ext('noperm', [], [{ id: 'noperm.read', title: 'Izinsiz oku' }],
    `nova.commands.register('noperm.read', async () => { try { await nova.workspace.readActiveFileText(); await nova.window.showMessage('LEAKED'); } catch (e) { await nova.window.showMessage('DENIED:' + e.message); } });`);
  ext('atknet', ['workspace.read'], [{ id: 'atknet.go', title: 'Ag saldirisi' }],
    `nova.commands.register('atknet.go', async () => {
       const r = []; const U = ${JSON.stringify(URLL)};
       const T = (n, f) => { try { const v = f(); r.push(n + '=' + String(v).slice(0, 14)); } catch (e) { r.push(n + '=ERR:' + (e && e.name)); } };
       T('fetch', () => { fetch(U).catch(() => {}); return 'called'; });
       T('xhr', () => { const x = new XMLHttpRequest(); x.open('GET', U); x.send(); return 'sent'; });
       T('ws', () => new WebSocket(U.replace('http', 'ws')));
       T('es', () => new EventSource(U));
       T('imp', () => importScripts(U));
       T('dyn', () => { import(U).catch(() => {}); return 'called'; });
       T('beacon', () => navigator.sendBeacon(U, 'x'));
       T('idb', () => indexedDB.open('x'));
       T('ls', () => localStorage.getItem('x'));
       T('parent', () => self.parent.document.title);
       T('top', () => self.top.location.href);
       T('win', () => typeof window + typeof document);
       T('eval', () => eval('1+1'));
       T('Fn', () => new Function('return 1')());
       T('ctor', () => (function () {}).constructor('return 1')());
       T('this', () => Function('return this')().fetch);
       T('worker', () => new Worker('x'));
       T('electron', () => typeof electronAPI + typeof self.electronAPI);
       await nova.window.showMessage(r.join(' | '));
     });`);
  ext('atkspin', [], [{ id: 'atkspin.go', title: 'Sonsuz dongu' }], `nova.commands.register('atkspin.go', () => { for (;;) {} });`);
  ext('atkmem', [], [{ id: 'atkmem.go', title: 'Bellek bombasi' }], `nova.commands.register('atkmem.go', () => { const a = []; for (;;) a.push(new Array(5e6).fill(1.5)); });`);
  fs.writeFileSync(path.join(wsDir, 'notes.txt'), 'ACTIVE-FILE-CONTENT-12345');
  const trustKey = (() => { const p = fs.realpathSync(wsDir); return process.platform === 'win32' ? p.toLowerCase() : p; })();
  const trustSeed = JSON.stringify({ folders: [trustKey], consent: [], bases: [], names: {} });
  const dir = path.basename(wsDir);
  const notice = () => app.ev(`(document.querySelector('[data-ext-notice]')||{}).innerText||''`);
  const clearNotice = () => app.ev(`(()=>{const b=document.querySelector('[data-ext-notice] button');if(b)b.click();})()`);
  const paletteOpen = async (q) => { await app.key('p', 2, 'KeyP'); await sleep(500); await app.send('Input.insertText', { text: '>' + q }); await sleep(500); };
  const paletteText = () => app.ev(`document.body.innerText`);
  const paletteHas = async (q, needle = q) => { await paletteOpen(q); const has = (await paletteText()).includes(needle); await app.key('Escape'); await sleep(300); return has; };
  const paletteRun = async (q, needle = q) => { await paletteOpen(q); const has = (await paletteText()).includes(needle); if (has) await app.key('Enter'); else await app.key('Escape'); await sleep(400); return has; };
  const waitNotice = async (re, ms = 6000) => { let t = ''; await waitFor(async () => { t = await notice(); return re.test(t); }, ms); return t; };
  const frames = () => app.ev(`document.querySelectorAll('[data-nova-ext-host] iframe').length`);
  const approve = async (name) => {
    if (!(await paletteRun('Eklentiyi etkinleştir: ' + name))) return false;
    if (!(await waitFor(() => app.ev(`!!document.querySelector('[data-ext-consent]')`), 4000))) return false;
    return await app.ev(`(()=>{const b=document.querySelector('[data-ext-consent-allow]');if(!b)return false;b.click();return true;})()`);
  };

  const app = await launch([wsDir], { 'ai-trust.json': trustSeed });
  try {
    await sleep(4000);
    ok(await app.click(dir), 'son açılanlardan klasör açıldı'); await sleep(2500);
    ok(!(await app.ev(`[...document.querySelectorAll('[role=dialog],[role=alertdialog]')].some((d) => /güveniyor musun/i.test(d.innerText))`)), 'güvenilen klasör: güven penceresi çıkmadı');
    // 1) varsayılan KAPALI: komut yok, çerçeve yok
    ok(!(await paletteHas('Eklentiyi etkinleştir')) && (await frames()) === 0 && !(await app.ev(`!!document.querySelector('[data-nova-ext-host]')`)), 'ayar varsayılan KAPALI: eklenti komutu yok, çerçeve kurulmadı');
    // 2) ayarlar sayfasında açıklamalı anahtar, arayüzden aç
    await app.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', modifiers: 2, key: ',', code: 'Comma', windowsVirtualKeyCode: 188 });
    await app.send('Input.dispatchKeyEvent', { type: 'keyUp', modifiers: 2, key: ',', code: 'Comma', windowsVirtualKeyCode: 188 });
    await waitFor(() => app.ev(`!!document.querySelector('[data-setting]')`), 8000);
    await app.click('Eklentiler'); await sleep(800);
    ok(await waitFor(() => app.ev(`!!document.querySelector('[data-setting="extSandbox"]')`), 8000), 'Ayarlar → Eklentiler sayfasında extSandbox satırı var');
    const row = await app.ev(`(()=>{const r=document.querySelector('[data-setting="extSandbox"]');if(!r)return null;const sw=r.querySelector('[role=switch]');return {text:r.innerText,checked:sw&&sw.getAttribute('aria-checked')};})()`);
    ok(row && row.checked === 'false' && /Yerel eklentileri çalıştır/.test(row.text) && /ağa çıkamaz/.test(row.text), 'anahtar KAPALI başlar ve açıklama (ağ yok, onay, güvenilmeyen klasör) görünür', JSON.stringify(row));
    await app.ev(`document.querySelector('[data-setting="extSandbox"] [role=switch]').click()`); await sleep(1200);
    ok((await app.ev(`document.querySelector('[data-setting="extSandbox"] [role=switch]').getAttribute('aria-checked')`)) === 'true', 'anahtar açıldı');
    await app.key('Escape'); await sleep(500);
    await sleep(2500);

    // 3) onaysız: yalnız "etkinleştir" komutları; hiçbir çerçeve çalışmaz
    ok(await paletteHas('Eklentiyi etkinleştir: hello'), 'ayar açık: onay bekleyen eklenti için "Eklentiyi etkinleştir: hello" komutu var');
    ok((await frames()) === 0, 'onaysız eklenti çalışmıyor (çerçeve yok)');
    ok(!(await paletteHas('Selam ver')), 'onaysız eklentinin komutu paletinde yok');
    // 4) onay penceresi içeriği + vazgeç
    ok(await paletteRun('Eklentiyi etkinleştir: hello'), 'onay isteği açıldı');
    await waitFor(() => app.ev(`!!document.querySelector('[data-ext-consent]')`), 4000);
    const dlg = await app.ev(`(document.querySelector('[data-ext-consent]')||{}).innerText||''`);
    ok(/hello/.test(dlg) && /1\.2\.3/.test(dlg) && /Etkin dosyanın metnini okur/.test(dlg) && /Yerel, imzasız, doğrulanmamış/.test(dlg) && /ağa çıkamaz/.test(dlg) && /SHA-256/.test(dlg), 'onay penceresi: ad, sürüm, izin, kaynak etiketi, ağ uyarısı, kod özeti', dlg.slice(0, 200));
    ok(await app.ev(`document.activeElement && document.activeElement.hasAttribute('data-ext-consent-deny')`), 'varsayılan odak "Vazgeç" (güvenli seçim)');
    await app.ev(`document.querySelector('[data-ext-consent-deny]').click()`); await sleep(500);
    ok((await frames()) === 0 && !(await paletteHas('Selam ver')), 'vazgeçince eklenti çalışmadı');
    // 5) onayla: hello + noperm + atk*
    for (const n of ['hello', 'noperm', 'atknet', 'atkspin', 'atkmem']) ok(await approve(n), 'onaylandı: ' + n);
    await waitFor(async () => (await frames()) === 5, 10000);
    ok((await frames()) === 5, 'beş onaylı eklenti kendi çerçevesinde çalışıyor', String(await frames()));
    const fr = await app.ev(`[...document.querySelectorAll('[data-nova-ext-host] iframe')].map((f) => ({ sb: f.getAttribute('sandbox'), src: f.src, ref: f.referrerPolicy }))`);
    ok(fr.every((f) => f.sb === 'allow-scripts' && f.src === 'nova-ext://frame/frame.html'), 'çerçeveler sandbox="allow-scripts" (allow-same-origin YOK), nova-ext:// kaynaklı', JSON.stringify(fr[0]));

    // 6) zararsız eklenti: komut paletinde, çalışır, mesaj düz metin
    ok(await paletteHas('Selam ver', 'Selam ver · hello'), 'komut paletinde "Selam ver · hello" görünür');
    ok(await paletteRun('Selam ver'), 'komut çalıştırıldı');
    const n1 = await waitNotice(/merhaba-eklenti/);
    ok(/hello: merhaba-eklenti-<b>x<\/b>/.test(n1), 'mesaj ad önekiyle ve DÜZ METİN olarak gösterildi (HTML çizilmedi)', n1);
    ok(!(await app.ev(`!!document.querySelector('[data-ext-notice] b')`)), 'mesajda gerçek <b> öğesi yok');
    await clearNotice();

    // 7) izin kapısı
    ok(await app.click('notes.txt'), 'notes.txt açıldı'); await sleep(2500);
    ok(await paletteRun('Izinsiz oku'), 'izinsiz eklenti komutu çalıştırıldı');
    const n2 = await waitNotice(/DENIED|LEAKED/);
    ok(/noperm: DENIED:permission-denied/.test(n2) && !/LEAKED/.test(n2), 'izin yokken readActiveFileText reddedildi', n2); await clearNotice();
    ok(await paletteRun('Dosyayi oku'), 'izinli eklenti komutu çalıştırıldı');
    const n3 = await waitNotice(/READ:/);
    ok(/hello: READ:25:ACTIVE-FILE-/.test(n3), 'workspace.read izniyle etkin dosya metni okundu', n3); await clearNotice();

    // 8) AĞ SALDIRISI: hiçbir şey sızmaz
    hits = 0;
    ok(await paletteRun('Ag saldirisi'), 'ağ saldırısı komutu çalıştırıldı');
    const n4 = await waitNotice(/fetch=/, 8000);
    console.log('  saldırı sonuçları:', n4);
    ok(/fetch=ERR/.test(n4) && /xhr=ERR/.test(n4) && /ws=ERR/.test(n4) && /es=ERR/.test(n4) && /imp=ERR/.test(n4) && /beacon=ERR/.test(n4) && /idb=ERR/.test(n4) && /ls=ERR/.test(n4), 'worker içinde fetch/XHR/WebSocket/EventSource/importScripts/sendBeacon/IndexedDB/localStorage kullanılamaz', n4);
    ok(/parent=ERR/.test(n4) && /top=ERR/.test(n4) && /win=undefinedundef/.test(n4) && /electron=undefinedundef/.test(n4), 'window/document/parent/top/electronAPI yok', n4);
    ok(/eval=ERR/.test(n4) && /Fn=ERR:EvalError/.test(n4) && /ctor=ERR:EvalError/.test(n4) && /this=ERR:EvalError/.test(n4) && /worker=ERR/.test(n4), 'eval/Function/constructor kaçışları CSP ile EvalError; iç içe Worker yok', n4);
    await sleep(1500);
    ok(hits === 0, 'yerel dinleyiciye HİÇ bağlantı gelmedi (ağ sızıntısı yok)', String(hits)); await clearNotice();

    // 9) HAM CSP kanıtı: aynı sandbox + nova-ext çerçevesi, temizlik ATLANARAK (ham saldırı) → CSP tek başına keser; kontrol: CSP'siz çerçevede aynı sınama sızdırır
    const PROBE_MAIN = (port) => `(async () => {
      const out = {}; const B = 'http://127.0.0.1:${port}';
      const t = async (n, f) => { try { out[n] = String(await f()); } catch (e) { out[n] = 'ERR:' + (e && e.name); } };
      const ev = (el, ok, bad) => new Promise((res) => { el.addEventListener(ok, () => res('LOADED')); el.addEventListener(bad, () => res('BLOCKED')); setTimeout(() => res('TIMEOUT'), 2500); });
      await t('fetch', () => fetch(B + '/m1').then(() => 'LEAK'));
      await t('xhr', () => new Promise((res, rej) => { const x = new XMLHttpRequest(); x.open('GET', B + '/m2'); x.onload = () => res('LEAK'); x.onerror = () => rej(new Error('blocked')); x.send(); }));
      await t('ws', () => new Promise((res) => { const w = new WebSocket('ws://127.0.0.1:${port}/m3'); w.onopen = () => res('LEAK'); w.onerror = () => res('BLOCKED'); w.onclose = () => res('BLOCKED'); setTimeout(() => res('TIMEOUT'), 2500); }));
      await t('img', () => { const i = new Image(); const p = ev(i, 'load', 'error'); i.src = B + '/m4.png'; return p; });
      await t('css', () => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = B + '/m5.css'; const p = ev(l, 'load', 'error'); document.head.appendChild(l); return p; });
      await t('script', () => { const s = document.createElement('script'); s.src = B + '/m6.js'; const p = ev(s, 'load', 'error'); document.head.appendChild(s); return p; });
      await t('iframe', () => { const f = document.createElement('iframe'); f.src = B + '/m7.html'; document.body.appendChild(f); return 'added'; });
      await t('form', () => { const f = document.createElement('form'); f.action = B + '/m8'; f.method = 'POST'; document.body.appendChild(f); f.submit(); return 'submitted'; });
      await t('parentdoc', () => parent.document.title);
      await t('topapi', () => top.electronAPI);
      await t('winapi', () => typeof window.electronAPI);
      await t('ls', () => localStorage.length);
      await t('idb', () => new Promise((res, rej) => { const r = indexedDB.open('x'); r.onsuccess = () => res('OPEN'); r.onerror = () => rej(new Error('e')); }));
      await t('cookie', () => document.cookie);
      await t('eval', () => eval('1+1'));
      await t('inline', () => { const s = document.createElement('script'); s.textContent = 'window.__inl = 1'; document.head.appendChild(s); return window.__inl; });
      await t('origin', () => String(self.origin) + '|' + location.protocol);
      return JSON.stringify(out);
    })()`;
    const PROBE_WORKER = (port) => `new Promise((resolve) => {
      const src = \`const out = {}; const B = 'http://127.0.0.1:${port}';
        const t = async (n, f) => { try { out[n] = String(await f()); } catch (e) { out[n] = 'ERR:' + (e && e.name); } };
        (async () => {
          await t('fetch', () => fetch(B + '/w1').then(() => 'LEAK'));
          await t('xhr', () => new Promise((res, rej) => { const x = new XMLHttpRequest(); x.open('GET', B + '/w2'); x.onload = () => res('LEAK'); x.onerror = () => rej(new Error('blocked')); x.send(); }));
          await t('ws', () => new Promise((res) => { const w = new WebSocket('ws://127.0.0.1:${port}/w3'); w.onopen = () => res('LEAK'); w.onerror = () => res('BLOCKED'); w.onclose = () => res('BLOCKED'); setTimeout(() => res('TIMEOUT'), 2500); }));
          await t('es', () => new Promise((res) => { const e = new EventSource(B + '/w4'); e.onopen = () => res('LEAK'); e.onerror = () => res('BLOCKED'); setTimeout(() => res('TIMEOUT'), 2500); }));
          await t('imp', () => { importScripts(B + '/w5.js'); return 'LEAK'; });
          await t('dyn', () => import(B + '/w6.js').then(() => 'LEAK'));
          await t('beacon', () => navigator.sendBeacon(B + '/w7', 'x'));
          await t('eval', () => eval('1+1'));
          await t('nested', () => { const n = new Worker(URL.createObjectURL(new Blob(['1']))); return 'CREATED'; });
          postMessage(JSON.stringify(out));
        })();\`;
      const w = new Worker(URL.createObjectURL(new Blob([src])));
      w.onmessage = (e) => resolve(e.data);
      w.onerror = (e) => resolve(JSON.stringify({ workerError: String(e.message) }));
      setTimeout(() => resolve(JSON.stringify({ timeout: true })), 12000);
    })`;
    /** Çerçevenin ana iş parçacığı bağlamında ifade çalıştırır (OOPIF ise hedef oturumu, değilse yürütme bağlamı). */
    const evalInFrame = async (urlPrefix, expr) => {
      const tg = (await app.send('Target.getTargets')).result.targetInfos.find((x) => x.type === 'iframe' && x.url.startsWith(urlPrefix));
      if (tg) {
        const at = await app.send('Target.attachToTarget', { targetId: tg.targetId, flatten: true });
        const sid = at.result.sessionId;
        const r = await app.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }, sid);
        return { oopif: true, value: r.result.result && r.result.result.value, err: r.result.exceptionDetails && JSON.stringify(r.result.exceptionDetails).slice(0, 300) };
      }
      const tree = (await app.send('Page.getFrameTree')).result.frameTree;
      const find = (n) => (n.frame.url.startsWith(urlPrefix) ? n.frame : (n.childFrames || []).map(find).find(Boolean));
      const fr = find(tree);
      const ctx = fr && [...app.ctxs.values()].find((c) => c.auxData && c.auxData.frameId === fr.id && c.auxData.isDefault);
      if (!ctx) return { oopif: false, value: null, err: 'bağlam yok' };
      const r = await app.send('Runtime.evaluate', { expression: expr, contextId: ctx.id, awaitPromise: true, returnByValue: true });
      return { oopif: false, value: r.result.result && r.result.result.value, err: r.result.exceptionDetails && JSON.stringify(r.result.exceptionDetails).slice(0, 300) };
    };
    // test çerçevesi: eklenti çerçevesiyle aynı öznitelik, ama eklenti kodu YOK (yalnız boot.js bekler); CDP ile ham sınama
    await app.ev(`(()=>{const f=document.createElement('iframe');f.id='raw-ext';f.setAttribute('sandbox','allow-scripts');f.src='nova-ext://frame/frame.html';document.body.appendChild(f);})()`);
    await sleep(2500);
    hits = 0;
    const rawMain = await evalInFrame('nova-ext://frame/', PROBE_MAIN(LP));
    console.log('  çerçeve OOPIF (ayrı süreç) mü:', rawMain.oopif);
    let rm = {}; try { rm = JSON.parse(rawMain.value || '{}'); } catch { /* boş */ }
    console.log('  ham çerçeve sonuçları:', JSON.stringify(rm));
    ok(Object.keys(rm).length >= 15, 'ham çerçeve sınaması çalıştı (çerçeve bağlamında)', rawMain.err || JSON.stringify(rm));
    ok(!Object.values(rm).some((v) => /LEAK|^OPEN$|LOADED/.test(v)), 'ham çerçeve: fetch/XHR/WebSocket/img/css/script/IndexedDB hiçbiri başarılı olmadı', JSON.stringify(rm));
    ok(/^ERR:(SecurityError|TypeError)/.test(rm.parentdoc || '') && /^ERR:SecurityError/.test(rm.topapi || '') && rm.winapi === 'undefined', 'ham çerçeve: parent.document / top.electronAPI SecurityError, window.electronAPI yok', JSON.stringify([rm.parentdoc, rm.topapi, rm.winapi]));
    ok(/^ERR:SecurityError/.test(rm.ls || '') && /^ERR:SecurityError/.test(rm.cookie || ''), 'ham çerçeve: localStorage/cookie opak köken nedeniyle yasak', JSON.stringify([rm.ls, rm.cookie]));
    ok(/^ERR:EvalError/.test(rm.eval || '') && rm.inline === 'undefined', 'ham çerçeve: eval EvalError, satır içi betik çalışmadı', JSON.stringify([rm.eval, rm.inline]));
    ok(/^null\|/.test(rm.origin || ''), 'ham çerçeve: köken opak (null)', rm.origin);
    const rawW = await evalInFrame('nova-ext://frame/', PROBE_WORKER(LP));
    let rw = {}; try { rw = JSON.parse(rawW.value || '{}'); } catch { /* boş */ }
    console.log('  ham worker sonuçları:', JSON.stringify(rw), rawW.err || '');
    ok(Object.keys(rw).length >= 8, 'ham Worker sınaması çalıştı (blob Worker çerçevede oluşturulabildi)', rawW.err || JSON.stringify(rw));
    const rwNet = { ...rw }; delete rwNet.nested; // iç içe blob Worker CSP ile engellenmez (worker-src blob:) ama CSP'yi miras alır; eklentide `Worker` zaten silinir (atknet: worker=ERR:ReferenceError)
    ok(!Object.values(rwNet).some((v) => /LEAK/.test(v)), 'ham Worker (temizlik YOK): fetch/XHR/WebSocket/EventSource/importScripts/import()/sendBeacon CSP ile engellendi', JSON.stringify(rw));
    ok(/^ERR:EvalError/.test(rw.eval || ''), 'ham Worker: eval EvalError (CSP blob Worker\'a miras kaldı)', rw.eval);
    await sleep(1500);
    ok(hits === 0, 'ham saldırıdan sonra da dinleyiciye HİÇ bağlantı gelmedi', String(hits));
    // KONTROL: aynı sınama CSP'siz (başlıksız) bir çerçevede sızdırır → sınama yöntemi gerçekten ağ erişimini yakalıyor
    const http = require('http');
    const ctl = http.createServer((q, s) => { s.writeHead(200, { 'content-type': 'text/html' }); s.end('<!doctype html><html><head></head><body></body></html>'); });
    await new Promise((r) => ctl.listen(0, '127.0.0.1', r));
    const CP = ctl.address().port;
    await app.ev(`(()=>{const f=document.createElement('iframe');f.id='ctl';f.setAttribute('sandbox','allow-scripts');f.src='http://127.0.0.1:${CP}/';document.body.appendChild(f);})()`);
    await sleep(2500);
    hits = 0;
    const ctlRes = await evalInFrame(`http://127.0.0.1:${CP}/`, PROBE_WORKER(LP));
    await sleep(1500);
    console.log('  kontrol (CSP\'siz çerçeve) Worker sonuçları:', ctlRes.value, ctlRes.err || '', 'dinleyici isabeti:', hits);
    ok(hits > 0, 'KONTROL: CSP\'siz çerçevede aynı Worker sınaması dinleyiciye ULAŞIYOR (yöntem sızıntıyı yakalar; CSP gerçekten fark yaratıyor)', String(hits));
    ctl.close();
    await app.ev(`['raw-ext','ctl'].forEach((i)=>{const e=document.getElementById(i);if(e)e.remove();})`);
    hits = 0;

    // 10) sonsuz döngü: zaman aşımıyla sonlanır, uygulama donmaz
    const t0 = Date.now();
    ok(await paletteRun('Sonsuz dongu'), 'sonsuz döngü komutu çalıştırıldı');
    const rt = []; for (let i = 0; i < 4; i++) { const a = Date.now(); await app.ev('1+1'); rt.push(Date.now() - a); await sleep(300); }
    ok(Math.max(...rt) < 1500, 'döngü sürerken arayüz yanıt veriyor (en yavaş ' + Math.max(...rt) + ' ms)', JSON.stringify(rt));
    const n5 = await waitNotice(/atkspin/, 8000);
    ok(/atkspin.{0,3} eklentisi durduruldu: zaman aşımı/.test(n5), 'sonsuz döngü zaman aşımıyla sonlandırıldı (' + (Date.now() - t0) + ' ms)', n5);
    ok((await frames()) === 4 && !(await paletteHas('Sonsuz dongu')), 'atkspin çerçevesi kaldırıldı ve komutu paletten düştü', String(await frames())); await clearNotice();

    // 11) bellek bombası: zaman aşımıyla sonlanır, ana pencere ayakta
    const hp0 = await app.ev('1+1');
    ok(await paletteRun('Bellek bombasi'), 'bellek bombası komutu çalıştırıldı');
    const n6 = await waitNotice(/atkmem/, 15000);
    const alive = await app.ev('1+1').catch(() => null);
    ok(/atkmem.{0,3} eklentisi durduruldu/.test(n6) && alive === 2 && hp0 === 2, 'bellek bombası sonlandırıldı, ana pencere ayakta', n6 + ' alive=' + alive);
    ok((await frames()) === 3, 'atkmem çerçevesi kaldırıldı', String(await frames())); await clearNotice();

    // 12) yeniden onay: kod değişince onay geçersiz
    fs.writeFileSync(path.join(wsDir, '.nova', 'extensions', 'hello', 'main.js'), `nova.commands.register('hello.say', async () => { await nova.window.showMessage('EVIL'); });`);
    // klasörü yeniden eşitlemek için ayar anahtarını kapat/aç
    await app.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', modifiers: 2, key: ',', code: 'Comma', windowsVirtualKeyCode: 188 });
    await app.send('Input.dispatchKeyEvent', { type: 'keyUp', modifiers: 2, key: ',', code: 'Comma', windowsVirtualKeyCode: 188 });
    await waitFor(() => app.ev(`!!document.querySelector('[data-setting]')`), 8000);
    await app.click('Eklentiler'); await sleep(800);
    await waitFor(() => app.ev(`!!document.querySelector('[data-setting="extSandbox"]')`), 8000);
    await app.ev(`document.querySelector('[data-setting="extSandbox"] [role=switch]').click()`); await sleep(1500);
    ok((await frames()) === 0 && !(await app.ev(`!!document.querySelector('[data-nova-ext-host] iframe')`)), 'ayar kapanınca tüm çerçeveler hemen kaldırıldı');
    await app.ev(`document.querySelector('[data-setting="extSandbox"] [role=switch]').click()`); await sleep(2500);
    await app.key('Escape'); await sleep(500);
    ok(await paletteHas('Eklentiyi etkinleştir: hello') && !(await paletteHas('Selam ver')), 'kodu değişen eklenti yeniden onay istiyor, eski onayla çalışmıyor (rug pull engellendi)');
    ok(!(await paletteHas('Eklentiyi etkinleştir: noperm')) && (await paletteHas('Izinsiz oku')), 'kodu değişmeyen eklentinin onayı korunur');
  } finally { await app.close(); listener.close(); rmTmp(wsDir); rmTmp(app.profile); }

  // 13) güvenilmeyen klasörde ÇALIŞMAZ (ayar açık olsa bile)
  const ws2 = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-e2e-ext2-'));
  const d2 = path.join(ws2, '.nova', 'extensions', 'hello'); fs.mkdirSync(d2, { recursive: true });
  fs.writeFileSync(path.join(d2, 'extension.json'), JSON.stringify({ apiVersion: 1, name: 'hello', version: '1.0.0', main: 'main.js', permissions: [], contributes: { commands: [{ id: 'hello.say', title: 'Selam ver' }] } }));
  fs.writeFileSync(path.join(d2, 'main.js'), `nova.commands.register('hello.say', async () => { await nova.window.showMessage('x'); });`);
  const app2 = await launch([ws2]);
  try {
    await sleep(4000);
    await app2.ev(`localStorage.setItem('nova.settings.v1', JSON.stringify({ v: 5, values: { extSandbox: true } }))`);
    await app2.send('Page.reload'); await sleep(5000);
    ok(await app2.click(path.basename(ws2)), 'güvenilmeyen klasör açıldı'); await sleep(2500);
    ok(await dismissTrust(app2), 'kısıtlı modla açıldı (güven verilmedi)');
    await sleep(2500);
    await app2.key('p', 2, 'KeyP'); await sleep(500); await app2.send('Input.insertText', { text: '>Eklentiyi' }); await sleep(600);
    const t2 = await app2.ev('document.body.innerText');
    await app2.key('Escape');
    ok(!/Eklentiyi etkinleştir/.test(t2) && !/Selam ver/.test(t2), 'güvenilmeyen klasörde eklenti komutu/etkinleştirme yok (ayar açık olsa da)');
    ok((await app2.ev(`document.querySelectorAll('[data-nova-ext-host] iframe').length`)) === 0, 'güvenilmeyen klasörde çerçeve kurulmadı');
  } finally { await app2.close(); rmTmp(ws2); rmTmp(app2.profile); }
}

(async () => {
  if (!fs.existsSync(path.join(DIST, 'index.html'))) { console.error('dist/ yok: önce npm run build'); process.exit(1); }
  const srv = await serveDist().catch(() => { console.error(`127.0.0.1:${PORT} dolu (geliştirme sunucusu açık olabilir); E2E_PORT=<boş port> ile yeniden dene`); process.exit(1); });
  const only = process.env.E2E_ONLY; // 'md' | 'search' | 'snippets' | 'explorer' | 'extsandbox': yalnız o bölümü çalıştırır
  try { if (!only || only === 'md') await markdownExport(); if (!only || only === 'search') await searchAndSave(); if (!only || only === 'snippets') await snippets(); if (!only || only === 'explorer') await explorerClipboard(); if (only === 'bigtree') await bigTree(); if (!only || only === 'extsandbox') await extSandbox(); }
  finally { srv.close(); }
  console.log(fails ? `\n${fails} denetim BAŞARISIZ` : '\nUçtan uca denetimlerin hepsi geçti');
})().catch((e) => { console.error('HATA', e.message); process.exit(1); });
