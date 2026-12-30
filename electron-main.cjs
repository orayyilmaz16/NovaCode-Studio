const { app, BrowserWindow, ipcMain, shell, protocol, net, safeStorage } = require('electron');

// Tek örnek kilidi EN BAŞTA: ikinci örnek ağır modülleri yüklemeden hemen çıkar (P-20).
if (!app.requestSingleInstanceLock()) {
  app.quit();
  return;
}

const path = require('path');
const fs = require('fs');
const { safeHttpsUrl } = require('./electron/security/external-url.cjs');
const { pathToFileURL } = require('url');
const { execFile } = require('child_process');
// V8 kod önbelleği: paketli uygulamada ana süreç modüllerinin derlemesi ikinci açılıştan itibaren atlanır (Node 22.1+).
// İçerik anahtarlıdır (kaynak değişince eskir); yalnız derlenmiş uygulama kodu tutulur, kullanıcı verisi yoktur.
try { if (app.isPackaged && typeof require('module').enableCompileCache === 'function') require('module').enableCompileCache(path.join(app.getPath('userData'), 'v8-cache')); } catch { /* önbellek yoksa normal yükleme */ }
// Yerel açılış/kapanış süre ölçümü (NOVA_PERF=1 ya da --nova-perf): docs/brain/actions/performance.md
const perfOn = process.env.NOVA_PERF === '1' || process.argv.includes('--nova-perf');
const perfLib = require('./electron/app/perf.cjs');
const perf = perfLib.create({
  enabled: perfOn,
  file: process.env.NOVA_PERF_FILE || path.join(app.getPath('userData'), 'perf-startup.json'),
  version: app.getVersion(),
});
perf.mark('main-start');
const stopRequireTrack = perf.trackRequires(require('module')); // NOVA_PERF=1: ağır modül yüklemeleri `load:<ad>` olarak raporlanır
const github = require('./electron/git/github.cjs');
const secrets = require('./electron/security/secrets.cjs');
const { createGuards, isValidPath } = require('./electron/security/paths.cjs');
const localHistory = require('./electron/workspace/history.cjs').create({
  userDataDir: app.getPath('userData'),
  getRoot: () => workspaceRoot,
  isInside: (p) => withinWorkspace(p)
});
const preview = require('./electron/workspace/preview.cjs');

// Önizleme ayrı köken (S-01): `nova-preview://` şeması 'ready' öncesi kaydedilmeli; içerik app.whenReady içinde sunulur.
// Yerel eklenti çalışma ortamı: `nova-ext:` şeması (yalnız iki sabit dosya, başlıkla sıkı CSP) aynı çağrıda kaydedilir; işleyici yalnız ayar açıkken eklenir.
const extSandbox = require('./electron/workspace/ext-sandbox.cjs');
protocol.registerSchemesAsPrivileged([preview.PREVIEW_SCHEME_REGISTRATION, extSandbox.SCHEME_REGISTRATION]);
const previewStore = preview.createPreviewStore();

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
// Geliştirme kaynağı: varsayılan 5173. NOVA_DEV_PORT yalnız paketlenmemiş (geliştirme) sürümde, 1024-65535 tam sayı ise geçerlidir
// (otomatik testler başka bir geliştirme sunucusuyla çakışmasın diye); paketli uygulamada yok sayılır, izin verilen kaynak listesi genişlemez.
const DEV_PORT = !app.isPackaged && /^\d{4,5}$/.test(process.env.NOVA_DEV_PORT || '') && Number(process.env.NOVA_DEV_PORT) >= 1024 && Number(process.env.NOVA_DEV_PORT) <= 65535 ? Number(process.env.NOVA_DEV_PORT) : 5173;
const DEV_ORIGIN = `http://localhost:${DEV_PORT}`;

let mainWindow;
// Ayrı Ajanlar penceresi electron/app/agent-window.cjs içinde (aşağıda oluşturulur); burada yalnız getter ile görülür
let agentMod = null;
const agentWindow = () => (agentMod ? agentMod.window() : null);
// Yapay zekâ ve MCP olayları (akış, onay, durum) ajan penceresi açıksa oraya gider; aynı sohbet deposu iki yerde birden akmasın
// Ön ısıtılmış gizli pencere olayları yutmasın: yalnız görünür ajan penceresine gidilir, aksi hâlde ana pencereye
const aiWindow = () => { const a = agentWindow(); return a && !a.isDestroyed() && a.isVisible() ? a : mainWindow; };

