// Arayüz duman testi: derlenmiş uygulamayı (dist/) gizli bir Electron penceresinde açar ve çökme, yükleme hatası,
// konsol hatası, ErrorBoundary ekranı, boş arayüz, yatay taşma ve açılış süresini ölçer. Yeni bağımlılık yok (Electron zaten var).
// Çalıştırma: npm run build && npm run smoke:ui   (sonuç: smoke-ui-out/result.json; hata varsa çıkış kodu 1)
// Gizlilik: geçici kullanıcı profili kullanır (gerçek profile dokunmaz), ağa gitmez, istem/kullanıcı verisi toplamaz.
// Kural: docs/brain/actions/qa-automation.md
const { app, BrowserWindow, session } = require('electron');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');

const OUT_DIR = path.join(process.cwd(), 'smoke-ui-out');
const BUDGET_RENDER_MS = Number(process.env.SMOKE_RENDER_BUDGET_MS || 8000); // ilk render bütçesi: aşılırsa uyarı
const HARD_TIMEOUT_MS = 30000;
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
  if (result.consoleErrors.length) add('error', 'konsol-hatasi', `${result.consoleErrors.length} konsol hatası: ${result.consoleErrors[0]}`);
  clearTimeout(hard);
  finish(result.ok ? 0 : 1);
});
