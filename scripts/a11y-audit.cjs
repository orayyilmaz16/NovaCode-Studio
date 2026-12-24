#!/usr/bin/env node
// Erişilebilirlik denetimi: GERÇEK Electron'u (derlenmiş dist/, ayrı profil, geçici klasör) 8 dilde açar, ana ekranları gezer ve
// (1) adsız düğme/alan/iletişim kutusu, alt'sız görsel, pozitif tabindex, yinelenen id, html lang/dir,
// (2) role=dialog: aria-modal, ad, odak tuzağı (Tab/Shift+Tab dışarı kaçmaz), Esc ile kapanma,
// (3) odak sırası (Tab gezintisi: görünmeyen hedef, takılma, geri sıçrama),
// (4) metin kontrastı (WCAG AA 4.5:1 / büyük 3:1; renkler değişkenlerden çözülmüş computed style'dan, saf hesap scripts/lib/a11y-rules.cjs),
// (5) RTL (ar): yön, yatay taşma, ekran dışı öğe, ters yerleşim,
// (6) role=radio grupları: tek Tab durağı (roving tabindex), penceredeki aynı adlı düğmeler (ör. iki "Vazgeç")
// Ekranlar: karşılama, editör, Git, Eklentiler, MCP, terminal, ayarlar, komut paleti, sekme grupları, kısayollar, yeni proje, SSH/uzak bağlantı, Bağlantılar, AI paneli;
// her biri koyu VE açık temada (`--themes dark,light`, varsayılan ikisi).
// kurallarını denetler. Yeni bağımlılık yok (ws + electron zaten var); yalnız 127.0.0.1; geçici profil/klasörler iş bitince silinir.
// Çıktı: konsol özeti + <çıktı>/a11y-audit.json. Hata varsa çıkış 1 (--warn-only 0; --strict uyarıyı da hata sayar).
// Çalıştırma: npm run build && npm run a11y:audit [-- --langs tr,ar] [--themes dark,light] [--out dizin] [--warn-only] [--strict]   (A11Y_PORT: dist sunucusu portu, varsayılan 5461)
// Kural: docs/brain/actions/qa-automation.md
const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const WebSocket = require('ws');
const R = require('./lib/a11y-rules.cjs');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.A11Y_PORT || 5461);
const argv = process.argv.slice(2);
const flag = (n) => argv.includes(n);
const opt = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : undefined; };
const LANGS = R.parseLangs(opt('--langs'));
const THEMES = R.parseThemes(opt('--themes'));
const outDir = path.resolve(opt('--out') || fs.mkdtempSync(path.join(os.tmpdir(), 'nova-a11y-audit-')));
fs.mkdirSync(outDir, { recursive: true });
/** Rapora giren ekran metinlerinden dosya yolları ve kullanıcı klasörleri çıkarılır (gizlilik: gerçek kullanıcı adı/yol yazılmaz). */
const redact = (x) => String(x).replace(/[A-Za-z]:[\\/][^\s"'<>]*/g, '<yol>').replace(/\/(?:Users|home)\/[^\s"'<>/]+[^\s"'<>]*/g, '<yol>');
/** src/i18n/<dosya>.ts içinden bir anahtarın verilen dildeki metni (düz sabit dizge; sözlük kalıbı: anahtar: { tr: "...", en: "..." }). */
const dictText = (file, k, lang) => {
  const src = fs.readFileSync(path.join(ROOT, 'src', 'i18n', file + '.ts'), 'utf8');
  const i = src.indexOf(k + ': {'); if (i < 0) throw new Error(`${file}: ${k} yok`);
  const blk = src.slice(i, src.indexOf('\n  },', i));
  const m = new RegExp('\\b' + lang + ': "((?:[^"\\\\]|\\\\.)*)"').exec(blk); if (!m) throw new Error(`${file}.${k}.${lang} yok`);
  return JSON.parse('"' + m[1] + '"');
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const lit = (v) => JSON.stringify(v).replace(/[<>/\u2028\u2029]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.wasm': 'application/wasm' };

/** dist/ URL → mutlak yol tablosu (istekteki metin hiçbir zaman dosya yolu olmaz; yol dışına çıkış yok). */
function distTable(dir = DIST, base = '') {
  const t = new Map();
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) for (const [k, v] of distTable(path.join(dir, e.name), `${base}/${e.name}`)) t.set(k, v);
    else if (e.isFile()) t.set(`${base}/${e.name}`, path.join(dir, e.name));
  }
  return t;
}
function serveDist() {
  const table = distTable();
  const srv = http.createServer((req, res) => {
    let u = '/';
    try { u = decodeURIComponent((req.url || '/').split('?')[0]); } catch { res.writeHead(400); return res.end(); }
    const f = table.get(u === '/' ? '/index.html' : u);
    if (!f) { res.writeHead(404); return res.end(); }
    fs.readFile(f, (e, buf) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); res.end(buf); });
  });
  return new Promise((resolve, reject) => { srv.once('error', reject); srv.listen(PORT, '127.0.0.1', () => resolve(srv)); });
}