// Her IPC kanalı yalnız ana pencerenin ana çerçevesinden ve uygulamanın kendi adresinden kabul edilir (kayıtlardan ÖNCE kurulur).
// NOVA_PERF_IPC=1: kanal başına çağrı/süre/yanıt boyutu özeti çıkışta `userData/perf-ipc.json`a yazılır (yalnız kanal adı ve sayılar; içerik yok, ağa gitmez).
const ipcStats = process.env.NOVA_PERF_IPC === '1' ? require('./electron/security/ipc-guard.cjs').createStats() : null;
require('./electron/security/ipc-guard.cjs').install(ipcMain, { getWindow: () => mainWindow, getWindows: () => [mainWindow, agentWindow()], isAllowedUrl: (u) => isAppUrl(u) }, (ch) => console.warn('[ipc] reddedildi:', ch), ipcStats ? ipcStats.record : undefined);
let workspaceRoot = ''; // açık çalışma klasörü (arama ve yapay zekâ araçları yalnız bunun içinde çalışır)

// Yol doğrulama (gerçek yol/symlink çözümlü): electron/security/paths.cjs, testi scripts/tests/paths.test.cjs
const wsRoots = require('./electron/security/roots.cjs').create({ dataFile: path.join(app.getPath('userData'), 'workspace-roots.json'), isTrusted: (p) => require('./electron/security/trust.cjs').isTrusted(p) }); // ek kökler (G69)
const guards = createGuards(() => workspaceRoot, require('fs'), () => wsRoots.list());
const { withinWorkspace } = guards;
const insideWorkspace = (p) => guards.insideWorkspace(p, true);

// Yerel dosya sistemi IPC'si (ağaç, izleyici, fs:*, son klasörler, çalışma klasörü açma): electron/workspace/fs-ipc.cjs
const fsIpc = require('./electron/workspace/fs-ipc.cjs').create({
  getMainWindow: () => mainWindow,
  getRoot: () => workspaceRoot,
  setRoot: (root) => { workspaceRoot = root; wsRoots.setPrimary(root); },
  guards,
  localHistory,
  previewStore,
  getSsh: () => ssh,
  getMcp: () => mcpManager,
});

// ----------------------------------------------------
// Pencere, gezinme güvenliği, kapanış
// ----------------------------------------------------
const CLOSE_TIMEOUT_MS = 5000; // renderer yanıt vermezse (donmuş/yüklenmemiş) pencere kapatılır
let quitting = false;      // app.quit() / güncelleme yeniden başlatması: kapanış denetimi devre dışı
let forceClose = false;    // renderer onayladı ya da zaman aşımı: pencere gerçekten kapanır
let closePending = false;
let closeTimer = null;
let quitAfterClose = false;

const appIndexPath = () => pathToFileURL(path.join(__dirname, 'dist', 'index.html')).pathname;
function isAppUrl(raw) {
  try {
    const u = new URL(raw);
    if (isDev) return u.origin === DEV_ORIGIN;
    return u.protocol === 'file:' && u.pathname === appIndexPath();
  } catch {
    return false;
  }
}

// Dış bağlantı: yalnız https, kimlik bilgisi içermeyen adres
function openExternalSafe(raw) {
  try {
    const safe = safeHttpsUrl(raw);
    if (!safe) return false;
    void shell.openExternal(safe);
    return true;
  } catch {
    return false;
  }
}

function settleClose(allow) {
  if (!closePending) return;
  closePending = false;
  if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
  if (!allow) { quitAfterClose = false; return; }
  forceClose = true;
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.close();
}

