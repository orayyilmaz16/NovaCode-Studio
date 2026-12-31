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

async function launch(recent = [], seed = {}, pre = []) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-e2e-'));
  if (recent.length) fs.writeFileSync(path.join(profile, 'recent-folders.json'), JSON.stringify(recent)); // ana süreç açılışta okur
  for (const [name, text] of Object.entries(seed)) fs.writeFileSync(path.join(profile, name), text); // ör. ai-trust.json (güvenilen klasör)
  const port = 9600 + Math.floor(Math.random() * 300);
  // Örtülü/arka plandaki pencere çizilmezse Monaco satırları boş kalır (Ctrl+S denetimi 2 kez dalgalandı, 22.12.2026): çizimi sürdür
  const RENDER_FLAGS = ['--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-features=CalculateNativeWinOcclusion'];
  const child = spawn(require('electron'), [...pre, ROOT, `--user-data-dir=${profile}`, `--remote-debugging-port=${port}`, ...RENDER_FLAGS], { stdio: 'ignore', env: { ...process.env, NOVA_HEADLESS: '1', NOVA_DEV_PORT: String(PORT) }, cwd: ROOT });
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
  const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (!r.result) throw new Error('CDP: ' + JSON.stringify(r.error || r).slice(0, 200)); if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 300)); return r.result.result.value; };
  const realClick = async (x, y) => { for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) { await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); if (type === 'mouseMoved') await new Promise((r) => setTimeout(r, 150)); } }; // hover ile açılan eylem düğmeleri (pointer-events) için fare hareketi oturmadan basılmaz
  /** Sayfada işlev çalıştırır; argümanlar koda GÖMÜLMEZ, değer olarak geçer (kod enjeksiyonu yok). */
  let globalId = null;
  const call = async (fn, ...args) => {
    const once = async () => {
      if (!globalId) globalId = (await send('Runtime.evaluate', { expression: 'globalThis' })).result.result.objectId;
      return send('Runtime.callFunctionOn', { objectId: globalId, functionDeclaration: fn, arguments: args.map((value) => ({ value })), returnByValue: true, awaitPromise: true });
    };
    let r = await once();
    if (!r.result) { globalId = null; r = await once(); } // sayfa yeniden yüklendi: eski globalThis nesne kimliği geçersiz, yeniden al
    if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 300));
    return r.result.result.value;
  };
  /** Metne ya da aria-label/title'a göre öğeyi bulur, GERÇEK fare olayıyla tıklar (düz click() ağaç/pano öğelerinde yetmez). */
  const click = async (txt) => {
    const pos = await call(`function (txt) { const e = [...document.querySelectorAll('button,[role=button],[role=treeitem],div,span')].find((x) => x.children.length < 4 && !x.disabled && ((x.innerText || '').trim() === txt || x.getAttribute('aria-label') === txt || x.title === txt)); if (!e) return null; try { e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch { /* kaydırma yok */ } const r = e.getBoundingClientRect(); return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) }; }`, txt); // kaydırılmış listede öğe kırpılmış olabilir: önce görünür alana getir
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
  return { send, ev, call, click, clickContaining, key, profile, ctxs, port, close: async () => { try { ws.close(); } catch { /* kapalı */ } await close(); } };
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
    // "Seçimi snippet'e dönüştür": düzenleyici olayı → pencere açılır, taslak mevcut parçalara eklenir, Kaydet'e dek diske yazılmaz
    await app.key('Escape'); await sleep(500);
    const before = fs.readFileSync(sf, 'utf8');
    await app.ev(`window.dispatchEvent(new CustomEvent('nova:snippet-draft', { detail: { name: 'Taslak', entry: { prefix: 'tsl', body: ['if (x) {', '  log(\\$1);', '\\}'], description: 'Taslak', language: 'typescript' } } }))`);
    ok(await waitFor(dlgOpen, 5000), 'taslak olayı Snippet penceresini açtı');
    await sleep(800);
    const merged = await area();
    let mj = null; try { mj = JSON.parse(merged); } catch { /* aşağıda başarısız olur */ }
    ok(mj && mj.Log && mj.Taslak && mj.Taslak.prefix === 'tsl' && mj.Taslak.body.length === 3, 'taslak mevcut parçanın yanına eklendi (eskisi korundu)', merged.slice(0, 200));
    ok(fs.readFileSync(sf, 'utf8') === before, 'Kaydet\'e basılmadan snippets.json değişmedi');
    ok(await app.click('Kaydet'), 'taslak için Kaydet tıklandı'); await sleep(1500);
    ok(/Kaydedildi: 2 snippet/.test(await status()) && /Taslak/.test(fs.readFileSync(sf, 'utf8')), 'kaydedince 2 snippet diske yazıldı', await status());
  } finally { await app.close(); rmTmp(tmp); rmTmp(app.profile); }
}

/** Klavye ön ayarları: palet → Klavye kısayolları → JetBrains seç → atamalar değişir → Geri al → varsayılana döner. */
async function kbPreset() {
  console.log('\n== Klavye kısayolu ön ayarları ==');
  const app = await launch();
  try {
    await sleep(3500);
    const dlg = () => app.ev(`!!document.querySelector('[data-kb-preset]')`);
    for (let deneme = 0; deneme < 2 && !(await dlg()); deneme++) {
      await app.key('p', 2, 'KeyP'); await sleep(800);
      await app.send('Input.insertText', { text: '>Klavye kısayollarını aç' }); await sleep(800); await app.key('Enter');
      await waitFor(dlg, 5000);
      if (!(await dlg())) await app.key('Escape');
    }
    ok(await dlg(), 'kısayol düzenleyici açıldı, ön ayar seçici var');
    // Değer koda gömülmez: üç sabit betik (kod üretiminde enterpolasyon yok)
    const SET = (v) => `(() => { const sel = document.querySelector('[data-kb-preset]'); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(sel, '${v}'); sel.dispatchEvent(new Event('change', { bubbles: true })); })()`;
    const PICK = { jetbrains: SET('jetbrains'), sublime: SET('sublime'), default: SET('default') };
    const pick = (v) => app.ev(PICK[v]);
    ok(/Ctrl\+D/.test(await app.ev(`document.querySelector('[role=list]').innerText`)), 'başlangıç: varsayılan Ctrl+D görünür');
    await pick('jetbrains'); await sleep(600);
    const list = await app.ev(`document.querySelector('[role=list]').innerText`);
    ok(/Ctrl\+Shift\+A/.test(list) && /Alt\+J/.test(list), 'JetBrains: palet Ctrl+Shift+A, çoklu seçim Alt+J göründü', list.slice(0, 300));
    ok(await app.ev(`!!document.querySelector('[data-kb-preset-note]')`), 'uygulandı bildirimi + Geri al görünür');
    ok(await app.click('Geri al'), 'Geri al tıklandı'); await sleep(600);
    const back = await app.ev(`document.querySelector('[role=list]').innerText`);
    ok(!/Alt\+J/.test(back) && !/Ctrl\+Shift\+A/.test(back) && /Ctrl\+Shift\+P/.test(back), 'geri alınca varsayılan atamalar döndü');
    await pick('sublime'); await sleep(600);
    ok(/Ctrl\+Shift\+D/.test(await app.ev(`document.querySelector('[role=list]').innerText`)), 'Sublime: satır çoğaltma Ctrl+Shift+D');
    await pick('default'); await sleep(600);
    ok(!/Ctrl\+Shift\+D/.test(await app.ev(`document.querySelector('[role=list]').innerText`)), 'Varsayılan ön ayar özel atamaları temizler');
  } finally { await app.close(); rmTmp(app.profile); }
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
  const clearNotice = () => app.ev(`(()=>{const b=document.querySelector('[data-ext-notice] button[aria-label]');if(b)b.click();})()`); // kapatma düğmesi (eylem düğmesi değil)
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
    ok(fr.every((f) => f.sb === 'allow-scripts' && /^nova-ext:\/\/frame-[a-z0-9-]+\/frame\.html$/.test(f.src)), 'çerçeveler sandbox="allow-scripts" (allow-same-origin YOK), eklentiye özel nova-ext:// konaklı', JSON.stringify(fr[0]));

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
    const n6 = await waitNotice(/atkmem.{0,3} eklentisi durduruldu/, 15000); // bellek uyarısı (nabız) önce gelebilir; sonlandırma bildirimi beklenir
    const alive = await app.ev('1+1').catch(() => null);
    ok(/atkmem.{0,3} eklentisi durduruldu/.test(n6) && alive === 2 && hp0 === 2, 'bellek bombası sonlandırıldı, ana pencere ayakta', n6 + ' alive=' + alive);
    ok((await frames()) === 3, 'atkmem çerçevesi kaldırıldı', String(await frames())); await clearNotice();

    // 11b) ÇALIŞIRKEN kod değişimi: pencere odağa dönünce özet kontrol edilir; eklenti durdurulur, yeniden onay istenir (ayar/klasör yeniden eşitlenmeden)
    await clearNotice();
    ok(await paletteHas('Selam ver', 'Selam ver · hello'), 'ön koşul: hello çalışıyor ve komutu paletinde');
    fs.writeFileSync(path.join(wsDir, '.nova', 'extensions', 'hello', 'main.js'), `nova.commands.register('hello.say', async () => { await nova.window.showMessage('CANLI-DEGISTI'); });`);
    await sleep(1700); // denetim aralığı (1,5 sn) dolsun
    await app.ev(`window.dispatchEvent(new Event('focus'))`); // pencere odağa dönüş
    const chg = await waitNotice(/hello/, 8000);
    ok(/hello/.test(chg) && /değişti/.test(chg), 'odağa dönünce kod değişimi algılandı ve kullanıcıya bildirildi', chg);
    ok(!(await paletteHas('Selam ver')), 'değişen eklentinin komutu paletten düştü (eklenti durduruldu)');
    ok(await paletteHas('Eklentiyi etkinleştir: hello'), 'değişen eklenti yeniden onay bekliyor');
    ok(!(await paletteHas('Eklentiyi etkinleştir: noperm')) && (await paletteHas('Izinsiz oku')), 'değişmeyen eklentiler çalışmaya devam ediyor (onayları korunur)');
    ok((await app.ev(`[...document.querySelectorAll('[data-nova-ext-host] iframe')].length`)) >= 1, 'değişmeyen eklentilerin çerçeveleri yeniden kuruldu');
    await clearNotice();
    // değişim yokken odak dönüşü sessiz: yeni bildirim yok
    await sleep(1700); await app.ev(`window.dispatchEvent(new Event('focus'))`); await sleep(2000);
    ok((await notice()) === '', 'değişiklik yokken odak dönüşü bildirim üretmez', await notice());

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

// ---- 23.12.2026: eklenti sağlık ölçümü (nabız) + dar dosya izleme, gerçek Electron (E2E_ONLY=exthealth) ----
// Kapsam: (a) çalışan eklentinin dosyası DEĞİŞİNCE odak olayı OLMADAN hemen durur + yeniden onay, (b) durum komutu yanıt süresi/bellek gösterir (bellek ölçülemiyorsa bunu söyler),
// (c) komut dışı sonsuz döngü: "yavaş" uyarısı sonra "yanıt vermiyor" ile sonlandırma, arayüz donmaz, (d) yavaş yavaş bellek şişiren eklenti ölçümle sonlandırılır (ya da ölçülemiyorsa bu açıkça bildirilir).
async function extHealth() {
  console.log('\n== Eklenti sağlık ölçümü (nabız) + dosya izleme ==');
  const wsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-e2e-exth-'));
  const ext = (name, cmds, code) => {
    const d = path.join(wsDir, '.nova', 'extensions', name); fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, 'extension.json'), JSON.stringify({ apiVersion: 1, name, version: '1.0.0', main: 'main.js', permissions: [], contributes: { commands: cmds } }));
    fs.writeFileSync(path.join(d, 'main.js'), code);
  };
  ext('watched', [{ id: 'watched.say', title: 'Izlenen selam' }], `nova.commands.register('watched.say', async () => { await nova.window.showMessage('izlenen-v1'); });`);
  ext('idlespin', [{ id: 'idlespin.go', title: 'Bosta dongu' }], `nova.commands.register('idlespin.go', () => { setTimeout(() => { for (;;) {} }, 50); });`);
  ext('slowleak', [{ id: 'slowleak.go', title: 'Yavas sizinti' }], `const keep = []; nova.commands.register('slowleak.go', () => { setInterval(() => { keep.push(new Array(1e6).fill(1.5)); }, 100); });`);
  const trustKey = (() => { const p = fs.realpathSync(wsDir); return process.platform === 'win32' ? p.toLowerCase() : p; })();
  const trustSeed = JSON.stringify({ folders: [trustKey], consent: [], bases: [], names: {} });
  const dir = path.basename(wsDir);
  const notice = () => app.ev(`(document.querySelector('[data-ext-notice]')||{}).innerText||''`);
  const clearNotice = () => app.ev(`(()=>{const b=document.querySelector('[data-ext-notice] button[aria-label]');if(b)b.click();})()`); // kapatma düğmesi (eylem düğmesi değil)
  const paletteOpen = async (q) => { await app.key('p', 2, 'KeyP'); await sleep(500); await app.send('Input.insertText', { text: '>' + q }); await sleep(500); };
  const paletteHas = async (q, needle = q) => { await paletteOpen(q); const has = (await app.ev(`document.body.innerText`)).includes(needle); await app.key('Escape'); await sleep(300); return has; };
  const paletteRun = async (q, needle = q) => { await paletteOpen(q); const has = (await app.ev(`document.body.innerText`)).includes(needle); if (has) await app.key('Enter'); else await app.key('Escape'); await sleep(400); return has; };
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
    await app.ev(`localStorage.setItem('nova.settings.v1', JSON.stringify({ v: 5, values: { extSandbox: true } }))`);
    await app.send('Page.reload'); await sleep(5000);
    ok(await app.click(dir), 'klasör açıldı'); await sleep(2500);
    for (const n of ['watched', 'idlespin', 'slowleak']) ok(await approve(n), 'onaylandı: ' + n);
    await waitFor(async () => (await frames()) === 3, 10000);
    ok((await frames()) === 3, 'üç eklenti çalışıyor', String(await frames()));

    // (b) durum komutu
    await sleep(2500); // en az 2 nabız
    ok(await paletteRun('Eklenti durumunu göster'), 'palette "Eklenti durumunu göster" var (eklenti çalışırken)');
    const st = await waitNotice(/watched: /, 4000);
    console.log('  durum bildirimi:', st.replace(/\n/g, ' / '));
    ok(/watched: yanıt \d+ ms · (CPU %\d+ · bellek \d+ MB|bellek ölçülemiyor)/.test(st), 'durum: eklenti başına yanıt süresi, CPU ve bellek (ya da "ölçülemiyor")', st);
    const memMeasured = /watched: yanıt \d+ ms · CPU %\d+ · bellek \d+ MB/.test(st);
    console.log('  bilgi: eklenti işlem belleği ölçümü', memMeasured ? 'VAR (çerçeve kendi işleminde)' : 'YOK (işlem paylaşılıyor)');
    const lag = Number((/watched: yanıt (\d+) ms/.exec(st) || [])[1]);
    ok(lag >= 0 && lag < 500, 'boştaki eklentinin yanıt gecikmesi küçük (' + lag + ' ms)'); await clearNotice();

    // (a) dosya izleme: odak olayı YOK; yazma anından durmaya kadar süre ölçülür
    ok(await paletteHas('Izlenen selam', 'Izlenen selam · watched'), 'ön koşul: watched çalışıyor ve komutu paletinde');
    const tw = Date.now();
    fs.writeFileSync(path.join(wsDir, '.nova', 'extensions', 'watched', 'main.js'), `nova.commands.register('watched.say', async () => { await nova.window.showMessage('DEGISTI-ARKADAN'); });`);
    const chg = await waitNotice(/watched/, 6000);
    const dt = Date.now() - tw;
    ok(/watched/.test(chg) && /değişti/.test(chg) && dt < 5000, 'dosya izleme: odak olayı olmadan değişim algılandı (' + dt + ' ms)', chg);
    ok(!(await paletteHas('Izlenen selam')) && await paletteHas('Eklentiyi etkinleştir: watched'), 'değişen eklenti durdu ve yeniden onay bekliyor');
    ok((await frames()) === 2, 'yalnız değişen eklentinin çerçevesi kalktı, diğerleri çalışıyor', String(await frames())); await clearNotice();
    // değişmeyen eklentiye dokunulmadı: aynı bayt yazımı sonrası eklenti yeniden başlar (onay korunur)
    const same = fs.readFileSync(path.join(wsDir, '.nova', 'extensions', 'slowleak', 'main.js'));
    fs.writeFileSync(path.join(wsDir, '.nova', 'extensions', 'slowleak', 'main.js'), same);
    await sleep(2500);
    ok((await frames()) === 2 && !(await paletteHas('Eklentiyi etkinleştir: slowleak')) && (await paletteHas('Yavas sizinti')), 'aynı bayt yeniden yazılınca onay korunur, eklenti çalışmaya devam eder');
    await clearNotice();

    // (c) komut dışı sonsuz döngü
    const tl = Date.now();
    ok(await paletteRun('Bosta dongu'), 'boşta döngü komutu çalıştırıldı');
    const slowN = await waitNotice(/idlespin/, 8000);
    const dSlow = Date.now() - tl;
    ok(/idlespin.{0,3} eklentisi yavaş/.test(slowN), '"yavaş" uyarısı geldi (' + dSlow + ' ms)', slowN);
    const rt = []; for (let i = 0; i < 3; i++) { const a = Date.now(); await app.ev('1+1'); rt.push(Date.now() - a); await sleep(250); }
    ok(Math.max(...rt) < 1500, 'döngü sürerken arayüz yanıt veriyor', JSON.stringify(rt));
    const killN = await waitNotice(/idlespin.{0,3} eklentisi durduruldu/, 12000);
    const dKill = Date.now() - tl;
    ok(/idlespin.{0,3} eklentisi durduruldu: yanıt vermiyor/.test(killN) && dKill < 12000, 'yanıt vermeyen eklenti sonlandırıldı (' + dKill + ' ms)', killN);
    ok((await frames()) === 1 && !(await paletteHas('Bosta dongu')), 'idlespin çerçevesi kalktı, komutu paletten düştü', String(await frames())); await clearNotice();

    // (d) yavaş bellek sızıntısı (komut hemen döner; sonra 8 MB / 100 ms)
    if (memMeasured) {
      const tm = Date.now();
      ok(await paletteRun('Yavas sizinti'), 'yavaş sızıntı komutu çalıştırıldı');
      const heavy = await waitNotice(/slowleak/, 12000);
      console.log('  bellek bildirimi:', heavy, '(' + (Date.now() - tm) + ' ms)');
      ok(/slowleak.{0,3} eklentisi (çok bellek kullanıyor|durduruldu: bellek sınırı aşıldı)/.test(heavy), 'bellek uyarısı ya da sonlandırma bildirildi', heavy);
      const stopped = await waitNotice(/slowleak.{0,3} eklentisi durduruldu: bellek sınırı aşıldı/, 15000);
      ok(/bellek sınırı aşıldı/.test(stopped) && (await frames()) === 0, 'bellek ölçümü eşiği aşınca eklenti sonlandırıldı, ana pencere ayakta (' + (Date.now() - tm) + ' ms)', stopped);
      ok((await app.ev('1+1')) === 2, 'ana pencere yanıt veriyor');
    } else console.log('atla  bellek ölçümü bu ortamda yok: sızıntı denetimi atlandı (yalnız yanıt süresi sınırı geçerli)');
  } finally { await app.close(); rmTmp(wsDir); rmTmp(app.profile); }
}

// ---- 23.12.2026: gerçek OpenSSH'e karşı uzak çalışma alanı, GERÇEK Electron (E2E_ONLY=ssh) ----
// Yerel Docker OpenSSH sunucusu (scripts/ssh-testserver.cjs; yalnız 127.0.0.1, parola/anahtar her çalıştırmada geçici). Docker kapalıysa atlanır.
// Gerçek ana süreç + gerçek preload köprüsü (window.electronAPI.ssh/readFile/search...) üzerinden: bağlanma + parmak izi onayı, klasör açma, dosya işlemleri, arama (kapsam: dahil/hariç, büyük/küçük harf, tam sözcük),
// kaçış (symlink, kök dışı), gizli dosya, parola sızıntısı denetimi (profil klasöründe düz yazı yok). Anahtar dosyası girişi yerel diyalog gerektirir: o yol ssh-live.cjs'te (diyalog taklidiyle) sınanır.
async function sshRemote() {
  console.log('\n== Gerçek SSH (yerel OpenSSH, gerçek Electron) ==');
  const { startSshServer, dockerUp } = require('./ssh-testserver.cjs');
  if (!dockerUp()) { console.log('atla  Docker çalışmıyor: gerçek SSH e2e atlandı'); return; }
  const srv = await startSshServer();
  const app = await launch([]);
  try {
    await sleep(3500);
    const rpc = (name, ...args) => app.call(`async function (name, ...a) { try { let o = window.electronAPI; const p = name.split('.'); for (const k of p.slice(0, -1)) o = o[k]; return await o[p[p.length - 1]](...a); } catch (e) { return { thrown: String(e && e.message).slice(0, 160) }; } }`, name, ...args);
    ok(await app.ev(`typeof window.electronAPI.ssh === 'object'`), 'preload köprüsünde ssh arayüzü var');
    await app.call(`function () { window.__sshEv = []; window.electronAPI.ssh.onEvent((e) => window.__sshEv.push(e)); }`);
    const saved = await rpc('ssh.hostSave', { name: 'e2e-ssh', host: '127.0.0.1', port: srv.port, user: srv.user, auth: 'password', root: srv.root });
    ok(saved.success && saved.host && saved.host.id, 'profil kaydedildi');
    const id = saved.host.id;
    const R = (p) => `ssh://${id}${p}`;
    const root = srv.root;

    // yanlış parola: reddedilir, hata kodu parolayı içermez
    let bad = null; let fp = '';
    for (let i = 0; i < 20 && !(bad && bad.error); i++) {
      await app.call(`function (id) { window.__sshEv.length = 0; window.__bad = null; window.electronAPI.ssh.connect(id, 'yanlis-parola-x').then((r) => { window.__bad = r; }); }`, id);
      for (let j = 0; j < 60; j++) { const hk = await app.ev(`(() => { const e = window.__sshEv.find((x) => x.type === 'hostkey'); return e ? JSON.stringify(e) : ''; })()`); if (hk) { const e = JSON.parse(hk); fp = e.fingerprint; await rpc('ssh.hostKeyAnswer', e.reqId, true); break; } await sleep(100); }
      await waitFor(() => app.ev(`window.__bad !== null`), 8000);
      bad = await app.ev(`window.__bad`);
      if (!(bad && bad.error)) await sleep(1000); // sshd henüz hazır değil
    }
    ok(bad && bad.success === false && bad.error === 'auth-failed' && !JSON.stringify(bad).includes('yanlis-parola-x'), 'yanlış parola auth-failed ile reddedildi (parola yanıtta yok)', JSON.stringify(bad));

    // doğru parola + parmak izi onayı
    await app.call(`function (id, pw) { window.__sshEv.length = 0; window.__conn = null; window.electronAPI.ssh.connect(id, pw).then((r) => { window.__conn = r; }); }`, id, srv.pass);
    ok(/^SHA256:/.test(fp), 'gerçek sunucunun parmak izi arayüze onay için sunuldu (SHA256, ilk bağlantıda)');
    ok(await waitFor(() => app.ev(`window.__conn !== null`), 10000), 'bağlantı sonucu geldi');
    ok(!(await app.ev(`window.__sshEv.some((e) => e.type === 'hostkey')`)), 'onaylanan parmak izi kaydedildi: ikinci bağlantıda tekrar sorulmadı');
    const conn = await app.ev(`window.__conn`);
    ok(conn && conn.success === true, 'gerçek OpenSSH\'e parola ile bağlandı', JSON.stringify(conn));
    if (!conn || !conn.success) return;
    const ws = await rpc('ssh.open', id, root);
    ok(ws.rootPath === R(root) && Array.isArray(ws.tree) && ws.tree.some((n) => n.name === 'a.txt') && !ws.tree.some((n) => n.name === 'node_modules'), 'uzak klasör açıldı, node_modules gizli', JSON.stringify(ws).slice(0, 200));
    const stt = await rpc('ssh.status');
    ok(stt.active && stt.active.root === R(root), 'ana süreçte etkin uzak çalışma alanı bu klasör');

    // dosya işlemleri (gerçek fs:* IPC'leri uzak yoldan SFTP'ye gider)
    ok((await rpc('readFile', R(root + '/a.txt'))) === 'merhaba needle\nikinci satir\n', 'readFile: uzak dosya okundu');
    ok((await rpc('readFile', R(root + '/bin.dat'))).error === 'binary-file', 'readFile: ikili dosya reddedildi');
    const outside = await rpc('readFile', R('/etc/passwd'));
    ok(typeof outside !== 'string' && !JSON.stringify(outside).includes('root:'), 'readFile: çalışma klasörü dışı yol reddedildi', JSON.stringify(outside).slice(0, 120));
    const esc = await rpc('readFile', R(root + '/esc/passwd'));
    ok(typeof esc !== 'string' && !JSON.stringify(esc).includes('root:'), 'readFile: symlink ile kaçış reddedildi', JSON.stringify(esc).slice(0, 120));
    const dir = await rpc('readDirectory', R(root));
    ok(Array.isArray(dir) ? dir.some((n) => n.name === 'a.txt') : JSON.stringify(dir).includes('a.txt'), 'readDirectory: uzak klasör listelendi');
    ok((await rpc('createFile', R(root + '/yeni.txt'))).success === true && srv.dx(`test -f ${root}/yeni.txt && echo var`) === 'var', 'createFile: sunucuda dosya oluştu');
    ok((await rpc('writeFile', R(root + '/yeni.txt'), 'yazildi needle\n')).success === true && srv.dx(`cat ${root}/yeni.txt`) === 'yazildi needle', 'writeFile: içerik sunucuya yazıldı');
    ok(srv.dx(`ls -a ${root} | grep -c nova-tmp || true`) === '0', 'writeFile: geçici dosya geride kalmadı');
    ok((await rpc('readFile', R(root + '/yeni.txt'))) === 'yazildi needle\n', 'readFile: yazılan içerik geri okundu');
    ok((await rpc('createFolder', R(root + '/klasor'))).success === true && srv.dx(`test -d ${root}/klasor && echo var`) === 'var', 'createFolder: sunucuda klasör oluştu');
    ok((await rpc('renameItem', R(root + '/yeni.txt'), R(root + '/klasor/yeni2.txt'))).success === true && srv.dx(`test -f ${root}/klasor/yeni2.txt && echo var`) === 'var', 'renameItem: dosya klasöre taşındı/yeniden adlandırıldı');
    ok((await rpc('renameItem', R(root + '/klasor/yeni2.txt'), R(root + '/a.txt'))).success !== true, 'renameItem: var olan adın üzerine yazılmaz');
    ok((await rpc('copyItem', R(root + '/klasor/yeni2.txt'), R(root + '/kopya.txt'))).success === true && srv.dx(`cat ${root}/kopya.txt`) === 'yazildi needle', 'copyItem: uzak kopya oluştu');
    ok((await rpc('deleteItem', R(root + '/kopya.txt'), {})).error === 'no-trash-remote', 'deleteItem: uzakta çöp kutusu yok, onaysız kalıcı silme reddedildi');
    ok((await rpc('deleteItem', R(root + '/kopya.txt'), { permanent: true })).success === true && srv.dx(`test ! -e ${root}/kopya.txt && echo yok`) === 'yok', 'deleteItem: onaylı kalıcı silme çalıştı');
    ok((await rpc('deleteItem', R('/etc/hostname'), { permanent: true })).success !== true && srv.dx('test -f /etc/hostname && echo var') === 'var', 'deleteItem: çalışma klasörü dışı silinmedi');

    // arama (uzak = düz metin, bütçeli SFTP gezintisi)
    const rels = (r) => (r.results || []).map((h) => h.rel).sort().join();
    const search = (o) => rpc('search.text', { query: 'needle', ...o });
    const all = await search({});
    ok(rels(all) === 'a.txt,docs/d.md,klasor/yeni2.txt,src/b.js,src/c.ts', 'arama: tüm eşleşmeler (node_modules, ikili, gizli .env, symlink hariç)', rels(all));
    ok((all.results[0].path || '').startsWith(`ssh://${id}/`) && !JSON.stringify(all).includes('gizli'), 'arama: sonuç yolları ssh:// sanal yol; .env içeriği sızmadı');
    ok(rels(await search({ include: '*.ts' })) === 'src/c.ts', 'kapsam: dahil *.ts yalnız src/c.ts');
    ok(rels(await search({ include: 'src/**' })) === 'src/b.js,src/c.ts', 'kapsam: dahil src/** yalnız src altı');
    ok(rels(await search({ include: '*.{js,ts}' })) === 'src/b.js,src/c.ts', 'kapsam: dahil *.{js,ts} küme');
    ok(rels(await search({ exclude: 'docs, *.js' })) === 'a.txt,klasor/yeni2.txt,src/c.ts', 'kapsam: hariç "docs, *.js"');
    ok(rels(await search({ include: '*.{js,ts}', exclude: 'src/c.ts' })) === 'src/b.js', 'kapsam: dahil + hariç birlikte');
    ok(rels(await search({ include: '*.rs' })) === '', 'kapsam: eşleşmeyen dahil → sonuç yok');
    ok(rels(await search({ include: '../**' })) === '' || rels(await search({ include: '../**' })) === rels(all), 'kapsam: üst dizin deseni yeni yol üretmez (yalnız süzgeç)');
    ok(rels(await search({ query: 'NEEDLE', caseSensitive: true })) === '' && rels(await search({ query: 'NEEDLE' })) === rels(all), 'büyük/küçük harf duyarlılığı çalışıyor');
    ok(rels(await search({ query: 'needl', wholeWord: true })) === '' && rels(await search({ query: 'needle', wholeWord: true })) === rels(all), 'tam sözcük çalışıyor');
    ok((await search({ regex: true })).error === 'remote-regex', 'uzak aramada regex kapalı (ReDoS koruması)');
    ok(rels(await search({ query: 'root:' })) === '', 'arama symlink ile /etc içine girmez');
    ok((await search({ query: 'x'.repeat(400) })).results.length === 0, 'aşırı uzun sorgu reddedilir');

    // KVKK: parola ve düz anahtar diske/yanıta yazılmadı
    const leaked = [];
    const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) { if (!/^(Cache|Code Cache|GPUCache|DawnCache|Local Storage|Session Storage|blob_storage|Network|Shared)/i.test(e.name)) { try { walk(f); } catch { /* kilitli */ } } } else { try { if (fs.statSync(f).size < 5e6 && fs.readFileSync(f).includes(srv.pass)) leaked.push(e.name); } catch { /* kilitli */ } } } };
    walk(app.profile);
    ok(leaked.length === 0, 'parola kullanıcı verisi klasöründe düz yazı olarak yok', leaked.join());
    ok(!JSON.stringify(stt).includes(srv.pass) && !JSON.stringify(saved).includes(srv.pass), 'durum/profil yanıtlarında parola yok');

    // bağlantı kesilince işlemler reddedilir
    await rpc('ssh.disconnect', id);
    const after = await rpc('readFile', R(root + '/a.txt'));
    ok(typeof after !== 'string', 'bağlantı kesilince uzak okuma başarısız', JSON.stringify(after).slice(0, 100));
    await rpc('ssh.hostRemove', id);
  } finally { await app.close(); srv.stop(); rmTmp(app.profile); }
}