// Sayfada çalışan tarayıcı: ihlaller + kontrast örnekleri + RTL ölçümleri. `expected` = beklenen dil.
const PAGE = (expected) => `((expected) => {
  const vis = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const txt = (e) => (e.innerText || e.textContent || '').trim();
  const lab = (e) => {
    const a = e.getAttribute('aria-label'); if (a && a.trim()) return true;
    const l = e.getAttribute('aria-labelledby'); if (l && l.split(/\\s+/).some((i) => { const t = document.getElementById(i); return t && txt(t); })) return true;
    return false;
  };
  const snip = (e) => e.outerHTML.replace(/\\s+/g, ' ').slice(0, 140);
  const issues = []; const add = (rule, e) => issues.push({ rule, html: snip(e) });
  for (const e of document.querySelectorAll('button, [role=button], a[href], [role=tab], [role=menuitem], [role=checkbox], [role=switch], [role=separator][tabindex], [role=slider], [role=combobox], [role=radio]')) {
    if (!vis(e) || e.closest('[aria-hidden=true]')) continue;
    if (lab(e) || txt(e) || (e.getAttribute('title') || '').trim()) continue;
    if (e.querySelector('img[alt]:not([alt=""]), svg[aria-label]')) continue;
    add('adsiz-dugme', e);
  }
  for (const e of document.querySelectorAll('input:not([type=hidden]), textarea, select')) {
    if (!vis(e) || e.closest('[aria-hidden=true]')) continue;
    if (e.classList.contains('inputarea') || e.closest('.monaco-editor') || e.classList.contains('xterm-helper-textarea')) continue;
    if (lab(e) || (e.getAttribute('title') || '').trim()) continue;
    if (e.id && document.querySelector('label[for="' + CSS.escape(e.id) + '"]')) continue;
    if (e.closest('label')) continue;
    add(e.getAttribute('placeholder') ? 'etiketsiz-alan-yalniz-placeholder' : 'etiketsiz-alan', e);
  }
  for (const e of document.querySelectorAll('img')) { if (!e.hasAttribute('alt') && vis(e)) add('alt-yok', e); }
  for (const e of document.querySelectorAll('[role=dialog], [role=alertdialog]')) {
    if (!vis(e)) continue;
    if (!lab(e) && !(e.getAttribute('title') || '').trim()) add('adsiz-dialog', e);
    if (e.getAttribute('aria-modal') !== 'true') add('dialog-aria-modal-yok', e);
  }
  for (const e of document.querySelectorAll('[tabindex]')) { if (Number(e.getAttribute('tabindex')) > 0) add('pozitif-tabindex', e); }
  // role=radio grubu tek Tab durağı olmalı (roving tabindex): birden çok düğme tabindex!=-1 ise her biri ayrı durak olur
  for (const g of document.querySelectorAll('[role=radiogroup]')) {
    if (!vis(g) || g.closest('[aria-hidden=true]')) continue;
    const rs = [...g.querySelectorAll('[role=radio]')].filter((r) => !r.disabled && vis(r));
    if (rs.length > 1 && rs.filter((r) => r.tabIndex >= 0).length > 1) add('radio-coklu-tab-duragi', g);
  }
  // Pencerede aynı erişilebilir adlı birden çok düğme (ör. başlıktaki X ve alttaki düğme ikisi de "Vazgeç"): ayırt edilemez
  for (const d of document.querySelectorAll('[role=dialog], [role=alertdialog]')) {
    if (!vis(d)) continue;
    const names = new Map();
    for (const b of d.querySelectorAll('button, [role=button]')) {
      if (!vis(b) || b.disabled || b.closest('[aria-hidden=true], [role=listbox], [role=menu], [role=tablist], [role=radiogroup], ul, ol, table, [role=grid], [role=tree]')) continue;
      const n = ((b.getAttribute('aria-label') || txt(b) || b.getAttribute('title') || '') + '').trim().toLowerCase();
      if (n) names.set(n, (names.get(n) || 0) + 1);
    }
    for (const [n, c] of names) if (c > 1) issues.push({ rule: 'dialog-ayni-adli-dugme', html: '"' + n + '" x' + c });
  }
  const ids = new Map(); for (const e of document.querySelectorAll('[id]')) ids.set(e.id, (ids.get(e.id) || 0) + 1);
  for (const [id, n] of ids) if (n > 1) issues.push({ rule: 'yinelenen-id', html: '#' + id + ' x' + n });
  const root = document.documentElement;
  if (!root.getAttribute('lang')) issues.push({ rule: 'html-lang-yok', html: '<html>' });
  else if (root.getAttribute('lang') !== expected) issues.push({ rule: 'html-lang-uyumsuz', html: 'lang=' + root.getAttribute('lang') + ' beklenen=' + expected });

  // Kontrast örnekleri (renkler computed style'dan: CSS değişkenleri çözülmüş gelir; oklch/color-mix canvas ile sRGB'ye çevrilir)
  const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true });
  const rgba = (c) => { if (/^rgba?\\(/.test(c)) return c; cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return 'rgba(' + d[0] + ',' + d[1] + ',' + d[2] + ',' + (d[3] / 255) + ')'; };
  const alphaOf = (c) => { const m = /rgba?\\([^)]*?[,/ ]\\s*([\\d.]+%?)\\s*\\)$/.exec(c); return m ? (m[1].endsWith('%') ? parseFloat(m[1]) / 100 : parseFloat(m[1])) : 1; };
  const samples = new Map();
  for (const e of document.body.querySelectorAll('*')) {
    if (e.closest('.monaco-editor, svg, .xterm, [aria-hidden=true], .sr-only, script, style')) continue;
    let own = false; for (const n of e.childNodes) if (n.nodeType === 3 && n.nodeValue.trim().length > 0) { own = true; break; }
    if (!own || !vis(e)) continue;
    if (e.closest(':disabled, [aria-disabled=true]')) continue;
    const cs = getComputedStyle(e);
    if (cs.webkitTextFillColor && /^rgba\\(0, 0, 0, 0\\)$/.test(cs.webkitTextFillColor)) continue; // degrade metin vb.
    let op = 1; const layers = []; let unknown = false;
    for (let a = e; a && a.nodeType === 1; a = a.parentElement) {
      const s = getComputedStyle(a);
      op *= parseFloat(s.opacity) || 0;
      if (s.backgroundImage && s.backgroundImage !== 'none') { unknown = true; break; }
      const bg = rgba(s.backgroundColor);
      if (alphaOf(bg) > 0) { layers.push(bg); if (alphaOf(bg) >= 0.999) break; }
    }
    if (unknown || op <= 0.05) continue;
    layers.reverse();
    const fg = rgba(cs.color);
    const size = parseFloat(cs.fontSize) || 13; const weight = cs.fontWeight;
    const key = fg + '|' + layers.join('>') + '|' + size + '|' + weight + '|' + op.toFixed(2);
    const o = samples.get(key);
    if (o) o.n++; else if (samples.size < 600) samples.set(key, { fg, layers, size, weight, opacity: op, n: 1, text: txt(e).slice(0, 28), html: snip(e).slice(0, 110) });
  }

  // RTL ölçümleri
  const outside = [];
  for (const e of document.body.querySelectorAll('*')) {
    if (outside.length >= 8) break;
    const r = e.getBoundingClientRect();
    if (r.width < 4 || r.height < 4 || (r.right <= innerWidth + 2 && r.left >= -2)) continue;
    if (!vis(e) || e.closest('.sr-only, [aria-hidden=true], [hidden], .monaco-editor, .xterm, svg')) continue;
    let clipped = false;
    for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const s = getComputedStyle(a); if (s.overflowX !== 'visible' || s.position === 'fixed') { clipped = true; break; } }
    if (clipped || getComputedStyle(e).position === 'fixed') continue;
    outside.push({ id: e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + '.' + String(e.className || '').split(' ')[0].slice(0, 30), side: r.left < -2 ? 'sol' : 'sağ' });
  }
  const nav = document.querySelector('nav'); const ed = document.querySelector('.monaco-editor');
  const center = (e) => { if (!e) return NaN; const r = e.getBoundingClientRect(); return r.x + r.width / 2; };
  return { issues, samples: [...samples.values()], rtl: { dir: getComputedStyle(root).direction, docScrollW: root.scrollWidth, docClientW: root.clientWidth, outside, sidebarX: center(nav), editorX: center(ed) } };
})(${lit(expected)})`;