// Son tema kipi (yalnız 'dark'/'light', yerel, kişisel veri yok): pencere ilk karede doğru zeminle açılır, açık temada koyu flaş olmaz.
const THEME_FILE = path.join(app.getPath('userData'), 'theme-mode.txt');
function lastThemeBg() {
  try { return fs.readFileSync(THEME_FILE, 'utf8').trim() === 'light' ? '#ffffff' : '#181818'; } catch { return '#181818'; }
}
function saveThemeMode(mode) { try { fs.writeFileSync(THEME_FILE, mode); } catch { /* flaş önleme en iyi çaba */ } }

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1360,
    height: 860,
    // Windows'ta 1920 px ekranın yarısı 960 px: minWidth bunun altında olmalı, yoksa pencere yan yana bölününce komşuya taşar.
    minWidth: 640,
    minHeight: 480,
    backgroundColor: lastThemeBg(),
    title: 'NovaCode Studio',
    // Uygulama simgesi: geliştirmede public/, paketli uygulamada dist/ içinden
    icon: path.join(__dirname, isDev ? 'public' : 'dist', 'icon.png'),
    // Özel başlık çubuğu: Windows/Linux'ta küçült/büyüt/kapat düğmelerini arayüz kendisi çizer (tasarıma uyumlu);
    // macOS'ta sistemin trafik ışıkları kalır.
    ...(process.platform === 'darwin' ? { titleBarStyle: 'hidden' } : { frame: false }),
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'electron-preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      // Preload yalnız `electron` (contextBridge, ipcRenderer, webFrame) kullanır: sandbox ile uyumludur.
      sandbox: true,
      webSecurity: true
    },
    autoHideMenuBar: true,
  });

  // Yalnız uygulamanın kendi sayfasına: tam ekran (F11 / Düzen menüsü) ve dikte için mikrofon; diğer tüm izinler reddedilir.
  mainWindow.webContents.session.setPermissionRequestHandler((wc, permission, cb, details) => {
    if (permission === 'fullscreen') { cb(wc === mainWindow.webContents); return; }
    const types = (details && details.mediaTypes) || [];
    cb(permission === 'media' && types.length > 0 && types.every((m) => m === 'audio') && wc === mainWindow.webContents);
  });
  // Yoklama (navigator.permissions.query, Notification.permission vb.) ve cihaz erişimi (USB/HID/seri/Bluetooth) aynı politikaya bağlı: yalnız ana sayfa, yalnız tam ekran + mikrofon; cihaz seçimi hiç yok.
  mainWindow.webContents.session.setPermissionCheckHandler((wc, permission, _origin, details) => {
    if (!wc || wc !== mainWindow.webContents) return false;
    if (permission === 'fullscreen') return true;
    return permission === 'media' && !!details && details.mediaType === 'audio';
  });
  mainWindow.webContents.session.setDevicePermissionHandler(() => false);

  if (isDev) {
    mainWindow.loadURL(DEV_ORIGIN);
  } else {
    mainWindow.loadFile(path.join(__dirname, 'dist', 'index.html'));
  }

  const sendMax = () => {
    if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('win:maximized', mainWindow.isMaximized());
  };
  mainWindow.on('maximize', sendMax);
  mainWindow.on('unmaximize', sendMax);

  // Ölçüm turunda kapanış: yük bitti VE ilk kare çizildi (ready-to-show); yazılım çizimli sanal ekranda (Linux CI) ilk kare yüklemeden geç gelir.
  let loadedForExit = false, paintedForExit = false;
  const exitWhenReady = () => { if (loadedForExit && paintedForExit) setTimeout(() => app.quit(), 400); };
  mainWindow.once('ready-to-show', () => {
    perf.mark('ready-to-show');
    recordStartup();
    paintedForExit = true; exitWhenReady();
    // NOVA_HEADLESS=1: otomatik testler için pencere ekran dışında, odaksız açılır (render sürer, kullanıcı görmez/etkilemez).
    if (process.env.NOVA_HEADLESS === '1') {
      mainWindow.setPosition(-3200, -3200);
      mainWindow.showInactive();
      return;
    }
    mainWindow.show();
    mainWindow.focus();
  });

  // Dış bağlantı yalnız https; pencere içi gezinme yalnız uygulamanın kendi sayfası (S-11)
  mainWindow.webContents.setWindowOpenHandler(({ url: targetUrl }) => {
    openExternalSafe(targetUrl);
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, targetUrl) => {
    if (isAppUrl(targetUrl)) return;
    event.preventDefault();
    openExternalSafe(targetUrl);
  });
  mainWindow.webContents.on('will-attach-webview', (event) => event.preventDefault());
  mainWindow.webContents.once('did-finish-load', () => {
    perf.mark('did-finish-load');
    perf.flush();
    // NOVA_PERF=1: sayfanın yüklediği kaynak sayısı ve en yavaş 8'i (yalnız dosya adı + süre) rapora girer; dev'de "neden yavaş" sorusunun cevabı.
    if (perfOn) {
      mainWindow.webContents.executeJavaScript(`(() => { const r = performance.getEntriesByType('resource'); return { n: r.length, slow: r.slice().sort((a, b) => b.duration - a.duration).slice(0, 8).map((e) => [e.name.split('?')[0].split('/').pop().slice(0, 40), Math.round(e.duration)]) }; })()`, true)
        .then((info) => { perf.mark('resources:' + info.n); info.slow.forEach(([n, ms]) => perf.addSpan('res:' + n, ms)); perf.flush(); })
        .catch(() => undefined);
    }
    // NOVA_PERF=1: renderer'ın `nova-interactive` işareti (kabuk girdi alabilir) gelince `interactive` aralığı olarak rapora girer (en çok 4 sn beklenir).
    const pollInteractive = () => new Promise((done) => {
      if (!perfOn) return done();
      let tries = 0;
      const tick = () => {
        if (!mainWindow || mainWindow.isDestroyed()) return done();
        mainWindow.webContents.executeJavaScript("JSON.stringify(['nova-boot-js','nova-i18n-ready','nova-interactive'].map((n) => (performance.getEntriesByName(n)[0]||{}).startTime||0))", true).then((j) => JSON.parse(j)).catch(() => [0, 0, 0]).then(([js, i18n, t]) => {
          if (t > 0) { perf.addSpan('boot-js', js); perf.addSpan('i18n-ready', i18n); perf.addSpan('interactive', t); perf.flush(); return done(); }
          if (++tries > 40) return done();
          setTimeout(tick, 100);
        });
      };
      tick();
    });
    // Ölçüm turu (scripts/perf-bench.cjs): yük bitip ağır modüller yüklenince kendiliğinden kapanır; normal kullanımda etkisiz.
    if (perfOn && process.env.NOVA_PERF_EXIT === '1') {
      pollInteractive().then(() => { loadedForExit = true; exitWhenReady(); });
      setTimeout(() => app.quit(), 15000).unref(); // ilk kare hiç gelmezse takılma: boot-check eksik aşamayı raporlar
    }
  });

  // Kapanış: kaydedilmemiş değişiklik denetimi renderer'dadır (app:close-request → app:close-response).
  mainWindow.on('close', (event) => {
    if (quitting || forceClose) return;
    const wc = mainWindow.webContents;
    // Yüklenmemiş/çökmüş sayfa soruyu yanıtlayamaz: doğrudan kapat
    if (wc.isDestroyed() || wc.isCrashed() || wc.isLoading()) return;
    event.preventDefault();
    if (closePending) return;
    closePending = true;
    closeTimer = setTimeout(() => settleClose(true), CLOSE_TIMEOUT_MS);
    wc.send('app:close-request');
  });
  // Renderer onay penceresini açtıysa kullanıcıyı beklemek için zamanlayıcı durur; donma/çökme olursa yeniden başlar
  mainWindow.webContents.on('render-process-gone', () => settleClose(true));
  mainWindow.webContents.on('unresponsive', () => {
    if (!closePending) return;
    if (closeTimer) clearTimeout(closeTimer);
    closeTimer = setTimeout(() => settleClose(true), CLOSE_TIMEOUT_MS);
  });

  mainWindow.on('closed', () => {
    fsIpc.stopFileWatcher();
    if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
    closePending = false;
    forceClose = false;
    mainWindow = null;
    if (agentMod) agentMod.destroy(); // gizli (ön ısıtılmış) ajan penceresi de kapanır
    if (quitAfterClose) { quitAfterClose = false; app.quit(); }
  });
}