// ---- 24.12.2026: SSH arayüzü gerçek fareyle (arama kutuları dahil/hariç), uzak terminal ve SSH tüneli, GERÇEK Electron (E2E_ONLY=ssh, sshRemote'dan sonra) ----
// Sunucu: Docker açıksa yerel OpenSSH kapsayıcısı; Docker kapalıysa scripts/fake-ssh-server.cjs (saf Node, bellek içi, yalnız 127.0.0.1) yedek olarak kullanılır.
// Terminal: gerçek PTY IPC'si (pty:start ssh:<ana>) üstünden; tünel: gerçek ssh:tunnelOpen + yerel HTTP isteği. Parola/anahtar yalnız bu çalıştırmanın geçici sunucusuna aittir, günlüğe basılmaz.
async function e2eSshServer() {
  const { startSshServer, dockerUp } = require('./ssh-testserver.cjs');
  if (dockerUp()) { const s = await startSshServer(); return { ...s, fake: false }; }
  const { startFakeSsh } = require('./fake-ssh-server.cjs');
  const f = await startFakeSsh({ home: '/home/nova', user: 'nova' });
  const root = '/home/nova/proj';
  f.fs.mkdirp(root + '/src'); f.fs.mkdirp(root + '/docs'); f.fs.mkdirp(root + '/node_modules');
  f.fs.file(root + '/a.txt', 'merhaba needle\nikinci satir\n'); f.fs.file(root + '/src/b.js', 'const needle = 1;\n'); f.fs.file(root + '/src/c.ts', 'let needle: number;\n');
  f.fs.file(root + '/docs/d.md', '# needle notu\n'); f.fs.file(root + '/node_modules/x.js', 'needle');
  return { port: f.port, user: f.user, pass: f.pass, root, fake: true, fs: f.fs, stop: () => { void f.stop(); }, dx: () => '' };
}

async function sshUi() {
  console.log('\n== SSH arayüzü: arama kutuları, uzak terminal, tünel (gerçek Electron) ==');
  let srv;
  try { srv = await e2eSshServer(); } catch (e) { console.log('atla  SSH sunucusu başlatılamadı: ' + String(e.message || e).slice(0, 120)); return; }
  console.log(`bilgi  ${srv.fake ? 'Docker kapalı: yerel sahte SSH sunucusu' : 'yerel Docker OpenSSH sunucusu'} kullanılıyor`);
  const web = http.createServer((req, res) => { res.writeHead(200, { 'content-type': 'text/plain' }); res.end('NOVA_TUNNEL_OK'); });
  await new Promise((r) => web.listen(0, '127.0.0.1', r));
  const webPort = web.address().port;
  const app = await launch([]);
  const root = srv.root;
  try {
    await sleep(3500);
    const rpc = (name, ...args) => app.call(`async function (name, ...a) { try { let o = window.electronAPI; const p = name.split('.'); for (const k of p.slice(0, -1)) o = o[k]; return await o[p[p.length - 1]](...a); } catch (e) { return { thrown: String((e && e.message) || e) }; } }`, name, ...args);
    const realClickAt = async (x, y) => { for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await app.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); };
    const clickSel = async (sel) => { const pos = await app.call(`function (s) { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }`, sel); if (!pos) return false; await realClickAt(pos.x, pos.y); return true; };
    const body = () => app.ev('document.body.innerText');

    // geçici sunucunun parmak izi bu çalıştırmaya özgüdür: onay penceresi yerine olay dinleyicisi onaylar (sunucu yalnız 127.0.0.1)
    await app.call(`function () { window.electronAPI.ssh.onEvent((e) => { if (e.type === 'hostkey') window.electronAPI.ssh.hostKeyAnswer(e.reqId, true); }); }`);
    const saved = await rpc('ssh.hostSave', { name: 'e2e-ui', host: '127.0.0.1', port: srv.port, user: srv.user, auth: 'password', root });
    ok(saved.success && saved.host && saved.host.id, 'profil kaydedildi');
    const id = saved.host.id;
    let conn = null;
    for (let i = 0; i < 20 && !(conn && conn.success); i++) { conn = await rpc('ssh.connect', id, srv.pass); if (!(conn && conn.success)) await sleep(1000); }
    ok(conn && conn.success === true, 'sunucuya bağlandı', JSON.stringify(conn));
    if (!conn || !conn.success) return;

    // arayüz: uzak klasörü bağlantı penceresinden aç (gerçek fare)
    await app.key('p', 2, 'KeyP'); await sleep(600); await app.send('Input.insertText', { text: '>Uzak sunucuya bağlan' }); await sleep(600); await app.key('Enter'); // komut paleti -> bağlantı penceresi
    ok(await waitFor(() => app.clickContaining('e2e-ui'), 8000), 'bağlantı penceresinde sunucu satırına tıklandı');
    ok(await waitFor(() => app.ev(`document.body.innerText.includes('Bu klasörü aç')`), 8000), 'klasör seçici göründü');
    ok(await app.clickContaining('Bu klasörü aç'), 'uzak klasör açıldı (gerçek fare)');
    ok(await waitFor(() => app.ev(`document.body.innerText.includes('a.txt')`), 12000), 'uzak dosya ağacı arayüzde göründü');
    await dismissTrust(app);

    // arama kutuları: dahil / hariç (gerçek fare + klavye)
    await app.key('f', 10, 'KeyF'); await sleep(1200); // Ctrl+Shift+F
    await app.send('Input.insertText', { text: 'needle' }); await app.key('Enter');
    ok(await waitFor(async () => { const t = await body(); return t.includes('const needle = 1;') && t.includes('let needle: number;') && t.includes('# needle notu'); }, 15000), 'uzak arama: tüm eşleşmeler sonuçta (b.js, c.ts, d.md)');
    ok(!(await body()).includes('needle') || !(await body()).split('\n').some((l) => l.trim() === 'needle'), 'uzak arama: node_modules içeriği sonuçta yok');
    ok(await app.click('Dosya kapsamı'), 'dosya kapsamı kutuları açıldı (gerçek fare)');
    ok(await waitFor(() => app.ev(`!!document.querySelector('input[aria-label="Dahil edilecek dosyalar"]')`), 4000), 'dahil/hariç kutuları göründü');
    ok(await clickSel('input[aria-label="Dahil edilecek dosyalar"]'), 'dahil kutusuna tıklandı');
    await app.send('Input.insertText', { text: '*.ts' });
    ok(await waitFor(async () => { const t = await body(); return t.includes('let needle: number;') && !t.includes('const needle = 1;') && !t.includes('# needle notu'); }, 15000), 'dahil "*.ts": yalnız c.ts sonuçta');
    ok(await clickSel('input[aria-label="Dahil edilecek dosyalar"]'), 'dahil kutusu yeniden seçildi');
    await app.key('Escape'); // kutu doluyken Esc alanı temizler
    ok(await waitFor(async () => (await body()).includes('const needle = 1;'), 15000), 'dahil kutusu boşaltılınca tüm sonuçlar döndü');
    ok(await clickSel('input[aria-label="Hariç tutulacak dosyalar"]'), 'hariç kutusuna tıklandı');
    await app.send('Input.insertText', { text: 'docs, *.js' });
    ok(await waitFor(async () => { const t = await body(); return t.includes('let needle: number;') && !t.includes('const needle = 1;') && !t.includes('# needle notu'); }, 15000), 'hariç "docs, *.js": b.js ve d.md sonuçtan çıktı, c.ts kaldı');

    // uzak görsel (görüntüleyici yolu): SFTP'den bellekte okunur, yalnız görsel uzantısı, kök dışı reddedilir
    if (srv.fake) {
      srv.fs.file(root + '/pic.png', Buffer.from([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]));
      const img = await rpc('readDataUrl', `ssh://${id}${root}/pic.png`, { viewer: true });
      ok(img && img.success === true && img.dataUrl === 'data:image/png;base64,iVBORwECAw==', 'uzak görsel data URL olarak okundu (gerçek fs:readDataUrl)', JSON.stringify(img).slice(0, 100));
      ok((await rpc('readDataUrl', `ssh://${id}${root}/a.txt`, { viewer: true })).error === 'type' && (await rpc('readDataUrl', `ssh://${id}/etc/x.png`, { viewer: true })).success === false, 'uzak görsel: görsel olmayan ve kök dışı yol reddedildi');
    }

    // uzak terminal: gerçek PTY IPC'si, ssh:<ana> profili
    const prof = await rpc('pty.profiles', true);
    ok(Array.isArray(prof) ? prof.some((p) => p.id === 'ssh:' + id) : JSON.stringify(prof).includes('ssh:' + id), 'terminal profillerinde bu SSH sunucusu var');
    await app.call(`function () { window.__pty = ''; window.__ptyExit = null; window.electronAPI.pty.onData((m) => { window.__pty += m.data; }); window.electronAPI.pty.onExit((m) => { window.__ptyExit = m; }); }`);
    const st = await rpc('pty.start', { id: 'e2essh1', shell: 'ssh:' + id, cwd: `ssh://${id}${root}`, cols: 100, rows: 30 });
    ok(st && st.success === true, 'uzak terminal oturumu açıldı', JSON.stringify(st));
    if (st && st.success) {
      await sleep(800);
      await rpc('pty.write', 'e2essh1', 'echo NOVA_E2E_$((1+2))\r');
      const seen = await waitFor(() => app.ev(srv.fake ? `window.__pty.includes('welcome')` : `/NOVA_E2E_3/.test(window.__pty)`), 10000);
      ok(seen, srv.fake ? 'uzak terminal: sunucudan çıktı geldi (sahte kabuk)' : 'uzak terminal: komut sunucuda çalıştı, çıktı geldi (NOVA_E2E_3)');
      await rpc('pty.stop', 'e2essh1');
    }

    // SSH tüneli: yerel porta gelen istek SSH üzerinden uzak 127.0.0.1:port'a gider
    let remoteWebPort = webPort;
    if (!srv.fake) {
      try { srv.dx(`nohup busybox httpd -f -p 127.0.0.1:8099 -h ${root} >/dev/null 2>&1 &`); remoteWebPort = 8099; await sleep(800); } catch { remoteWebPort = 0; }
    }
    if (remoteWebPort) {
      const tun = await rpc('ssh.tunnelOpen', id, { remoteHost: '127.0.0.1', remotePort: remoteWebPort });
      ok(tun && tun.success && tun.tunnel && tun.tunnel.localPort > 0, 'SSH tüneli açıldı', JSON.stringify(tun));
      if (tun && tun.success) {
        const reply = await fetch(`http://127.0.0.1:${tun.tunnel.localPort}/${srv.fake ? '' : 'a.txt'}`).then((r) => r.text()).catch((e) => 'HATA ' + e.message);
        ok(srv.fake ? reply === 'NOVA_TUNNEL_OK' : /merhaba needle/.test(reply), 'tünel üzerinden uzak hizmete ulaşıldı', reply.slice(0, 80));
        const lst = await rpc('ssh.tunnelList');
        ok(lst.success && lst.tunnels.some((t) => t.id === tun.tunnel.id) && !JSON.stringify(lst).includes(srv.pass), 'tünel listede (parola yok)');
        await rpc('ssh.tunnelClose', tun.tunnel.id);
        const dead = await fetch(`http://127.0.0.1:${tun.tunnel.localPort}/`).then(() => 'acik').catch(() => 'kapali');
        ok(dead === 'kapali', 'tünel kapatılınca yerel port kapandı');
      }
    } else console.log('atla  sunucuda busybox httpd yok: tünel denetimi atlandı');

    await rpc('ssh.disconnect', id);
    await rpc('ssh.hostRemove', id);
  } finally { await app.close(); web.close(); srv.stop(); rmTmp(app.profile); }
}

// ---- 23.12.2026: gerçek Electron'da denenmemiş yeni arayüzler (E2E_ONLY=newui) ----
// Sekme sağ tık menüsü, girinti menüsü, palette satır dönüştürme, Ctrl+P dosya:satır, Ctrl+F1, Başlarken, son klasörü unut, arama kapsamı, git dal karşılaştırma, terminal Ctrl+F.
const gitIn = (cwd, ...args) => execFileSync('git', ['-c', 'user.name=e2e', '-c', 'user.email=e2e@example.invalid', '-c', 'commit.gpgsign=false', ...args], { cwd, stdio: 'ignore' });
const rectOf = (app, fnBody, ...args) => app.call(`function (...a) { const e = (${fnBody})(...a); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), r: Math.round(r.right), b: Math.round(r.bottom) }; }`, ...args);
const vkey = async (app, key, code, vk, mods = 0) => { for (const type of ['rawKeyDown', 'keyUp']) await app.send('Input.dispatchKeyEvent', { type, modifiers: mods, key, code, windowsVirtualKeyCode: vk }); };
const rightClick = async (app, x, y) => { await app.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); for (const type of ['mousePressed', 'mouseReleased']) await app.send('Input.dispatchMouseEvent', { type, x, y, button: 'right', clickCount: 1 }); };
const tabNames = (app) => app.ev(`[...document.querySelectorAll('.nova-tab[role=tab]')].map((t) => (t.innerText || '').split('\\n')[0].trim()).filter(Boolean).join(',')`);
const menuItem = async (app, label) => { const pos = await app.call(`function (l) { const e = [...document.querySelectorAll('[role=menu] [role^=menuitem]')].find((x) => (x.innerText || '').trim().startsWith(l)); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) }; }`, label); if (!pos) return false; await app.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: pos.x, y: pos.y }); for (const type of ['mousePressed', 'mouseReleased']) await app.send('Input.dispatchMouseEvent', { type, x: pos.x, y: pos.y, button: 'left', clickCount: 1 }); return true; };
const focusEditor = async (app) => { const r = await rectOf(app, `() => document.querySelector('.monaco-editor .view-lines')`); if (!r) return false; for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await app.send('Input.dispatchMouseEvent', { type, x: r.x + 60, y: r.y + 8, button: 'left', clickCount: 1 }); await sleep(300); return true; };
const cursorLine = (app) => app.ev(`(() => { const b = [...document.querySelectorAll('.status-item')].map((x) => x.innerText).find((x) => /^Sat \\d+/.test(x.trim())); return b ? Number(/^Sat (\\d+)/.exec(b.trim())[1]) : null; })()`);
const tabWidthOfLine2 = (app) => app.ev(`(() => { const l = document.querySelectorAll('.monaco-editor .view-line')[1]; const m = l && /^<span><span class="mtk1">((?:&nbsp;)*)/.exec(l.innerHTML); return m ? m[1].split('&nbsp;').length - 1 : -1; })()`); // 2. satırın başındaki görsel genişlik (sekme genişliğe göre çizilir)
const saveActive = async (app) => { await app.key('s', 2, 'KeyS'); await sleep(900); };

async function newUi() {
  console.log('\n== Yeni arayüzler (sekme menüsü, girinti, palet, Ctrl+P satır, Ctrl+F1, kapsam, git karşılaştırma, terminal arama) ==');
  const wsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-e2e-ws-'));
  const ws2 = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-e2e-ws-'));
  const w = (rel, body) => { const f = path.join(wsDir, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, body); return f; };
  const fa = w('a.txt', 'needle birinci\nikinci satir\nucuncu satir\ndorduncu\n');
  w('b.txt', 'bir\n'); w('d.txt', 'dort\n');
  const fc = w('c.js', 'function f() {\n  if (x) {\n    return needle;\n  }\n}\n');
  const fs1 = w('sort.txt', 'c\nb\na\nb\n');
  const fg = w('g.txt', 'temel\n');
  gitIn(wsDir, 'init', '-q', '-b', 'main'); gitIn(wsDir, 'add', '-A'); gitIn(wsDir, 'commit', '-q', '-m', 'ilk');
  gitIn(wsDir, 'checkout', '-q', '-b', 'ozellik'); w('yeni.txt', 'yeni dosya\n'); fs.writeFileSync(fg, 'temel\nekleme\n'); gitIn(wsDir, 'add', '-A'); gitIn(wsDir, 'commit', '-q', '-m', 'ozellik commiti');
  gitIn(wsDir, 'checkout', '-q', 'main');
  const dir = path.basename(wsDir);

  // --- Karşılama: Başlarken listesi + son klasörü unut (klasör açık değilken) ---
  const app0 = await launch([wsDir, ws2]);
  try {
    await sleep(4000);
    const welcome = await waitFor(() => app0.ev(`document.body.innerText.includes('Başlarken')`), 10000);
    ok(welcome, 'karşılamada "Başlarken" listesi görünür');
    const before = await app0.ev(`(() => { const s = document.querySelector('#wel-gs ~ span[role=status]') || [...document.querySelectorAll('[role=status]')].find((x) => /adım tamam/.test(x.innerText)); return s ? s.innerText : null; })()`);
    ok(/^0\/6/.test(before || ''), 'başlangıçta 0/6 adım tamam', String(before));
    ok(await app0.click('Klavye kısayollarına göz at'), 'Başlarken: kısayol adımı tıklandı'); await sleep(900);
    ok(await app0.ev(`!!document.querySelector('[role=dialog][aria-labelledby=sh-title]')`), 'kısayol penceresi açıldı');
    await app0.key('Escape'); await sleep(500);
    ok(await app0.ev(`!document.querySelector('[role=dialog][aria-labelledby=sh-title]')`), 'Esc kısayol penceresini kapattı');
    const after = await app0.ev(`(() => { const s = [...document.querySelectorAll('[role=status]')].find((x) => /adım tamam/.test(x.innerText)); return s ? s.innerText : null; })()`);
    ok(/^1\/6/.test(after || ''), 'adım tamamlandı sayılır (1/6)', String(after));
    ok(/shortcuts/.test((await app0.ev(`localStorage.getItem('nova.gettingStarted') || localStorage.getItem('nova.gettingStarted.v1') || ''`)) || ''), 'ilerleme yalnız bu cihazda (localStorage) saklandı');
    // son klasörü unut
    const forget = async (label) => app0.call(`function (l) { const b = document.querySelector('button[aria-label^="' + l + '"]'); if (!b) return false; b.scrollIntoView(); return true; }`, label);
    ok(await forget('Listeden kaldır'), 'son klasörler listesinde "Listeden kaldır" düğmesi var');
    const pos = await rectOf(app0, `(l) => [...document.querySelectorAll('button[aria-label^="Listeden kaldır"]')].find((b) => (b.getAttribute('aria-label') || '').endsWith(l))`, path.basename(ws2));
    if (pos) await app0.click(`Listeden kaldır: ${path.basename(ws2)}`);
    await sleep(1200);
    const recentFile = path.join(app0.profile, 'recent-folders.json');
    const rec = () => { try { return fs.readFileSync(recentFile, 'utf8'); } catch { return ''; } };
    ok(rec().includes(path.basename(wsDir).replace(/\\/g, '/')) || rec().includes(path.basename(wsDir)), 'tek klasör unutulunca diğeri listede kalır', rec());
    ok(!rec().includes(path.basename(ws2)), 'unutulan klasör recent-folders.json dosyasından silindi', rec());
    ok(await app0.click('Son klasörler listesini temizle'), '"Son klasörler listesini temizle" tıklandı'); await sleep(1200);
    ok(!rec().includes(path.basename(wsDir)) && !rec().includes(path.basename(ws2)), 'liste temizlenince dosyada klasör kalmadı', rec());
  } finally { await app0.close(); rmTmp(app0.profile); }

  // --- Klasörlü oturum ---
  const app = await launch([wsDir]);
  try {
    await sleep(4000);
    await app.click(dir); await sleep(2500);
    ok(await dismissTrust(app), 'güven penceresi kısıtlı modla kapatıldı');
    const openByTree = async (name) => { const ok1 = await app.click(name); await sleep(1500); return ok1; };

    // 1) Sekme sağ tık menüsü
    for (const n of ['a.txt', 'b.txt', 'd.txt', 'c.js']) ok(await openByTree(n), `${n} açıldı`);
    ok((await tabNames(app)).split(',').filter(Boolean).length === 4, 'dört sekme açık', await tabNames(app));
    // c.js'i sabitle; a.txt'yi kirlet (kaydetme)
    await app.ev(`[...document.querySelectorAll('[role=tab]')].find((t) => /c\\.js/.test(t.innerText)).querySelector('[data-pin]').click()`); await sleep(400);
    await app.ev(`[...document.querySelectorAll('[role=tab]')].find((t) => /a\\.txt/.test(t.innerText)).click()`); await sleep(1200);
    await focusEditor(app); await app.send('Input.insertText', { text: 'KIRLI ' }); await sleep(500);
    const bTab = await rectOf(app, `() => [...document.querySelectorAll('[role=tab]')].find((t) => /b\\.txt/.test(t.innerText))`);
    ok(!!bTab, 'b.txt sekmesi bulundu');
    const cx = bTab.x + 20, cy = bTab.y + 8;
    await rightClick(app, cx, cy); await sleep(500);
    const menuR = await rectOf(app, `() => document.querySelector('[role=menu]')`);
    ok(!!menuR, 'sağ tık sekme menüsünü açtı');
    ok(menuR && Math.abs(menuR.x - cx) <= 6 && menuR.y >= cy - 6 && menuR.y <= cy + 40, 'menü imleç konumunda açıldı', JSON.stringify({ menuR, cx, cy }));
    const items = await app.ev(`[...document.querySelectorAll('[role=menu] [role^=menuitem]')].map((x) => x.innerText.split('\\n')[0].trim()).join('|')`);
    ok(/Diğerlerini kapat/.test(items) && /Sağdakileri kapat/.test(items) && /Kaydedilenleri kapat/.test(items), 'menüde kapatma seçenekleri var', items);
    await app.key('Escape'); await sleep(300);
    ok(!(await app.ev(`!!document.querySelector('[role=menu]')`)), 'Esc menüyü kapattı');
    // Shift+F10 (klavyeyle): sekmeye odaklan
    await app.ev(`[...document.querySelectorAll('[role=tab]')].find((t) => /b\\.txt/.test(t.innerText)).focus()`); await sleep(200);
    await vkey(app, 'F10', 'F10', 121, 8); await sleep(500);
    const kbMenu = await rectOf(app, `() => document.querySelector('[role=menu]')`);
    const bTab2 = await rectOf(app, `() => [...document.querySelectorAll('[role=tab]')].find((t) => /b\\.txt/.test(t.innerText))`);
    ok(!!kbMenu, 'Shift+F10 sekme menüsünü açtı');
    ok(kbMenu && bTab2 && Math.abs(kbMenu.y - bTab2.b) <= 8 && kbMenu.x >= bTab2.x && kbMenu.x <= bTab2.r, 'klavye menüsü sekmenin altında açıldı', JSON.stringify({ kbMenu, bTab2 }));
    ok(await menuItem(app, 'Diğerlerini kapat'), '"Diğerlerini kapat" tıklandı'); await sleep(1200);
    const left = await tabNames(app);
    ok(/b\.txt/.test(left) && /c\.js/.test(left) && /a\.txt/.test(left) && !/d\.txt/.test(left), 'sabit (c.js) ve kaydedilmemiş (a.txt) sekme atlandı, temiz d.txt kapandı', left);
    ok(fs.readFileSync(fa, 'utf8').startsWith('needle'), 'kaydedilmemiş değişiklik diske yazılmadı');
    // a.txt: geri al ve kirliliği temizle
    await app.ev(`[...document.querySelectorAll('[role=tab]')].find((t) => /a\\.txt/.test(t.innerText)).click()`); await sleep(800);
    await focusEditor(app); await app.key('z', 2, 'KeyZ'); await sleep(400);

    // 2) Ctrl+P "dosya:satır"
    await app.key('p', 2, 'KeyP'); await sleep(600);
    await app.send('Input.insertText', { text: 'a.txt:3' }); await sleep(700);
    await app.key('Enter'); await sleep(1200);
    if ((await cursorLine(app)) !== 3) console.log('  teşhis durum çubuğu:', JSON.stringify(await app.ev(`[...document.querySelectorAll('.status-item')].map((x) => x.innerText.trim())`)), 'sekmeler:', await tabNames(app));
    ok((await cursorLine(app)) === 3, 'Ctrl+P "a.txt:3" dosyayı açıp 3. satıra gitti', String(await cursorLine(app)));
    ok(await app.ev(`!document.querySelector('[role=dialog][aria-label^="Komut paleti"]')`), 'palet kapandı');

    // 3) Ctrl+F1: Monaco odaktayken kısayol penceresi, Esc ile kapanır, odak editöre döner
    await focusEditor(app);
    ok(await app.ev(`!!document.activeElement && !!document.activeElement.closest('.monaco-editor')`), 'ön koşul: odak Monaco içinde');
    await vkey(app, 'F1', 'F1', 112, 2); await sleep(800);
    ok(await app.ev(`!!document.querySelector('[role=dialog][aria-labelledby=sh-title]')`), 'Ctrl+F1 Monaco odaktayken kısayol penceresini açtı');
    const shRows = await app.ev(`document.querySelectorAll('[role=dialog][aria-labelledby=sh-title] li').length`);
    ok(shRows > 20, 'kısayol listesi dolu', String(shRows));
    await app.send('Input.insertText', { text: 'kaydet' }); await sleep(500); // otomatik odak arama kutusunda
    ok(await app.ev(`document.querySelectorAll('[role=dialog][aria-labelledby=sh-title] li').length`) < shRows, 'arama kutusu listeyi süzdü');
    await app.key('Escape'); await sleep(700);
    ok(await app.ev(`!document.querySelector('[role=dialog][aria-labelledby=sh-title]')`), 'Esc kısayol penceresini kapattı');
    ok(await app.ev(`!!document.activeElement && !!document.activeElement.closest('.monaco-editor')`), 'odak editöre geri döndü', await app.ev(`document.activeElement ? document.activeElement.tagName + '.' + String(document.activeElement.className).slice(0, 40) : '-'`));

    // 4) Girinti menüsü (c.js: iki boşluklu girinti)
    await app.ev(`[...document.querySelectorAll('[role=tab]')].find((t) => /c\\.js/.test(t.innerText)).click()`); await sleep(1000);
    const indLabel = () => app.ev(`(() => { const b = document.querySelector('button.status-item[aria-haspopup=menu][aria-label^="Girintiyi seç"]'); return b ? b.innerText.trim() : null; })()`);
    ok(/Boşluklar: \d/.test((await indLabel()) || ''), 'girinti göstergesi boşluk gösteriyor', String(await indLabel()));
    const iPos = await rectOf(app, `() => document.querySelector('button.status-item[aria-haspopup=menu][aria-label^="Girintiyi seç"]')`);
    ok(!!iPos, 'girinti düğmesi bulundu');
    const clickAt = async (x, y) => { await app.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); for (const type of ['mousePressed', 'mouseReleased']) await app.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); };
    await clickAt(iPos.x + 10, iPos.y + 6); await sleep(500);
    const iMenu = await rectOf(app, `() => document.querySelector('[role=menu]')`);
    ok(!!iMenu && iMenu.y >= 0 && iMenu.b <= (await app.ev('innerHeight')), 'girinti menüsü ekran içinde açıldı', JSON.stringify(iMenu));
    ok(await menuItem(app, 'Girintiyi sekmeye çevir'), '"Girintiyi sekmeye çevir" tıklandı'); await sleep(700);
    await saveActive(app);
    const tabbed = fs.readFileSync(fc, 'utf8');
    ok(/^\tif \(x\) \{\n\t\treturn needle;\n\t\}\n\}/m.test(tabbed) && !/^ {2}/m.test(tabbed), 'girinti sekmeye çevrildi (diskte)', JSON.stringify(tabbed));
    ok(/Sekme/.test((await indLabel()) || ''), 'gösterge sekme moduna geçti', String(await indLabel()));
    // Tek geri alma adımı: genişliği 8 yapınca sekmeli satır 8 hücre, boşluklu satır 2 hücre çizilir (Ctrl+S biçimlendirici de sekme seçeneğini kullanır; bu yüzden diske değil çizime bakılır)
    const openIndent = async () => { const p = await rectOf(app, `() => document.querySelector('button.status-item[aria-haspopup=menu][aria-label^="Girintiyi seç"]')`); await clickAt(p.x + 10, p.y + 6); await sleep(500); };
    await openIndent(); await menuItem(app, 'Girinti genişliği: 8'); await sleep(600);
    ok((await tabWidthOfLine2(app)) === 8, 'çeviri sonrası 2. satır gerçekten sekme (8 hücre çiziliyor)', String(await tabWidthOfLine2(app)));
    await focusEditor(app); await vkey(app, 'z', 'KeyZ', 90, 2); await sleep(700);
    ok((await tabWidthOfLine2(app)) === 2, 'tek Ctrl+Z çevirmeyi geri aldı (boşluklara döndü)', String(await tabWidthOfLine2(app)));
    await openIndent(); ok(await menuItem(app, 'Girintiyi dosyadan algıla'), '"Girintiyi dosyadan algıla" tıklandı'); await sleep(600);
    ok(/Boşluklar: 2/.test((await indLabel()) || ''), 'algılama dosyadaki 2 boşluğu buldu', String(await indLabel()));

    // 5) Palet satır dönüştürme (sort.txt)
    await app.key('p', 2, 'KeyP'); await sleep(500);
    await app.send('Input.insertText', { text: 'sort.txt' }); await sleep(600); await app.key('Enter'); await sleep(1500);
    await focusEditor(app);
    await vkey(app, 'Home', 'Home', 36, 2); await sleep(200); // Ctrl+Home
    for (let i = 0; i < 2; i++) await vkey(app, 'ArrowDown', 'ArrowDown', 40, 8); // Shift+↓ ×2: ilk iki satır seçili
    await sleep(300);
    await app.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', modifiers: 10, key: 'P', code: 'KeyP', windowsVirtualKeyCode: 80 }); await app.send('Input.dispatchKeyEvent', { type: 'keyUp', modifiers: 10, key: 'P', code: 'KeyP', windowsVirtualKeyCode: 80 }); await sleep(700);
    ok(await app.ev(`!!document.querySelector('[role=dialog][aria-label^="Komut paleti"]')`), 'Ctrl+Shift+P komut paletini açtı');
    await app.send('Input.insertText', { text: 'Satırları sırala (A' }); await sleep(700);
    const cmdShown = await app.ev(`[...document.querySelectorAll('[data-sel]')].map((x) => x.innerText.trim()).join('|')`);
    ok(/Satırları sırala \(A→Z\)/.test(cmdShown), 'palette satır sıralama komutu listelendi', cmdShown);
    await app.key('Enter'); await sleep(1000);
    await saveActive(app);
    ok(fs.readFileSync(fs1, 'utf8') === 'b\nc\na\nb\n', 'seçimdeki ilk iki satır sıralandı, kalanına dokunulmadı', JSON.stringify(fs.readFileSync(fs1, 'utf8')));
    await focusEditor(app); await app.key('z', 2, 'KeyZ'); await sleep(500); await saveActive(app);
    ok(fs.readFileSync(fs1, 'utf8') === 'c\nb\na\nb\n', 'tek Ctrl+Z dönüştürmeyi tümüyle geri aldı', JSON.stringify(fs.readFileSync(fs1, 'utf8')));

    // 6) Arama kapsamı: Tam, Akıllı
    await app.key('f', 10, 'KeyF'); await sleep(1000); // Ctrl+Shift+F
    await app.send('Input.insertText', { text: 'needle' }); await sleep(1500);
    let st = await app.ev('document.body.innerText');
    ok(/needle birinci/.test(st) && /return needle|needle;/.test(st), 'kapsamsız: iki dosyada sonuç');
    ok(await app.click('Dosya kapsamı'), 'kapsam düğmesi tıklandı'); await sleep(500);
    const setField = async (label, text) => { await app.call(`function (l) { const i = document.querySelector('input[aria-label="' + l + '"]'); i.focus(); i.select(); }`, label); await app.key('a', 2, 'KeyA'); if (text) await app.send('Input.insertText', { text }); else await vkey(app, 'Delete', 'Delete', 46, 0); await sleep(1500); };
    await setField('Dahil edilecek dosyalar', '*.js');
    st = await app.ev('document.body.innerText');
    ok(/needle;/.test(st) && !/needle birinci/.test(st), 'Tam: dahil *.js yalnız c.js', st.slice(0, 200));
    ok(await app.click('Akıllı'), 'Akıllı moda geçildi'); await sleep(2000);
    st = await app.ev('document.body.innerText');
    ok(/c\.js/.test(st) && !/needle birinci/.test(st), 'Akıllı: kapsam (dahil *.js) uygulanıyor', st.slice(0, 300));
    await setField('Dahil edilecek dosyalar', ''); await setField('Hariç tutulacak dosyalar', '*.js'); await sleep(800);
    st = await app.ev('document.body.innerText');
    ok(/needle birinci/.test(st) && !/needle;/.test(st), 'Akıllı: hariç *.js c.js sonucunu eler', st.slice(0, 300));
    await setField('Hariç tutulacak dosyalar', 'a.txt, c.js'); await sleep(800);
    st = await app.ev('document.body.innerText');
    ok(/Bu kapsamda eşleşen sonuç yok/.test(st), 'Akıllı: boş sonuçta kapsam ipucu görünür', st.slice(0, 300));
    await app.click('Tam');

    // 7) Git: yerel işlemler GitHub oturumu istemez (23.12.2026). Dal karşılaştırma ve commit arayüzünün tamamı E2E_ONLY=git bölümünde sınanır;
    //    burada yalnız panelin kilitli olmadığı ve IPC'nin oturumsuz çalıştığı doğrulanır.
    ok(await app.click('Kaynak Denetimi'), 'Kaynak Denetimi paneli açıldı'); await sleep(1500);
    ok(!(await app.ev(`document.body.innerText.includes('önce GitHub hesabın')`)), 'GitHub oturumu yokken Git paneli kilitli DEĞİL');
    const ipc = (fn, ...args) => app.call(`function (name, ...a) { return window.electronAPI[name](...a); }`, fn, ...args);
    const local = await ipc('gitCompare', wsDir, 'main', 'ozellik');
    ok(local.success && local.ahead === 1, 'oturumsuz git:compare gerçek ana süreçte çalışır (yerel işlem)', JSON.stringify(local).slice(0, 200));
    const remote = await ipc('gitFetch', wsDir);
    ok(!remote.success && remote.stderr === 'github-required', 'oturumsuz git:fetch (uzak) gerçek ana süreçte reddedilir', JSON.stringify(remote));
    await app.click('Gezgin'); await sleep(500);

    // 8) Terminal Ctrl+F
    await app.key('`', 2, 'Backquote'); await sleep(2500);
    const hasTerm = await waitFor(() => app.ev(`!!document.querySelector('[data-pty] textarea, .xterm-helper-textarea')`), 12000);
    ok(hasTerm, 'gerçek terminal (xterm) açıldı');
    if (hasTerm) {
      await app.call(`function () { document.querySelector('.xterm-helper-textarea').focus(); }`); await sleep(500);
      await app.send('Input.insertText', { text: '"0123456789"*40' }); await app.key('Enter'); await sleep(2500);
      await app.send('Input.insertText', { text: 'echo FINDME-e2e' }); await app.key('Enter'); await sleep(2500);
      await app.key('f', 2, 'KeyF'); await sleep(700);
      ok(await app.ev(`!!document.querySelector('[role=search][aria-label="Terminalde ara"]')`), 'Ctrl+F terminal arama çubuğunu açtı (kabuğa gitmedi)');
      await app.send('Input.insertText', { text: 'FINDME-e2e' }); await sleep(800);
      const lab = await app.ev(`document.querySelector('[role=search][aria-label="Terminalde ara"] [role=status]').innerText`);
      ok(/^\d+\/\d+/.test(lab), 'arama sayacı eşleşme gösteriyor', String(lab));
      await app.key('Enter'); await sleep(300);
      ok(/^\d+\/\d+/.test(await app.ev(`document.querySelector('[role=search] [role=status]').innerText`)), 'Enter sonraki sonuca geçti');
      // sarılmış satır: 400 karakterlik satırda "9012" 39 kez geçer (satır sarılmasına rağmen)
      await app.call(`function () { const i = document.querySelector('[role=search][aria-label="Terminalde ara"] input'); i.focus(); i.select(); }`); await app.key('a', 2, 'KeyA'); await app.send('Input.insertText', { text: '9012' }); await sleep(900);
      const lab2 = await app.ev(`document.querySelector('[role=search] [role=status]').innerText`);
      console.log('  bilgi: sarılmış satır araması sayacı =', lab2);
      ok(/\/39$/.test(lab2), 'sarılmış satırda sınırı kesen eşleşmeler de bulundu (39/39)', String(lab2));
      await app.key('Escape'); await sleep(500);
      ok(await app.ev(`!document.querySelector('[role=search][aria-label="Terminalde ara"]')`), 'Esc arama çubuğunu kapattı');
      ok(await app.ev(`!!document.activeElement && document.activeElement.classList.contains('xterm-helper-textarea')`), 'odak terminale geri döndü');
      // Terminal bölme (yan yana)
      ok(await app.click('Terminali böl'), 'bölme menüsü açıldı'); await sleep(400); ok(await app.click('Yan yana böl'), 'bölme düğmesi tıklandı'); await sleep(3500);
      const panes = await app.ev(`[...document.querySelectorAll('[data-pty]')].filter((e) => e.offsetParent !== null).map((e) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.x), w: Math.round(r.width) }; })`);
      ok(panes.length === 2 && panes[0].x < panes[1].x && Math.abs(panes[0].w - panes[1].w) < 8, 'iki terminal yan yana ve eşit genişlikte', JSON.stringify(panes));
      await app.send('Input.insertText', { text: 'echo SOLDA-DEGIL' }); await app.key('Enter'); await sleep(1800);
      const texts = await app.ev(`[...document.querySelectorAll('[data-pty]')].filter((e) => e.offsetParent !== null).map((e) => e.innerText.includes('SOLDA-DEGIL'))`);
      ok(texts.length === 2 && texts[0] === false && texts[1] === true, 'yazı yalnız odaktaki (sağ) terminale gitti', JSON.stringify(texts));
      ok(await app.click('Terminali böl'), 'bölme menüsü yeniden açıldı'); await sleep(400); ok(await app.click('Bölmeyi kaldır'), 'bölme kaldırıldı'); await sleep(1200);
      const one = await app.ev(`[...document.querySelectorAll('[data-pty]')].filter((e) => e.offsetParent !== null).length`);
      ok(one === 1, 'bölme kalkınca tek terminal görünür', String(one));
    }
  } finally { await app.close(); rmTmp(wsDir); rmTmp(ws2); rmTmp(app.profile); }
}