(async () => {
  if (!fs.existsSync(path.join(DIST, 'index.html'))) { console.error('dist/ yok: önce npm run build'); process.exit(1); }
  const srv = await serveDist().catch(() => { console.error(`127.0.0.1:${PORT} dolu; A11Y_PORT=<boş port> ile yeniden dene`); process.exit(1); });
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-a11y-profile-'));
  const ws0 = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'nova-a11y-ws-')));
  fs.writeFileSync(path.join(profile, 'recent-folders.json'), JSON.stringify([ws0]));
  fs.writeFileSync(path.join(ws0, 'a.js'), 'console.log(1)\n');
  fs.writeFileSync(path.join(ws0, 'b.md'), '# Başlık\n');
  try { execFileSync('git', ['init', '-q'], { cwd: ws0, stdio: 'ignore' }); } catch { /* git yok: Git ekranı boş depo uyarısı gösterir */ }
  const cdpPort = 9400 + Math.floor(Math.random() * 300);
  const child = spawn(require('electron'), [ROOT, `--user-data-dir=${profile}`, `--remote-debugging-port=${cdpPort}`, '--disable-features=CalculateNativeWinOcclusion', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'], { stdio: 'ignore', env: { ...process.env, NOVA_HEADLESS: '1', NOVA_DEV_PORT: String(PORT) }, cwd: ROOT });
  const cleanup = () => {
    try { execFileSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' }); } catch { try { child.kill(); } catch { /* kapalı */ } }
    srv.close();
    setTimeout(() => { for (const d of [profile, ws0]) { try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 8, retryDelay: 400 }); } catch { /* kilitli */ } } }, 1500).unref?.();
  };
  const report = {}; const contrast = new Map(); // dil -> ekran -> bulgu; kontrast: anahtar -> toplu kayıt
  try {
    let target = null;
    for (let i = 0; i < 80 && !target; i++) { await sleep(500); try { const l = await (await fetch(`http://127.0.0.1:${cdpPort}/json`)).json(); target = l.find((t) => t.type === 'page' && new RegExp(`localhost:${PORT}`).test(t.url) && !/window=agent/.test(t.url)); } catch { /* açılmadı */ } }
    if (!target) throw new Error('Electron penceresi açılmadı');
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((r, j) => { ws.on('open', r); ws.on('error', j); });
    let id = 0; const pend = new Map();
    ws.on('message', (d) => { const m = JSON.parse(d); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
    const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
    const ev = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 240)); return r.result.result.value; };
    const waitFor = async (expr, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (await ev(expr)) return true; } catch { /* yükleniyor */ } await sleep(250); } return false; };
    const key = async (k, vk, mods = 0) => { for (const type of ['rawKeyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, modifiers: mods, key: k, code: k, windowsVirtualKeyCode: vk }); };
    const combo = (k, extra = {}) => ev(`window.dispatchEvent(new KeyboardEvent('keydown', Object.assign({ key: ${lit(k)}, bubbles: true }, ${lit(extra)}))); true`);
    await send('Runtime.enable'); await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
    const closeAll = async () => { for (let i = 0; i < 3; i++) { await key('Escape', 27); await sleep(150); } };
    const info = `(() => { const a = document.activeElement; if (!a) return null; const r = a.getBoundingClientRect(); const s = getComputedStyle(a); return { id: a.tagName.toLowerCase() + (a.id ? '#' + a.id : '') + '[' + (a.getAttribute('aria-label') || (a.innerText || '').replace(/\\s+/g, ' ').trim().slice(0, 20) || a.getAttribute('role') || '') + ']@' + Math.round(r.x) + ',' + Math.round(r.y), x: r.x, y: r.y, w: r.width, h: r.height, vis: s.visibility !== 'hidden' && s.display !== 'none', dlg: !!a.closest('[role=dialog][aria-modal=true],[role=alertdialog]') }; })()`;
    const tabWalk = async (n, shift = false) => { const seq = []; for (let i = 0; i < n; i++) { await key('Tab', 9, shift ? 8 : 0); await sleep(70); const x = await ev(info); if (x) seq.push(x); } return seq; };

    if (!(await waitFor(`!!window.electronAPI && document.body && document.body.innerText.length > 50`, 40000))) throw new Error('arayüz açılmadı');
    for (const lang of LANGS) {
      for (const theme of THEMES) {
      const rk = R.reportKey(lang, theme);
      report[rk] = {};
      // Dil ve tema ayarı yalnız bu cihazın localStorage'ında (varsayılanlara dokunmaz); yeniden yükle
      await ev(`localStorage.setItem('nova.settings.v1', JSON.stringify({ v: 5, values: { language: ${lit(lang)}, themeMode: ${lit(theme)} } })); true`);
      await send('Page.reload', {});
      await sleep(1200);
      if (!(await waitFor(`!!window.electronAPI && document.documentElement.lang === ${lit(lang)} && document.documentElement.dataset.theme === ${lit(theme)} && document.body.innerText.length > 50`, 40000))) throw new Error(`${rk}: arayüz açılmadı`);
      const scan = async (name, { dialog = false, focus = 0 } = {}) => {
        await sleep(900);
        const res = await ev(PAGE(lang));
        const list = [...res.issues, ...R.rtlIssues(res.rtl, lang)].map((v) => ({ ...v, html: redact(v.html) }));
        for (const s of res.samples) {
          const v = R.contrastVerdict({ fg: s.fg, bgLayers: s.layers, size: s.size, weight: s.weight, opacity: s.opacity });
          if (!v || v.pass) continue;
          const k = `${s.fg}|${s.layers.join('>')}|${s.size}|${s.weight}`;
          const c = contrast.get(k) || { ratio: v.ratio, need: v.need, fg: s.fg, bg: s.layers.join('>'), size: s.size, weight: s.weight, n: 0, screens: new Set(), sample: redact(s.text), html: redact(s.html) };
          c.n += s.n; c.screens.add(`${rk}/${name}`); contrast.set(k, c);
          list.push({ rule: 'kontrast-dusuk', html: redact(`${v.ratio}:1 < ${v.need}:1 "${s.text}" ${s.html.slice(0, 60)}`) });
        }
        if (dialog) {
          if (process.env.A11Y_DEBUG) console.log(`  [${rk}/${name}] pencereler:`, await ev(`[...document.querySelectorAll('[role=dialog],[role=alertdialog]')].map((d) => (d.getAttribute('aria-label') || d.getAttribute('aria-labelledby') || '?') + '/' + d.getAttribute('aria-modal') + '/' + d.tagName).join(' ; ')`), 'odak:', await ev(info).then((x) => x && x.id), '| odaklanabilir:', await ev(`[...document.querySelector('[role=dialog][aria-modal=true]').querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter((el) => el.offsetParent !== null).map((e) => (e.getAttribute('aria-label') || e.innerText || e.tagName).replace(/\\s+/g, ' ').slice(0, 12)).join(' > ')`));
          if (!(await ev(`!!document.querySelector('[role=dialog][aria-modal=true],[role=alertdialog]')`))) list.push({ rule: 'dialog-acilmadi', html: name });
          else {
            const walk = [...(await tabWalk(14)), ...(await tabWalk(3, true))];
            if (walk.some((x) => !x.dlg)) list.push({ rule: 'dialog-odak-tuzagi-yok', html: walk.find((x) => !x.dlg).id });
            if (process.env.A11Y_DEBUG) console.log(`  [${rk}/${name}] odak:`, walk.map((x) => x.id).join(' > '));
            list.push(...R.focusOrderIssues(walk, { dir: res.rtl.dir, noBackJump: true }));
          }
        } else if (focus) { await ev(`(() => { const a = document.activeElement; if (a && a !== document.body && a.blur) a.blur(); return true; })()`); const walk = await tabWalk(focus); if (process.env.A11Y_DEBUG) console.log(`  [${rk}/${name}] odak:`, walk.map((x) => x.id).join(' > ')); list.push(...R.focusOrderIssues(walk, { dir: res.rtl.dir })); }
        report[rk][name] = list;
      };
      const dialogScreen = async (name, open) => {
        await closeAll(); await open();
        await waitFor(`!!document.querySelector('[role=dialog][aria-modal=true],[role=alertdialog]')`, 6000); // gecikmeli yüklenen pencereler
        await scan(name, { dialog: true });
        await key('Escape', 27); await sleep(500);
        const left = await ev(`(() => { const d = document.querySelector('[role=dialog][aria-modal=true],[role=alertdialog]'); return d ? (d.getAttribute('aria-label') || d.getAttribute('aria-labelledby') || '') + ' | focus=' + (document.activeElement ? document.activeElement.tagName : '-') : ''; })()`);
        if (left) { report[rk][name].push({ rule: 'dialog-esc-kapanmiyor', html: `${name}: ${left}` }); await closeAll(); }
      };

      await scan('karsilama', { focus: 12 });
      await ev(`(async () => { await window.electronAPI.openRecentFolder(${lit(ws0)}); await window.electronAPI.trust.grant(); return true; })()`);
      await ev(`window.dispatchEvent(new CustomEvent('nova:open-file', { detail: { path: ${lit(path.join(ws0, 'a.js'))} } })); true`);
      await waitFor(`!!document.querySelector('.monaco-editor')`, 20000);
      // Monaco, Tab'ı girinti için yakalar (bilinen davranış; Ctrl+M kapatır). Denetim yalnız Tab gezintisini ölçer: yakalamayı kapat (genel durum)
      await ev(`(() => { const x = document.querySelector('.monaco-editor textarea.inputarea, .monaco-editor .native-edit-context, .monaco-editor [role=textbox]'); if (x) x.focus(); return !!x; })()`);
      await key('m', 77, 2); await sleep(250);
      await scan('editor', { focus: 30 });
      await dialogScreen('ayarlar', () => combo(',', { ctrlKey: true }));
      await dialogScreen('komut-paleti', () => combo('p', { ctrlKey: true }));
      await dialogScreen('sekme-gruplari', () => ev(`window.dispatchEvent(new Event('nova:tab-sets')); true`));
      await dialogScreen('kisayol-sayfasi', () => combo('F1', { ctrlKey: true }));
      await dialogScreen('yeni-proje', () => ev(`window.dispatchEvent(new CustomEvent('nova:new-project')); true`));
      // SSH/uzak bağlantı penceresi: komut paletinden (ana pencerede olay yok); komut adı sözlük dosyasından o dilde okunur
      await dialogScreen('ssh-uzak-baglanti', async () => {
        await combo('P', { ctrlKey: true, shiftKey: true });
        await waitFor(`!!document.querySelector('[role=dialog] input')`, 6000);
        await send('Input.insertText', { text: dictText('uiTextRemote', 'rmConnect', lang).replace(/[….]+$/, '').slice(0, 14) });
        await sleep(400); await key('Enter', 13); await sleep(600);
      });
      await dialogScreen('baglantilar', () => ev(`window.dispatchEvent(new Event('nova:connectors')); true`));
      await closeAll();
      // Kenar çubuğu panelleri: etkinlik çubuğundan (simge sınıfıyla; etiketler dile bağlı), Eklentiler Ctrl+Shift+X
      const pick = (sel) => ev(`(() => { const b = document.querySelector(${lit(sel)}); if (!b) return false; b.click(); return true; })()`);
      if (await pick('nav button.ab-item:has(svg.lucide-git-branch)')) { await sleep(600); await scan('git', { focus: 14 }); } else report[rk].git = [{ rule: 'ekran-acilmadi', html: 'git' }];
      await combo('x', { ctrlKey: true, shiftKey: true });
      await sleep(600); await scan('eklentiler', { focus: 14 });
      if (await pick('nav button.ab-item[aria-pressed]')) { await sleep(600); await scan('mcp', { focus: 14 }); } // MCP yoksa (kullanılamıyor) atlanır
      await pick('nav button.ab-item:has(svg.lucide-files)');
      await combo('`', { ctrlKey: true });
      await waitFor(`!!document.querySelector('.xterm')`, 15000);
      await sleep(1500); await scan('terminal', { focus: 10 });
      await combo('`', { ctrlKey: true }); await sleep(300);
      await closeAll();
      await ev(`window.dispatchEvent(new Event('nova:ai-ask')); true`);
      await waitFor(`!!document.querySelector('.ai-scroll') || !!document.querySelector('textarea')`, 15000);
      await scan('ai-paneli', { focus: 14 });
      await closeAll();
      console.log(`${rk}: ${Object.values(report[rk]).reduce((a, l) => a + l.length, 0)} bulgu`);
      }
    }
    ws.close();
  } finally { cleanup(); }

  fs.writeFileSync(path.join(outDir, 'a11y-audit.json'), JSON.stringify({ report, kontrast: [...contrast.values()].map((c) => ({ ...c, screens: [...c.screens] })).sort((a, b) => a.ratio - b.ratio) }, null, 2));
  const sm = R.summarize(report);
  for (const [lang, screens] of Object.entries(report)) for (const [screen, list] of Object.entries(screens)) {
    const rules = list.filter((v) => v.rule !== 'kontrast-dusuk');
    if (rules.length) { console.log(`${lang}/${screen}: ${rules.length}`); for (const v of rules.slice(0, 5)) console.log('    ', v.rule, v.html); }
  }
  const worst = [...contrast.values()].sort((a, b) => a.ratio - b.ratio).slice(0, 12);
  if (worst.length) { console.log(`\nKontrast: ${contrast.size} farklı renk çifti AA altında (en kötü ${worst.length}):`); for (const c of worst) console.log(`  ${c.ratio}:1 (gerek ${c.need}) ${c.fg} / ${c.bg} ${c.size}px "${c.sample}" ×${c.n} [${[...c.screens].slice(0, 2).join(', ')}]`); }
  console.log(`\nToplam: ${sm.errors} hata, ${sm.warnings} uyarı ${JSON.stringify(sm.byRule)} (${outDir})`);
  process.exit(R.exitCodeFor(sm, { warnOnly: flag('--warn-only'), strict: flag('--strict') }));
})().catch((e) => { console.error(e); process.exit(1); });