// ----------------------------------------------------
// IPC Handlers: Dialogs & Real FS
// ----------------------------------------------------
// Özel pencere düğmeleri: yalnız ana pencerenin kendi sayfasından gelen çağrılar kabul edilir.
const fromMain = (e) => mainWindow && !mainWindow.isDestroyed() && e.sender === mainWindow.webContents;

// Yerel çökme günlüğü (QA): yalnız bu cihazda, ağa gitmez, kişisel veri yazılmaz; Ayarlar → Hakkında'dan görülür/silinir.
// Ayrıntı ve KVKK: docs/brain/actions/qa-automation.md
const crashLog = require('./electron/app/crashlog.cjs').create({ dir: app.getPath('userData'), version: app.getVersion(), platform: process.platform });
// Monitor yalnız gözlemler: Electron'un varsayılan çökme davranışını DEĞİŞTİRMEZ (işlenmeyen söz reddi de buradan geçer).
process.on('uncaughtExceptionMonitor', (err) => crashLog.record('main-exception', err));
// Electron ana sürecinde işlenmeyen söz reddi çökme üretmez, yalnız uyarı basar (Monitor görmez): ayrıca kaydedilir, uyarı korunur.
process.on('unhandledRejection', (reason) => {
  crashLog.record('main-exception', reason instanceof Error ? reason : { name: 'UnhandledRejection', message: String(reason) });
  console.warn('[unhandledRejection]', reason);
});
// Uygulama kapanırken alt süreçlerin düşmesi çökme değildir (before-quit sonrası kayıt yok); dışarıdan sonlandırma crashlog içinde elenir.
let appQuittingForLog = false;
app.on('before-quit', () => { appQuittingForLog = true; });
app.on('render-process-gone', (_e, _wc, details) => { if (!appQuittingForLog) crashLog.record('render-gone', details); });
app.on('child-process-gone', (_e, details) => { if (!appQuittingForLog) crashLog.record('child-gone', details); });
const CRASH_REPORT_KINDS = new Set(['renderer-error', 'renderer-rejection', 'render-boundary']);
ipcMain.on('crashlog:report', (e, kind, info) => {
  if (!fromMain(e) || !CRASH_REPORT_KINDS.has(kind)) return;
  crashLog.report(kind, info && typeof info === 'object' ? { name: info.name, message: info.message, stack: info.stack } : { message: info });
});
ipcMain.handle('crashlog:count', (e) => (fromMain(e) ? crashLog.list().length : 0));
ipcMain.handle('crashlog:text', (e) => (fromMain(e) ? crashLog.text() : ''));
ipcMain.handle('crashlog:clear', (e) => { if (fromMain(e)) crashLog.clear(); return true; });