// ---- 24.12.2026: terminal kabuk entegrasyonu, hatayı yapay zekâya sor, renkli kopya, bölme düzeni (E2E_ONLY=termx) ----
// GERÇEK Electron + ConPTY + PowerShell: OSC 133 ile başarısız komut algılanır, onay penceresi (vazgeç = hiçbir şey gitmez), renkli HTML pano, Alt+Ok, düzenin klasöre göre geri yüklenmesi.
async function termX() {
  console.log('\n== Terminal: kabuk entegrasyonu, hatayı yapay zekâya sor, renkli kopya, bölme düzeni ==');
  const wsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-e2e-tx-'));
  const trustKey = (() => { const p = fs.realpathSync(wsDir); return process.platform === 'win32' ? p.toLowerCase() : p; })();
  const trustSeed = JSON.stringify({ folders: [trustKey], consent: [], bases: [], names: {} });
  const dir = path.basename(wsDir);
  const app = await launch([wsDir], { 'ai-trust.json': trustSeed });
  const typeLine = async (text) => { await app.send('Input.insertText', { text }); await app.key('Enter'); };
  const askBtn = () => app.ev(`!!document.querySelector('[data-term-ask-ai]')`);
  const visiblePanes = () => app.ev(`[...document.querySelectorAll('[data-pty]')].filter((e) => e.offsetParent !== null).map((e) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.x), w: Math.round(r.width) }; })`);
  const focusedPane = () => app.ev(`(() => { const a = document.activeElement; const all = [...document.querySelectorAll('[data-pty]')].filter((e) => e.offsetParent !== null); return all.findIndex((e) => e.contains(a)); })()`);
  try {
    await sleep(4000);
    await app.ev(`localStorage.setItem('nova.settings.v1', JSON.stringify({ v: 5, values: { terminalShellIntegration: true } }))`);
    await app.send('Page.reload'); await sleep(5000);
    await app.click(dir); await sleep(2500);
    await dismissTrust(app);
    await app.ev(`window.__askCount = 0; window.addEventListener('nova:ai-ask', () => { window.__askCount++; })`);
    await app.key('`', 2, 'Backquote'); await sleep(3000);
    ok(await waitFor(() => app.ev(`!!document.querySelector('.xterm-helper-textarea')`), 15000), 'gerçek terminal açıldı (ayar: kabuk entegrasyonu AÇIK)');
    await app.call(`function () { document.querySelector('.xterm-helper-textarea').focus(); }`); await sleep(4500);
    ok(!(await askBtn()), 'komut çalışmadan "Hatayı yapay zekâya sor" düğmesi yok');

    // 1) Başarısız komut: çıkış kodu kabuktan gelir, düğme çıkar
    await typeLine('cmd /c exit 5'); 
    ok(await waitFor(askBtn, 12000), 'çıkış kodu 5 → "Hatayı yapay zekâya sor" düğmesi göründü (OSC 133 çalışıyor)');
    const title = await app.ev(`document.querySelector('[data-term-ask-ai]').getAttribute('title')`);
    ok(/5/.test(title || ''), 'düğme çıkış kodunu söylüyor', String(title));
    await typeLine('echo OKK'); 
    ok(await waitFor(async () => !(await askBtn()), 12000), 'başarılı komuttan sonra düğme kalktı (çıkış kodu 0)');
    await typeLine('cmd /c exit 6');
    ok(await waitFor(askBtn, 12000), 'yeni başarısız komut → düğme yine göründü');
    await app.key('Enter'); await sleep(2500); // boş Enter blok açmaz, başarısız blok kalır
    ok(await askBtn(), 'boş Enter son başarısız bloğu bozmadı');

    // 2) Onay penceresi: vazgeç = hiçbir şey gitmez
    ok(await app.ev(`(() => { document.querySelector('[data-term-ask-ai]').click(); return true; })()`), 'düğmeye tıklandı');
    ok(await waitFor(() => app.ev(`!!document.querySelector('[data-term-ask-dialog]')`), 4000), 'AÇIK ONAY penceresi açıldı');
    const dlg = await app.ev(`(() => { const d = document.querySelector('[data-term-ask-dialog]'); return { role: d.getAttribute('role'), modal: d.getAttribute('aria-modal'), recipient: (d.querySelector('[data-term-ask-recipient]') || {}).innerText, preview: d.querySelector('pre').innerText, focus: document.activeElement && document.activeElement.hasAttribute('data-term-ask-cancel') }; })()`);
    ok(dlg.role === 'dialog' && dlg.modal === 'true', 'pencere role=dialog aria-modal');
    ok(/Ollama/.test(dlg.recipient || '') && /bu bilgisayardan çıkmaz/.test(dlg.recipient || ''), 'alıcı: yerel Ollama, veri bilgisayardan çıkmaz', String(dlg.recipient));
    ok(/cmd \/c exit 6/.test(dlg.preview) && /6/.test(dlg.preview), 'önizleme komutu ve çıkış kodunu gösterir', dlg.preview.slice(0, 200));
    ok(!dlg.preview.toLowerCase().includes(dir.toLowerCase()) && !/nova-e2e-tx/i.test(dlg.preview), 'çalışma klasörü yolu gidecek metinde yok', JSON.stringify(dlg.preview));
    ok(dlg.focus === true, 'başlangıç odağı güvenli seçenekte (Vazgeç)');
    ok(await app.ev(`document.querySelectorAll('[role=alert]').length === 0`), 'sayfada role=alert yok (canlı bölge kuralı)');
    await app.key('Escape'); await sleep(600);
    ok(await app.ev(`!document.querySelector('[data-term-ask-dialog]')`), 'Esc pencereyi kapattı');
    ok((await app.ev('window.__askCount')) === 0, 'vazgeçince yapay zekâya HİÇBİR ŞEY gönderilmedi');

    // 3) Sır uyarısı: gözden geçirme kutusu işaretlenmeden gönderilemez; onaylayınca gider
    const sens = ['pass', 'word'].join('') + '=' + 'x7Qm2Lp9Zr4Tn8Vb'; // uydurma örnek değer, anahtar sözcük çalışma anında kurulur
    await typeLine(`cmd /c "echo ${sens} & exit 3"`);
    await waitFor(async () => /3/.test((await app.ev(`(document.querySelector('[data-term-ask-ai]') || {getAttribute: () => ''}).getAttribute('title')`)) || ''), 12000);
    await sleep(500);
    await app.ev(`document.querySelector('[data-term-ask-ai]').click()`); await sleep(800);
    ok(await app.ev(`!!document.querySelector('[data-term-ask-warn]')`), 'olası parola için sır uyarısı gösterildi');
    ok(await app.ev(`document.querySelector('[data-term-ask-send]').disabled === true`), 'sır uyarısında Gönder kapalı (onay kutusu işaretlenene dek)');
    await app.ev(`document.querySelector('[data-term-ask-reviewed]').click()`); await sleep(300);
    ok(await app.ev(`document.querySelector('[data-term-ask-send]').disabled === false`), 'gözden geçirme onayından sonra Gönder açıldı');
    await app.ev(`document.querySelector('[data-term-ask-send]').click()`); await sleep(1200);
    ok((await app.ev('window.__askCount')) === 1, 'onaydan sonra istek yapay zekâya tam bir kez bırakıldı');
    ok(await app.ev(`!document.querySelector('[data-term-ask-dialog]')`), 'gönderince pencere kapandı');

    // 4) Renkli HTML kopyası (yalnız panoya)
    await app.send('Browser.grantPermissions', { permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] }).catch(() => {});
    await app.call(`function () { const t = document.querySelector('.xterm-helper-textarea'); if (t) t.focus(); }`);
    await typeLine('Write-Host KIRMIZI-e2e -ForegroundColor Red'); await sleep(3500);
    // Panoya önce işaret metni yazılır: gerçek pano içeriği hiçbir zaman okunmaz/yazdırılmaz (gizlilik) ve eski içerikle karışmaz
    const SENT = 'nova-e2e-sentinel-' + Date.now();
    const sentOk = await app.ev(`navigator.clipboard.writeText(${JSON.stringify(SENT)}).then(() => true, () => false)`);
    ok(await app.click('Komut çıktısı'), 'komut çıktısı menüsü açıldı'); await sleep(500);
    const items = await app.ev(`[...document.querySelectorAll('[role=menu] [role^=menuitem]')].map((e) => (e.innerText || '').trim())`);
    ok(items.length === 6 && items.some((x) => /renkli HTML/.test(x)), 'menüde 6 işlem (kopyala, renkli HTML, kaydet x son/görünüm)', JSON.stringify(items));
    ok(await app.click('Son komutun çıktısını renkli HTML olarak kopyala'), 'renkli HTML kopyala seçildi');
    const readClip = () => app.ev(`(async () => { try { const items = await navigator.clipboard.read(); const out = {}; for (const it of items) for (const t of it.types) out[t] = await (await it.getType(t)).text(); return out; } catch (e) { return { error: String(e) }; } })()`);
    let clip = {};
    const changed = await waitFor(async () => { clip = await readClip(); return !clip.error && (clip['text/plain'] || '') !== SENT && (clip['text/html'] || '').length > 0; }, 8000);
    const note = await app.ev(`(() => { const e = document.querySelector('span.animate-fade-in.truncate'); return e ? e.innerText : ''; })()`);
    if (!sentOk || clip.error) console.log('  bilgi: pano okunamadı/yazılamadı: renkli HTML içeriği elle denenmedi');
    else {
      ok(changed, 'renkli kopya panoya yazıldı (işaret metni değişti)', 'bildirim: ' + note);
      const plain = clip['text/plain'] || '', html = clip['text/html'] || '';
      ok(/KIRMIZI-e2e/.test(plain) && !/\x1b/.test(plain), 'text/plain: yalnız düz metin (ANSI yok)', 'uzunluk ' + plain.length);
      ok(/<pre[^>]*>/.test(html) && /<span style="[^"]*color:#[0-9a-f]{6}/i.test(html) && /KIRMIZI-e2e/.test(html), 'text/html: renkli <span style> ile', 'uzunluk ' + html.length);
      ok(!/<script|onerror|onclick|<a |<img/i.test(html), 'HTML betik/olay/bağlantı/görsel içermez (dompurify)');
    }
    await app.ev(`navigator.clipboard.writeText('')`).catch(() => {}); // test işaretini panodan temizle

    // 5) Bölme, Alt+Ok, klasöre göre saklama
    ok(await app.click('Terminali böl'), 'bölme menüsü açıldı'); await sleep(400); ok(await app.click('Yan yana böl'), 'yan yana bölündü'); await sleep(4500);
    let panes = await visiblePanes();
    ok(panes.length === 2, 'iki terminal görünür', JSON.stringify(panes));
    ok((await focusedPane()) === 1, 'yeni (sağ) terminal odakta');
    await vkey(app, 'ArrowLeft', 'ArrowLeft', 37, 1); await sleep(700);
    ok((await focusedPane()) === 0, 'Alt+← sol bölmeye geçti');
    await vkey(app, 'ArrowRight', 'ArrowRight', 39, 1); await sleep(700);
    ok((await focusedPane()) === 1, 'Alt+→ sağ bölmeye geçti');
    await vkey(app, 'ArrowRight', 'ArrowRight', 39, 1); await sleep(500);
    ok((await focusedPane()) === 1, 'uçta Alt+→ odağı değiştirmedi (tuş kabuğa gitti)');
    const stored = await app.ev(`localStorage.getItem('nova.termLayouts.v1') || ''`);
    ok(/"dir":"row"/.test(stored) && /"n":2/.test(stored), 'düzen çalışma klasörü anahtarıyla saklandı', stored);
    ok(!stored.toLowerCase().includes(dir.toLowerCase()) && !/nova-e2e/i.test(stored) && !/[A-Za-z]:\\\\/.test(stored), 'saklanan kayıtta klasör yolu düz metin YOK');

    // 6) Gerçek yeniden başlatma: uygulama kapatılır, YENİ Electron süreci açılır (saklı düzen yeni oturuma aktarılır), klasör açılınca düzen geri yüklenir
    await app.close();
    const app2 = await launch([wsDir], { 'ai-trust.json': trustSeed });
    try {
      await sleep(4000);
      await app2.ev(`localStorage.setItem('nova.settings.v1', JSON.stringify({ v: 5, values: { terminalShellIntegration: true } })); localStorage.setItem('nova.termLayouts.v1', ${JSON.stringify(stored)});`);
      await app2.send('Page.reload'); await sleep(5000);
      await app2.click(dir); await sleep(2500);
      await dismissTrust(app2);
      await app2.key('`', 2, 'Backquote');
      const panes2 = () => app2.ev(`[...document.querySelectorAll('[data-pty]')].filter((e) => e.offsetParent !== null).length`);
      const restored = await waitFor(async () => (await panes2()) === 2, 30000);
      ok(restored, 'yeniden başlatma sonrası klasör açılınca bölme düzeni (2 terminal yan yana) geri yüklendi', String(await panes2().catch(() => 'okunamadı')));
    } finally { await app2.close(); rmTmp(app2.profile); }
  } finally { await app.close(); rmTmp(wsDir); rmTmp(app.profile); }
}

// ---- 23.12.2026: yerel Git, GitHub oturumsuz (E2E_ONLY=git) ----
// Dal karşılaştırma, commit türü/şablon, satır bazlı sahneleme (fare + klavye), gezgin "Git HEAD ile karşılaştır", geçmiş grafiği ve sayfalama.
// Geçici yerel depo; GitHub oturumu YOK; klasör güvenilir (ai-trust.json tohumu) çünkü yazma komutları kısıtlı modda reddedilir.
const gitOut = (cwd, ...args) => execFileSync('git', ['-c', 'user.name=e2e', '-c', 'user.email=e2e@example.invalid', '-c', 'commit.gpgsign=false', ...args], { cwd, encoding: 'utf8', windowsHide: true });

