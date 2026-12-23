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
  return new Promise((resolve, reject) => { srv.once('error', reject); srv.listen(5173, '127.0.0.1', () => resolve(srv)); });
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

async function launch(recent = []) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-e2e-'));
  if (recent.length) fs.writeFileSync(path.join(profile, 'recent-folders.json'), JSON.stringify(recent)); // ana süreç açılışta okur
  const port = 9600 + Math.floor(Math.random() * 300);
  // Örtülü/arka plandaki pencere çizilmezse Monaco satırları boş kalır (Ctrl+S denetimi 2 kez dalgalandı, 22.12.2026): çizimi sürdür
  const RENDER_FLAGS = ['--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-features=CalculateNativeWinOcclusion'];
  const child = spawn(require('electron'), [ROOT, `--user-data-dir=${profile}`, `--remote-debugging-port=${port}`, ...RENDER_FLAGS], { stdio: 'ignore', env: { ...process.env, NOVA_HEADLESS: '1' }, cwd: ROOT });
  let page;
  for (let i = 0; i < 80 && !page; i++) {
    try { const l = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); page = l.find((t) => t.type === 'page' && /localhost:5173/.test(t.url)); } catch { /* henüz yok */ }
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
  const send = (method, params = {}) => new Promise((r) => { const i = ++seq; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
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
  return { send, ev, call, click, clickContaining, key, profile, close: async () => { try { ws.close(); } catch { /* kapalı */ } await close(); } };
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
    ok(await app.call(`function () { const l = document.querySelector('[aria-live=polite].sr-only'); return !!l && /3/.test(l.textContent || ''); }`), 'seçim sayısı ekran okuyucuya duyurulur (canlı bölge)');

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
  const status = () => app.ev(`(document.querySelector('[role=status]')||{}).innerText||''`);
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

(async () => {
  if (!fs.existsSync(path.join(DIST, 'index.html'))) { console.error('dist/ yok: önce npm run build'); process.exit(1); }
  const srv = await serveDist().catch(() => { console.error('127.0.0.1:5173 dolu (geliştirme sunucusu açık olabilir); kapatıp yeniden dene'); process.exit(1); });
  const only = process.env.E2E_ONLY; // 'md' | 'search' | 'snippets' | 'explorer': yalnız o bölümü çalıştırır
  try { if (!only || only === 'md') await markdownExport(); if (!only || only === 'search') await searchAndSave(); if (!only || only === 'snippets') await snippets(); if (!only || only === 'explorer') await explorerClipboard(); if (only === 'bigtree') await bigTree(); }
  finally { srv.close(); }
  console.log(fails ? `\n${fails} denetim BAŞARISIZ` : '\nUçtan uca denetimlerin hepsi geçti');
})().catch((e) => { console.error('HATA', e.message); process.exit(1); });