// Uzak çalışma alanı (SSH/SFTP): sanal yol `ssh://<ana>/<yol>`. Uzak klasör açıkken yerel çalışma klasörü boştur:
// yerel git/LSP/arama/yapay zekâ araçları kapalı kalır (güvenli varsayılan). Ayrıntı: docs/brain/actions/remote-ssh.md
const ssh = require('./electron/remote/ssh.cjs').create({
  getWindow: () => mainWindow,
  userDataDir: app.getPath('userData'),
  ignoredDirs: fsIpc.IGNORED_DIRS,
  tmpPrefix: fsIpc.TMP_PREFIX,
  languageFromExt: fsIpc.languageFromExt,
  fromMain,
  fromAgent: (e) => !!agentMod && agentMod.fromAgent(e),
  onWorkspaceOpened: () => { fsIpc.stopFileWatcher(); workspaceRoot = ''; wsRoots.setPrimary(''); }
});

// Çıkış menüsü/düğmesi de kaydedilmemiş değişiklik denetiminden geçer (pencere kapatma yolu); pencere yoksa doğrudan çıkılır.
ipcMain.handle('app:quit', (e) => {
  if (!fromMain(e)) return;
  quitAfterClose = true;
  mainWindow.close();
});
// Renderer "yaşıyorum, kullanıcıya soruyorum" der: kapanış zamanlayıcısı karar gelene kadar durur
ipcMain.on('app:close-pending', (e) => {
  if (!fromMain(e) || !closePending) return;
  if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
});
// Renderer yanıtı: true = kapat, false = vazgeç
ipcMain.on('app:close-response', (e, allow) => {
  if (fromMain(e) && typeof allow === 'boolean') settleClose(allow);
});

const senderWin = (e) => {
  const w = BrowserWindow.fromWebContents(e.sender);
  return w && !w.isDestroyed() && (w === mainWindow || w === agentWindow()) ? w : null;
};
ipcMain.handle('win:minimize', (e) => { const w = senderWin(e); if (w) w.minimize(); });
ipcMain.handle('win:toggle-maximize', (e) => {
  const w = senderWin(e);
  if (!w) return false;
  if (w.isMaximized()) w.unmaximize(); else w.maximize();
  return w.isMaximized();
});
ipcMain.handle('win:close', (e) => { const w = senderWin(e); if (w) w.close(); });
ipcMain.handle('win:is-maximized', (e) => { const w = senderWin(e); return w ? w.isMaximized() : false; });

// Ajanlar penceresi ve agent:* / workspace:*-wsl kanalları: electron/app/agent-window.cjs
// (git argümanları ve PTY modülü aşağıda tanımlanır; yalnız çağrı anında okunur)
agentMod = require('./electron/app/agent-window.cjs').create({
  isDev,
  devOrigin: DEV_ORIGIN,
  getMainWindow: () => mainWindow,
  isQuitting: () => quitting,
  getRoot: () => workspaceRoot,
  withinWorkspace,
  fromMain,
  isAppUrl,
  openExternalSafe,
  github,
  fsIpc,
  gitSafeArgs: () => GIT_SAFE_ARGS,
  getPty: () => ptyModule,
});


// ----------------------------------------------------
// IPC Handlers: Real Git Integration
// ----------------------------------------------------
// Kabuk kullanılmaz (execFile): argümanlar doğrudan git'e gider, enjeksiyon olmaz.
// Güvenilmeyen depodaki .git/config kod çalıştırmasın diye (S-07): fsmonitor kapalı, sayfalayıcı `cat`, ext:: aktarımı yasak,
// ssh komutu ortamdan ya da düz `ssh` (depodaki core.sshCommand yok sayılır; GIT_SSH_COMMAND yapılandırmadan önceliklidir).
const trustModule = require('./electron/security/trust.cjs');
const GIT_SAFE_ARGS = ['-c', 'core.fsmonitor=false', '-c', 'core.pager=cat', '-c', 'protocol.ext.allow=never'];
async function runGitCommand(args, cwd, { auth = false, raw = false, timeout = 120000 } = {}) {
  if (!isValidPath(cwd) || !(await fsIpc.pathExists(cwd))) {
    return { success: false, stdout: '', stderr: 'Geçersiz depo yolu.' };
  }
  // Güvenilmeyen klasörde (kısıtlı mod) yalnız okuma komutları çalışır; hook/filtre/harici fark kapalıdır (electron/security/trust.cjs).
  const owner = wsRoots.ownerOf(cwd) || workspaceRoot; // çok kökte güven, git'in çalıştığı klasörün KENDİ köküne göre (G69)
  const gate = trustModule.gateGit(args, owner || cwd, trustModule.isTrusted(owner));
  if (!gate.allow) return { success: false, stdout: '', stderr: gate.error };
  args = gate.args;
  // GIT_TERMINAL_PROMPT=0: kimlik sorusunda sonsuza dek beklemek yerine hata ver.
  const env = {
    ...process.env,
    GIT_TERMINAL_PROMPT: '0',
    GIT_OPTIONAL_LOCKS: '0', // `git status` dizini (index) yeniden yazmasın: .git izleyicisini tetikleyip yenileme döngüsü yaratıyordu
    LC_ALL: 'C',
    GIT_SSH_COMMAND: process.env.GIT_SSH_COMMAND || 'ssh',
    ...(auth ? github.gitAuthEnv() : {})
  };
  return new Promise((resolve) => {
    execFile('git', [...GIT_SAFE_ARGS, ...args], { cwd, env, timeout, windowsHide: true, maxBuffer: 16 * 1024 * 1024 }, (error, stdout, stderr) => {
      resolve({
        success: !error,
        stdout: stdout ? (raw ? stdout : stdout.trim()) : '',
        stderr: stderr ? stderr.trim() : (error ? error.message : '')
      });
    });
  });
}