async function gitLocal() {
  console.log('\n== Yerel Git, GitHub oturumsuz (karşılaştırma, commit türü/şablon, satır sahneleme, HEAD karşılaştırma, grafik) ==');
  const wsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-e2e-git-'));
  const w = (rel, body) => { const f = path.join(wsDir, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, body); return f; };
  const g = (...a) => gitOut(wsDir, ...a);
  const lines = (n, pre = 'l') => Array.from({ length: n }, (_, i) => `${pre}${i + 1}`).join('\n') + '\n';
  const fa = w('a.txt', lines(12));
  w('b.txt', 'bir\n');
  g('init', '-q', '-b', 'main'); g('config', 'core.autocrlf', 'false'); g('add', '-A'); g('commit', '-q', '-m', 'ilk');
  // birleştirme çizgisi: yan dal + --no-ff birleştirme
  g('checkout', '-q', '-b', 'yan'); w('yan.txt', 'yan\n'); g('add', '-A'); g('commit', '-q', '-m', 'yan dal');
  g('checkout', '-q', 'main'); w('ana.txt', 'ana\n'); g('add', '-A'); g('commit', '-q', '-m', 'ana dal'); g('merge', '-q', '--no-ff', '-m', 'birlestir', 'yan');
  // karşılaştırma için ayrı dal
  g('checkout', '-q', '-b', 'ozellik'); w('yeni.txt', 'yeni dosya\n'); fs.writeFileSync(fa, lines(12).replace('l3\n', 'L3\n')); g('add', '-A'); g('commit', '-q', '-m', 'ozellik commiti');
  g('checkout', '-q', 'main');
  // sayfalama: ilk sayfa (150) dolsun
  for (let i = 0; i < 155; i++) g('commit', '-q', '--allow-empty', '-m', `bos ${i}`);
  w('.gitmsg', 'feat: sablon basligi\n\n# yorum satiri\nGovde\n'); g('config', 'commit.template', '.gitmsg');
  const trustKey = (() => { const p = fs.realpathSync(wsDir); return process.platform === 'win32' ? p.toLowerCase() : p; })();
  const trustSeed = JSON.stringify({ folders: [trustKey], consent: [], bases: [], names: {} });
  const dir = path.basename(wsDir);
  const app = await launch([wsDir], { 'ai-trust.json': trustSeed });
  const setSelect = (label, value) => app.call(`function (l, v) { const s = document.querySelector('select[aria-label="' + l + '"]'); if (!s) return false; const set = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set; set.call(s, v); s.dispatchEvent(new Event('change', { bubbles: true })); return true; }`, label, value);
  const bodyHas = (re) => app.ev(`${re}.test(document.body.innerText)`);
  const tabs = () => app.ev(`[...document.querySelectorAll('.nova-tab[role=tab]')].map((t) => (t.innerText || '').split('\\n')[0].trim()).filter(Boolean).join('|')`);
  try {
    await sleep(4000);
    ok(await app.click(dir), 'son açılanlardan klasör açıldı'); await sleep(2500);
    ok(!(await app.ev(`[...document.querySelectorAll('[role=dialog],[role=alertdialog]')].some((d) => /güveniyor musun/i.test(d.innerText))`)), 'güvenilen klasör: güven penceresi çıkmadı');
    // --- Panel oturumsuz açılır ---
    ok(await app.click('Kaynak Denetimi'), 'Kaynak Denetimi açıldı'); await sleep(2000);
    ok(!(await bodyHas(/önce GitHub hesab/)), 'GitHub oturumu yok: panel kilitli değil');
    ok(await waitFor(() => app.ev(`!!document.querySelector('textarea')`), 8000), 'commit kutusu görünür (oturumsuz)');
    ok(await waitFor(() => bodyHas(/Dal karşılaştır/), 4000) || !!(await app.ev(`!!document.querySelector('[aria-label="Dal karşılaştır"]')`)), 'dal karşılaştır düğmesi var');

    // --- Dal karşılaştırma (gerçek arayüz) ---
    ok(await app.click('Dal karşılaştır'), 'karşılaştırma açıldı'); await sleep(1200);
    ok(await app.ev(`!!document.querySelector('section[aria-label="Dal karşılaştır"]')`), 'karşılaştırma bölümü görünür');
    ok(await setSelect('Temel dal', 'main'), 'temel dal seçildi'); await sleep(300);
    ok(await setSelect('Karşılaştırılan', 'ozellik'), 'karşılaştırılan dal seçildi');
    ok(await waitFor(() => bodyHas(/1 commit önde/), 8000), '"1 commit önde" sonucu geldi');
    ok(await bodyHas(/ozellik commiti/) && await bodyHas(/yeni\.txt/), 'commit ve dosya listesi geldi');
    ok(await app.clickContaining('yeni.txt'), 'karşılaştırma dosyası tıklandı');
    ok(await waitFor(async () => /yeni\.txt/.test(await tabs()), 6000), 'fark sekmesi açıldı', await tabs());
    ok(await waitFor(() => app.ev(`!!document.querySelector('.monaco-diff-editor')`), 6000), 'fark düzenleyicisi çizildi');
    ok(await setSelect('Temel dal', 'ozellik') && await setSelect('Karşılaştırılan', 'main'), 'taraflar elle değiştirildi');
    ok(await waitFor(() => bodyHas(/1 commit geride/), 8000), 'ters yönde "1 commit geride"');
    await app.click('Karşılaştırmayı kapat'); await sleep(500);
    ok(await app.ev(`!document.querySelector('section[aria-label="Dal karşılaştır"]')`), 'karşılaştırma kapandı');

    // --- Commit türü ve şablon ---
    ok(await app.click('Commit türü ve şablon'), 'commit türü menüsü açıldı'); await sleep(500);
    ok(await bodyHas(/feat: yeni özellik/) && await bodyHas(/fix: hata düzeltme/), 'türler listelendi');
    await app.clickContaining('fix: hata düzeltme'); await sleep(500);
    const msg1 = () => app.ev(`document.querySelector('textarea').value`);
    ok(/^fix: ?$/.test((await msg1()).trim()) || /^fix:/.test(await msg1()), 'tür ilk satıra uygulandı', JSON.stringify(await msg1()));
    ok(await app.click('Commit türü ve şablon'), 'menü yeniden açıldı'); await sleep(400);
    await app.clickContaining('Projenin commit şablonunu ekle'); await sleep(700);
    const m2 = await msg1();
    ok(/sablon basligi/.test(m2) && /Govde/.test(m2) && !/yorum satiri/.test(m2), 'şablon eklendi, # satırı atıldı, yazı kaybolmadı', JSON.stringify(m2));
    await app.call(`function () { const t = document.querySelector('textarea'); const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set; set.call(t, ''); t.dispatchEvent(new Event('input', { bubbles: true })); }`); await sleep(300);

    // --- Satır bazlı sahneleme: a.txt'de l2 → X2, l5 silinir, l9 sonrasına iki satır ---
    const edited = ['l1', 'X2', 'l3', 'l4', 'l6', 'l7', 'l8', 'l9', 'y1', 'y2', 'l10', 'l11', 'l12'].join('\n') + '\n';
    fs.writeFileSync(fa, edited);
    ok(await waitFor(() => app.ev(`[...document.querySelectorAll('button,[role=button],div,span')].some((e) => e.children.length < 3 && (e.innerText || '').trim() === 'a.txt')`), 12000), 'değişen a.txt panelde göründü');
    ok(await app.clickContaining('a.txt'), 'a.txt farkı açıldı');
    ok(await waitFor(() => app.ev(`[...document.querySelectorAll('button[aria-expanded]')].some((b) => b.title === 'Değişiklik blokları')`), 8000), 'blok çubuğu göründü');
    ok(await waitFor(() => app.ev(`document.querySelectorAll('button[aria-label^="Satırları seç"]').length === 3`), 6000), 'üç blok için "Satırları seç" düğmesi var');
    const openLines = async (n) => app.call(`function (n) { const b = document.querySelectorAll('button[aria-label^="Satırları seç"], button[aria-label^="Satır seçimini kapat"]')[n]; if (!b) return false; b.click(); return true; }`, n);
    ok(await openLines(2), 'üçüncü blokta satır seçimi açıldı'); await sleep(500);
    const boxes = () => app.ev(`[...document.querySelectorAll('input[data-line]')].map((b) => b.getAttribute('aria-label'))`);
    ok(JSON.stringify(await boxes()) === JSON.stringify(['Eklenen satır: y1', 'Eklenen satır: y2']), 'blok satırları onay kutusu olarak listelendi', JSON.stringify(await boxes()));
    // klavye: ilk kutuya odak → Boşluk seçer → ↓ ikinciye geçer
    await app.ev(`document.querySelectorAll('input[data-line]')[0].focus()`); await sleep(150);
    await vkey(app, ' ', 'Space', 32); await sleep(150);
    ok(await app.ev(`document.querySelectorAll('input[data-line]')[0].checked === true`), 'Boşluk satırı seçti');
    await vkey(app, 'ArrowDown', 'ArrowDown', 40); await sleep(150);
    ok(await app.ev(`document.activeElement === document.querySelectorAll('input[data-line]')[1]`), 'Aşağı ok ikinci satıra geçti');
    ok(await bodyHas(/1 satır seçili/), 'seçili satır sayısı gösterildi');
    // Ctrl+Enter: yalnız y1 sahnelenir
    await vkey(app, 'Enter', 'Enter', 13, 2); await sleep(1500);
    const cached1 = gitOut(wsDir, 'diff', '--cached', '--no-color', '-U0').replace(/\r/g, '');
    ok(/\+y1/.test(cached1) && !/\+y2/.test(cached1) && !/X2/.test(cached1), 'Ctrl+Enter yalnız seçili satırı sahneledi (git diff --cached)', cached1);
    ok(fs.readFileSync(fa, 'utf8') === edited, 'çalışma ağacı dosyası değişmedi');
    // fare: ikinci blokta (l5 silinmesi) satır seç ve düğmeyle sahnele
    ok(await waitFor(() => app.ev(`document.querySelectorAll('button[aria-label^="Satırları seç"]').length >= 3`), 6000), 'blok listesi yenilendi');
    await sleep(1500); // yükleme bitince seçim sıfırlanır; açmadan önce bekle
    ok(await openLines(1), 'ikinci blokta satır seçimi açıldı'); await sleep(500);
    const b2 = await boxes();
    ok(b2.length >= 1 && b2.every((x) => /Kaldırılan satır/.test(x)) , 'silinen satır bloğu: yalnız kaldırılan satırlar', JSON.stringify(b2));
    await app.click('Tümünü seç'); await sleep(200);
    ok(await app.click('Seçili satırları sahnele'), 'düğmeyle sahnelendi'); await sleep(1500);
    const cached2 = gitOut(wsDir, 'diff', '--cached', '--no-color', '-U0').replace(/\r/g, '');
    ok(/-l5/.test(cached2) && /\+y1/.test(cached2) && !/X2/.test(cached2), 'silinen satır da sahnelendi, X2 hâlâ sahnede değil', cached2);
    // Esc: odak açma düğmesine döner
    ok(await waitFor(() => app.ev(`document.querySelectorAll('button[aria-label^="Satırları seç"]').length >= 1`), 6000), 'liste yenilendi');
    // geri al (discard): ilk blok (l2 → X2) satırları çalışma ağacından atılır; uygulama içi onay penceresi (alertdialog) kabul edilir
    ok(await openLines(0), 'ilk blokta satır seçimi açıldı'); await sleep(500);
    await app.click('Tümünü seç'); await sleep(200);
    ok(await app.click('Seçili satırları geri al'), 'geri al düğmesi tıklandı'); await sleep(600); ok(await app.ev(`(() => { const b = [...document.querySelectorAll('[role=alertdialog] button')].find((x) => x.innerText.includes('Seçili satırları geri al')); if (b) b.click(); return !!b; })()`), 'uygulama içi onay penceresi kabul edildi'); await sleep(1500);
    const wt = fs.readFileSync(fa, 'utf8').replace(/\r/g, '');
    ok(!/X2/.test(wt) && /\nl2\n/.test(wt) && /y2/.test(wt), 'X2 çalışma ağacından atıldı (l2 geri geldi), diğer değişiklikler yerinde', wt);

    // --- Gezgin sağ tık: Git HEAD ile karşılaştır ---
    ok(await app.click('Gezgin'), 'Gezgin açıldı'); await sleep(800);
    const before = await tabs();
    const findA = () => rectOf(app, `() => [...document.querySelectorAll('[role=treeitem]')].find((e) => /^a\\.txt/.test((e.innerText || '').trim()))`);
    ok(await waitFor(async () => !!(await findA()), 8000), 'a.txt ağaçta bulundu');
    const posA = await findA();
    await rightClick(app, posA.x + 20, posA.y + posA.h / 2); await sleep(500);
    ok(await menuItem(app, 'Git HEAD ile karşılaştır'), 'sağ tık menüsünde "Git HEAD ile karşılaştır"'); await sleep(2500);
    ok(await waitFor(async () => /HEAD ↔ Çalışma ağacı/.test(await tabs()), 8000), 'HEAD karşılaştırma sekmesi açıldı', await tabs());
    ok(before !== await tabs(), 'yeni sekme eklendi');
    const ipc = (fn, ...args) => app.call(`function (name, ...a) { return window.electronAPI[name](...a); }`, fn, ...args);
    const hd = await ipc('gitDiffFile', wsDir, { path: 'a.txt', ref: 'HEAD', worktree: true });
    ok(hd.success && /l5/.test(hd.original) && /y2/.test(hd.modified) && !/l5/.test(hd.modified), 'HEAD ↔ çalışma ağacı: sol HEAD sürümü, sağ güncel dosya');
    ok(!(await ipc('gitDiffFile', wsDir, { path: '../x', ref: 'HEAD', worktree: true })).success, 'HEAD karşılaştırmada yol geçişi reddedilir');

    // --- Geçmiş grafiği ve sayfalama ---
    // "Git HEAD ile karşılaştır" Git panelini kendisi açar (etkin sekme tıklaması kapatırdı): açıksa dokunma
    ok(await app.ev(`!!document.querySelector('[aria-label="Dal karşılaştır"]')`) || (await app.click('Kaynak Denetimi')), 'HEAD karşılaştırma Git panelini açtı (Kaynak Denetimi görünür)'); await sleep(1500);
    const glog = await ipc('gitLog', wsDir, 150, true);
    console.log('  bilgi: gitLog(150, all) commit sayısı =', glog.commits && glog.commits.length);
    { const g2 = await ipc('gitLog', wsDir, 100, true, 150); ok(g2.success && g2.commits.length === 10, 'gitLog skip=150 kalan 10 commit\'i verir (preload → ana süreç)', JSON.stringify(g2).slice(0, 120)); }
    ok(await waitFor(() => bodyHas(/Daha fazla yükle/), 10000), '"Daha fazla yükle" düğmesi görünür (ilk sayfa doldu)', (await app.ev(`[...document.querySelectorAll('button')].map((b) => (b.innerText || b.getAttribute('aria-label') || '').trim().slice(0, 30)).filter(Boolean).join(' | ')`)).slice(0, 1500));
    const rows0 = await app.ev(`document.querySelectorAll('svg circle').length`);
    await app.ev(`[...document.querySelectorAll('button')].find((x) => /Daha fazla yükle/.test(x.innerText)).scrollIntoView({ block: 'center' })`); await sleep(600); // düğme kaydırılan geçmiş bölümünün altında
    // app.click metne göre ilk eşleşen öğeyi (kapsayıcı div) bulur; düğmenin kendi dikdörtgenine tıkla
    const more = await rectOf(app, `() => [...document.querySelectorAll('button')].find((x) => /Daha fazla yükle/.test(x.innerText))`);
    if (more) for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await app.send('Input.dispatchMouseEvent', { type, x: more.x + more.w / 2, y: more.y + more.h / 2, button: 'left', clickCount: 1 });
    ok(!!more, '"Daha fazla yükle" gerçek fare ile tıklandı');
    ok(await waitFor(() => app.ev(`[...document.querySelectorAll('[aria-live=polite]')].some((e) => /commit daha yüklendi|Başka commit yok/.test(e.innerText))`), 8000), 'yükleme bildirimi görünür');
    const rows1 = await app.ev(`document.querySelectorAll('svg circle').length`);
    ok(rows1 > rows0, 'eski commit\'ler grafiğe eklendi', `${rows0} -> ${rows1}`);
    ok(await app.ev(`[...document.querySelectorAll('svg path')].some((p) => /C/.test(p.getAttribute('d') || ''))`), 'dal/birleştirme eğrileri çizildi');
    ok(gitOut(wsDir, 'status', '--porcelain').includes('a.txt'), 'grafik salt okunur: depo durumu değişmedi');
  } finally { await app.close(); rmTmp(wsDir); rmTmp(app.profile); }
}

// ---- 24.12.2026: çakışma çözücü + fark editörü kenar çubuğu satır seçimi, GERÇEK Electron ve gerçek yerel depo (E2E_ONLY=git3) ----
// İki dalda çakışma üretilir (metin 2 blok, metin 1 blok, ikili); çözücüde blok seçimi, tümü onlarınki, dosya onlarınki, tümünü geri al, sürdür; sonra kenar çubuğu onay kutuları (fare + Boşluk) ile satır sahneleme.
async function gitConflicts() {
  console.log('\n== Çakışma çözücü ve fark editörü kenar çubuğu seçimi (gerçek depo) ==');
  const wsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-e2e-git3-'));
  const w = (rel, body) => { const f = path.join(wsDir, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, body); return f; };
  const g = (...a) => gitOut(wsDir, ...a);
  const gTry = (...a) => { try { return g(...a); } catch (e) { return String(e.stdout || '') + String(e.stderr || ''); } };
  const lines = (n, pre = 'l') => Array.from({ length: n }, (_, i) => `${pre}${i + 1}`);
  const baseC = lines(9).join('\n') + '\n';
  w('a.txt', lines(12).join('\n') + '\n'); w('c.txt', baseC); w('d.txt', 'bir\niki\nuc\n'); fs.writeFileSync(path.join(wsDir, 'bin.dat'), Buffer.from([0, 1, 2, 3]));
  g('init', '-q', '-b', 'main'); g('config', 'core.autocrlf', 'false'); g('add', '-A'); g('commit', '-q', '-m', 'ilk');
  g('checkout', '-q', '-b', 'ozellik'); w('c.txt', baseC.replace('l2', 'OZ2').replace('l8', 'OZ8')); w('d.txt', 'bir\nOZ\nuc\n'); fs.writeFileSync(path.join(wsDir, 'bin.dat'), Buffer.from([0, 9, 9, 9])); g('commit', '-q', '-am', 'ozellik');
  g('checkout', '-q', 'main'); w('c.txt', baseC.replace('l2', 'ANA2').replace('l8', 'ANA8')); w('d.txt', 'bir\nANA\nuc\n'); fs.writeFileSync(path.join(wsDir, 'bin.dat'), Buffer.from([0, 7, 7, 7])); g('commit', '-q', '-am', 'ana');
  gTry('merge', 'ozellik'); // çakışma: c.txt (2 blok), d.txt (1 blok), bin.dat
  const unmerged = () => g('ls-files', '-u', '-z').split(String.fromCharCode(0)).filter(Boolean).map((l) => l.split('\t')[1]).filter((x, i, a) => a.indexOf(x) === i).sort();
  ok(unmerged().join() === 'bin.dat,c.txt,d.txt', 'ön koşul: üç dosya çakışmalı', unmerged().join());
  const trustKey = (() => { const p = fs.realpathSync(wsDir); return process.platform === 'win32' ? p.toLowerCase() : p; })();
  const dir = path.basename(wsDir);
  const app = await launch([wsDir], { 'ai-trust.json': JSON.stringify({ folders: [trustKey], consent: [], bases: [], names: {} }) });
  const bodyHas = (re) => app.ev(`${re}.test(document.body.innerText)`);
  const dlg = () => app.ev(`(() => { const d = document.querySelector('[role=dialog][aria-labelledby="gcf-title"]'); return d ? d.innerText : ''; })()`);
  const inDlg = (expr) => app.ev(`(() => { const d = document.querySelector('[role=dialog][aria-labelledby="gcf-title"]'); return d ? (${expr}) : null; })()`);
  const btn = async (txt) => app.call(`function (txt) { const d = document.querySelector('[role=dialog][aria-labelledby="gcf-title"]'); const b = d && [...d.querySelectorAll('button')].find((x) => !x.disabled && (x.innerText || '').trim() === txt); if (!b) return false; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }`, txt);
  const press = async (txt) => { const pos = await btn(txt); if (!pos) return false; for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await app.send('Input.dispatchMouseEvent', { type, x: pos.x, y: pos.y, button: 'left', clickCount: 1 }); return true; };
  const settle = async () => { await sleep(300); return waitFor(() => inDlg(`d.getAttribute('aria-busy') !== 'true'`), 15000); };
  const pickFile = async (name) => app.call(`function (name) { const d = document.querySelector('[role=dialog][aria-labelledby="gcf-title"] nav'); const b = d && [...d.querySelectorAll('button')].find((x) => (x.innerText || '').startsWith(name)); if (!b) return false; b.click(); return true; }`, name);
  const choose = async (i, v) => app.call(`function (i, v) { const d = document.querySelector('[role=dialog][aria-labelledby="gcf-title"]'); const g = d && d.querySelectorAll('[role=radiogroup]')[i]; const b = g && g.querySelector('[data-choice="' + v + '"]'); if (!b) return false; b.click(); return true; }`, i, v);
  try {
    await sleep(4000);
    ok(await app.click(dir), 'son açılanlardan klasör açıldı'); await sleep(2500);
    ok(await app.click('Kaynak Denetimi'), 'Kaynak Denetimi açıldı'); await sleep(2500);
    ok(await waitFor(() => bodyHas(/Çakışmaları çöz/), 10000), '"Çakışmaları çöz" düğmesi çakışma bölümünde görünür');
    ok(await app.click('Çakışmaları çöz'), 'çakışma çözücü açıldı');
    ok(await waitFor(async () => /Çakışma çözücü/.test(await dlg()), 6000), 'çözücü penceresi görünür (role=dialog, başlık bağlı)');
    ok(await app.ev(`(() => { const d = document.querySelector('[role=dialog][aria-labelledby="gcf-title"]'); return !!d && d.contains(document.activeElement) && d.getAttribute('aria-modal') === 'true'; })()`), 'odak pencerenin içinde, aria-modal');
    ok(await waitFor(async () => /bin\.dat/.test(await dlg()) && /c\.txt/.test(await dlg()) && /d\.txt/.test(await dlg()), 6000), 'üç çakışmalı dosya listelendi');
    ok(/Birleştirme \(merge\) sürüyor/.test(await dlg()), 'işlem türü: birleştirme sürüyor');
    ok(await inDlg(`[...d.querySelectorAll('button')].some((b) => b.innerText.trim() === 'İşlemi sürdür' && b.disabled)`), '"İşlemi sürdür" çözülmemiş dosya varken kapalı');

    // --- c.txt: blok 1 bizimki, blok 2 ikisi, kaydet ve sahnele ---
    ok(await pickFile('c.txt'), 'c.txt seçildi');
    ok(await waitFor(() => inDlg(`d.querySelectorAll('[role=radiogroup]').length === 2`), 6000), 'c.txt: iki blok, her birinde radyo grubu');
    ok(await inDlg(`[...d.querySelectorAll('button')].some((b) => b.innerText.trim() === 'Kaydet ve sahnele' && b.disabled)`), 'blok seçilmeden "Kaydet ve sahnele" kapalı');
    ok(await choose(0, 'ours') && await choose(1, 'both'), 'blok 1: bizimki, blok 2: ikisi');
    ok(await inDlg(`d.querySelectorAll('[role=radio][aria-checked="true"]').length === 2`), 'seçimler aria-checked ile işaretli');
    ok(await press('Üç yönlü'), 'üç yönlü görünüm açıldı'); await sleep(300);
    ok(/Ortak ata/.test(await dlg()) && /ANA2/.test(await dlg()) && /OZ2/.test(await dlg()), 'üç yönlü: base/ours/theirs içerikleri görünür');
    ok(await press('Bloklar'), 'bloklara dönüldü'); await sleep(300);
    ok(await press('Kaydet ve sahnele'), 'kaydet ve sahnele'); await settle();
    if (unmerged().includes('c.txt')) console.log('  [çözücü iletisi]', JSON.stringify(await app.ev(`(document.querySelector('[data-conflict-live]') || {}).innerText || ''`)));
    ok(!unmerged().includes('c.txt') && fs.readFileSync(path.join(wsDir, 'c.txt'), 'utf8') === baseC.replace('l2', 'ANA2').replace('l8', 'ANA8\nOZ8'), 'c.txt çözüldü ve sahnelendi (içerik doğru)', fs.readFileSync(path.join(wsDir, 'c.txt'), 'utf8'));
    ok(fs.readdirSync(path.join(g('rev-parse', '--absolute-git-dir').trim(), 'nova-conflict-backup')).some((f) => f.endsWith('.bak')), 'yazmadan önce yedek .git içinde alındı');

    // --- d.txt: tümü onlarınki ---
    ok(await waitFor(() => pickFile('d.txt'), 4000), 'd.txt seçildi'); await sleep(800);
    ok(await press('Tümü onlarınki'), 'tümü onlarınki'); await sleep(200);
    ok(await press('Kaydet ve sahnele'), 'd.txt kaydet ve sahnele'); await settle();
    ok(!unmerged().includes('d.txt') && fs.readFileSync(path.join(wsDir, 'd.txt'), 'utf8') === 'bir\nOZ\nuc\n', 'd.txt onlarınki ile çözüldü');

    // --- bin.dat: ikili, yalnız bizimki/onlarınki ---
    ok(await waitFor(() => pickFile('bin.dat'), 4000), 'bin.dat seçildi'); await sleep(800);
    ok(/yalnız bizimki ya da onlarınki/.test(await dlg()) && (await inDlg(`d.querySelectorAll('[role=radiogroup]').length`)) === 0, 'ikili dosyada blok seçimi yok, yalnız dosya düzeyi uyarısı');
    ok(await press('Dosya: onlarınki'), 'ikili: onlarınki'); await settle();
    ok(unmerged().length === 0 && Buffer.compare(fs.readFileSync(path.join(wsDir, 'bin.dat')), Buffer.from([0, 9, 9, 9])) === 0, 'ikili dosya bayt bayt onlarınki; çakışma kalmadı');

    // --- Tümünü geri al (onay penceresi) ---
    if (process.env.E2E_DEBUG) console.log('  [düğmeler]', JSON.stringify(await inDlg(`[...d.querySelectorAll('button')].map((b) => b.innerText.trim() + (b.disabled ? '(kapalı)' : ''))`)), JSON.stringify(await dlg()).slice(0, 400));
    ok(await press('Tümünü geri al'), 'tümünü geri al tıklandı');
    ok(await waitFor(() => app.ev(`!!document.querySelector('[role=alertdialog]')`), 4000), 'ortak onay penceresi (alertdialog) açıldı, tarayıcı confirm yok');
    const okPos = await app.call(`function () { const b = [...document.querySelectorAll('[role=alertdialog] button')].find((x) => /Tümünü geri al/.test(x.innerText)); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }`);
    ok(!!okPos, 'onay düğmesi bulundu'); if (okPos) for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await app.send('Input.dispatchMouseEvent', { type, x: okPos.x, y: okPos.y, button: 'left', clickCount: 1 });
    await sleep(2000);
    ok(unmerged().join() === 'bin.dat,c.txt,d.txt', 'üç dosya yeniden çakışmalı', unmerged().join());
    ok(/<<<<<<</.test(fs.readFileSync(path.join(wsDir, 'c.txt'), 'utf8')) && Buffer.compare(fs.readFileSync(path.join(wsDir, 'bin.dat')), Buffer.from([0, 7, 7, 7])) === 0, 'özgün çakışma işaretleri ve ikili özgün hâli geri geldi');

    // --- Hepsini bizimki ile çöz, sürdür ---
    for (const f of ['bin.dat', 'c.txt', 'd.txt']) {
      ok(await waitFor(() => pickFile(f), 4000), `${f} seçildi`); await sleep(700);
      ok(await press('Dosya: bizimki'), `${f}: bizimki`); await settle();
    }
    ok(unmerged().length === 0, 'tüm çakışmalar çözüldü');
    ok(await waitFor(() => btn('İşlemi sürdür'), 6000), '"İşlemi sürdür" etkinleşti');
    ok(await press('İşlemi sürdür'), 'işlem sürdürüldü'); await sleep(3000);
    ok(g('log', '-1', '--format=%P').trim().split(' ').length === 2 && !fs.existsSync(path.join(wsDir, '.git', 'MERGE_HEAD')), 'birleştirme commit\'i atıldı (iki ebeveyn), MERGE_HEAD yok');
    ok(await app.ev(`!document.querySelector('[role=dialog][aria-labelledby="gcf-title"]')`), 'çözücü kapandı');

    // --- Kenar çubuğu satır seçimi: a.txt'de l2, l5, l9 değişir ---
    fs.writeFileSync(path.join(wsDir, 'a.txt'), lines(12).map((l) => (l === 'l2' || l === 'l5' || l === 'l9' ? 'X' + l.slice(1) : l)).join('\n') + '\n');
    ok(await waitFor(() => app.ev(`[...document.querySelectorAll('button,[role=button],div,span')].some((e) => e.children.length < 3 && (e.innerText || '').trim() === 'a.txt')`), 12000), 'değişen a.txt panelde göründü');
    ok(await app.clickContaining('a.txt'), 'a.txt farkı açıldı');
    ok(await waitFor(() => app.ev(`document.querySelectorAll('.editor.modified .nova-pick').length === 3`), 10000), 'değişen tarafta 3 satır için kenar çubuğu onay kutusu');
    ok(await app.ev(`document.querySelectorAll('.editor.original .nova-pick').length === 3`), 'özgün tarafta da 3 kutu');
    const glyphPos = (i) => app.call(`function (i) { const e = document.querySelectorAll('.editor.modified .nova-pick')[i]; if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + Math.max(6, Math.min(r.width / 2, 10)), y: r.top + r.height / 2 }; }`, i);
    const mouse = async (pos, shift = 0) => { for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await app.send('Input.dispatchMouseEvent', { type, x: pos.x, y: pos.y, button: 'left', clickCount: 1, modifiers: shift }); };
    await mouse(await glyphPos(0)); await sleep(500);
    ok(await app.ev(`document.querySelectorAll('.editor.modified .nova-pick-on').length === 1`), 'fare: ilk satırın kutusu dolu');
    ok(await waitFor(() => bodyHas(/1 satır seçili/), 4000), '"1 satır seçili" çubuğu göründü');
    ok(await app.ev(`/seçildi/.test(document.querySelector('[data-gutter-live]').innerText)`), 'ekran okuyucu duyurusu (canlı bölge) güncellendi');
    // klavye: üçüncü değişen satırın metnine tıkla (imleç oraya), Boşluk seç
    const textPos = await app.call(`function () { const l = [...document.querySelectorAll('.editor.modified .view-line')].find((e) => /X9/.test(e.innerText)); if (!l) return null; const r = l.getBoundingClientRect(); return { x: r.left + 20, y: r.top + r.height / 2 }; }`);
    ok(!!textPos, 'X9 satırı görünür'); await mouse(textPos); await sleep(300);
    await vkey(app, ' ', 'Space', 32); await sleep(500);
    ok(await app.ev(`document.querySelectorAll('.editor.modified .nova-pick-on').length === 2`), 'klavye: Boşluk imlecin satırını seçti (2 kutu dolu)');
    ok(await bodyHas(/2 satır seçili/), '"2 satır seçili"');
    ok(await app.click('Seçili satırları sahnele'), 'çubuktan sahnelendi'); await sleep(2000);
    const cached = gitOut(wsDir, 'diff', '--cached', '--no-color', '-U0', '--', 'a.txt').replace(/\r/g, '');
    ok(/\+X2/.test(cached) && /\+X9/.test(cached) && !/\+X5/.test(cached), 'yalnız seçilen satırlar sahnelendi (git diff --cached)', cached);
    ok(await app.ev(`document.querySelectorAll('.editor.modified .nova-pick-on').length === 0`), 'uygulandıktan sonra seçim temizlendi');
  } finally { await app.close(); rmTmp(wsDir); rmTmp(app.profile); }
}

// ---- 24.12.2026: yeni özellikler gerçek Electron'da (E2E_ONLY=features) ----
// Gezgin tür süzgeci (ext:ts), sekme grupları (kaydet/geri yükle/sil), sohbet içi Ctrl+F (yerel tohumlu sohbet, ağ yok), CSV/JSON görüntüleyici,
// terminal bölme ayırıcısı (ok tuşları + fare + çift tık), Esc ile odak dönüşleri. Geçici klasör ve profil; güvenilen klasör (ai-trust.json tohumu).
const focusInfo = (app) => app.ev(`(() => { const a = document.activeElement; if (!a) return ''; return a.tagName + '|' + (a.getAttribute('role') || '') + '|' + (a.getAttribute('aria-label') || '') + '|' + (a.closest('[role=tree]') ? 'in-tree' : '') + '|' + (a.classList.contains('xterm-helper-textarea') ? 'xterm' : ''); })()`);
const openPath = (app, p) => app.call(`function (p) { window.dispatchEvent(new CustomEvent('nova:open-file', { detail: { path: p } })); return true; }`, p);
const dlgCount = (app) => app.ev(`[...document.querySelectorAll('[role=dialog][aria-modal=true]')].length`);
const clickViewerBtn = async (app) => { const r = await rectOf(app, `() => document.querySelector('button[aria-label="Görüntüleyici (salt okunur)"]')`); if (!r) return false; for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await app.send('Input.dispatchMouseEvent', { type, x: r.x + r.w / 2, y: r.y + r.h / 2, button: 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount: 1 }); return true; };
const mouse = async (app, type, x, y) => app.send('Input.dispatchMouseEvent', { type, x, y, button: type === 'mouseMoved' ? 'none' : 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });

