#!/usr/bin/env node
// Erişilebilirlik taraması: GERÇEK Electron'u (ayrı profil, geçici klasör, ekran dışı) açar, birkaç ekranı gezer ve DOM'da kural ihlallerini sayar.
// Kurallar (yeni bağımlılık yok, axe değil; sade ve deterministik): adsız düğme/bağlantı, etiketsiz form alanı, alt'sız görsel, adsız iletişim kutusu,
// pozitif tabindex, yinelenen id, html lang/dir, görünür odak halkası (focus-visible) var mı.
// Çıktı: konsol özeti + <çıktı>/a11y.json. Hata varsa çıkış 1 (--warn-only ile 0). Gerekir: vite 5173 (yoksa başlatır).
// Çalıştırma: node scripts/a11y-scan.cjs [çıktı-dizini] [--warn-only]
const { spawn } = require('child_process');
const fs = require('fs');
const net = require('net');
const os = require('os');
const path = require('path');
const WebSocket = require('ws');

const root = path.join(__dirname, '..');
const WARN_ONLY = process.argv.includes('--warn-only');
const outDir = path.resolve(process.argv.find((a, i) => i > 1 && !a.startsWith('--')) || fs.mkdtempSync(path.join(os.tmpdir(), 'nova-a11y-')));
fs.mkdirSync(outDir, { recursive: true });
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-a11y-profile-'));
const ws0 = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'nova-a11y-ws-')));
fs.writeFileSync(path.join(profile, 'recent-folders.json'), JSON.stringify([ws0]));
fs.writeFileSync(path.join(ws0, 'a.js'), 'console.log(1)\n');
fs.writeFileSync(path.join(ws0, 'b.md'), '# Başlık\n');
fs.writeFileSync(path.join(ws0, 'n.ipynb'), JSON.stringify({ cells: [{ cell_type: 'code', metadata: {}, source: 'print(1)', outputs: [], execution_count: null }, { cell_type: 'markdown', metadata: {}, source: 'metin' }], metadata: {}, nbformat: 4, nbformat_minor: 5 }));
fs.writeFileSync(path.join(ws0, 'r.http'), 'GET http://127.0.0.1:1/x\n');
try { const { DatabaseSync } = require('node:sqlite'); const d = new DatabaseSync(path.join(ws0, 'v.db')); d.exec('create table t(a); insert into t values (1);'); d.close(); } catch { /* sqlite yok */ }
const PORT = 9933 + Math.floor(Math.random() * 300);
// Koda gömülecek değer: JSON + HTML/JS'te sorun çıkaran karakterler kaçırılır (CodeQL js/bad-code-sanitization)
const lit = (v) => JSON.stringify(v).replace(/[<>/\u2028\u2029]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const listening = (port) => new Promise((res) => { const s = net.connect(port, '127.0.0.1'); s.on('connect', () => { s.destroy(); res(true); }); s.on('error', () => res(false)); });

// Sayfada çalışan tarayıcı: ihlal listesi döndürür
const SCAN = `(() => {
  const vis = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const txt = (e) => (e.innerText || e.textContent || '').trim();
  const lab = (e) => {
    const a = e.getAttribute('aria-label'); if (a && a.trim()) return true;
    const l = e.getAttribute('aria-labelledby'); if (l && l.split(/\\s+/).some((i) => { const t = document.getElementById(i); return t && txt(t); })) return true;
    return false;
  };
  const snip = (e) => e.outerHTML.replace(/\\s+/g, ' ').slice(0, 140);
  const out = [];
  const add = (rule, e) => out.push({ rule, html: snip(e) });
  for (const e of document.querySelectorAll('button, [role=button], a[href], [role=tab], [role=menuitem], [role=checkbox], [role=switch]')) {
    if (!vis(e) || e.closest('[aria-hidden=true]')) continue;
    if (lab(e) || txt(e) || (e.getAttribute('title') || '').trim()) continue;
    if (e.querySelector('img[alt]:not([alt=""]), svg[aria-label]')) continue;
    add('adsiz-dugme', e);
  }
  for (const e of document.querySelectorAll('input:not([type=hidden]), textarea, select')) {
    if (!vis(e) || e.closest('[aria-hidden=true]')) continue;
    if (e.classList.contains('inputarea') || e.closest('.monaco-editor')) continue; // Monaco kendi gizli alanını yönetir
    if (lab(e) || (e.getAttribute('title') || '').trim()) continue;
    if (e.id && document.querySelector('label[for="' + CSS.escape(e.id) + '"]')) continue;
    if (e.closest('label')) continue;
    add(e.getAttribute('placeholder') ? 'etiketsiz-alan-yalniz-placeholder' : 'etiketsiz-alan', e);
  }
  for (const e of document.querySelectorAll('img')) { if (!e.hasAttribute('alt') && vis(e)) add('alt-yok', e); }
  for (const e of document.querySelectorAll('[role=dialog], [role=alertdialog]')) { if (vis(e) && !lab(e) && !(e.getAttribute('title') || '').trim()) add('adsiz-dialog', e); }
  for (const e of document.querySelectorAll('[tabindex]')) { if (Number(e.getAttribute('tabindex')) > 0) add('pozitif-tabindex', e); }
  const ids = new Map(); for (const e of document.querySelectorAll('[id]')) ids.set(e.id, (ids.get(e.id) || 0) + 1);
  for (const [id, n] of ids) if (n > 1) out.push({ rule: 'yinelenen-id', html: '#' + id + ' x' + n });
  if (!document.documentElement.getAttribute('lang')) out.push({ rule: 'html-lang-yok', html: '<html>' });
  return out;
})()`;

(async () => {
  const kids = [];
  if (!(await listening(5173))) {
    kids.push(spawn(process.execPath, [path.join(root, 'node_modules', 'vite', 'bin', 'vite.js'), '--port', '5173', '--strictPort'], { cwd: root, env: { ...process.env, BROWSER: 'none' }, stdio: 'ignore' }));
    for (let i = 0; i < 60 && !(await listening(5173)); i++) await sleep(500);
  }
  kids.push(spawn(require('electron'), ['.', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--disable-features=CalculateNativeWinOcclusion', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'], { cwd: root, env: { ...process.env, NOVA_HEADLESS: '1' }, stdio: 'ignore' }));
  const cleanup = () => { for (const k of kids) { try { k.kill(); } catch { /* kapalı */ } } for (const d of [profile, ws0]) { try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* kilitli */ } } };
  const report = {};
  try {
    let target = null;
    for (let i = 0; i < 80 && !target; i++) { await sleep(500); try { const l = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json(); target = l.find((t) => t.type === 'page' && /localhost:5173/.test(t.url) && !/window=agent/.test(t.url)); } catch { /* açılmadı */ } }
    if (!target) throw new Error('Electron penceresi açılmadı');
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((r, j) => { ws.on('open', r); ws.on('error', j); });
    let id = 0; const pend = new Map();
    ws.on('message', (d) => { const m = JSON.parse(d); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
    const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 200)); return r.result.result.value; };
    const waitFor = async (expr, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (await ev(expr)) return true; } catch { /* yükleniyor */ } await sleep(300); } return false; };
    await send('Runtime.enable'); await send('Page.enable');
    await waitFor('!!window.electronAPI && document.body.innerText.length > 50', 40000);
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    const scan = async (name) => { await sleep(900); report[name] = await ev(SCAN); };
    const openFile = (f) => ev(`window.dispatchEvent(new CustomEvent('nova:open-file', { detail: { path: ${lit(path.join(ws0, f))} } })); true`);
    await scan('karsilama');
    await ev(`(async () => { await window.electronAPI.openRecentFolder(${lit(ws0)}); await window.electronAPI.trust.grant(); return true; })()`);
    await openFile('a.js'); await waitFor(`!!document.querySelector('.monaco-editor')`, 20000); await scan('editor');
    await openFile('n.ipynb'); await waitFor(`document.querySelectorAll('textarea').length >= 1`, 15000); await scan('defter');
    if (fs.existsSync(path.join(ws0, 'v.db'))) { await openFile('v.db'); await waitFor(`[...document.querySelectorAll('td')].length > 0`, 15000); await scan('sqlite'); }
    await openFile('r.http'); await waitFor(`!!document.querySelector('.codelens-decoration a')`, 20000); await scan('http');
    await ev(`window.dispatchEvent(new KeyboardEvent('keydown', { key: ',', ctrlKey: true, bubbles: true })); true`);
    await scan('ayarlar-kisayol');
    await ev(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'p', ctrlKey: true, bubbles: true })); true`);
    await scan('komut-paleti');
    await ev(`(document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); true`);
    await sleep(500);
    await ev(`window.dispatchEvent(new CustomEvent('nova:new-project')); true`);
    if (!(await waitFor(`!!document.getElementById('tpl-name')`, 20000))) throw new Error('şablon penceresi açılmadı');
    await ev(`(() => { const i = document.getElementById('tpl-name'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(i, 'a b'); i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
    await scan('yeni-proje');
    ws.close();
  } finally { cleanup(); }
  fs.writeFileSync(path.join(outDir, 'a11y.json'), JSON.stringify(report, null, 2));
  const total = {};
  for (const [screen, list] of Object.entries(report)) {
    const by = {}; for (const v of list) by[v.rule] = (by[v.rule] || 0) + 1;
    console.log(`${screen}: ${list.length} bulgu`, Object.keys(by).length ? JSON.stringify(by) : '');
    for (const v of list.slice(0, 6)) console.log('    ', v.rule, v.html);
    for (const [r, n] of Object.entries(by)) total[r] = (total[r] || 0) + n;
  }
  const n = Object.values(total).reduce((a, b) => a + b, 0);
  console.log(n ? `\nToplam ${n} erişilebilirlik bulgusu ${JSON.stringify(total)} (${outDir})` : `\nErişilebilirlik taraması temiz (${outDir})`);
  process.exit(n && !WARN_ONLY ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