const gitModule = require('./electron/git/git.cjs');
secrets.register();

// Başlık çubuğunu arayüz kendisi çizer (WindowControls); burada yalnız pencere zemin rengi temaya uydurulur.
// Yalnız önceden tanımlı iki tema kabul edilir. (setTitleBarOverlay özel çubukta olmadığı için çağrılmaz.)
ipcMain.handle('ui:setTheme', async (_event, mode) => {
  if (mode !== 'dark' && mode !== 'light') return { success: false };
  saveThemeMode(mode);
  try {
    if (mainWindow && !mainWindow.isDestroyed()) mainWindow.setBackgroundColor(mode === 'dark' ? '#1f1f1f' : '#ffffff');
  } catch (e) {
    console.warn('Pencere zemin rengi ayarlanamadı:', e);
  }
  return { success: true };
});

// Depo yolu = açık çalışma klasörü (veya içi); rastgele klasörde git/GitHub işlemi yapılamaz
github.register({ getWindow: () => mainWindow, getWindows: () => [mainWindow, agentWindow()], runGit: runGitCommand, isValidPath: withinWorkspace });
gitModule.register({ runGit: runGitCommand, github, isValidPath: withinWorkspace });
trustModule.register({ getWindow: () => mainWindow, getRoot: () => workspaceRoot });
// Yerel eklenti çalışma ortamı (varsayılan KAPALI ayar `extSandbox`; docs/brain/details/eklenti-api-tasarimi.md): güvenilir + yerel klasör şartı modülde.
extSandbox.create({
  ipcMain, protocol, getWindow: () => mainWindow, appMetrics: () => app.getAppMetrics(), appVersion: app.getVersion(),
  getRoot: () => workspaceRoot,
  isTrusted: (r) => trustModule.isTrusted(r),
  isRemote: (r) => !!(ssh && ssh.isRemote(r)),
  userDir: () => app.getPath('userData'),
  folderKey: trustModule.folderKey,
  insideWorkspace: (p) => guards.insideWorkspace(p, true),
  isValidPath,
  secretFile: require('./electron/security/secret-files.cjs').SECRET_FILE,
  searchFiles: (root, opts) => require('./electron/workspace/search.cjs').searchFiles(root, opts), // workspace.search dosya adı kipi: yalnız göreli yol eşler, içerik okunmaz
  searchText: (root, opts) => require('./electron/workspace/search.cjs').searchText(root, opts) // workspace.search: mevcut arama motoru (gizli dosya/ikili/yok-sayılan klasör korumaları orada)
}).register();

// ----------------------------------------------------
// Entegre terminal: çoklu kabuk oturumları (electron/terminal/term.cjs)
// ----------------------------------------------------
// Klasik terminal de gerçek terminal gibi çalışma klasörü dışında oturum açamaz (S-23).
const termModule = require('./electron/terminal/term.cjs');
termModule.register({ getWindow: () => mainWindow, isValidPath: withinWorkspace });
// Gerçek terminal (PTY, xterm.js ile): çalışma klasörü dışında oturum açılamaz (electron/terminal/pty.cjs)
const ptyModule = require('./electron/terminal/pty.cjs');
ptyModule.register({ getWindow: () => mainWindow, isValidPath: withinWorkspace, ssh });
ssh.register();

// Arama (Ctrl+P / Ctrl+Shift+F)
require('./electron/workspace/search.cjs').register({ getRoot: () => workspaceRoot, getSsh: () => ssh, getExtraRoots: () => wsRoots.list() });
require('./electron/workspace/roots-ipc.cjs').register({ ipcMain, dialog: require('electron').dialog, getWindow: () => mainWindow, getRoot: () => workspaceRoot, roots: wsRoots, trust: trustModule });

// Kullanıcı snippet'leri (F-06): çalışma klasörü .nova/snippets.json + genel dosya (userData)
require('./electron/workspace/snippets.cjs').register({ getRoot: () => workspaceRoot, userDataDir: app.getPath('userData'), isInside: insideWorkspace, fromMain });
// Yerel geçmiş IPC (F-07); anlık görüntü kancası fs:writeFile / fs:deleteItem içinde
localHistory.register({ ipcMain, fromMain });