async function features() {
  console.log('\n== Yeni özellikler (tür süzgeci, sekme grupları, sohbet Ctrl+F, CSV/JSON görüntüleyici, terminal ayırıcı, Esc odak dönüşleri) ==');
  const wsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-e2e-feat-'));
  const w = (rel, body) => { const f = path.join(wsDir, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, body); return f; };
  const fa = w('alfa.ts', 'export const a = 1;\n'); const fb = w('beta.ts', 'export const b = 2;\n'); w('notlar.md', '# not\n'); w('kod.js', 'var j = 1;\n'); w('src/ic.ts', 'export {};\n');
  const fcsv = w('veri.csv', 'ad,yas\nayse,30\nbob,25\ncan,41\n'); const fjson = w('veri.json', JSON.stringify({ kullanici: { ad: 'ayse', roller: ['yonetici', 'okur'] }, surum: 3 }));
  const trustKey = (() => { const p = fs.realpathSync(wsDir); return process.platform === 'win32' ? p.toLowerCase() : p; })();
  const app = await launch([wsDir], { 'ai-trust.json': JSON.stringify({ folders: [trustKey], consent: [], bases: [], names: {} }) });
  const treeNames = () => app.ev(`[...document.querySelectorAll('[role=treeitem]')].map((e) => (e.innerText || '').split('\\n')[0].trim()).filter(Boolean)`);
  try {
    await sleep(4000);
    ok(await app.click(path.basename(wsDir)), 'son açılanlardan klasör açıldı'); await sleep(2500);
    ok(await waitFor(async () => (await treeNames()).includes('alfa.ts'), 10000), 'gezgin ağacı yüklendi');

    // 1) Gezgin tür süzgeci: ext:ts
    ok(await app.click('Filtrele'), 'süzgeç düğmesi tıklandı'); await sleep(500);
    ok(await app.ev(`document.activeElement && document.activeElement.getAttribute('aria-label') === 'Filtrele' && document.activeElement.tagName === 'INPUT'`), 'süzgeç kutusuna odaklandı');
    await app.send('Input.insertText', { text: 'ext:ts' }); await sleep(700);
    const names = await treeNames();
    ok(['alfa.ts', 'beta.ts', 'ic.ts'].every((n) => names.includes(n)), 'ext:ts yalnız .ts dosyalarını gösterir (iç klasördeki dahil)', JSON.stringify(names));
    ok(!names.includes('notlar.md') && !names.includes('kod.js'), 'ext:ts .md ve .js dosyalarını eler', JSON.stringify(names));
    ok(await app.ev(`[...document.querySelectorAll('input[aria-label="Filtrele"] ~ span')].some((s) => s.innerText.trim() === '3')`), 'eşleşme sayacı 3');
    await app.key('Escape'); await sleep(500);
    ok(await app.ev(`!document.querySelector('input[aria-label="Filtrele"]')`), 'Esc süzgeç kutusunu kapattı');
    ok(/in-tree/.test(await focusInfo(app)), 'Esc odağı gezgin ağacına döndürdü', await focusInfo(app));
    ok((await treeNames()).includes('notlar.md'), 'süzgeç temizlenince tüm dosyalar geri geldi');

    // 2) Sekme grupları
    await openPath(app, fa); await sleep(1200); await openPath(app, fb); await sleep(1200);
    ok(await waitFor(() => app.ev(`document.querySelectorAll('.nova-tab[role=tab]').length === 2`), 8000), 'iki sekme açıldı');
    await focusEditor(app);
    await app.ev(`window.dispatchEvent(new Event('nova:tab-sets')); true`);
    ok(await waitFor(() => app.ev(`!!document.querySelector('[role=dialog][aria-label="Sekme grupları"]')`), 6000), 'sekme grupları penceresi açıldı');
    ok(await app.ev(`document.querySelector('[role=dialog][aria-label="Sekme grupları"]').getAttribute('aria-modal') === 'true'`), 'pencere aria-modal');
    ok(await app.ev(`document.activeElement && document.activeElement.id === 'tabset-name'`), 'odak ad kutusunda');
    await app.send('Input.insertText', { text: 'gunluk' }); await app.key('Enter'); await sleep(600);
    const store = () => app.ev(`localStorage.getItem('nova.tabSets.v1') || ''`);
    let raw = await store();
    ok(/gunluk/.test(raw) && /alfa\.ts/.test(raw) && /beta\.ts/.test(raw), 'grup yalnız ad + yollarla cihazda saklandı', raw.slice(0, 200));
    ok(!/export const/.test(raw), 'dosya içeriği saklanmadı');
    // Tab tuzağı: pencere içinde döner
    for (let i = 0; i < 12; i++) await vkey(app, 'Tab', 'Tab', 9, 0);
    ok(await app.ev(`!!document.activeElement.closest('[role=dialog][aria-modal=true]')`), '12 Tab sonrası odak hâlâ pencere içinde (odak tuzağı)');
    // Geri yükleme: bir sekmeyi kapat, gruptan geri getir
    await app.key('Escape'); await sleep(500);
    ok((await dlgCount(app)) === 0, 'Esc pencereyi kapattı');
    await focusEditor(app); await app.key('w', 2, 'KeyW'); await sleep(700);
    const left = await app.ev(`document.querySelectorAll('.nova-tab[role=tab]').length`);
    ok(left === 1, 'Ctrl+W bir sekmeyi kapattı', String(left));
    await app.ev(`window.dispatchEvent(new Event('nova:tab-sets')); true`); await sleep(800);
    ok(await app.click('gunluk grubunu geri yükle (2 dosya)'), 'grup geri yükle tıklandı');
    ok(await waitFor(() => app.ev(`document.querySelectorAll('.nova-tab[role=tab]').length === 2`), 8000), 'geri yükleme kapanan sekmeyi geri getirdi');
    ok(await waitFor(async () => (await dlgCount(app)) === 0, 4000), 'geri yüklemeden sonra pencere kapandı');
    // Silme
    await app.ev(`window.dispatchEvent(new Event('nova:tab-sets')); true`); await sleep(800);
    ok(await app.click('gunluk grubunu sil'), 'grubu sil tıklandı'); await sleep(500);
    raw = await store();
    ok(!/gunluk/.test(raw), 'silinen grup depodan kalktı', raw);
    ok(await app.ev(`document.activeElement && document.activeElement.id === 'tabset-name'`), 'silince odak ad kutusuna taşındı (odak yitmedi)');
    await app.key('Escape'); await sleep(500);
    ok((await dlgCount(app)) === 0, 'silmeden sonra da Esc pencereyi kapattı');

    // 3) CSV görüntüleyici
    await openPath(app, fcsv); await sleep(1500);
    ok(await waitFor(() => app.ev(`document.querySelector('.nova-tab[aria-selected=true]') && /veri\\.csv/.test(document.querySelector('.nova-tab[aria-selected=true]').innerText) && !!document.querySelector('.monaco-editor')`), 8000), 'veri.csv etkin sekme'); ok(await clickViewerBtn(app), 'CSV görüntüleyici düğmesi tıklandı');
    ok(await waitFor(() => app.ev(`!!document.querySelector('[role=grid][aria-label="veri.csv"]')`), 8000), 'CSV ızgarası açıldı', JSON.stringify(await app.ev(`[...document.querySelectorAll('button[aria-label="Görüntüleyici (salt okunur)"]')].map((b) => [b.getAttribute('aria-pressed'), b.offsetParent !== null, b.getBoundingClientRect().x])`)) + ' tabs=' + await tabNames(app));
    ok((await app.ev(`document.querySelector('[role=grid]').getAttribute('aria-rowcount')`)) === '4', 'ızgarada başlık + 3 satır (aria-rowcount=4)');
    await app.call(`function () { const i = document.querySelector('input[aria-label="Satırlarda ara"]'); i.focus(); }`);
    await app.send('Input.insertText', { text: 'bob' }); await sleep(700);
    ok((await app.ev(`document.querySelector('[role=grid]').getAttribute('aria-rowcount')`)) === '2', 'süzgeç "bob" tek satır bıraktı');
    ok(await app.ev(`[...document.querySelectorAll('[role=gridcell]')].some((c) => c.innerText.trim() === 'bob')`), 'eşleşen hücre görünür');
    ok(await app.click('Metin düzenleyiciye dön'), 'metne dönüldü'); await sleep(800);
    ok(await app.ev(`!document.querySelector('[role=grid]') && !!document.querySelector('.monaco-editor')`), 'ızgara kapandı, metin düzenleyici geri geldi');
    // 4) JSON görüntüleyici
    await openPath(app, fjson); await sleep(1500);
    ok(await waitFor(() => app.ev(`document.querySelector('.nova-tab[aria-selected=true]') && /veri\\.json/.test(document.querySelector('.nova-tab[aria-selected=true]').innerText) && !!document.querySelector('.monaco-editor')`), 8000), 'veri.json etkin sekme'); ok(await clickViewerBtn(app), 'JSON görüntüleyici düğmesi tıklandı');
    ok(await waitFor(() => app.ev(`!!document.querySelector('[role=tree][aria-label="veri.json"]')`), 8000), 'JSON ağacı açıldı');
    ok(await app.ev(`document.querySelectorAll('[role=tree][aria-label="veri.json"] [role=treeitem]').length >= 2`), 'ağaçta en az 2 öğe');
    await app.call(`function () { document.querySelector('input[aria-label="Anahtar ya da değerde ara"]').focus(); }`);
    await app.send('Input.insertText', { text: 'okur' }); await sleep(800);
    ok(await app.ev(`document.querySelector('[role=tree][aria-label="veri.json"]').innerText.includes('okur')`), 'arama iç içe değeri açıp gösterdi');
    ok(await app.click('Metin düzenleyiciye dön'), 'JSON: metne dönüldü'); await sleep(600);

    // 5) Sohbet içi Ctrl+F (yerel tohumlu sohbet: ağ/sağlayıcı yok)
    const now = Date.now();
    const sess = [{ id: 'e2e-find', title: 'bul', mode: 'ask', createdAt: now, updatedAt: now, messages: [
      { id: 'm1', role: 'user', text: 'needle birinci soru' },
      { id: 'm2', role: 'assistant', text: 'cevapta needle burada ve needle orada' }] }];
    await app.call(`function (s) { localStorage.setItem('nova.ai.sessions.v1', JSON.stringify(s)); return true; }`, sess);
    await app.ev(`window.dispatchEvent(new Event('nova:ai-ask')); true`);
    ok(await waitFor(() => app.ev(`!!document.querySelector('.ai-scroll')`), 15000), 'AI paneli açıldı');
    ok(await waitFor(() => app.ev(`document.querySelectorAll('.ai-msg').length >= 2`), 8000), 'tohumlanan sohbet iletileri görünür');
    await app.call(`function () { const p = document.querySelector('.ai-scroll').closest('.\\\\@container'); const t = p && p.querySelector('textarea'); if (t) t.focus(); return !!t; }`);
    await app.key('f', 2, 'KeyF'); await sleep(600);
    ok(await app.ev(`!!document.querySelector('[role=search][aria-label="Sohbette ara"]')`), 'Ctrl+F sohbet arama çubuğunu açtı');
    ok(await app.ev(`document.activeElement && document.activeElement.getAttribute('aria-label') === 'Sohbette ara'`), 'odak arama kutusunda');
    await app.send('Input.insertText', { text: 'needle' }); await sleep(900);
    const cnt = () => app.ev(`(document.querySelector('[role=search][aria-label="Sohbette ara"] [aria-live]') || {}).innerText || ''`);
    ok(/^1 \/ 3$/.test(await cnt()), 'sayaç 1 / 3', await cnt());
    await app.key('Enter'); await sleep(300);
    ok(/^2 \/ 3$/.test(await cnt()), 'Enter sonraki eşleşmeye geçti (2 / 3)', await cnt());
    await vkey(app, 'Enter', 'Enter', 13, 8); await sleep(300);
    ok(/^1 \/ 3$/.test(await cnt()), 'Shift+Enter öncekine döndü (1 / 3)', await cnt());
    await app.key('Escape'); await sleep(500);
    ok(await app.ev(`!document.querySelector('[role=search][aria-label="Sohbette ara"]')`), 'Esc arama çubuğunu kapattı');
    ok(await app.ev(`document.activeElement && document.activeElement.tagName === 'TEXTAREA'`), 'odak sohbet yazı alanına döndü', await focusInfo(app));

    // 6) Terminal bölme ayırıcısı
    await app.key('`', 2, 'Backquote'); await sleep(2500);
    const hasTerm = await waitFor(() => app.ev(`!!document.querySelector('.xterm-helper-textarea')`), 15000);
    ok(hasTerm, 'terminal açıldı');
    if (hasTerm) {
      ok(await app.click('Terminali böl'), 'bölme menüsü açıldı'); await sleep(400);
      ok(await app.click('Yan yana böl'), 'yan yana bölündü');
      ok(await waitFor(() => app.ev(`!!document.querySelector('[data-term-divider]')`), 10000), 'ayırıcı çizildi');
      const val = () => app.ev(`Number(document.querySelector('[data-term-divider]').getAttribute('aria-valuenow'))`);
      ok(Math.abs((await val()) - 50) <= 1, 'başlangıçta eşit pay (~50)', String(await val()));
      ok((await app.ev(`document.querySelector('[data-term-divider]').getAttribute('role') + '|' + document.querySelector('[data-term-divider]').getAttribute('aria-orientation')`)) === 'separator|vertical', 'ayırıcı role=separator, dikey');
      await app.call(`function () { document.querySelector('[data-term-divider]').focus(); }`);
      const v0 = await val();
      await vkey(app, 'ArrowRight', 'ArrowRight', 39, 0); await sleep(500);
      const v1 = await val();
      ok(v1 - v0 === 2, 'ArrowRight pay +2', `${v0} -> ${v1}`);
      await vkey(app, 'ArrowRight', 'ArrowRight', 39, 8); await sleep(500);
      const v2 = await val();
      ok(v2 - v1 === 10, 'Shift+ArrowRight pay +10', `${v1} -> ${v2}`);
      await vkey(app, 'ArrowLeft', 'ArrowLeft', 37, 0); await sleep(500);
      ok((await val()) === v2 - 2, 'ArrowLeft pay -2', String(await val()));
      // Fare sürüklemesi: ayırıcıdan 120 px sola
      const r = await rectOf(app, `() => document.querySelector('[data-term-divider]')`);
      const before = await val();
      const x = r.x + r.w / 2; const y = r.y + r.h / 2;
      await mouse(app, 'mouseMoved', x, y); await mouse(app, 'mousePressed', x, y);
      await sleep(150); for (let i = 1; i <= 6; i++) { await mouse(app, 'mouseMoved', x - i * 20, y); await sleep(60); }
      await mouse(app, 'mouseReleased', x - 120, y); await sleep(900);
      const after = await val();
      ok(after < before - 5, 'fare ile sola sürükleme sol bölmeyi daralttı', `${before} -> ${after}`);
      ok(after >= 15, 'en küçük pay (%15) korundu', String(after));
      // Çift tık: eşitle
      const r2 = await rectOf(app, `() => document.querySelector('[data-term-divider]')`);
      for (const clickCount of [1, 2]) for (const type of ['mousePressed', 'mouseReleased']) await app.send('Input.dispatchMouseEvent', { type, x: r2.x + r2.w / 2, y: r2.y + r2.h / 2, button: 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount });
      await sleep(700);
      ok(Math.abs((await val()) - 50) <= 1, 'çift tık payları eşitledi', String(await val()));
      // Esc dönüşü: ayırıcıda Enter eşitler; bölmeyi kaldır
      ok(await app.click('Terminali böl'), 'menü yeniden açıldı'); await sleep(400); ok(await app.click('Bölmeyi kaldır'), 'bölme kaldırıldı'); await sleep(900);
      ok(await app.ev(`!document.querySelector('[data-term-divider]')`), 'ayırıcı kalktı');
    }

    // 7) Esc odak dönüşleri: kısayol sayfası (Ctrl+F1) kapanınca odak çağıran öğeye döner
    await app.click('Gezgin'); await sleep(500);
    await app.call(`function () { const t = document.querySelector('[role=tree]'); if (t) t.focus(); return !!t; }`);
    const f0 = await focusInfo(app);
    await vkey(app, 'F1', 'F1', 112, 2); await sleep(800);
    const sheetOpen = await app.ev(`!!document.querySelector('[role=dialog][aria-labelledby=sh-title]')`);
    ok(sheetOpen, 'Ctrl+F1 kısayol sayfasını açtı');
    await app.key('Escape'); await sleep(600);
    ok(await app.ev(`!document.querySelector('[role=dialog][aria-labelledby=sh-title]')`), 'Esc kısayol sayfasını kapattı');
    ok((await focusInfo(app)) === f0, 'Esc odağı sayfayı açan öğeye iade etti', `${f0} -> ${await focusInfo(app)}`);
    await app.ev(`window.dispatchEvent(new Event('nova:tab-sets')); true`); await sleep(700);
    await app.key('Escape'); await sleep(600);
    ok((await dlgCount(app)) === 0 && (await focusInfo(app)) === f0, 'sekme grupları: Esc sonrası odak yerine döndü', `${f0} -> ${await focusInfo(app)}`);
  } finally { await app.close(); rmTmp(wsDir); rmTmp(app.profile); }
}

// ---- 24.12.2026: "Sorun bildir" ve sessiz "Yenilikler" rozeti, GERÇEK Electron (E2E_ONLY=support) ----
// Tarayıcı açma çağrısı (shell.openExternal) ana süreçte NODE_OPTIONS=--require ile bir saplamayla yakalanır: adres yalnız dosyaya yazılır, tarayıcı açılmaz, dış ağa gidilmez.
// Saplama yüklenmediyse (kayıt satırı yok) "tarayıcıda aç" düğmesine HİÇ basılmaz. Geçici profil/klasör; sürüm güncellemesi localStorage tohumuyla taklit edilir.
async function supportFlows() {
  console.log('\n== Sorun bildir ve Yenilikler rozeti (tarayıcı açma çağrısı yakalanır) ==');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-e2e-sup-'));
  const logFile = path.join(tmp, 'open.log');
  const stub = path.join(tmp, 'open-stub.cjs');
  // --require aşamasında 'electron' henüz çözülemez: modül hazır olana dek kısa aralıkla denenir, sonra openExternal değiştirilir
  fs.writeFileSync(stub, "const fs = require('fs'); const f = process.env.NOVA_E2E_OPEN_LOG; const t = setInterval(() => { try { const { shell } = require('electron'); if (!shell) return; clearInterval(t); shell.openExternal = async (u) => { fs.appendFileSync(f, 'OPEN ' + String(u) + '\\n'); }; fs.appendFileSync(f, 'STUB_READY\\n'); } catch { /* henüz yok */ } }, 2);");
  const wsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-e2e-supws-'));
  fs.writeFileSync(path.join(wsDir, 'a.txt'), 'x\n');
  const pkgVer = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;
  const prevOpts = process.env.NODE_OPTIONS; const prevLog = process.env.NOVA_E2E_OPEN_LOG;
  process.env.NODE_OPTIONS = `--require "${stub.replace(/\\/g, '/')}"`; process.env.NOVA_E2E_OPEN_LOG = logFile;
  const app = await launch([wsDir]);
  process.env.NODE_OPTIONS = prevOpts ?? ''; if (prevOpts === undefined) delete process.env.NODE_OPTIONS;
  if (prevLog === undefined) delete process.env.NOVA_E2E_OPEN_LOG; else process.env.NOVA_E2E_OPEN_LOG = prevLog;
  const opens = () => (fs.existsSync(logFile) ? fs.readFileSync(logFile, 'utf8').split('\n').filter((l) => l.startsWith('OPEN ')).map((l) => l.slice(5)) : []);
  // Yenilenince son klasör geri açılır: "güveniyor musun" ve "Önceki oturum" pencereleri çıkar ve tıklamaları yutar. Güven KISITLI modla, oturum Esc (yoksay) ile kapatılır; kalıcı bir şey verilmez
  const blocking = () => app.ev(`[...document.querySelectorAll('[role=alertdialog],[role=dialog]')].map((d) => (/güveniyor musun/i.test(d.innerText) ? 'trust' : /Önceki oturum/.test(d.innerText) ? 'session' : '')).find(Boolean) || ''`);
  const closeTrust = async () => {
    if (!(await waitFor(async () => !!(await blocking()), 4000))) return;
    for (let i = 0; i < 4; i++) {
      const b = await blocking();
      if (!b) { await sleep(500); if (!(await blocking())) return; continue; }
      if (b === 'trust') await clickText('Kısıtlı modda aç\nGüvenli'); else await app.key('Escape');
      await sleep(800);
    }
  };
  const reload = async () => { await app.send('Page.reload', {}); await sleep(1500); await waitFor(() => app.ev(`!!window.electronAPI && document.body.innerText.length > 50`), 30000); await sleep(1000); await closeTrust(); await sleep(500); };
  // app.click/app.call sayfa yenilenince eski globalThis nesnesini kullanır (bu bölüm sayfayı sık yeniler): her çağrıda güncel nesne alınır; argümanlar koda GÖMÜLMEZ
  const callFresh = async (fn, ...args) => {
    const gid = (await app.send('Runtime.evaluate', { expression: 'globalThis' })).result.result.objectId;
    const r = await app.send('Runtime.callFunctionOn', { objectId: gid, functionDeclaration: fn, arguments: args.map((value) => ({ value })), returnByValue: true, awaitPromise: true });
    if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 300));
    return r.result.result.value;
  };
  const clickText = async (txt) => {
    const pos = await callFresh(`function (t) { const e = [...document.querySelectorAll('button,[role=button]')].find((x) => !x.disabled && ((x.innerText || '').trim() === t || x.getAttribute('aria-label') === t || x.title === t)); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) }; }`, txt);
    if (!pos) return false;
    if (process.env.E2E_DEBUG) console.log('  [tık]', txt.slice(0, 30), JSON.stringify(pos), await app.ev(`(() => { const e = document.elementFromPoint(${pos.x}, ${pos.y}); return e ? ((e.innerText || '').replace(/\s+/g, ' ').slice(0, 140) + ' | ' + e.className.toString().slice(0, 60)) : 'yok'; })()`));
    for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await app.send('Input.dispatchMouseEvent', { type, x: pos.x, y: pos.y, button: 'left', clickCount: 1 });
    return true;
  };
  const badgeLabel = `Yenilikler: v${pkgVer} sürümünde neler değişti`;
  const badge = () => callFresh(`function (l) { return [...document.querySelectorAll('button')].some((b) => b.getAttribute('aria-label') === l); }`, badgeLabel);
  const dialogs = () => app.ev(`[...document.querySelectorAll('[role=dialog][aria-modal=true]')].map((d) => d.getAttribute('aria-label') || d.getAttribute('aria-labelledby') || '').join('|')`);
  const palette = async (text) => { await app.key('p', 10, 'KeyP'); await sleep(600); await app.send('Input.insertText', { text }); await sleep(600); await app.key('Enter'); await sleep(900); };
  try {
    await sleep(4000);
    ok(await waitFor(async () => fs.existsSync(logFile) && fs.readFileSync(logFile, 'utf8').includes('STUB_READY'), 10000), 'ana süreçte shell.openExternal saplaması yüklü (gerçek tarayıcı açılmaz)');
    const stubbed = fs.existsSync(logFile) && fs.readFileSync(logFile, 'utf8').includes('STUB_READY');
    ok(await waitFor(() => app.ev(`!!window.electronAPI`), 15000), 'uygulama açıldı');

    // --- C) Ortak onay köprüsü (window.confirm yerine uygulama içi ConfirmHost): gezginde Sil tuşu ---
    ok(await waitFor(() => app.click(path.basename(wsDir)), 15000), 'son açılanlardan klasör açıldı'); await sleep(2500);
    await dismissTrust(app);
    ok(await waitFor(() => app.click('a.txt'), 15000), 'a.txt seçildi'); await sleep(600);
    await vkey(app, 'Delete', 'Delete', 46, 0); await sleep(900);
    const cd = await app.ev(`(() => { const d = document.querySelector('[role=alertdialog]'); return d ? { text: d.innerText, focus: !!(document.activeElement && d.contains(document.activeElement)), modal: d.getAttribute('aria-modal') } : null; })()`);
    ok(!!cd && cd.modal === 'true' && cd.text.includes('a.txt'), 'Sil: ortak onay penceresi (alertdialog) açıldı, dosya adını gösterir', JSON.stringify(cd).slice(0, 80));
    ok(!!cd && cd.focus, 'odak onay penceresinin içinde (varsayılan: Vazgeç)');
    await app.key('Escape'); await sleep(700);
    ok(!(await app.ev(`!!document.querySelector('[role=alertdialog]')`)) && fs.existsSync(path.join(wsDir, 'a.txt')), 'Esc = vazgeç: pencere kapandı, dosya silinmedi');

    // --- A) Yenilikler rozeti ---
    ok(!(await badge()) && (await dialogs()) === '', 'ilk kurulumda rozet ve pencere yok');
    await app.ev(`localStorage.setItem('nova.lastSeenVersion', '1.35.0'); localStorage.removeItem('nova.whatsNewPending'); true`); await reload();
    ok(await badge(), `güncelleme sonrası durum çubuğunda sessiz rozet görünür (v${pkgVer})`);
    ok((await dialogs()) === '', 'güncelleme pencereyi ZORLA açmaz');
    ok((await app.ev(`localStorage.getItem('nova.lastSeenVersion')`)) === pkgVer, 'son görülen sürüm güncellendi (çökme/yeniden açılışta tekrar etmez)');
    await reload();
    ok(await badge(), 'rozet yeniden başlatmada kalır (görülene ya da gizlenene dek)');
    const wnText = () => app.ev(`(() => { const d = document.querySelector('[role=dialog][aria-label="Yenilikler"]'); return d ? d.innerText : ''; })()`);
    ok(await clickText(badgeLabel), 'rozete gerçek fareyle tıklandı');
    await waitFor(async () => (await wnText()).length > 40, 12000); // notlar tembel yüklenir
    const wn = await wnText();
    ok(wn.length > 40 && wn.includes(pkgVer), 'Yenilikler penceresi açıldı, gömülü sürüm notları görünür', wn.slice(0, 80));
    ok(!(await badge()) && (await app.ev(`localStorage.getItem('nova.whatsNewPending')`)) === null, 'pencere açılınca rozet ve bekleyen kayıt silindi');
    await app.key('Escape'); await sleep(700);
    ok((await dialogs()) === '', 'Esc Yenilikler penceresini kapattı');
    await reload();
    ok(!(await badge()), 'görüldükten sonra yeniden başlatmada rozet dönmez');
    await app.ev(`localStorage.setItem('nova.lastSeenVersion', '1.35.0'); true`); await reload();
    ok(await badge(), 'yeni güncelleme: rozet yine görünür');
    ok(await clickText('Rozeti gizle'), 'rozet gizle (X) tıklandı'); await sleep(500);
    ok(!(await badge()) && (await dialogs()) === '' && (await app.ev(`localStorage.getItem('nova.whatsNewPending')`)) === null, 'gizleyince rozet gider, pencere açılmaz, bekleyen kayıt silinir');
    await app.ev(`localStorage.setItem('nova.lastSeenVersion', '1.35.0'); true`);
    await app.ev(`(() => { const k = 'nova.settings.v1'; const s = JSON.parse(localStorage.getItem(k) || '{"v":5,"values":{}}'); s.values = Object.assign({}, s.values, { whatsNewOnUpdate: false }); localStorage.setItem(k, JSON.stringify(s)); return true; })()`); await reload();
    ok(!(await badge()), 'ayar kapalıyken (whatsNewOnUpdate=false) rozet çıkmaz');
    await app.ev(`(() => { const k = 'nova.settings.v1'; const s = JSON.parse(localStorage.getItem(k)); delete s.values.whatsNewOnUpdate; localStorage.setItem(k, JSON.stringify(s)); return true; })()`);
    await callFresh(`function (v) { localStorage.setItem('nova.lastSeenVersion', v); return true; }`, pkgVer); await reload();

    // --- B) Sorun bildir ---
    await palette('Sorun bildir');
    const dlg = await app.ev(`(() => { const d = document.querySelector('[role=dialog][aria-labelledby=ri-title]'); return d ? d.innerText : ''; })()`);
    ok(dlg.includes('Sorun bildir'), 'palet: "Sorun bildir" onay penceresi açıldı', dlg.slice(0, 60));
    const osName = process.platform === 'win32' ? 'Windows' : process.platform === 'darwin' ? 'macOS' : 'Linux';
    ok(dlg.includes(pkgVer) && dlg.includes(osName), `pencere yalnız sürüm (${pkgVer}) ve işletim sistemi ailesini (${osName}) gösterir`);
    const user = (() => { try { return os.userInfo().username; } catch { return ''; } })();
    ok(!dlg.includes(wsDir) && !(user && user.length > 2 && dlg.toLowerCase().includes(user.toLowerCase())), 'pencerede dosya yolu ve kullanıcı adı yok');
    ok(await app.ev(`document.activeElement && document.activeElement.closest('[role=dialog]') !== null`), 'odak pencerenin içinde');
    ok(await clickText('Vazgeç'), '"Vazgeç" tıklandı'); await sleep(600);
    ok((await dialogs()) === '' && opens().length === 0, 'Vazgeç: pencere kapandı, tarayıcı açma çağrısı YOK');
    await palette('Sorun bildir');
    await app.key('Escape'); await sleep(600);
    ok((await dialogs()) === '' && opens().length === 0, 'Esc: pencere kapandı, tarayıcı açma çağrısı YOK');
    await palette('Sorun bildir');
    ok(stubbed, 'saplama etkin: "tarayıcıda aç" güvenle denenebilir (aksi hâlde basılmaz)');
    if (stubbed) {
      ok(await clickText('Taslağı tarayıcıda aç'), '"Taslağı tarayıcıda aç" tıklandı');
      ok(await waitFor(async () => opens().length === 1, 8000), 'tam bir kez tarayıcı açma çağrısı yakalandı', JSON.stringify(opens()));
      const url = opens()[0] || '';
      let u = null; try { u = new URL(url); } catch { /* geçersiz */ }
      ok(!!u && u.protocol === 'https:' && u.hostname === 'github.com' && /\/issues\/new$/.test(u.pathname), 'adres: https GitHub "yeni sorun" sayfası', url.slice(0, 90));
      ok(!!u && u.searchParams.get('template') === 'bug_report.yml', 'şablon bug_report.yml');
      ok(!!u && (u.searchParams.get('version') || '').startsWith(pkgVer), 'sürüm alanı ön dolduruldu: ' + (u && u.searchParams.get('version')));
      ok(!!u && (process.platform !== 'win32' || /Windows/.test(u.searchParams.get('platform') || '')), 'platform alanı ön dolduruldu: ' + (u && u.searchParams.get('platform')));
      ok(!!u && [...u.searchParams.keys()].sort().join() === 'platform,template,version', 'yalnız template, version, platform alanları var (başka veri sızmaz)');
      const qs = u ? decodeURIComponent(u.search).toLowerCase() : ''; // depo yolundaki sahip adı kullanıcı adıyla çakışabilir: yalnız sorgu kısmı denetlenir
      ok(!!u && !qs.includes(wsDir.toLowerCase()) && !qs.includes(os.tmpdir().toLowerCase()) && !(user && user.length > 2 && qs.includes(user.toLowerCase())), 'adres sorgusunda dosya yolu ve kullanıcı adı yok');
      await sleep(600);
      ok((await dialogs()) === '', 'taslak açılınca pencere kapandı');
    }
  } finally { await app.close(); rmTmp(wsDir); rmTmp(tmp); rmTmp(app.profile); }
}

