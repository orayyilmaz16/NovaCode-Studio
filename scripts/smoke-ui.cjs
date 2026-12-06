// Arayüz duman testi: derlenmiş uygulamayı (dist/) gizli bir Electron penceresinde açar ve çökme, yükleme hatası,
// konsol hatası, ErrorBoundary ekranı, boş arayüz, yatay taşma ve açılış süresini ölçer. Yeni bağımlılık yok (Electron zaten var).
// Çalıştırma: npm run build && npm run smoke:ui   (sonuç: smoke-ui-out/result.json; hata varsa çıkış kodu 1)
//   --matrix (npm run smoke:matrix): ek olarak 8 dil × 3 pencere boyutunda açar; çökme, hata ekranı, konsol hatası, yatay taşma, Arapçada RTL.
// Gizlilik: geçici kullanıcı profili kullanır (gerçek profile dokunmaz), ağa gitmez, istem/kullanıcı verisi toplamaz.
// Kural: docs/brain/actions/qa-automation.md
const { app, BrowserWindow, session } = require('electron');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');

const OUT_DIR = path.join(process.cwd(), 'smoke-ui-out');
const BUDGET_RENDER_MS = Number(process.env.SMOKE_RENDER_BUDGET_MS || 8000); // ilk render bütçesi: aşılırsa uyarı
const MATRIX = process.argv.includes('--matrix');
const HARD_TIMEOUT_MS = MATRIX ? 180000 : 30000;
const IDLE_MS = 3000; // ilk render sonrası tembel parça hataları için bekleme
// Bilinen zararsız konsol gürültüsü (web kipinde masaüstü köprüsü yok); gerçek hata değil
const BENIGN = [/electron-?api/i, /Autofill\./, /DevTools/i, /ResizeObserver loop/];

app.disableHardwareAcceleration();
app.setPath('userData', fs.mkdtempSync(path.join(os.tmpdir(), 'nova-smoke-')));

const result = { ok: true, startedAt: new Date().toISOString(), renderMs: null, findings: [], consoleErrors: [], pageErrors: [] };
const add = (severity, rule, detail) => { result.findings.push({ severity, rule, detail }); if (severity === 'error') result.ok = false; };

function finish(code) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, 'result.json'), JSON.stringify(result, null, 2));
  const line = (f) => `  ${f.severity === 'error' ? 'HATA ' : 'UYARI'} [${f.rule}] ${f.detail}`;
  console.log(`Arayüz duman testi: ${result.ok ? 'GEÇTİ' : 'KALDI'} · ilk render ${result.renderMs ?? '?'} ms · ${result.findings.length} bulgu`);
  result.findings.forEach((f) => console.log(line(f)));
  app.exit(code);
}

const LANGS = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];
const SIZES = [[1280, 800], [900, 600], [640, 480]];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const PROBE = `(() => {
  const root = document.getElementById('root');
  return {
    rendered: (root?.childElementCount || 0) > 0,
    alert: !!root?.querySelector('[role="alert"]'),
    overflowX: document.documentElement.scrollWidth - window.innerWidth,
    dir: document.documentElement.dir || document.body.dir || 'ltr',
    sig: (() => { let h = 0; const t = (root?.innerText || ''); for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return h; })(),
  };
})()`;

// Dil × boyut matrisi: dili ayar deposuna yazıp sayfayı yeniden yükler (gerçek kullanıcı yoluyla aynı: language ayarı)
async function runMatrix(win, wc) {
  result.matrix = [];
  for (const lang of LANGS) {
    await wc.executeJavaScript(`localStorage.setItem('nova.settings.v1', JSON.stringify({ v: 5, values: { language: ${JSON.stringify(lang)} } }))`).catch(() => undefined);
    for (const [w, h] of SIZES) {
      win.setSize(w, h);
      await new Promise((r) => { wc.once('did-finish-load', r); wc.reload(); });
      let p = null;
      for (let i = 0; i < 150; i++) { p = await wc.executeJavaScript(PROBE).catch(() => null); if (p && p.rendered) break; await sleep(100); }
      await sleep(700);
      p = await wc.executeJavaScript(PROBE).catch(() => p);
      const cell = { lang, w, h, rendered: !!(p && p.rendered), alert: !!(p && p.alert), overflowX: p ? p.overflowX : null, dir: p ? p.dir : null, sig: p ? p.sig : null };
      result.matrix.push(cell);
      const where = `${lang} ${w}x${h}`;
      if (!cell.rendered) add('error', 'matris-bos', `${where}: arayüz çizilmedi`);
      else if (cell.alert) add('error', 'matris-hata-siniri', `${where}: ErrorBoundary ekranı`);
      if (cell.rendered && cell.overflowX > 1) add('warn', 'matris-tasma', `${where}: ${cell.overflowX}px yatay taşma`);
      if (cell.rendered && lang === 'ar' && cell.dir !== 'rtl') add('warn', 'matris-rtl', `ar ${w}x${h}: düzen sağdan sola değil (dir=${cell.dir})`);
    }
  }
  // Koruma: dil gerçekten uygulandı mı? Hepsi aynı metni üretiyorsa matris anlamsızdır (ayar anahtarı değişmiş olabilir).
  const sigs = new Set(result.matrix.filter((c) => c.rendered && c.w === 1280).map((c) => c.sig));
  if (sigs.size < 4) add('error', 'matris-dil-uygulanmadi', `8 dilde yalnız ${sigs.size} farklı arayüz metni görüldü; language ayarı uygulanmıyor olabilir`);
}