// Ağır modüller (eklenti mağazası, güncelleme, yerel model, hata ayıklayıcı+ws, dil sunucusu, yapay zekâ) pencere
// oluşturulduktan SONRA yüklenir: renderer süreci paralel başlar. IPC işleyicileri aynı turda kaydedilir; renderer
// kodu henüz çalışmadığı için kanal eksik kalmaz (P-20).
let debugModule = null;
let lspModule = null;
let aiModule = null;
let testrunModule = null; // Test paneli çalıştırıcısı (docs/brain/actions/testing.md)
let mcpHost = null; // NovaCode'u MCP sunucusu olarak açan modül (kapalı gelir)
let mcpManager = null; // MCP istemcisi (docs/brain/actions/mcp.md)
let deferredLoaded = false;
function registerDeferredModules() {
  if (deferredLoaded) return;
  deferredLoaded = true;
  require('./electron/workspace/ext.cjs').register();
  require('./electron/app/update.cjs').register({ getWindow: () => mainWindow });
  require('./electron/app/analytics.cjs').register({ app, ipcMain, net }); // anonim, rızaya bağlı sayaç (docs/brain/actions/analytics.md)
  testrunModule = require('./electron/dev/testrun.cjs');
  testrunModule.register({ ipcMain, getWindow: () => mainWindow, getRoot: () => workspaceRoot, isTrusted: () => trustModule.isTrusted(workspaceRoot) });
  debugModule = require('./electron/dev/debug.cjs');
  debugModule.register({ getWindow: () => mainWindow, getRoot: () => workspaceRoot });
  require('./electron/workspace/templates.cjs').register({ ipcMain, dialog: require('electron').dialog, getWindow: () => mainWindow, openWorkspace: fsIpc.openWorkspace }); // başlangıç şablonları (docs/brain/actions/templates.md)
  require('./electron/workspace/sqlite.cjs').register({ ipcMain, isAllowed: fsIpc.isAllowedFile, dialog: require('electron').dialog, clipboard: require('electron').clipboard, getWindow: () => mainWindow, fromMain }); // SQLite görüntüleyici (docs/brain/actions/sqlite-viewer.md)
  require('./electron/workspace/viewer-io.cjs').register({ ipcMain, isAllowed: fsIpc.isAllowedFile, dialog: require('electron').dialog, getWindow: () => mainWindow, fromMain }); // JSON akışlı dizin + CSV dışa aktarma (docs/brain/actions/data-viewers.md)
  require('./electron/dev/notebook-kernel.cjs').register({ ipcMain, getRoot: () => workspaceRoot, isTrusted: () => trustModule.isTrusted(workspaceRoot), dialog: require('electron').dialog, getWindow: () => mainWindow, fromMain }); // .ipynb çekirdeği (docs/brain/actions/notebook.md)
  require('./electron/dev/http-client.cjs').register({ ipcMain }); // .http istemcisi (docs/brain/actions/http-client.md)
  require('./electron/terminal/ports.cjs').register(); // Bağlantı noktaları sekmesi (yerel dinleyen portlar)
  lspModule = require('./electron/dev/lsp.cjs');
  lspModule.register({ getWindow: () => mainWindow, getRoot: () => workspaceRoot });
  const { McpOAuth } = require('./electron/mcp/mcp-oauth.cjs');
  const oauth = new McpOAuth({ openUrl: async (u) => openExternalSafe(u), store: require('./electron/mcp/mcp-store.cjs').createStore({ app, safeStorage }) });
  mcpManager = require('./electron/mcp/mcp.cjs').register({ ipcMain, getWindow: aiWindow, getRoot: () => workspaceRoot, userDir: app.getPath('userData'), oauth, sample: (r) => aiModule.sampleOnce(r), sampleVision: () => aiModule.sampleVision() });
  mcpManager.reload();
  mcpManager.startAll().catch(() => {}); // kullanıcı + güvenilen çalışma klasörü sunucuları; hata biri diğerini durdurmaz
  perf.mark('deferred-core-loaded');
  aiModule = require('./electron/ai/ai.cjs');
  aiModule.register({ getWindow: aiWindow, getRoot: () => workspaceRoot, runGit: runGitCommand, github, isValidPath: withinWorkspace, getMcp: () => mcpManager, localHistory });
  mcpHost = require('./electron/mcp/mcp-host.cjs').register({ ipcMain, userDir: app.getPath('userData'), getRoot: () => workspaceRoot, runTool: aiModule._test.runTool, approve: (i) => mcpManager.approveUi(i) });
  perf.mark('deferred-modules-done');
  perf.flush();
}

// ----------------------------------------------------
// Kapanış: yetim süreç bırakma (P-03, P-10, P-28)
// ----------------------------------------------------
// Güncelleme-yeniden-başlat dahil her çıkış yolu `before-quit` tetikler: kapanış denetimi kilitlenmez.
app.on('before-quit', () => { quitting = true; });