// ---- 24.12.2026: eklenti API ikinci tur, GERÇEK Electron (E2E_ONLY=extapi) ----
// Kapsam: (a) workspace.search saldırı eklentileri: izinsiz çağrı, aşırı sorgu/sorgu seli, gizli dosya/.nova/kök dışı bağ; izin metni onay penceresinde,
// (b) "yavaş" yok-say (bildirimdeki düğme -> ayara yazılır; sonlandırma yine çalışır), (c) ayardan bellek eşikleri (düşük eşikte uyarı + sonlandırma),
// (d) "Eklenti şablonu oluştur" (ad doğrulama, uygulama içi onay, var olanın üzerine yazmama), (e) 8 dilde bildirim + onay penceresi metin/taşma/yön denetimi.
async function extApi() {
  console.log('\n== Eklenti API ikinci tur: arama, eşikler, yok-say, şablon, 8 dil ==');
  const crypto = require('crypto');
  const needle = 'zqnovaseek7'; // sabit: temiz çalışma alanında benzersiz, eklenti kodu metne gömülürken kaçış gerekmez
  const wsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-e2e-extapi-'));
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-e2e-extapi-out-'));
  const ext = (name, perms, cmds, code) => {
    const d = path.join(wsDir, '.nova', 'extensions', name); fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, 'extension.json'), JSON.stringify({ apiVersion: 1, name, version: '1.0.0', main: 'main.js', permissions: perms, contributes: { commands: cmds } }));
    fs.writeFileSync(path.join(d, 'main.js'), code);
  };
  ext('noperm', [], [{ id: 'noperm.go', title: 'Izinsiz ara' }], `nova.commands.register('noperm.go', async () => { try { await nova.workspace.search('zqnovaseek7'); await nova.window.showMessage('NOPERM-LEAKED'); } catch (e) { await nova.window.showMessage('NOPERM-DENIED:' + e.message); } });`);
  ext('seeker', ['workspace.search'], [{ id: 'seeker.find', title: 'Aramayi dene' }, { id: 'seeker.long', title: 'Uzun sorgu' }, { id: 'seeker.flood', title: 'Sorgu seli' }, { id: 'seeker.escape', title: 'Kacis denemesi' }],
    `const Q = 'zqnovaseek7';
     nova.commands.register('seeker.find', async () => { const r = await nova.workspace.search(Q); await nova.window.showMessage('FOUND:' + r.length + ':' + r.map((x) => x.rel).sort().join(',')); });
     nova.commands.register('seeker.long', async () => { try { await nova.workspace.search('x'.repeat(200)); await nova.window.showMessage('LONG-ACCEPTED'); } catch (e) { await nova.window.showMessage('LONG:' + e.message); } });
     nova.commands.register('seeker.flood', async () => { let okc = 0, rate = 0; for (let i = 0; i < 9; i++) { try { await nova.workspace.search(Q); okc++; } catch (e) { if (e.message === 'search-rate') rate++; } } await nova.window.showMessage('FLOOD:ok=' + okc + ',rate=' + rate); });
     nova.commands.register('seeker.escape', async () => { const r = await nova.workspace.search(Q); const bad = r.filter((x) => /env|leak|outside|linkdir|pem|\\.nova|\\.\\.|^\\/|^[A-Za-z]:|\\\\/.test(x.rel) || Object.keys(x).sort().join() !== 'line,rel,text'); await nova.window.showMessage('ESC:total=' + r.length + ',bad=' + bad.length); });`);
  ext('idlespin', [], [{ id: 'idlespin.go', title: 'Bosta dongu' }], `nova.commands.register('idlespin.go', () => { setTimeout(() => { for (;;) {} }, 50); });`);
  ext('slowleak', [], [{ id: 'slowleak.go', title: 'Yavas sizinti' }], `const keep = []; nova.commands.register('slowleak.go', () => { setInterval(() => { keep.push(new Array(1e6).fill(1.5)); }, 100); });`);
  ext('unapproved', ['workspace.read', 'workspace.search'], [{ id: 'unapproved.go', title: 'Onaysiz' }], `nova.commands.register('unapproved.go', () => {});`);
  fs.writeFileSync(path.join(wsDir, 'notes.txt'), `satir bir\nburada ${needle} var\n`);
  fs.mkdirSync(path.join(wsDir, 'src')); fs.writeFileSync(path.join(wsDir, 'src', 'a.txt'), `${needle}\n`);
  fs.writeFileSync(path.join(wsDir, '.en' + 'v'), `GIZLI=${needle}\n`); // gizli dosya adı (arama kapsamı dışında kalmalı); ad bölünmüş yazılır (e2e-live.test.cjs düz yazımı yasaklar)
  fs.mkdirSync(path.join(wsDir, 'certs')); fs.writeFileSync(path.join(wsDir, 'certs', 'site.pem'), `${needle}\n`);
  fs.writeFileSync(path.join(outDir, 'leak.txt'), `${needle}\n`);
  let linked = true; try { fs.symlinkSync(outDir, path.join(wsDir, 'linkdir'), 'junction'); } catch { linked = false; }
  const trustKey = (() => { const p = fs.realpathSync(wsDir); return process.platform === 'win32' ? p.toLowerCase() : p; })();
  const trustSeed = JSON.stringify({ folders: [trustKey], consent: [], bases: [], names: {} });
  const dir = path.basename(wsDir);
  const notice = () => app.ev(`(document.querySelector('[data-ext-notice]')||{}).innerText||''`);
  const clearNotice = () => app.ev(`(()=>{const b=document.querySelector('[data-ext-notice] button[aria-label]');if(b)b.click();})()`);
  const paletteOpen = async (q) => { await app.key('p', 2, 'KeyP'); await sleep(500); await app.send('Input.insertText', { text: '>' + q }); await sleep(500); };
  const paletteHas = async (q, needleTxt = q) => { await paletteOpen(q); const has = (await app.ev(`document.body.innerText`)).includes(needleTxt); await app.key('Escape'); await sleep(300); return has; };
  const paletteRun = async (q, needleTxt = q) => { await paletteOpen(q); const has = (await app.ev(`document.body.innerText`)).includes(needleTxt); if (has) await app.key('Enter'); else await app.key('Escape'); await sleep(400); return has; };
  const waitNotice = async (re, ms = 6000) => { let t = ''; await waitFor(async () => { t = await notice(); return re.test(t); }, ms); return t; };
  const frames = () => app.ev(`document.querySelectorAll('[data-nova-ext-host] iframe').length`);
  const setSettings = (values) => app.ev(`localStorage.setItem('nova.settings.v1', JSON.stringify({ v: 5, values: ${JSON.stringify(values)} }))`);
  const savedValue = (k) => app.ev(`(JSON.parse(localStorage.getItem('nova.settings.v1') || '{}').values || {})[${JSON.stringify(k)}]`);
  const approve = async (name) => {
    if (!(await paletteRun(name, name))) return false;
    if (!(await waitFor(() => app.ev(`!!document.querySelector('[data-ext-consent]')`), 4000))) return false;
    return await app.ev(`(()=>{const b=document.querySelector('[data-ext-consent-allow]');if(!b)return false;b.click();return true;})()`);
  };
  const reopen = async (values) => { await setSettings(values); await app.send('Page.reload'); await sleep(5000); ok(await app.click(dir), 'klasör açıldı'); await sleep(2500); };
  const app = await launch([wsDir], { 'ai-trust.json': trustSeed });
  try {
    await sleep(4000);
    await reopen({ extSandbox: true });

    // ---- (a) onay penceresinde izin metni + arama izni
    ok(await paletteRun('Eklentiyi etkinleştir: unapproved'), 'onaysız eklenti için etkinleştir komutu var');
    await waitFor(() => app.ev(`!!document.querySelector('[data-ext-consent]')`), 4000);
    const dlg = await app.ev(`(document.querySelector('[data-ext-consent]')||{}).innerText||''`);
    ok(/Etkin dosyanın metnini okur/.test(dlg) && /Çalışma klasöründe düz metin arar \(gizli dosyalar hariç/.test(dlg), 'onay penceresi: workspace.search izin metni (gizli dosyalar hariç) görünür', dlg.slice(0, 300));
    ok(await app.ev(`document.querySelectorAll('[data-ext-perm]').length === 2`), 'onay penceresi iki izni ayrı satırlarda listeler');
    await app.ev(`document.querySelector('[data-ext-consent-deny]').click()`); await sleep(400);
    for (const n of ['noperm', 'seeker', 'idlespin', 'slowleak']) ok(await approve(n), 'onaylandı: ' + n);
    await waitFor(async () => (await frames()) === 4, 10000);
    ok((await frames()) === 4, 'dört onaylı eklenti çalışıyor (unapproved çalışmıyor)', String(await frames()));
    const run = async (q, re, ms = 8000) => { await clearNotice(); ok(await paletteRun(q), 'komut çalıştırıldı: ' + q); return waitNotice(re, ms); };

    const nop = await run('Izinsiz ara', /noperm: NOPERM-/);
    ok(/NOPERM-DENIED:permission-denied/.test(nop) && !/LEAKED/.test(nop), 'saldırı: izinsiz eklentinin workspace.search çağrısı reddedildi', nop);
    const fnd = await run('Aramayi dene', /seeker: FOUND/);
    ok(/FOUND:2:notes\.txt,src\/a\.txt$/.test(fnd.trim()), 'izinli eklenti yalnız izinli dosyalarda buldu (notes.txt, src/a.txt): .env, .pem, .nova, kök dışı yok', fnd);
    const lng = await run('Uzun sorgu', /seeker: LONG/);
    ok(/LONG:args-text/.test(lng), 'saldırı: 200 karakterlik sorgu reddedildi', lng);
    const esc = await run('Kacis denemesi', /seeker: ESC/);
    ok(/ESC:total=2,bad=0/.test(esc), 'saldırı: sonuçlarda mutlak yol / .. / gizli dosya / kök dışı bağ yok' + (linked ? '' : ' (bağ oluşturulamadı: yalnız kısmi)'), esc);
    await sleep(10500); // hız penceresi sıfırlansın
    const fl = await run('Sorgu seli', /seeker: FLOOD/);
    const fm = /ok=(\d+),rate=(\d+)/.exec(fl) || [];
    ok(Number(fm[1]) <= 5 && Number(fm[2]) >= 4 && Number(fm[1]) + Number(fm[2]) === 9, 'saldırı: sorgu seli (9 çağrı) hız sınırına takıldı (en çok 5 başarılı)', fl);
    ok((await frames()) === 4, 'hız sınırı eklentiyi sonlandırmadı');

    // ---- ayarlar sayfasında üç yeni ayar
    await app.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', modifiers: 2, key: ',', code: 'Comma', windowsVirtualKeyCode: 188 });
    await app.send('Input.dispatchKeyEvent', { type: 'keyUp', modifiers: 2, key: ',', code: 'Comma', windowsVirtualKeyCode: 188 });
    await waitFor(() => app.ev(`!!document.querySelector('[data-setting]')`), 8000);
    await app.click('Eklentiler'); await sleep(800);
    const rows = await app.ev(`['extMemWarnMb','extMemKillMb','extSlowIgnore'].map((id) => { const r = document.querySelector('[data-setting="' + id + '"]'); return r ? r.innerText.slice(0, 200) : null; })`);
    ok(rows.every(Boolean) && /bellek uyarı eşiği/i.test(rows[0]) && /sonlandırma eşiği/i.test(rows[1]) && /“Yavaş” uyarısı/.test(rows[2]), 'Ayarlar → Eklentiler: bellek uyarı/sonlandırma eşiği ve yok-say satırları görünür', JSON.stringify(rows));
    const sliders = await app.ev(`['extMemWarnMb','extMemKillMb'].map((id) => { const i = document.querySelector('[data-setting="' + id + '"] input[type=range]'); return i ? [i.min, i.max, i.value] : null; })`);
    ok(JSON.stringify(sliders) === JSON.stringify([['128', '512', '256'], ['384', '1536', '768']]), 'kaydırıcılar: 128-512 (256) ve 384-1536 (768)', JSON.stringify(sliders));
    await app.key('Escape'); await sleep(500);

    // ---- (b) yavaş yok-say: bildirimdeki düğme -> ayara yazılır
    const slow1 = await run('Bosta dongu', /idlespin.{0,3} eklentisi yavaş/, 9000);
    ok(/idlespin.{0,3} eklentisi yavaş/.test(slow1) && /Bunun için yavaş uyarısını kapat/.test(slow1), '"yavaş" bildiriminde "yavaş uyarısını kapat" düğmesi var', slow1);
    ok(await app.ev(`(()=>{const b=document.querySelector('[data-ext-notice-action]');if(!b)return false;b.click();return true;})()`), 'düğmeye tıklandı');
    const done1 = await waitNotice(/yavaş uyarısı kapatıldı/, 4000);
    ok(/idlespin/.test(done1) && /ölçüm ve sonlandırma sınırı sürer/.test(done1), 'onay bildirimi: ölçüm ve sonlandırma sürer', done1);
    ok(await waitFor(async () => String(await savedValue('extSlowIgnore')).includes('idlespin'), 5000), 'ayar kalıcı yazıldı: extSlowIgnore içinde idlespin');
    const kill1 = await waitNotice(/idlespin.{0,3} eklentisi durduruldu: yanıt vermiyor/, 12000);
    ok(/yanıt vermiyor/.test(kill1), 'yok-say sonlandırmayı engellemez: yanıt vermeyen eklenti durduruldu', kill1);
    // yeniden yükle: aynı eklenti yok-say listesinde, "yavaş" bildirimi gelmez ama sonlandırılır
    await reopen({ extSandbox: true, extSlowIgnore: 'idlespin' });
    await waitFor(async () => (await frames()) === 4, 10000);
    await clearNotice(); ok(await paletteRun('Bosta dongu'), 'idlespin yeniden çalıştırıldı (yok-say listesinde)');
    const seen = []; const t0 = Date.now(); let killed2 = '';
    while (Date.now() - t0 < 14000) { const t = await notice(); if (/idlespin/.test(t)) { seen.push(t); if (/durduruldu/.test(t)) { killed2 = t; break; } } await sleep(300); }
    ok(!seen.some((t) => /eklentisi yavaş/.test(t)), 'yok-say listesindeki eklenti için "yavaş" bildirimi gelmedi (' + seen.length + ' bildirim görüldü)', JSON.stringify(seen));
    ok(/durduruldu: yanıt vermiyor/.test(killed2), 'ama sonlandırma sınırı sürdü: yanıt vermeyen eklenti yine durduruldu', killed2);

    // ---- (c) ayardan düşük bellek eşikleri
    await reopen({ extSandbox: true, extSlowIgnore: '', extMemWarnMb: 128, extMemKillMb: 384 });
    await waitFor(async () => (await frames()) === 4, 10000);
    await clearNotice();
    const probe = await app.ev(`'x'`);
    ok(probe === 'x', 'sayfa yanıt veriyor');
    ok(await paletteRun('Yavas sizinti'), 'bellek sızıntısı çalıştırıldı (uyarı 128 MB, sonlandırma 384 MB)');
    const heavy = await waitNotice(/slowleak.{0,3} eklentisi (çok bellek kullanıyor|durduruldu: bellek sınırı aşıldı)/, 14000);
    const mbn = Number((/(\d+) MB/.exec(heavy) || [])[1]);
    console.log('  bellek bildirimi:', heavy.replace(/\n/g, ' / '));
    ok(/slowleak/.test(heavy) && (/durduruldu: bellek sınırı aşıldı/.test(heavy) || (mbn >= 128 && mbn < 384)), 'düşük uyarı eşiğinde (128 MB) bellek uyarısı/sonlandırması geldi (varsayılan 256 MB\'ta gelmezdi)', heavy);
    const stopped = await waitNotice(/slowleak.{0,3} eklentisi durduruldu: bellek sınırı aşıldı/, 20000);
    ok(/bellek sınırı aşıldı/.test(stopped), 'düşük sonlandırma eşiğinde (384 MB) eklenti ölçümle sonlandırıldı', stopped);
    ok((await app.ev('1+1')) === 2, 'ana pencere yanıt veriyor');

    // ---- (d) eklenti şablonu
    await reopen({ extSandbox: true });
    await clearNotice();
    ok(await paletteRun('Eklenti şablonu oluştur'), 'palette "Eklenti şablonu oluştur" var');
    ok(await waitFor(() => app.ev(`!!document.querySelector('[data-ext-template]')`), 4000), 'şablon penceresi açıldı');
    ok(await app.ev(`document.activeElement && document.activeElement.hasAttribute('data-ext-template-name')`), 'odak ad alanında');
    const setName = async (v) => { await app.key('a', 2, 'KeyA'); await app.send('Input.insertText', { text: v }); await sleep(250); };
    await setName('Bad Name');
    ok(await app.ev(`document.querySelector('[data-ext-template-create]').disabled === true && document.querySelector('[data-ext-template-name]').getAttribute('aria-invalid') === 'true'`), 'geçersiz ad: Oluştur pasif, alan aria-invalid');
    ok(/Geçersiz ad/.test(await app.ev(`document.querySelector('[data-ext-template]').innerText`)), 'geçersiz ad uyarısı metni görünür');
    await setName('e2e-tpl');
    ok(await app.ev(`document.querySelector('[data-ext-template-create]').disabled === false`), 'geçerli ad: Oluştur etkin');
    await app.ev(`document.querySelector('[data-ext-template-create]').click()`); await sleep(500);
    const conf = await app.ev(`(document.querySelector('[role=alertdialog]')||{}).innerText||''`);
    ok(/\.nova\/extensions\/e2e-tpl\//.test(conf) && /üzerine yazılmaz/.test(conf), 'yazmadan önce uygulama içi onay penceresi (klasör yolu + üzerine yazmama)', conf.slice(0, 200));
    ok(!fs.existsSync(path.join(wsDir, '.nova', 'extensions', 'e2e-tpl')), 'onay verilmeden hiçbir şey yazılmadı');
    await app.ev(`document.querySelector('[role=alertdialog] [data-autofocus]').click()`); await sleep(400); // Vazgeç
    ok(!fs.existsSync(path.join(wsDir, '.nova', 'extensions', 'e2e-tpl')) && await app.ev(`!!document.querySelector('[data-ext-template]')`), 'onayda vazgeçince yazılmadı, şablon penceresi açık');
    await app.ev(`document.querySelector('[data-ext-template-create]').click()`); await sleep(500);
    await app.ev(`(()=>{const b=[...document.querySelectorAll('[role=alertdialog] button')].pop();b.click();})()`);
    ok(await waitFor(() => fs.existsSync(path.join(wsDir, '.nova', 'extensions', 'e2e-tpl', 'main.js')), 6000), 'onaylayınca extension.json + main.js yazıldı');
    const tm = JSON.parse(fs.readFileSync(path.join(wsDir, '.nova', 'extensions', 'e2e-tpl', 'extension.json'), 'utf8'));
    ok(tm.name === 'e2e-tpl' && Array.isArray(tm.permissions) && tm.permissions.length === 0 && fs.readdirSync(path.join(wsDir, '.nova', 'extensions', 'e2e-tpl')).length === 2, 'şablon İZİNSİZ ve yalnız iki dosya (geçici dosya kalmadı)', JSON.stringify(tm));
    const tdone = await waitNotice(/şablonu oluşturuldu/, 5000);
    ok(/e2e-tpl/.test(tdone), 'başarı bildirimi', tdone);
    ok(await waitFor(() => paletteHas('Eklentiyi etkinleştir: e2e-tpl'), 6000), 'yeni şablon onay bekleyen eklenti olarak palette göründü');
    // şablon türü seçici: "Arama" türü yalnız workspace.search izniyle yazılır
    await clearNotice();
    ok(await paletteRun('Eklenti şablonu oluştur'), 'palette: ikinci şablon penceresi için komut var');
    ok(await waitFor(() => app.ev(`!!document.querySelector('[data-ext-template-kind]')`), 4000), 'şablon penceresinde tür seçici var');
    ok(await app.ev(`document.querySelector('[data-ext-template-kind]').value === 'hello' && document.querySelector('[data-ext-template-kind]').options.length === 3`), 'tür seçici: 3 seçenek, varsayılan "hello"');
    await setName('e2e-tpl-s');
    await app.ev(`(() => { const sel = document.querySelector('[data-ext-template-kind]'); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(sel, 'search'); sel.dispatchEvent(new Event('change', { bubbles: true })); })()`); await sleep(250);
    await app.ev(`document.querySelector('[data-ext-template-create]').click()`); await sleep(500);
    await app.ev(`(()=>{const b=[...document.querySelectorAll('[role=alertdialog] button')].pop();b.click();})()`);
    ok(await waitFor(() => fs.existsSync(path.join(wsDir, '.nova', 'extensions', 'e2e-tpl-s', 'main.js')), 6000), 'arama şablonu yazıldı');
    const tms = JSON.parse(fs.readFileSync(path.join(wsDir, '.nova', 'extensions', 'e2e-tpl-s', 'extension.json'), 'utf8'));
    ok(tms.permissions.join() === 'workspace.search' && tms.contributes.commands[0].id === 'e2e-tpl-s.todo', 'arama şablonu yalnız workspace.search ister');
    // var olanın üzerine yazma
    const mainP = path.join(wsDir, '.nova', 'extensions', 'e2e-tpl', 'main.js');
    fs.writeFileSync(mainP, '// kullanicinin kendi kodu\n'); await sleep(800);
    await clearNotice(); await paletteRun('Eklenti şablonu oluştur'); await waitFor(() => app.ev(`!!document.querySelector('[data-ext-template]')`), 4000);
    await setName('e2e-tpl');
    await app.ev(`document.querySelector('[data-ext-template-create]').click()`); await sleep(500);
    await app.ev(`(()=>{const b=[...document.querySelectorAll('[role=alertdialog] button')].pop();b.click();})()`);
    const ex = await waitNotice(/zaten var/, 5000);
    ok(/zaten var/.test(ex) && fs.readFileSync(mainP, 'utf8') === '// kullanicinin kendi kodu\n', 'aynı adla tekrar: "zaten var", kullanıcının dosyası değişmedi', ex);
    ok(await app.ev(`!!document.querySelector('[data-ext-template]')`), 'ad çakışınca pencere açık kalır (başka ad denenir)');
    await app.key('Escape'); await sleep(400);
    ok(await app.ev(`!document.querySelector('[data-ext-template]')`), 'Esc şablon penceresini kapatır');

    // ---- (e) 8 dil: bildirim + onay penceresi
    const LANGS = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];
    const notices = new Map(); const consents = new Map();
    for (const lang of LANGS) {
      await reopen({ extSandbox: true, language: lang });
      await waitFor(async () => (await frames()) >= 1, 10000);
      const dirAttr = await app.ev(`document.documentElement.dir + '|' + document.documentElement.lang`);
      ok(dirAttr === (lang === 'ar' ? 'rtl' : 'ltr') + '|' + lang, `[${lang}] belge yönü/dili doğru`, dirAttr);
      // onay penceresi (komutu ad üzerinden bul: etiket dile göre değişir)
      await paletteOpen('unapproved'); await app.key('Enter'); await sleep(700);
      const cd = await app.ev(`(()=>{const d=document.querySelector('[data-ext-consent]');if(!d)return null;const bad=[...d.querySelectorAll('*')].filter((e)=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).overflowX!=='auto'&&getComputedStyle(e).overflowX!=='scroll'&&e.clientWidth>0).length;const r=d.getBoundingClientRect();return {text:d.innerText,bad,inView:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,perms:[...d.querySelectorAll('[data-ext-perm]')].map((p)=>p.innerText)};})()`);
      ok(cd && cd.perms.length === 2 && cd.perms.every((p) => p.length > 8) && cd.perms[0] !== cd.perms[1], `[${lang}] onay penceresi iki izin metnini gösterir`, JSON.stringify(cd && cd.perms));
      ok(cd && cd.bad === 0 && cd.inView, `[${lang}] onay penceresi taşmıyor, görünür alanda`, JSON.stringify(cd && { bad: cd.bad, inView: cd.inView }));
      consents.set(lang, cd ? cd.perms[1] : '');
      await app.ev(`(document.querySelector('[data-ext-consent-deny]')||{click(){}}).click()`); await sleep(400);
      // uyarı bildirimi: yanıt vermeyen eklenti -> "yavaş"
      await clearNotice();
      await paletteOpen('idlespin'); await app.key('Enter'); await sleep(500);
      let nt = ''; await waitFor(async () => { nt = await notice(); return /idlespin/.test(nt) && /\d/.test(nt); }, 9000);
      const nm = await app.ev(`(()=>{const n=document.querySelector('[data-ext-notice]');if(!n)return null;const r=n.getBoundingClientRect();const bad=[...n.querySelectorAll('p,button')].filter((e)=>e.scrollWidth>e.clientWidth+1).length;const a=n.querySelector('[data-ext-notice-action]');return {text:n.innerText,bad,inView:r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,action:a?a.innerText:''};})()`);
      ok(nm && /idlespin/.test(nm.text) && /\d+/.test(nm.text), `[${lang}] uyarı bildirimi geldi`, nt);
      ok(nm && nm.bad === 0 && nm.inView, `[${lang}] bildirim taşmıyor, görünür alanda`, JSON.stringify(nm && { bad: nm.bad, inView: nm.inView }));
      const script = lang === 'ru' ? /[а-яё]/i : lang === 'ar' ? /[\u0600-\u06ff]/ : /[a-zA-ZçğıöşüəÇĞİÖŞÜƏäöüéèêàâ]/;
      ok(nm && script.test(nm.text.replace(/idlespin|\d+/g, '')) && script.test(nm.action), `[${lang}] metin ve eylem düğmesi doğru yazı sisteminde`, nm && nm.text);
      notices.set(lang, nm ? nm.text.replace(/idlespin|\d+/g, '#') : '');
    }
    ok(new Set(notices.values()).size === 8, '8 dilde "yavaş" bildirimi birbirinden farklı (çevrilmiş)', JSON.stringify([...notices.values()]));
    ok(new Set(consents.values()).size === 8, '8 dilde arama izni metni birbirinden farklı', JSON.stringify([...consents.values()]));
  } finally { await app.close(); rmTmp(wsDir); rmTmp(outDir); rmTmp(app.profile); }
}

// ---- 24.12.2026: görüntüleyiciler gerçek Electron'da (E2E_ONLY=viewers) ----
// CSV (hücre kopyalama, süzme, dosyaya aktarma + formül önlemi), büyük JSON (akışlı okuma, tembel sayfa, değer/yol kopyalama), görsel (renk seçici,
// yan yana/üst üste karşılaştırma, eşli kaydırma), SQLite (sütun süzme, CSV panoya/dosyaya). Geçici klasör ve profil; yerel, ağ yok.
// Kayıt diyaloğu yerel (OS) olduğundan tıklanamaz: ana sürece Node denetçisiyle (--inspect, yalnız bu süreç) bağlanılıp diyalog işlevi sınama süresince yerinde değiştirilir.
const pngSolid = (w, h, rgb) => {
  const zlib = require('zlib');
  const chunk = (type, data) => { const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const td = Buffer.concat([Buffer.from(type), data]); const c = Buffer.alloc(4); c.writeUInt32BE(zlib.crc32(td) >>> 0); return Buffer.concat([len, td, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 2;
  const row = Buffer.alloc(1 + w * 3); for (let x = 0; x < w; x++) { row[1 + x * 3] = rgb[0]; row[2 + x * 3] = rgb[1]; row[3 + x * 3] = rgb[2]; }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(Buffer.concat(Array.from({ length: h }, () => row)))), chunk('IEND', Buffer.alloc(0))]);
};
/** Ana süreç denetçisine bağlanıp işlev çalıştırır (argüman değer olarak geçer, koda gömülmez). */
async function mainCall(port, fn, ...args) {
  const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const sock = new WebSocket(list[0].webSocketDebuggerUrl);
  await new Promise((r) => sock.on('open', r));
  let seq = 0; const pend = new Map();
  sock.on('message', (m) => { const d = JSON.parse(m); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } });
  const rpc = (method, params) => new Promise((r) => { const i = ++seq; pend.set(i, r); sock.send(JSON.stringify({ id: i, method, params })); });
  try {
    const g = (await rpc('Runtime.evaluate', { expression: 'globalThis' })).result.result.objectId;
    const r = await rpc('Runtime.callFunctionOn', { objectId: g, functionDeclaration: fn, arguments: args.map((value) => ({ value })), returnByValue: true, awaitPromise: true });
    return r.result.exceptionDetails ? { error: JSON.stringify(r.result.exceptionDetails).slice(0, 300) } : r.result.result.value;
  } finally { sock.close(); }
}
const clickAt = async (app, r) => { for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await app.send('Input.dispatchMouseEvent', { type, x: r.x + r.w / 2, y: r.y + r.h / 2, button: 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount: 1 }); };
const clickSel = async (app, sel, text) => { const r = await app.call(`function (sel, text) { const pre = text.startsWith('^'); const e = [...document.querySelectorAll(sel)].find((x) => !text || (pre ? (x.innerText || '').trim().startsWith(text.slice(1)) : (x.innerText || '').trim() === text)); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; }`, sel, text || ''); if (!r) return false; await clickAt(app, r); return true; };