app.whenReady().then(async () => {
  const index = path.join(process.cwd(), 'dist', 'index.html');
  if (!fs.existsSync(index)) { add('error', 'build-yok', 'dist/index.html yok; önce npm run build'); return finish(1); }
  // Dış ağ isteği yok: yalnız yerel dosya
  session.defaultSession.webRequest.onBeforeRequest((d, cb) => cb({ cancel: !/^(file|devtools|data|blob):/.test(d.url) }));

  const win = new BrowserWindow({ show: false, width: 1280, height: 800, webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false } });
  const wc = win.webContents;
  wc.on('render-process-gone', (_e, d) => { add('error', 'cokme', `render süreci düştü: ${d.reason}`); finish(1); });
  wc.on('unresponsive', () => add('error', 'donma', 'sayfa yanıt vermiyor'));
  wc.on('did-fail-load', (_e, code, desc, url, isMain) => { if (isMain) { add('error', 'yukleme', `ana sayfa yüklenemedi: ${desc} (${code})`); finish(1); } });
  wc.on('console-message', (...args) => {
    // Electron ≥ 35: tek olay nesnesi { level: 'error'|…, message }; eski: (event, level:number, message)
    const e = args[0] && typeof args[0] === 'object' && 'message' in args[0] ? args[0] : { level: args[1], message: args[2] };
    const level = typeof e.level === 'string' ? (e.level === 'error' ? 3 : 1) : e.level;
    const msg = String(e.message ?? '');
    if (level >= 3 && !BENIGN.some((re) => re.test(msg))) result.consoleErrors.push(msg.slice(0, 300));
  });

  const hard = setTimeout(() => { add('error', 'zaman-asimi', `${HARD_TIMEOUT_MS} ms içinde bitmedi`); finish(1); }, HARD_TIMEOUT_MS);
  const t0 = Date.now();
  await wc.loadURL(pathToFileURL(index).href).catch(() => undefined);

  // İlk anlamlı render: #root altında içerik
  let rendered = false;
  while (Date.now() - t0 < 20000) {
    rendered = await wc.executeJavaScript('(document.getElementById("root")?.childElementCount||0)>0').catch(() => false);
    if (rendered) break;
    await new Promise((r) => setTimeout(r, 100));
  }
  result.renderMs = rendered ? Date.now() - t0 : null;
  if (!rendered) add('error', 'bos-arayuz', '20 sn içinde arayüz çizilmedi');
  else if (result.renderMs > BUDGET_RENDER_MS) add('warn', 'yavas-acilis', `ilk render ${result.renderMs} ms (bütçe ${BUDGET_RENDER_MS} ms)`);

  if (rendered) {
    await new Promise((r) => setTimeout(r, IDLE_MS));
    const dom = await wc.executeJavaScript(`(() => {
      const root = document.getElementById('root');
      return {
        alert: !!root?.querySelector('[role="alert"]'),
        text: (root?.innerText || '').trim().length,
        overflowX: document.documentElement.scrollWidth - window.innerWidth,
        buttonsNoName: [...document.querySelectorAll('button')].filter((b) => !(b.innerText || b.getAttribute('aria-label') || b.getAttribute('title') || '').trim()).length,
      };
    })()`).catch(() => null);
    if (dom) {
      if (dom.alert) add('error', 'hata-siniri', 'ErrorBoundary ekranı görünüyor (role=alert)');
      if (dom.text < 10) add('error', 'bos-metin', 'arayüzde görünür metin yok');
      if (dom.overflowX > 1) add('warn', 'yatay-tasma', `sayfa ${dom.overflowX}px yatay taşıyor`);
      if (dom.buttonsNoName > 0) add('warn', 'adsiz-dugme', `${dom.buttonsNoName} düğme erişilebilir ad taşımıyor (aria-label/title/metin)`);
    }
  }
  if (MATRIX && rendered) await runMatrix(win, wc);
  if (result.consoleErrors.length) add('error', 'konsol-hatasi', `${result.consoleErrors.length} konsol hatası: ${result.consoleErrors[0]}`);
  clearTimeout(hard);
  finish(result.ok ? 0 : 1);
});