// Çağrı yoksa/işlev değilse atlanır (diğer modüllerin kapatma kancaları sonradan eklenebilir)
const callIfFn = (mod, name, ...args) => {
  try {
    if (mod && typeof mod[name] === 'function') {
      const t0 = process.uptime();
      try { return perf.measure('quit:' + name, () => mod[name](...args)); } finally { const ms = (process.uptime() - t0) * 1000; if (ms > SLOW_HOOK_MS) console.warn('Yavaş kapanış kancası:', name, Math.round(ms) + ' ms'); }
    }
  } catch (e) { console.warn('Kapanış kancası başarısız:', name, e && e.message); }
  return undefined;
};

let shutdownDone = false;
const SHUTDOWN_BUDGET_MS = 3000; // kapanış kancaları takılsa bile süreç en geç bu sürede biter (yetim süreç/asılı pencere kalmaz)
const SLOW_HOOK_MS = 200;
app.on('will-quit', () => {
  if (shutdownDone) return;
  shutdownDone = true;
  if (ipcStats) { try { fs.writeFileSync(process.env.NOVA_PERF_IPC_FILE || path.join(app.getPath('userData'), 'perf-ipc.json'), JSON.stringify(ipcStats.top(15), null, 2)); } catch { /* ölçüm en iyi çaba */ } }
  perf.mark('will-quit');
  setTimeout(() => app.exit(0), SHUTDOWN_BUDGET_MS).unref();
  // Hepsi eşzamanlı ve sınırlı: kabuk/PTY/dil sunucusu/hata ayıklayıcı süreç ağaçları `taskkill /T /F` ile kapanır, shutdown RPC beklenmez.
  callIfFn(aiModule, 'stopWhisper');
  callIfFn(aiModule, 'killAll');   // ajan komutları (B kancası; yoksa atlanır)
  callIfFn(aiModule, 'stopAll');
  callIfFn(mcpManager, 'stopAll');
  callIfFn(mcpHost, 'stop');
  callIfFn(debugModule, 'killSync');
  callIfFn(testrunModule, 'killSync');
  callIfFn(ptyModule, 'stopAll');
  callIfFn(ssh, 'disconnectAll');
  callIfFn(termModule, 'killAllSync');
  callIfFn(lspModule, 'stopAll', { fast: true });
  perf.mark('quit-hooks-done');
  perf.flush();
  if (perfHistoryOn) { try { const r = perf.report(); const a1 = r.marks.find((m) => m.name === 'will-quit'), b1 = r.marks.find((m) => m.name === 'quit-hooks-done'); if (a1 && b1) perfLib.saveHistory(PERF_HISTORY_FILE, perfLib.setLastQuit(perfLib.loadHistory(PERF_HISTORY_FILE), b1.t - a1.t)); } catch { /* ölçüm kapanışı geciktirmez */ } }
});

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

// Açılış geçmişi (yerel, yalnız ms): son 30 açılışın ölçüleri `perf-history.json`a yazılır, `npm run perf:report` özetler. Veri/amaç/saklama: docs/brain/actions/performance.md
const PERF_HISTORY_FILE = path.join(app.getPath('userData'), 'perf-history.json');
const perfHistoryOn = !perfOn || process.env.NOVA_PERF_EXIT !== '1'; // ölçüm turları (bench/e2e) geçmişi kirletmez
function recordStartup() {
  if (!perfHistoryOn) return;
  const firstEver = !fs.existsSync(PERF_HISTORY_FILE);
  // İlk boyama süresi renderer'ın kendi Performance API'sinden (yeni IPC yok); sayfa yüklenince bir kez, boşta okunur.
  const paint = mainWindow && !mainWindow.isDestroyed()
    ? mainWindow.webContents.executeJavaScript("JSON.stringify({fcp:(performance.getEntriesByName('first-contentful-paint')[0]||{}).startTime||0,ia:(performance.getEntriesByName('nova-interactive')[0]||{}).startTime||0})", true).then((j) => JSON.parse(j)).catch(() => ({ fcp: 0, ia: 0 }))
    : Promise.resolve({ fcp: 0, ia: 0 });
  setTimeout(() => { paint.then(({ fcp, ia }) => {
    try {
      const rep = perf.report();
      if (fcp > 0) rep.marks.push({ name: 'first-contentful-paint', t: fcp });
      if (ia > 0) rep.marks.push({ name: 'nova-interactive', t: ia });
      const day = new Date().toISOString().slice(0, 10);
      perfLib.saveHistory(PERF_HISTORY_FILE, perfLib.pushHistory(perfLib.loadHistory(PERF_HISTORY_FILE), perfLib.toRecord(rep, { cold: firstEver, day })));
    } catch { /* ölçüm hiçbir zaman açılışı bozmaz */ }
  }); }, 2500).unref();
}

app.whenReady().then(() => {
  protocol.handle(preview.PREVIEW_SCHEME, (request) => {
    const r = preview.previewResponse(previewStore, request.url, request.method);
    return new Response(r.body || null, { status: r.status, headers: r.headers });
  });
  perf.mark('app-ready');
  stopRequireTrack();
  createWindow();
  perf.mark('window-created');
  registerDeferredModules();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