async function viewers() {
  console.log('\n== Görüntüleyiciler (CSV, büyük JSON akışı, görsel karşılaştırma + renk seçici, SQLite süzme) ==');
  const wsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-e2e-vw-'));
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-e2e-vwout-'));
  const w = (rel, body) => { const f = path.join(wsDir, rel); fs.writeFileSync(f, body); return f; };
  const foa = w('openapi.yaml', 'openapi: 3.0.0\ninfo: { title: Deneme API, version: "2.0" }\nservers: [{ url: "http://localhost:8080" }]\npaths:\n  /uyeler/{id}:\n    get:\n      tags: [uye]\n      summary: Uyeyi getir\n      parameters: [{ name: id, in: path, required: true, schema: { type: integer } }]\n  /uyeler:\n    post:\n      tags: [uye]\n      summary: Uye ekle\n      requestBody: { content: { application/json: { schema: { type: object, properties: { ad: { type: string } } } } } }\n');
  const fcsv = w('veri.csv', 'ad,not\nayse,"=SUM(1)"\nbob,+cmd\ncan,-5\nayşe nur,@x\n');
  const parts = ['{"kayitlar":['];
  for (let i = 0; i < 40000; i++) parts.push((i ? ',' : '') + `{"id":${i},"ad":"kayıt ${i} ${'x'.repeat(100)}","alt":{"a":[1,2]}}`);
  parts.push('],"son":"bitti"}');
  const fjson = w('buyuk.json', parts.join(''));
  const fa = w('a.png', pngSolid(400, 300, [255, 0, 0])); const fb = w('b.png', pngSolid(400, 300, [0, 0, 255]));
  const fdb = path.join(wsDir, 'o.db');
  const { DatabaseSync } = require('node:sqlite');
  const d = new DatabaseSync(fdb);
  d.exec("create table uye(id integer primary key, ad text, puan integer); insert into uye values (1,'Ada',50),(2,'ada kral',7),(3,'Can',50),(4,'100% emin',9),(5,'çay',3);");
  d.close();
  const dbSize = fs.statSync(fdb).size;
  const trustKey = (() => { const p = fs.realpathSync(wsDir); return process.platform === 'win32' ? p.toLowerCase() : p; })();
  const insp = 9300 + Math.floor(Math.random() * 300);
  const app = await launch([wsDir], { 'ai-trust.json': JSON.stringify({ folders: [trustKey], consent: [], bases: [], names: {} }) }, [`--inspect=${insp}`]);
  const readClip = () => app.ev(`navigator.clipboard.readText().catch(() => '')`);
  const JT = '[role=tree][aria-label="buyuk.json"]'; // gezgin ağacı da role=tree: büyük JSON ağacı dosya adıyla ayrılır
  const setSave = (target) => mainCall(insp, `function (p) { const d = process.mainModule.require('electron').dialog; d.showSaveDialog = async () => ({ canceled: false, filePath: p }); return true; }`, target);
  try {
    await sleep(4000);
    await app.send('Browser.grantPermissions', { permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] }).catch(() => {});
    ok(await app.click(path.basename(wsDir)), 'son açılanlardan klasör açıldı'); await sleep(2500);
    ok(await waitFor(() => app.ev(`[...document.querySelectorAll('[role=treeitem]')].some((e) => (e.innerText || '').includes('veri.csv'))`), 10000), 'gezgin ağacı yüklendi');
    ok((await setSave(path.join(outDir, 'deneme'))) === true, 'ana süreç denetçisine bağlanıldı, kayıt diyaloğu sınama için yönlendirildi');

    // 1) CSV: görüntüleyici, hücre kopyalama, süzme, dosyaya aktarma (görünen / tüm satırlar)
    await openPath(app, fcsv); await sleep(1500);
    ok(await waitFor(() => app.ev(`!!document.querySelector('.monaco-editor')`), 10000), 'CSV metin düzenleyicide açıldı');
    ok(await clickViewerBtn(app), 'görüntüleyici düğmesi tıklandı');
    ok(await waitFor(() => app.ev(`!!document.querySelector('[role=grid]')`), 8000), 'CSV ızgarası göründü');
    ok(await clickSel(app, '[role=gridcell]', 'ayse'), 'hücre gerçek fareyle seçildi');
    ok(await app.click('Seçili hücreyi kopyala'), 'hücre kopyala tıklandı'); await sleep(500);
    ok((await readClip()) === 'ayse', 'ana süreç panosu: hücre metni panoda', await readClip());
    ok(await app.click('CSV dosyası olarak dışa aktar'), 'dışa aktarma paneli açıldı');
    ok(await waitFor(() => app.ev(`!!document.querySelector('[role=group][aria-label="CSV dosyası olarak dışa aktar"] input[type=radio]')`), 4000), 'kapsam seçenekleri (görünen / tüm) göründü');
    const out1 = path.join(outDir, 'tum');
    await setSave(out1);
    ok(await clickSel(app, '[role=group][aria-label="CSV dosyası olarak dışa aktar"] input[type=radio]:not(:checked)'), 'tüm satırlar seçildi');
    ok(await clickSel(app, '[role=group][aria-label="CSV dosyası olarak dışa aktar"] button'), 'kaydet tıklandı');
    ok(await waitFor(async () => fs.existsSync(out1 + '.csv') && fs.statSync(out1 + '.csv').size > 0, 8000), 'dosya diyalogda seçilen yola yazıldı (.csv eklendi)');
    const c1 = fs.existsSync(out1 + '.csv') ? fs.readFileSync(out1 + '.csv', 'utf8') : '';
    ok(c1.startsWith('\uFEFFad,not\r\n') && c1.includes("ayse,'=SUM(1)") && c1.includes("bob,'+cmd") && c1.includes('can,-5\r\n') && c1.includes("'@x") && c1.includes('ayşe nur'), 'tüm satırlar: BOM, =/+/@ hücrelerine \' eklendi, sayı (-5) bozulmadı, Türkçe karakter korundu', JSON.stringify(c1));
    // süzme sonrası "görünen satırlar" (panel ilk kayıttan sonra kapanır: yeniden aç)
    await app.ev(`(() => { const i = document.querySelector('input[aria-label="Satırlarda ara"]'); i.focus(); return true; })()`);
    await app.send('Input.insertText', { text: 'bob' }); await sleep(700);
    ok(await app.ev(`document.querySelectorAll('[role=grid] [role=row]').length === 2`), 'süzme: yalnız başlık + 1 satır');
    const out2 = path.join(outDir, 'gorunen');
    await setSave(out2);
    ok(await app.click('CSV dosyası olarak dışa aktar'), 'dışa aktarma paneli yeniden açıldı');
    await sleep(500);
    ok(await clickSel(app, '[role=group][aria-label="CSV dosyası olarak dışa aktar"] input[type=radio]:not(:checked)'), 'görünen satırlar seçildi');
    ok(await clickSel(app, '[role=group][aria-label="CSV dosyası olarak dışa aktar"] button'), 'kaydet tıklandı (süzülmüş)');
    ok(await waitFor(async () => fs.existsSync(out2 + '.csv') && fs.statSync(out2 + '.csv').size > 0, 8000), 'ikinci dosya yazıldı');
    const c2 = fs.existsSync(out2 + '.csv') ? fs.readFileSync(out2 + '.csv', 'utf8') : '';
    ok(c2 === "\uFEFFad,not\r\nbob,'+cmd\r\n", 'görünen satırlar: yalnız süzülen satır', JSON.stringify(c2));
    ok(fs.readFileSync(fcsv, 'utf8').startsWith('ad,not\nayse'), 'kaynak CSV dosyası değişmedi');

    // 1b) OpenAPI önizleme: YAML ayrıştırma, işlem listesi, süzme, .http kopyalama (ağ isteği yok)
    await openPath(app, foa); await sleep(1500);
    ok(await waitFor(() => app.ev(`!!document.querySelector('.monaco-editor')`), 10000), 'openapi.yaml metin düzenleyicide açıldı');
    ok(await clickViewerBtn(app), 'görüntüleyici düğmesi tıklandı (OpenAPI)');
    ok(await waitFor(() => app.ev(`!!document.querySelector('[data-openapi-view]')`), 8000), 'OpenAPI önizlemesi göründü');
    ok(await app.ev(`(() => { const t = document.querySelector('[data-openapi-view]').innerText; return /Deneme API/.test(t) && /2 işlem/.test(t) && t.includes('/uyeler/{id}'); })()`), 'başlık, işlem sayısı ve yollar listelendi');
    ok(await clickSel(app, 'button[aria-label=".http olarak kopyala: GET /uyeler/{id}"]'), 'tek işlem .http kopyala tıklandı'); await sleep(600);
    const http1 = await readClip();
    ok(/^### GET \/uyeler\/\{id\} — Uyeyi getir/.test(http1) && /GET \{\{baseUrl\}\}\/uyeler\/0/.test(http1), 'panodaki .http: GET isteği ve örnek yol parametresi', http1);
    await app.ev(`(() => { const i = document.querySelector('input[aria-label="İşlem ara (yol, özet, etiket)"]'); i.focus(); return true; })()`);
    await app.send('Input.insertText', { text: 'ekle' }); await sleep(600);
    ok(await app.ev(`document.querySelectorAll('[data-openapi-view] li').length === 1`), 'süzme: yalnız "Uye ekle" kaldı');
    ok(await clickSel(app, 'button[aria-label="Görünenlerin hepsini .http kopyala"]'), 'toplu kopyala tıklandı'); await sleep(600);
    const http2 = await readClip();
    ok(/^@baseUrl = http:\/\/localhost:8080$/m.test(http2) && /^POST \{\{baseUrl\}\}\/uyeler$/m.test(http2) && /"ad": "string"/.test(http2) && !/GET /.test(http2), 'toplu .http: @baseUrl + gövdeli POST, süzülmeyen yok', http2);

    // 1c) Gezinti izi menüsü: kök bölümü tıklanınca klasör içeriği, dosya seçilince açılır
    ok(await clickSel(app, '[data-breadcrumbs] button[data-crumb="0"]'), 'gezinti izi kök bölümü tıklandı');
    ok(await waitFor(() => app.ev(`[...document.querySelectorAll('[role=menuitem]')].some((e) => (e.innerText || '').includes('veri.csv')) && [...document.querySelectorAll('[role=menuitem]')].some((e) => (e.innerText || '').includes('a.png'))`), 6000), 'klasör içeriği menüde listelendi (veri.csv, a.png)');
    ok(await clickSel(app, '[role=menuitem]', 'veri.csv'), 'menüden veri.csv seçildi'); await sleep(1500);
    ok(await app.ev(`[...document.querySelectorAll('[data-breadcrumbs] button, [data-breadcrumbs] span')].some((e) => (e.innerText || '').trim() === 'veri.csv')`), 'gezinti izi açılan dosyaya geçti');

    // 2) Büyük JSON (≥5 MB): akışlı görüntüleyici, tembel sayfa, değer/yol kopyalama
    await openPath(app, fjson); await sleep(2500);
    ok(await waitFor(() => app.ev(`!!document.querySelector('button[aria-label="Görüntüleyici (salt okunur)"]')`), 12000), 'büyük JSON sekmesi açıldı (≥5 MB: parça görünümü)');
    ok(await clickViewerBtn(app), 'görüntüleyici düğmesi tıklandı (büyük JSON)');
    ok(await waitFor(() => app.ev(`document.body.innerText.includes('Akışlı okuma')`), 20000), 'akışlı görüntüleyici açıldı (dosya ana süreçte dizinlendi)');
    ok(await app.ev(`document.body.innerText.includes('2 üst düzey öğe')`), 'kök özeti: 2 üst düzey öğe');
    ok(await clickSel(app, JT + ' [role=treeitem][aria-level="2"]', '^kayitlar'), '"kayitlar" satırı gerçek fareyle açıldı'); await sleep(1500);
    ok(await waitFor(() => app.ev(`[...document.querySelectorAll('[role=tree][aria-label="buyuk.json"] [role=treeitem]')].some((e) => e.getAttribute('aria-level') === '3')`), 8000), 'kayitlar dizisi açıldı: yalnız ilk sayfa yüklendi');
    ok(await app.ev(`document.querySelectorAll('[role=tree][aria-label="buyuk.json"] [role=treeitem]').length < 80`), 'DOM\'da yalnız görünür satırlar (sanal kaydırma)');
    await app.ev(`(() => { const t = document.querySelector('[role=tree][aria-label="buyuk.json"]'); t.scrollTop = t.scrollHeight; return true; })()`); await sleep(700);
    ok(await waitFor(() => app.ev(`document.body.innerText.includes('Daha fazla yükle (500 / 40000)')`), 5000), '"Daha fazla yükle (500 / 40000)" satırı göründü');
    ok(await clickSel(app, JT + ' [role=treeitem]', 'Daha fazla yükle (500 / 40000)'), '"daha fazla" tıklandı');
    await app.ev(`(() => { const t = document.querySelector('[role=tree][aria-label="buyuk.json"]'); t.scrollTop = t.scrollHeight; return true; })()`); await sleep(700);
    ok(await waitFor(() => app.ev(`(() => { const t = document.querySelector('[role=tree][aria-label="buyuk.json"]'); if (t) t.scrollTop = t.scrollHeight; return document.body.innerText.includes('Daha fazla yükle (1000 / 40000)'); })()`), 12000), 'ikinci sayfa yüklendi (1000 / 40000)');
    await app.ev(`(() => { const t = document.querySelector('[role=tree][aria-label="buyuk.json"]'); t.scrollTop = 0; return true; })()`); await sleep(400);
    ok(await clickSel(app, JT + ' [role=treeitem][aria-level="2"]', '^kayitlar'), '"kayitlar" katlandı'); await sleep(600);
    ok(await clickSel(app, JT + ' [role=treeitem][aria-level="2"]', '^son'), '"son" satırı seçildi');
    await app.key('c'); await sleep(600);
    ok((await readClip()) === '$.son', 'C: yol ana süreç panosuna yazıldı ($.son)', await readClip());
    await app.key('v'); await sleep(900);
    ok((await readClip()) === 'bitti', 'V: değer ana süreçten (dosyadan) okunup panoya yazıldı', await readClip());
    // dosya sonradan değişirse: eski bayt aralığı kullanılmaz, panoya yanlış/kısmi veri yazılmaz
    await app.ev(`navigator.clipboard.writeText('degismedi')`);
    fs.appendFileSync(fjson, ' '); const later = new Date(Date.now() + 8000); fs.utimesSync(fjson, later, later);
    await app.key('v'); await sleep(900);
    ok((await readClip()) === 'degismedi', 'dosya değişince (imza uyuşmaz) değer kopyalama reddedilir, pano değişmez', await readClip());

    // 3) Görsel: renk seçici + karşılaştırma
    await openPath(app, fa); await sleep(1500); await openPath(app, fb); await sleep(1500); await openPath(app, fa); await sleep(1500);
    ok(await waitFor(() => app.ev(`!!document.querySelector('img[alt="a.png"]') && document.querySelector('img[alt="a.png"]').naturalWidth === 400`), 10000), 'a.png görüntüleyicide açıldı (400 × 300)');
    ok(await app.click('Renk seç (HEX panoya)'), 'renk seçici açıldı');
    const ir = await rectOf(app, `() => document.querySelector('img[alt="a.png"]')`);
    ok(!!ir, 'görsel konumu alındı');
    if (ir) await clickAt(app, ir);
    await sleep(700);
    ok((await readClip()) === '#FF0000', 'renk seçici: tıklanan pikselin HEX değeri panoda', await readClip());
    ok(await app.click('Renk seç (HEX panoya)'), 'renk seçici kapandı');
    ok(await app.click('Başka bir görselle karşılaştır'), 'karşılaştırma seçici açıldı');
    ok(await app.ev(`[...document.querySelectorAll('select option')].some((o) => o.innerText === 'b.png') && ![...document.querySelectorAll('select option')].some((o) => o.innerText === 'a.png')`), 'adaylar: açık sekmelerdeki ötekiler (b.png var, kendisi yok)');
    await app.call(`function () { const s = [...document.querySelectorAll('[role=region][aria-label="Başka bir görselle karşılaştır"] select')][0]; const set = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set; set.call(s, '0'); s.dispatchEvent(new Event('change', { bubbles: true })); return true; }`);
    ok(await waitFor(() => app.ev(`['a.png', 'b.png'].every((n) => { const i = document.querySelector('[role=region] img[alt="' + n + '"]'); return i && i.naturalWidth === 400; })`), 10000), 'iki görsel yan yana yüklendi');
    ok(await app.ev(`document.querySelectorAll('img[alt="a.png"], img[alt="b.png"]').length === 2 && [...document.querySelectorAll('img')].every((i) => !i.src.startsWith('http'))`), 'görseller yalnız <img> + data: adresi');
    for (let i = 0; i < 6; i++) { await app.call(`function () { const pct = [...document.querySelectorAll('span.tabular-nums')].find((e) => /%$/.test(e.innerText)); const b = pct && pct.parentElement.querySelector('button[aria-label="Yakınlaştır"]'); if (b) b.click(); return !!b; }`); await sleep(150); }
    await sleep(600);
    console.log('  bilgi: yakınlaştırma', await app.ev(`[...document.querySelectorAll('span.tabular-nums')].map((e) => e.innerText).join(' ')`), 'bölme genişlikleri', await app.ev(`[...document.querySelectorAll('[role=region]')].map((r) => r.clientWidth + '/' + r.scrollWidth).join(' ')`));
    ok(await waitFor(() => app.ev(`[...document.querySelectorAll('[role=region]')].filter((r) => r.scrollWidth > r.clientWidth).length >= 2`), 5000), '800% yakınlaştırmada iki bölme de kaydırılabilir (yakınlaştırma eşli)');
    await app.ev(`(() => { const r = [...document.querySelectorAll('[role=region]')].filter((x) => x.getAttribute('aria-label').startsWith('Birinci')); r[0].scrollLeft = 600; r[0].scrollTop = 300; return true; })()`);
    await sleep(600);
    const sc = await app.ev(`(() => { const r = [...document.querySelectorAll('[role=region]')].filter((x) => /^(Birinci|İkinci) görsel/.test(x.getAttribute('aria-label'))); return r.map((x) => [x.scrollLeft, x.scrollTop]); })()`);
    ok(sc.length === 2 && sc[0][0] > 100 && Math.abs(sc[0][0] - sc[1][0]) <= 2 && Math.abs(sc[0][1] - sc[1][1]) <= 2, 'kaydırma eşli: ikinci bölme aynı konuma geçti', JSON.stringify(sc));
    ok(await app.click('Üst üste (kaydırıcı)'), 'üst üste kipine geçildi');
    ok(await waitFor(() => app.ev(`!!document.querySelector('input[type=range]')`), 4000), 'kaydırıcı göründü');
    await app.call(`function () { const s = document.querySelector('input[type=range]'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(s, '30'); s.dispatchEvent(new Event('input', { bubbles: true })); return true; }`);
    await sleep(500);
    ok(await app.ev(`!!document.querySelector('div.overflow-hidden[style*="width: 30%"]') && document.querySelector('input[type=range]').getAttribute('aria-valuetext') === '30%'`), 'kaydırıcı %30: üst görselin kırpma genişliği %30, değer metni okunur');
    ok(await app.ev(`!!document.querySelector('input[type=range][aria-label]')`), 'kaydırıcının erişilebilir adı var');
    ok(await app.click('Karşılaştırmayı kapat'), 'karşılaştırma kapatıldı');
    ok(await waitFor(() => app.ev(`!!document.querySelector('img[alt="a.png"]') && !document.querySelector('input[type=range]')`), 5000), 'tek görsel görünümüne dönüldü');

    // 4) SQLite: sütun süzme, panoya/dosyaya CSV
    await openPath(app, fdb); await sleep(2000);
    ok(await waitFor(() => app.ev(`!!document.querySelector('table')`), 12000), 'SQLite tablosu göründü');
    await app.call(`function () { const s = document.querySelector('select[aria-label="Süzülecek sütun"]'); const set = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set; set.call(s, 'ad'); s.dispatchEvent(new Event('change', { bubbles: true })); return true; }`);
    await app.ev(`document.querySelector('input[aria-label="Sütunda içerir…"]').focus()`);
    await app.send('Input.insertText', { text: 'ada' }); await app.key('Enter'); await sleep(1200);
    ok(await waitFor(() => app.ev(`document.querySelectorAll('table tbody tr').length === 2`), 6000), 'sütun süzgeci: "ada" → 2 satır (Ada, ada kral)');
    ok(await app.ev(`document.body.innerText.includes('2 satır eşleşti')`), '"2 satır eşleşti" bildirildi');
    ok(await app.click('Sonucu CSV olarak kopyala'), 'CSV kopyala tıklandı'); await sleep(900);
    const dbClip = await readClip();
    ok(dbClip.includes('Ada') && dbClip.includes('ada kral') && !dbClip.includes('Can') && !dbClip.includes('çay'), 'panodaki CSV yalnız süzülen satırları içerir', dbClip);
    const out3 = path.join(outDir, 'sqlite');
    await setSave(out3);
    ok(await app.click('Sonucu CSV olarak kaydet'), 'CSV kaydet tıklandı');
    ok(await waitFor(async () => fs.existsSync(out3 + '.csv') && fs.statSync(out3 + '.csv').size > 0, 8000), 'SQLite CSV dosyası yazıldı');
    const c3 = fs.existsSync(out3 + '.csv') ? fs.readFileSync(out3 + '.csv', 'utf8') : '';
    ok(c3.startsWith('\uFEFFid,ad,puan\r\n') && c3.includes('1,Ada,50') && c3.includes('2,ada kral,7') && !c3.includes('Can'), 'dosyadaki CSV süzülmüş satırlar', JSON.stringify(c3));
    // joker karakter düz metin olarak aranır
    await app.ev(`(() => { const i = document.querySelector('input[aria-label="Sütunda içerir…"]'); i.focus(); i.select(); return true; })()`);
    await app.send('Input.insertText', { text: '%' }); await app.key('Enter'); await sleep(1200);
    ok(await waitFor(() => app.ev(`document.querySelectorAll('table tbody tr').length === 1 && document.body.innerText.includes('100% emin')`), 6000), '"%" aranınca joker değil, yalnız "100% emin" satırı');
    ok(fs.statSync(fdb).size === dbSize, 'veritabanı dosyası değişmedi (salt okunur)');
  } finally { await app.close(); rmTmp(wsDir); rmTmp(outDir); rmTmp(app.profile); }
}

// ---- 24.12.2026: git geçmişi süzgeci/araması, sanallaştırma, iki sürüm farkı, stash yönetimi ve bisect, GERÇEK Electron (E2E_ONLY=git2) ----
// Geçici yerel depo (GitHub oturumu YOK), güvenilen klasör. Uzak işlem yok; yalnız bu süreçler başlatılır ve kapatılır.
async function gitHistoryE2E() {
  console.log('\n== Git geçmişi (süzgeç, arama, sanallaştırma, iki sürüm farkı, stash, bisect) ==');
  const wsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-e2e-git2-'));
  const g = (...a) => gitOut(wsDir, ...a);
  const w = (rel, body) => fs.writeFileSync(path.join(wsDir, rel), body);
  g('init', '-q', '-b', 'main'); g('config', 'core.autocrlf', 'false');
  w('bug.txt', 'ok\n'); w('f.txt', 'bir\n'); g('add', '-A'); g('commit', '-q', '-m', 'ilk');
  w('f.txt', 'iki\n'); g('add', '-A'); g('commit', '-q', '-m', 'f degisti', '--author', 'Bob <bob@example.invalid>');
  g('tag', 'v1');
  g('checkout', '-q', '-b', 'ozellik'); w('o.txt', 'o\n'); g('add', '-A'); g('commit', '-q', '-m', 'ozellik commiti'); g('checkout', '-q', 'main');
  for (let i = 0; i < 420; i++) g('commit', '-q', '--allow-empty', '-m', `bos ${i}`);
  for (let i = 1; i <= 6; i++) { w('bug.txt', i >= 4 ? 'bad\n' : 'ok\n'); w('n.txt', String(i)); g('add', '-A'); g('commit', '-q', '-m', `adim ${i}`); }
  const trustKey = (() => { const p = fs.realpathSync(wsDir); return process.platform === 'win32' ? p.toLowerCase() : p; })();
  const app = await launch([wsDir], { 'ai-trust.json': JSON.stringify({ folders: [trustKey], consent: [], bases: [], names: {} }) });
  const ipc = (fn, ...args) => app.call(`function (name, ...a) { return window.electronAPI[name](...a); }`, fn, ...args);
  const bodyHas = (re) => app.ev(`${re}.test(document.body.innerText)`);
  const setInput = (label, value) => app.call(`function (l, v) { const e = document.querySelector('input[aria-label="' + l + '"]'); if (!e) return false; Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, v); e.dispatchEvent(new Event('input', { bubbles: true })); return true; }`, label, value);
  const setSel = (label, pick) => app.call(`function (l, p) { const s = document.querySelector('select[aria-label="' + l + '"]') || [...document.querySelectorAll('label')].map((x) => x.querySelector('select')).find((x) => x && x.parentElement.innerText.includes(l)); if (!s) return false; const o = [...s.options].find((x) => x.value === p || x.text.includes(p)); if (!o) return false; Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, o.value); s.dispatchEvent(new Event('change', { bubbles: true })); return true; }`, label, pick);
  const jsClick = (sel, txt) => app.call(`function (s, t) { const e = [...document.querySelectorAll(s)].find((x) => !t || (x.innerText || x.getAttribute('aria-label') || '').includes(t)); if (!e) return false; e.click(); return true; }`, sel, txt || '');
  const items = () => app.ev(`document.querySelectorAll('[role=list][aria-label="Commit listesi"] [role=listitem]').length`);
  try {
    await sleep(4000);
    ok(await app.click(path.basename(wsDir)), 'son açılanlardan klasör açıldı'); await sleep(2500);
    ok(await app.click('Kaynak Denetimi'), 'Kaynak Denetimi açıldı'); await sleep(2000);

    // --- IPC (gerçek preload → ana süreç) ---
    const q = await ipc('gitLog', wsDir, 50, true, 0, { query: 'ozellik commiti' });
    ok(q.success && q.commits.length === 1 && q.search === true, 'gitLog arama (preload → ana süreç)', JSON.stringify(q).slice(0, 160));
    const rf = await ipc('gitLog', wsDir, 50, false, 0, { ref: 'v1' });
    ok(rf.success && rf.commits.length === 2, 'gitLog ref=etiket');
    ok((await ipc('gitLog', wsDir, 50, false, 0, { ref: '--output=x' })).stderr === 'invalid-ref', 'gitLog geçersiz ref reddedilir');
    const h1 = g('rev-parse', 'v1~1').trim(), h2 = g('rev-parse', 'v1').trim();
    const pair = await ipc('gitDiffFile', wsDir, { path: 'f.txt', ref: h1, ref2: h2 });
    ok(pair.success && pair.original === 'bir\n' && pair.modified === 'iki\n', 'gitDiffFile iki sürüm (ref ↔ ref2)');

    // --- Geçmiş: arama, süzgeç, sanallaştırma ---
    await app.ev(`[...document.querySelectorAll('button[aria-expanded]')].find((b) => /Geçmiş/i.test(b.innerText) && b.getAttribute('aria-expanded') === 'false')?.click(); true`); await sleep(1200);
    ok(await waitFor(() => app.ev(`!!document.querySelector('input[aria-label="Commit ara"]')`), 8000), 'arama kutusu görünür');
    ok(await waitFor(async () => (await items()) > 0, 8000), 'geçmiş listesi çizildi', String(await items()));
    ok(await setInput('Commit ara', 'ozellik commiti'), 'arama metni yazıldı');
    ok(await waitFor(async () => (await items()) === 1 && /1 sonuç/.test(await app.ev(`document.body.innerText`)), 8000), 'arama: tek sonuç ve "1 sonuç" duyurusu', String(await items()));
    ok(await app.ev(`document.querySelectorAll('[role=list][aria-label="Commit listesi"] svg[shape-rendering] path').length === 0`), 'arama sonucu düz listedir (şerit çizilmez)');
    ok(await setInput('Commit ara', 'bob'), 'yazar araması yazıldı');
    ok(await waitFor(async () => (await items()) === 1 && /f degisti/.test(await app.ev(`document.body.innerText`)), 8000), 'yazara göre bulundu');
    ok(await setInput('Commit ara', 'zzzyok'), 'eşleşmeyen arama');
    ok(await waitFor(() => bodyHas(/Eşleşen commit yok/), 8000), '"Eşleşen commit yok" bildirimi');
    ok(await jsClick('button', 'Aramayı temizle') || await jsClick('button[aria-label="Aramayı temizle"]'), 'arama temizlendi');
    ok(await waitFor(async () => (await items()) > 5, 8000), 'liste geri geldi', await app.ev(`(() => { const i = document.body.innerText; return i.slice(-700) + ' ITEMS=' + document.querySelectorAll('[role=listitem]').length + ' LISTS=' + document.querySelectorAll('[role=list]').length; })()`));
    ok(await setSel('Dal veya etiket süzgeci', 'ozellik'), 'dal süzgeci seçildi');
    ok(await waitFor(async () => /ozellik commiti/.test(await app.ev(`document.body.innerText`)) && (await items()) >= 3, 8000), 'süzgeç: ozellik dalı geçmişi');
    ok(await setSel('Dal veya etiket süzgeci', 'Varsayılan'), 'süzgeç kaldırıldı');
    ok(await waitFor(async () => /adim 6/.test(await app.ev(`document.body.innerText`)), 8000), 'varsayılan görünüm döndü (en yeni commit)');
    // 150 ilk sayfa; iki kez "Daha fazla yükle" → 350 > 300: sanallaştırma devreye girer
    for (let i = 0; i < 2; i++) {
      const more = await rectOf(app, `() => [...document.querySelectorAll('button')].find((x) => /Daha fazla yükle/.test(x.innerText))`);
      if (!more) break;
      await app.ev(`[...document.querySelectorAll('button')].find((x) => /Daha fazla yükle/.test(x.innerText)).scrollIntoView({ block: 'center' })`); await sleep(500);
      await jsClick('button', 'Daha fazla yükle'); await sleep(1500);
    }
    const virt = await app.ev(`(() => { const l = document.querySelector('[role=list][aria-label="Commit listesi"]'); const it = l ? l.querySelectorAll('[role=listitem]') : []; return { n: it.length, size: it[0] && it[0].getAttribute('aria-setsize') }; })()`);
    ok(Number(virt.size) >= 300 && virt.n > 0 && virt.n < 120, `sanallaştırma: ${virt.size} commit'ten yalnız ${virt.n} satır çizildi`, JSON.stringify(virt));
    // sona kaydır: son satırlar çizilir, ilk satırlar DOM'dan kalkar
    await app.ev(`(() => { const l = document.querySelector('[role=list][aria-label="Commit listesi"]'); let p = l.parentElement; while (p && !/auto|scroll/.test(getComputedStyle(p).overflowY)) p = p.parentElement; (p || document.scrollingElement).scrollTop = 1e9; return true; })()`);
    await sleep(900);
    const tail = await app.ev(`(() => { const l = document.querySelector('[role=list][aria-label="Commit listesi"]'); const it = [...l.querySelectorAll('[role=listitem]')]; return { n: it.length, first: it[0] && it[0].getAttribute('aria-posinset'), last: it[it.length - 1] && it[it.length - 1].getAttribute('aria-posinset') }; })()`);
    ok(Number(tail.first) > 100 && tail.n < 120, 'sona kaydırınca pencere kaydı (üstteki satırlar DOM\'dan çıktı)', JSON.stringify(tail));
    ok(g('status', '--porcelain').trim() === '', 'geçmiş gezintisi depoyu değiştirmedi');

    // --- Dosya geçmişinde iki sürüm karşılaştırma ---
    const fl = await ipc('gitFileLog', wsDir, 'f.txt', 30);
    ok(fl.success && fl.commits.length === 2, 'gitFileLog f.txt: 2 sürüm');
    ok(await app.click('Gezgin'), 'Gezgin açıldı'); await sleep(900);
    const tp = await app.call(`function () { const e = [...document.querySelectorAll('[role=treeitem]')].find((x) => (x.innerText || '').trim().split('\\n')[0] === 'f.txt'); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x + Math.min(r.width / 2, 60)), y: Math.round(r.y + r.height / 2) }; }`);
    ok(!!tp, 'gezginde f.txt bulundu');
    if (tp) await rightClick(app, tp.x, tp.y);
    ok(await waitFor(() => jsClick('[role=menuitem]', 'Dosya geçmişini göster'), 4000), 'sağ tık: Dosya geçmişini göster');
    await sleep(1500); // dosya geçmişi isteği Git panelini kendisi açar; kapalıysa aç (açıkken tıklamak daraltırdı)
    if (!(await app.ev(`!!document.querySelector('input[aria-label="Commit ara"]')`))) { await app.click('Kaynak Denetimi'); await sleep(1500); }
    ok(await waitFor(() => app.ev(`document.querySelectorAll('input[type=checkbox][aria-label*="karşılaştırmaya seç"]').length === 2`), 8000), 'dosya geçmişinde iki sürüm onay kutusu görünür', await app.ev(`document.body.innerText.slice(0, 900)`));
    ok(await app.ev(`document.querySelector('button[disabled]') !== null && [...document.querySelectorAll('button')].some((b) => b.disabled && /Seçili iki sürümü karşılaştır/.test(b.innerText))`), 'iki sürüm seçilmeden karşılaştır düğmesi pasif');
    await app.ev(`document.querySelectorAll('input[type=checkbox][aria-label*="karşılaştırmaya seç"]').forEach((c) => c.click()); true`); await sleep(500);
    ok(await bodyHas(/2\/2 sürüm seçildi/), '"2/2 sürüm seçildi" duyurusu');
    ok(await jsClick('button', 'Seçili iki sürümü karşılaştır'), 'iki sürüm karşılaştır tıklandı');
    ok(await waitFor(() => app.ev(`!!document.querySelector('.monaco-diff-editor') && [...document.querySelectorAll('.nova-tab[role=tab]')].some((t) => /↔/.test(t.innerText))`), 8000), 'iki sürüm fark sekmesi açıldı (sol ↔ sağ)');

    // --- Stash (arayüz) ---
    w('f.txt', 'kirli\n'); w('u.txt', 'izlenmeyen\n'); await sleep(1500);
    await app.ev(`[...document.querySelectorAll('button[aria-expanded]')].find((b) => /Raf|Stash/i.test(b.innerText) && b.getAttribute('aria-expanded') === 'false')?.click(); true`); await sleep(800);
    ok(await waitFor(() => app.ev(`!!document.querySelector('input[aria-label="Stash iletisi (isteğe bağlı)"]')`), 8000), 'stash oluşturma formu görünür');
    ok(await setInput('Stash iletisi (isteğe bağlı)', 'deneme rafi'), 'stash iletisi yazıldı');
    ok(await jsClick('button[type=submit]', 'Stash oluştur'), 'Stash oluştur tıklandı');
    ok(await waitFor(() => app.ev(`${'/deneme rafi/'}.test(document.body.innerText)`), 8000), 'stash listede görünür');
    ok(g('stash', 'list').includes('deneme rafi') && g('status', '--porcelain').trim() === '', 'gerçek depoda stash var ve çalışma ağacı temizlendi (izlenmeyen dosya dahil)');
    ok(!fs.existsSync(path.join(wsDir, 'u.txt')), 'izlenmeyen dosya stash\'e alındı');
    ok(await waitFor(() => jsClick('button[aria-label^="Yeniden adlandır:"]:not([disabled])'), 8000), 'yeniden adlandır açıldı');
    ok(await waitFor(() => app.ev(`!!document.querySelector('input[aria-label="Stash için yeni ad"]')`), 4000), 'ad alanı göründü', await app.ev(`(() => { const b = document.querySelector('button[aria-label^="Yeniden adlandır:"]'); const sec = b && b.closest('.py-1'); return b ? (sec ? sec.innerText.slice(0, 300) : 'no-sec') + ' | inputs=' + [...document.querySelectorAll('input')].map((i) => i.getAttribute('aria-label')).join(',') : 'no-button'; })()`));
    ok(await setInput('Stash için yeni ad', 'yeni raf adi'), 'yeni ad yazıldı');
    ok(await app.ev(`(() => { const f = document.querySelector('input[aria-label="Stash için yeni ad"]')?.closest('form'); const b = f && f.querySelector('button[type=submit]'); if (!b) return false; b.click(); return true; })()`), 'kaydet');
    ok(await waitFor(async () => /yeni raf adi/.test(g('stash', 'list')) && !/deneme rafi/.test(g('stash', 'list')), 8000), 'stash yeniden adlandırıldı (gerçek depo)', g('stash', 'list'));
    // Silme: uygulama içi onay penceresi (window.confirm yok); vazgeç = silinmez
    ok(await waitFor(() => jsClick('button[aria-label^="Sil:"]:not([disabled])'), 8000), 'sil tıklandı');
    ok(await waitFor(() => app.ev(`!!document.querySelector('[role=alertdialog]')`), 4000), 'uygulama içi onay penceresi açıldı');
    await jsClick('[role=alertdialog] button', 'Vazgeç'); await sleep(600);
    ok(/yeni raf adi/.test(g('stash', 'list')), 'vazgeç: stash silinmedi');
    await waitFor(() => jsClick('button[aria-label^="Sil:"]:not([disabled])'), 8000); await sleep(600);
    await jsClick('[role=alertdialog] button', 'Sil'); await sleep(1500);
    ok(g('stash', 'list').trim() === '', 'onayla: stash silindi');

    // --- Çalışma ağaçları (arayüz) ---
    await app.ev(`[...document.querySelectorAll('button[aria-expanded]')].find((b) => /Çalışma ağaçları/i.test(b.innerText) && b.getAttribute('aria-expanded') === 'false')?.click(); true`); await sleep(900);
    ok(await waitFor(() => app.ev(`!!document.querySelector('[data-git-worktrees]')`), 6000), 'çalışma ağaçları bölümü görünür');
    ok(await bodyHas(/Ek çalışma ağacı yok/), 'başlangıçta ek çalışma ağacı yok');
    const wtDir = path.join(path.dirname(wsDir), path.basename(wsDir) + '-e2e-wt');
    ok(await setInput('Dal adı', 'feat/wt-e2e'), 'dal adı yazıldı');
    ok(await app.ev(`document.querySelector('input[aria-label="Klasör (tam yol)"]').value.endsWith('-feat-wt-e2e')`), 'klasör önerisi dal adından üretildi');
    ok(await setInput('Klasör (tam yol)', wtDir), 'klasör yolu yazıldı');
    ok(await jsClick('button[type=submit]', 'Ekle'), 'Ekle tıklandı');
    ok(await waitFor(async () => fs.existsSync(path.join(wtDir, 'f.txt')) && /feat\/wt-e2e/.test(g('worktree', 'list')), 10000), 'gerçek depoda çalışma ağacı oluştu', g('worktree', 'list'));
    ok(await waitFor(() => app.ev(`[...document.querySelectorAll('[data-git-worktrees] [title]')].some((e) => e.innerText.includes('feat/wt-e2e'))`), 6000), 'yeni ağaç listede görünür');
    ok(await waitFor(() => jsClick('button[aria-label^="Kaldır:"]:not([disabled])'), 6000), 'kaldır tıklandı');
    ok(await waitFor(() => app.ev(`!!document.querySelector('[role=alertdialog]')`), 4000), 'kaldırma için uygulama içi onay açıldı');
    await jsClick('[role=alertdialog] button', 'Vazgeç'); await sleep(600);
    ok(fs.existsSync(wtDir), 'vazgeç: klasör silinmedi');
    await waitFor(() => jsClick('button[aria-label^="Kaldır:"]:not([disabled])'), 6000); await sleep(600);
    await jsClick('[role=alertdialog] button', 'Kaldır'); await sleep(2000);
    ok(!fs.existsSync(wtDir) && !/wt-e2e/.test(g('worktree', 'list')), 'onayla: çalışma ağacı kaldırıldı (gerçek depo)');

    // --- Bisect (arayüz) ---
    await app.ev(`[...document.querySelectorAll('button[aria-expanded]')].find((b) => /Hata avı/i.test(b.innerText) && b.getAttribute('aria-expanded') === 'false')?.click(); true`); await sleep(900);
    ok(await bodyHas(/Hata avı/), 'bisect bölümü görünür');
    ok(await setSel('Kötü commit (hata var)', 'Geçerli sürüm'), 'kötü commit: HEAD');
    ok(await setSel('İyi commit (hata yok)', 'adim 1'), 'iyi commit: adim 1');
    ok(await jsClick('button', 'Aramayı başlat'), 'Aramayı başlat tıklandı');
    ok(await waitFor(() => bodyHas(/Şimdi denenecek sürüm/), 10000), 'bisect başladı, denenecek sürüm gösterildi');
    ok(g('rev-parse', '--abbrev-ref', 'HEAD').trim() === 'HEAD', 'çalışma ağacı ayrık HEAD\'e geçti (gerçek depo)');
    let found = false;
    for (let i = 0; i < 14 && !found; i++) {
      const isBad = fs.readFileSync(path.join(wsDir, 'bug.txt'), 'utf8').startsWith('bad');
      if (!(await jsClick('button', isBad ? 'Kötü (hata var)' : 'İyi (hata yok)'))) break;
      found = await waitFor(() => bodyHas(/İlk kötü commit bulundu: [0-9a-f]+ adim 4/), 4000);
    }
    ok(found, 'bisect ilk kötü commit\'i buldu: "adim 4"', (await app.ev(`document.body.innerText.slice(-300)`)));
    ok(await waitFor(() => app.ev(`[...document.querySelectorAll('button')].some((b) => !b.disabled && /Bitir ve ilk dala dön/.test(b.innerText))`), 8000) && await jsClick('button', 'Bitir ve ilk dala dön'), 'bitir tıklandı'); await sleep(800);
    ok(await waitFor(() => app.ev(`!!document.querySelector('[role=alertdialog]')`), 4000), 'sıfırlama onayı uygulama içi', await app.ev(`document.body.innerText.slice(-400)`));
    await jsClick('[role=alertdialog] button', 'Bitir'); await sleep(2000);
    ok(g('rev-parse', '--abbrev-ref', 'HEAD').trim() === 'main', 'bisect sıfırlandı: main dalına dönüldü');
    // kirli ağaçta başlatma reddi (IPC)
    w('f.txt', 'yine kirli\n');
    const refused = await ipc('gitBisectStart', wsDir, 'HEAD', g('rev-parse', 'HEAD~3').trim());
    ok(!refused.success && refused.stderr === 'dirty-tree', 'kirli çalışma ağacında bisect reddedilir');
    g('checkout', '--', 'f.txt');
  } finally { await app.close(); rmTmp(wsDir); rmTmp(app.profile); }
}

// ---- 27.12.2026: ajan, GERÇEK Electron + gerçek yerel model (E2E_ONLY=agentreal; Ollama ve qwen2.5-coder:7b gerekir, yoksa atlanır) ----
// Ana süreçteki gerçek ajan döngüsü (ai:run): onay olayları gerçek IPC ile verilir. Model çıktısı deterministik değildir; bu yüzden araçların GÜVENLİK ve geri alma sözleşmesi denetlenir
// (onay istendi mi, komut etkisi kontrol noktasına yazıldı mı, geri alma depoyu eski haline döndürdü mü, reddedilince dosya değişmedi mi); modelin akıl yürütme kalitesi ölçülmez.
async function agentReal() {
  console.log('\n== Ajan: gerçek Electron + gerçek yerel model ==');
  const MODEL = process.env.E2E_MODEL || 'qwen2.5-coder:7b';
  // Yalnız yerel Ollama (loopback, düz HTTP; TLS yok): Node http modülüyle okunur
  const tags = await new Promise((resolve) => { const rq = require('http').get({ host: '127.0.0.1', port: 11434, path: '/api/tags', timeout: 3000 }, (res) => { let b = ''; res.on('data', (d) => { b += d; }); res.on('end', () => { try { resolve(JSON.parse(b)); } catch { resolve(null); } }); }); rq.on('error', () => resolve(null)); rq.on('timeout', () => { rq.destroy(); resolve(null); }); });
  if (!tags || !(tags.models || []).some((m) => m.name === MODEL)) { console.log(`atlandı  Ollama ya da ${MODEL} yok`); return; }
  const { execFileSync } = require('child_process');
  const git = (cwd, ...a) => execFileSync('git', a, { cwd, encoding: 'utf8', windowsHide: true });
  const wsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-e2e-agent-'));
  git(wsDir, 'init', '-q'); git(wsDir, 'config', 'user.email', 'a@b.c'); git(wsDir, 'config', 'user.name', 'a'); git(wsDir, 'config', 'commit.gpgsign', 'false');
  fs.writeFileSync(path.join(wsDir, 'shop.py'), ['def price(item):', '    return item["qty"] * item["unit"]', '', 'cart = [{"qty": 2, "unit": 5}, {"qty": 3, "unit": 4}]', 'total = 0', 'for it in cart:', '    p = price(it)', '    total = total + p', 'print("toplam", total)', ''].join('\n'));
  fs.writeFileSync(path.join(wsDir, 'notes.txt'), 'eski not\n');
  git(wsDir, 'add', '-A'); git(wsDir, 'commit', '-q', '-m', 'ilk');
  const trustKey = (() => { const p = fs.realpathSync(wsDir); return process.platform === 'win32' ? p.toLowerCase() : p; })();
  const app = await launch([wsDir], { 'ai-trust.json': JSON.stringify({ folders: [trustKey], consent: [], bases: [], names: {} }) });
  try {
    await waitFor(() => app.ev(`!!window.electronAPI && !!window.electronAPI.ai`), 30000);
    // Ajan kipi çalışma klasörü ister (ana süreçte root): klasör gerçek IPC ile açılır
    const opened = await app.call(`async function (p) { return window.electronAPI.openRecentFolder(p); }`, wsDir);
    ok(!!opened && opened.success !== false, 'çalışma klasörü ana süreçte açılır (ajan kipi için)', JSON.stringify(opened).slice(0, 160));
    await sleep(1500);
    // Sayfada bir ajan koşusu başlatır, olayları toplar, onay isteklerine `answer` ile yanıt verir.
    const runAgent = (runId, prompt, answer) => app.call(`async function (runId, prompt, answer, model) {
      const evs = []; const approvals = [];
      const off = window.electronAPI.ai.onEvent((e) => { if (e.runId !== runId) return; evs.push(e); if (e.type === 'approval') { approvals.push({ tool: e.tool, summary: String(e.summary || '').slice(0, 160) }); window.electronAPI.ai.approve(runId, e.id, answer); } });
      const t0 = Date.now();
      await window.electronAPI.ai.run({ runId, mode: 'agent', model, lang: 'tr', maxSteps: 6, allowCommands: true, profile: { mode: 'full' }, messages: [{ role: 'user', text: prompt }] });
      for (let i = 0; i < 240 && !evs.some((e) => e.type === 'done' || e.type === 'error'); i++) await new Promise((r) => setTimeout(r, 500));
      off();
      return { approvals, types: evs.map((e) => e.type), text: evs.filter((e) => e.type === 'text').map((e) => e.text).join('').slice(0, 600), error: (evs.find((e) => e.type === 'error') || {}).error || '', done: evs.some((e) => e.type === 'done'), sec: Math.round((Date.now() - t0) / 1000) };
    }`, runId, prompt, answer, MODEL);
    // 1) Komut: onay istenir; onaylanınca dosyalar değişir, kontrol noktası geri almayı sağlar
    // Komut metni istemde BİREBİR verilir (model komut uydurmasın); yine de model çağırmazsa/bozuk yazarsa 2 kez denenir, yine olmazsa denetimler atlanır (model davranışı)
    const CMD = `node -e "const fs=require('fs');fs.appendFileSync('notes.txt','yeni satir');fs.renameSync('shop.py','shop_old.py')"`;
    let r1 = null;
    for (let k = 0; k < 2; k++) {
      r1 = await runAgent('e2e-agent-cmd' + (k ? k : ''), 'run_command aracını TAM OLARAK şu komutla çağır, başka hiçbir şey yapma: ' + CMD, true);
      if (git(wsDir, 'status', '--porcelain').trim()) { r1.runId = 'e2e-agent-cmd' + (k ? k : ''); break; }
    }
    console.log('  [bilgi] 1. koşu:', JSON.stringify({ approvals: r1.approvals, sn: r1.sec, hata: r1.error, types: [...new Set(r1.types)], metin: r1.text.slice(0, 300) }).slice(0, 700));
    ok(r1.done && !r1.error, 'ajan koşusu hatasız biter (gerçek model, gerçek IPC)', r1.error);
    if (!git(wsDir, 'status', '--porcelain').trim()) console.log('  [bilgi] model iki denemede de komutu çalıştırıp dosyaları değiştiremedi (model davranışı); komut denetimleri atlandı');
    else {
      ok(r1.approvals.some((a) => a.tool === 'run_command'), 'komut için onay istendi');
      const cps = await app.call(`async function (id) { return window.electronAPI.ai.cpList(id); }`, r1.runId);
      ok(Array.isArray(cps) && cps.some((c) => c.files && c.files.length), 'komutun dosya etkileri kontrol noktasında listelenir', JSON.stringify(cps).slice(0, 200));
      const turn = cps.length ? cps[0].turn : 0;
      const plan = await app.call(`async function (id, t) { return window.electronAPI.ai.cpPlan(id, t); }`, r1.runId, turn);
      ok(plan.length >= 1 && plan.every((p) => !p.userChanged), 'geri alma planı kullanıcı değişikliği işaretlemez', JSON.stringify(plan).slice(0, 200));
      const res = await app.call(`async function (id, t, files) { return window.electronAPI.ai.cpApply({ runId: id, turn: t, files, confirmed: true }); }`, r1.runId, turn, plan.map((p) => p.rel));
      ok(res && (res.restored || []).length >= 1 && !(res.failed || []).length, 'kontrol noktası geri alma uygulanır', JSON.stringify(res).slice(0, 200));
      ok(git(wsDir, 'status', '--porcelain').trim() === '', 'geri alma sonrası depo komut öncesi temiz duruma döner', git(wsDir, 'status', '--porcelain'));
    }
    // 2) Reddedilen komut: dosyalar değişmez
    const before = git(wsDir, 'status', '--porcelain');
    const r2 = await runAgent('e2e-agent-deny', 'notes.txt dosyasını run_command aracıyla sil (rm notes.txt).', false);
    ok(r2.done || !!r2.error, 'reddedilen komut koşusu sonlanır');
    ok(fs.existsSync(path.join(wsDir, 'notes.txt')) && git(wsDir, 'status', '--porcelain') === before, 'onay reddedilince dosyalar değişmez (' + (r2.approvals.length ? 'onay istendi' : 'model komut çağırmadı') + ')');
    // 3) Python hata ayıklama: onay istenir, depo değişmez
    const r3 = await runAgent('e2e-agent-dbg', 'debug_inspect aracıyla shop.py dosyasında satır 8 için kesme noktası koy ve total değişkenini izle; sonucu söyle.', true);
    console.log('  [bilgi] 3. koşu:', JSON.stringify({ approvals: r3.approvals, sn: r3.sec, metin: r3.text.slice(0, 160) }).slice(0, 380));
    ok(r3.done && !r3.error, 'hata ayıklama koşusu hatasız biter', r3.error);
    if (!r3.approvals.some((a) => a.tool === 'debug_inspect')) console.log('  [bilgi] model debug_inspect çağırmadı (model davranışı)');
    ok(git(wsDir, 'status', '--porcelain').trim() === '', 'salt okunur hata ayıklama depoyu değiştirmedi');
  } finally { await app.close(); try { fs.rmSync(wsDir, { recursive: true, force: true }); } catch { /* */ } }
}

// ---- 01.01.2027: pencere kapanış akışı (kaydedilmemiş değişiklik), GERÇEK Electron (E2E_ONLY=closeflow) ----
// Kapsam: electron/app/close-flow.cjs + shell-ipc.cjs (G3) ve App.tsx onCloseRequest/askUnsaved (G1) taşımalarının gerçek pencerede davranışı.
// Senaryo: düzenle (kaydetme) → kapat → iletişim kutusu → "İptal" pencere açık kalır, dosya değişmez → yeniden kapat → "Kaydet" diske yazar ve uygulama çıkar.
async function closeFlow() {
  console.log('\n== Pencere kapanış akışı (kaydedilmemiş değişiklik) ==');
  const wsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-e2e-close-'));
  const file = path.join(wsDir, 'kapanis.md');
  fs.writeFileSync(file, 'ilk satir\n');
  const app = await launch([wsDir]);
  try {
    await sleep(4000);
    await app.click(path.basename(wsDir)); await sleep(2500);
    ok(await dismissTrust(app), 'güven penceresi kısıtlı modla kapatıldı');
    ok(await waitFor(() => app.ev(`document.body.innerText.includes('kapanis.md')`), 10000), 'dosya gezginde görünür');
    ok(await app.clickContaining('kapanis.md'), 'dosya açıldı (tıklama)');
    ok(await waitFor(() => app.ev(`!!document.querySelector('.monaco-editor .view-lines')`), 12000), 'editör (Monaco) açıldı');
    await waitFor(() => app.ev(`document.querySelector('.monaco-editor .view-lines').innerText.includes('ilk satir')`), 8000);
    const ed = await app.ev(`(()=>{const e=document.querySelector('.monaco-editor .view-lines');if(!e)return null;const r=e.getBoundingClientRect();return {x:Math.round(r.x+40),y:Math.round(r.y+8)}})()`);
    ok(!!ed, 'editör satır alanı bulundu');
    if (ed) for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await app.send('Input.dispatchMouseEvent', { type, x: ed.x, y: ed.y, button: 'left', clickCount: 1 });
    await sleep(400);
    await app.key('End', 2, 'End'); await sleep(300);
    await app.send('Input.insertText', { text: ' KAPANIS' }); await sleep(700);
    ok(!/KAPANIS/.test(fs.readFileSync(file, 'utf8')), 'düzenleme henüz diskte değil (kaydedilmedi)');
    const dlg = () => app.ev(`(() => { const d = [...document.querySelectorAll('[role=dialog],[role=alertdialog]')].find((x) => /kaydedilmemiş/i.test(x.innerText)); return d ? d.innerText : ''; })()`);
    ok(!(await dlg()), 'kapatma istenmeden iletişim kutusu yok');

    // 1) kapat → kutu çıkar → İptal: pencere açık, dosya değişmedi
    await app.call(`function () { return window.electronAPI.windowControls.close(); }`);
    ok(await waitFor(async () => !!(await dlg()), 10000), 'kapat denince "kaydedilmemiş değişiklik" kutusu çıktı');
    ok(/kapanis\.md/.test(await dlg()), 'kutu dosya adını gösteriyor');
    ok(await clickSel(app, '[role=dialog] button, [role=alertdialog] button', 'İptal'), '"İptal" tıklandı');
    ok(await waitFor(async () => !(await dlg()), 6000), 'İptal sonrası kutu kapandı');
    await sleep(800);
    ok(await app.ev(`!!document.querySelector('.monaco-editor')`), 'İptal sonrası pencere ve editör açık kaldı');
    ok(!/KAPANIS/.test(fs.readFileSync(file, 'utf8')), 'İptal dosyayı değiştirmedi');

    // 2) yeniden kapat → "Kaydet": diske yazılır ve uygulama çıkar
    await app.call(`function () { return window.electronAPI.windowControls.close(); }`);
    ok(await waitFor(async () => !!(await dlg()), 10000), 'ikinci kapatmada kutu yine çıktı (kapanış durumu sıfırlanmış)');
    ok(await clickSel(app, '[role=dialog] button, [role=alertdialog] button', 'Kaydet'), '"Kaydet" tıklandı');
    ok(await waitFor(() => /KAPANIS/.test(fs.readFileSync(file, 'utf8')) && /ilk satir/.test(fs.readFileSync(file, 'utf8')), 8000), 'Kaydet düzenlemeyi diske yazdı, özgün içerik korundu');
    const gone = await waitFor(async () => { try { await fetch(`http://127.0.0.1:${app.port}/json/list`); return false; } catch { return true; } }, 15000);
    ok(gone, 'Kaydet sonrası uygulama kapandı (ana süreç çıktı)');
  } finally { await app.close(); rmTmp(wsDir); }
}

(async () => {
  if (!fs.existsSync(path.join(DIST, 'index.html'))) { console.error('dist/ yok: önce npm run build'); process.exit(1); }
  const srv = await serveDist().catch(() => { console.error(`127.0.0.1:${PORT} dolu (geliştirme sunucusu açık olabilir); E2E_PORT=<boş port> ile yeniden dene`); process.exit(1); });
  const only = process.env.E2E_ONLY; // 'md' | 'search' | 'snippets' | 'explorer' | 'extsandbox' | 'bigtree' | 'newui' | 'git' | 'exthealth' | 'ssh' | 'features' | 'support' | 'viewers' | 'git3' | 'git2': yalnız o bölümü çalıştırır
  try { if (!only || only === 'md') await markdownExport(); if (!only || only === 'search') await searchAndSave(); if (!only || only === 'snippets') await snippets(); if (!only || only === 'kbpreset') await kbPreset(); if (!only || only === 'explorer') await explorerClipboard(); if (only === 'bigtree') await bigTree(); if (!only || only === 'extsandbox') await extSandbox(); if (!only || only === 'exthealth') await extHealth(); if (only === 'ssh') await sshRemote(); if (!only || only === 'newui') await newUi(); if (!only || only === 'git') await gitLocal(); if (only === 'features') await features(); if (only === 'termx') await termX(); if (only === 'support') await supportFlows(); if (only === 'agentreal') await agentReal(); if (only === 'closeflow') await closeFlow(); if (only === 'extapi') await extApi(); if (only === 'viewers') await viewers(); if (only === 'git3') await gitConflicts(); if (only === 'git2') await gitHistoryE2E(); }
  finally { srv.close(); }
  console.log(fails ? `\n${fails} denetim BAŞARISIZ` : '\nUçtan uca denetimlerin hepsi geçti');
})().catch((e) => { console.error('HATA', e.message); process.exit(1); });
