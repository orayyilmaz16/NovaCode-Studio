const { app, BrowserWindow, ipcMain, dialog, shell, protocol, net, safeStorage } = require('electron');

// Tek örnek kilidi EN BAŞTA: ikinci örnek ağır modülleri yüklemeden hemen çıkar (P-20).
if (!app.requestSingleInstanceLock()) {
  app.quit();
  return;
}

const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const { execFile } = require('child_process');
// V8 kod önbelleği: paketli uygulamada ana süreç modüllerinin derlemesi ikinci açılıştan itibaren atlanır (Node 22.1+).
// İçerik anahtarlıdır (kaynak değişince eskir); yalnız derlenmiş uygulama kodu tutulur, kullanıcı verisi yoktur.
try { if (app.isPackaged && typeof require('module').enableCompileCache === 'function') require('module').enableCompileCache(path.join(app.getPath('userData'), 'v8-cache')); } catch { /* önbellek yoksa normal yükleme */ }
// Yerel açılış/kapanış süre ölçümü (NOVA_PERF=1 ya da --nova-perf): docs/brain/actions/performance.md
const perfOn = process.env.NOVA_PERF === '1' || process.argv.includes('--nova-perf');
const perf = require('./electron/app/perf.cjs').create({
  enabled: perfOn,
  file: process.env.NOVA_PERF_FILE || path.join(app.getPath('userData'), 'perf-startup.json'),
  version: app.getVersion(),
});
perf.mark('main-start');
const github = require('./electron/git/github.cjs');
const secrets = require('./electron/security/secrets.cjs');
const { createGuards, isValidPath } = require('./electron/security/paths.cjs');
const { createIgnoreMatcher } = require('./electron/git/gitignore.cjs');
const localHistory = require('./electron/workspace/history.cjs').create({
  userDataDir: app.getPath('userData'),
  getRoot: () => workspaceRoot,
  isInside: (p) => withinWorkspace(p)
});
const preview = require('./electron/workspace/preview.cjs');

// Önizleme ayrı köken (S-01): `nova-preview://` şeması 'ready' öncesi kaydedilmeli; içerik app.whenReady içinde sunulur.
protocol.registerSchemesAsPrivileged([preview.PREVIEW_SCHEME_REGISTRATION]);
const previewStore = preview.createPreviewStore();

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
const DEV_ORIGIN = 'http://localhost:5173';

let mainWindow;
let agentWindow = null; // ayrı Ajanlar penceresi (kendi görev çubuğu öğesi); aynı uygulama paketi
// Yapay zekâ ve MCP olayları (akış, onay, durum) ajan penceresi açıksa oraya gider; aynı sohbet deposu iki yerde birden akmasın
// Ön ısıtılmış gizli pencere olayları yutmasın: yalnız görünür ajan penceresine gidilir, aksi hâlde ana pencereye
const aiWindow = () => (agentWindow && !agentWindow.isDestroyed() && agentWindow.isVisible() ? agentWindow : mainWindow);

// Her IPC kanalı yalnız ana pencerenin ana çerçevesinden ve uygulamanın kendi adresinden kabul edilir (kayıtlardan ÖNCE kurulur).
require('./electron/security/ipc-guard.cjs').install(ipcMain, { getWindow: () => mainWindow, getWindows: () => [mainWindow, agentWindow], isAllowedUrl: (u) => isAppUrl(u) }, (ch) => console.warn('[ipc] reddedildi:', ch));
let activeWatcher = null;
let activeGitWatcher = null;
const approvedFiles = new Set(); // diyalogla açılan dosyalar (çalışma klasörü dışında olabilir); yalnız bunlara yazılabilir
const approvalKey = (p) => path.resolve(p).toLowerCase();
let workspaceRoot = ''; // açık çalışma klasörü (arama ve yapay zekâ araçları yalnız bunun içinde çalışır)

// Yol doğrulama (gerçek yol/symlink çözümlü): electron/security/paths.cjs, testi scripts/tests/paths.test.cjs
const guards = createGuards(() => workspaceRoot);
const { withinWorkspace } = guards;
const insideWorkspace = (p) => guards.insideWorkspace(p, true);
const insideWorkspaceLink = (p) => guards.insideWorkspace(p, false); // silme/yeniden adlandırma: son bileşen symlink ise kendisi işlenir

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
    const u = new URL(String(raw));
    if (u.protocol !== 'https:' || u.username || u.password) return false;
    void shell.openExternal(u.toString());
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

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 980,
    minHeight: 660,
    backgroundColor: '#181818',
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

  mainWindow.once('ready-to-show', () => {
    perf.mark('ready-to-show');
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
    // Ölçüm turu (scripts/perf-bench.cjs): yük bitip ağır modüller yüklenince kendiliğinden kapanır; normal kullanımda etkisiz.
    if (perfOn && process.env.NOVA_PERF_EXIT === '1') setTimeout(() => app.quit(), 400);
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
    stopFileWatcher();
    if (closeTimer) { clearTimeout(closeTimer); closeTimer = null; }
    closePending = false;
    forceClose = false;
    mainWindow = null;
    if (agentWindow && !agentWindow.isDestroyed()) agentWindow.destroy();
    if (quitAfterClose) { quitAfterClose = false; app.quit(); }
  });
}

function stopFileWatcher() {
  if (activeGitWatcher) {
    try { activeGitWatcher.close(); } catch (e) { /* zaten kapalı */ }
    activeGitWatcher = null;
  }
  if (activeWatcher) {
    try { activeWatcher.close(); } catch (e) { /* zaten kapalı */ }
    activeWatcher = null;
  }
}

// ----------------------------------------------------
// File System Helpers
// ----------------------------------------------------
const IGNORED_DIRS = new Set(['.git', 'node_modules', 'dist', 'release', '.vscode', '.idea', '.venv', '__pycache__', '.next', 'coverage']);
// İzleyici (watcher) için ek derleme/önbellek klasörleri: ağaçta görünür ama değişimleri olay seli yaratmaz
const WATCH_IGNORED = new Set([...IGNORED_DIRS, 'out', 'build', 'target', '.cache', '.turbo']);
const TMP_PREFIX = '.nova-tmp-'; // atomik yazma geçici dosyaları
const MAX_TREE_NODES = 5000; // büyük klasörlerde arayüzün ve sürecin takılmasını önler

// Kendi yazdığımız dosyalar: izleyici bunları kısa süre bildirmez (renderer zaten biliyor; gereksiz ağaç/git yenilemesi olmasın)
const SELF_WRITE_MS = 800;
const selfWrites = new Map(); // anahtar -> bitiş zamanı
function markSelfWrite(p) {
  const now = Date.now();
  if (selfWrites.size > 200) for (const [k, until] of selfWrites) if (until <= now) selfWrites.delete(k);
  selfWrites.set(approvalKey(p), now + SELF_WRITE_MS);
}
const isSelfWrite = (p) => {
  const until = selfWrites.get(approvalKey(p));
  return !!until && until > Date.now();
};

// Asenkron tarama: ana süreç bloklanmaz, toplam düğüm sayısı sınırlıdır.
// Kök .gitignore (P-16): eşleşen klasörler ağaçta görünür ama yalnız ilk düzeyi taranır (out/, build/ gibi büyük çıktılar bütçeyi yemez).
async function loadIgnoreCtx(dirPath) {
  const root = workspaceRoot && path.resolve(dirPath).toLowerCase().startsWith(path.resolve(workspaceRoot).toLowerCase()) ? path.resolve(workspaceRoot) : path.resolve(dirPath);
  try {
    const st = await fs.promises.stat(path.join(root, '.gitignore'));
    if (!st.isFile() || st.size > 64 * 1024) return { root, isIgnored: () => false };
    return { root, isIgnored: createIgnoreMatcher(await fs.promises.readFile(path.join(root, '.gitignore'), 'utf8')) };
  } catch {
    return { root, isIgnored: () => false };
  }
}

// Görünürlük: IGNORED_DIRS (.git, node_modules, .venv, dist…) ve .gitignore ile eşleşen yollar ağaçta GÖRÜNÜR ama `ignored: true` ile
// işaretlenir (arayüz soluk çizer: "Git izlemiyor/gizli"); içleri yüklenmez (`lazy: true`), kullanıcı açınca tek düzey okunur
// (fs:readDir, { shallow: true }). Derinlik/bütçe sınırında kesilen klasörler de `lazy` olur: eskiden boş görünürdü.
function hiddenPath(ctx, rel, isDir) {
  const parts = rel.split(/[\\/]/).filter(Boolean);
  for (let i = 0; i < parts.length; i++) {
    if (IGNORED_DIRS.has(parts[i])) return true;
    const dir = i < parts.length - 1 || isDir;
    if (ctx.isIgnored(parts.slice(0, i + 1).join('/'), dir)) return true; // üst klasör ignore'luysa içindekiler de
  }
  return false;
}

async function scanDirectory(dirPath, budget = { left: MAX_TREE_NODES }, maxDepth = 4, currentDepth = 0, ctx = null) {
  if (budget.left <= 0) return [];
  let entries;
  try {
    entries = await fs.promises.readdir(dirPath, { withFileTypes: true });
  } catch (err) {
    return [];
  }
  if (!ctx) ctx = await loadIgnoreCtx(dirPath);
  const items = [];
  for (const entry of entries) {
    if (budget.left <= 0) break;
    if (entry.name.startsWith(TMP_PREFIX)) continue;
    budget.left--;
    const fullPath = path.join(dirPath, entry.name);
    const rel = path.relative(ctx.root, fullPath);
    if (entry.isDirectory()) {
      const hidden = hiddenPath(ctx, rel, true);
      const deepEnough = currentDepth >= maxDepth;
      const children = hidden || deepEnough ? [] : await scanDirectory(fullPath, budget, maxDepth, currentDepth + 1, ctx);
      const item = {
        id: fullPath,
        name: entry.name,
        path: fullPath,
        type: 'folder',
        isOpen: currentDepth < 1 && !hidden,
        children
      };
      if (hidden) item.ignored = true;
      // İçi okunmadı (gizli/ignore'lu, derinlik sınırı) ya da bütçe tükenip yarım kaldı: açılınca yüklenir
      if (hidden || deepEnough || budget.left <= 0) item.lazy = true;
      items.push(item);
    } else {
      const ext = path.extname(entry.name).toLowerCase().replace('.', '');
      const item = { id: fullPath, name: entry.name, path: fullPath, type: 'file', language: languageFromExt(ext) };
      if (hiddenPath(ctx, rel, false)) item.ignored = true;
      items.push(item);
    }
  }
  return items.sort((a, b) => {
    if (a.type === b.type) return a.name.localeCompare(b.name);
    return a.type === 'folder' ? -1 : 1;
  });
}

function languageFromExt(ext) {
  const map = {
    js: 'javascript', jsx: 'javascript', mjs: 'javascript', cjs: 'javascript',
    ts: 'typescript', tsx: 'typescript', html: 'html', htm: 'html',
    css: 'css', scss: 'css', sass: 'css', less: 'css', json: 'json',
    cs: 'csharp', php: 'php', rb: 'ruby', lua: 'lua',
    md: 'markdown', markdown: 'markdown', py: 'python', rs: 'rust', go: 'go',
    c: 'cpp', cpp: 'cpp', h: 'cpp', hpp: 'cpp', java: 'java', sql: 'sql',
    sh: 'shell', bash: 'shell', zsh: 'shell', ps1: 'shell', yaml: 'yaml', yml: 'yaml'
  };
  return map[ext] || 'plaintext';
}

const isAgentWorktree = (parts) => { const i = parts.indexOf('.claude'); return i >= 0 && parts[i + 1] === 'worktrees'; };
const WATCH_DEBOUNCE_MS = 150;
const WATCH_MAX_WAIT_MS = 1000; // sürekli değişiklik olsa bile en geç bu sürede bir bildirim gider

function startFileWatcher(rootPath) {
  stopFileWatcher();
  try {
    let debounceTimer;
    let firstPendingAt = 0;
    const pending = new Set();
    let lastName = '';
    const flush = () => {
      debounceTimer = undefined;
      firstPendingAt = 0;
      const changed = Array.from(pending).slice(0, 200);
      pending.clear();
      if (changed.length && mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send('fs:watch-change', { filename: lastName, rootPath, changed });
      }
    };
    const watcher = fs.watch(rootPath, { recursive: true }, (_eventType, filename) => {
      // node_modules gibi büyük klasörler olay selini tetiklemesin; atomik yazma geçici dosyaları ve kendi yazımlarımız da atlanır
      const name = filename ? String(filename) : '';
      if (name) {
        const parts = name.split(/[\\/]/);
        if (parts.some((part) => WATCH_IGNORED.has(part) || part.startsWith(TMP_PREFIX))) return;
        if (isAgentWorktree(parts)) return; // .claude/worktrees: ajan çalışma ağaçları (tam depo kopyaları) olay seli yaratır
        const full = path.join(rootPath, name);
        if (isSelfWrite(full)) return;
        pending.add(full);
        lastName = name;
      } else {
        lastName = '';
      }
      if (!firstPendingAt) firstPendingAt = Date.now();
      clearTimeout(debounceTimer);
      // Sondan debounce + azami bekleme: aralıksız olay selinde de en geç ~1 sn'de bildirim
      const wait = Math.max(0, Math.min(WATCH_DEBOUNCE_MS, WATCH_MAX_WAIT_MS - (Date.now() - firstPendingAt)));
      debounceTimer = setTimeout(flush, wait);
    });
    // Olay dinleyicisi olmayan 'error' olayı süreci çökertir (ör. izlenen klasör silinirse).
    watcher.on('error', (err) => {
      console.warn('File watcher error:', err);
      if (activeWatcher === watcher) {
        stopFileWatcher();
      }
    });
    activeWatcher = watcher;

    // .git içindeki HEAD/index/refs değişimleri: terminalde veya başka araçta yapılan commit, checkout,
    // fetch anında arayüze yansır (nesne dosyaları yok sayılır).
    const gitDir = path.join(rootPath, '.git');
    let hasGitDir = false;
    try { hasGitDir = fs.statSync(gitDir).isDirectory(); } catch { /* .git yok */ }
    if (hasGitDir) {
      let gitTimer;
      activeGitWatcher = fs.watch(gitDir, { recursive: true }, (_t, filename) => {
        const f = filename ? String(filename).split('\\').join('/') : '';
        if (!/^(HEAD|index|MERGE_HEAD|ORIG_HEAD|FETCH_HEAD|packed-refs|refs\/.*)$/.test(f) || f.endsWith('.lock')) return;
        clearTimeout(gitTimer);
        gitTimer = setTimeout(() => {
          if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('git:changed', { rootPath });
        }, 150);
      });
      activeGitWatcher.on('error', () => {
        try { activeGitWatcher && activeGitWatcher.close(); } catch (e) { /* kapalı */ }
        activeGitWatcher = null;
      });
    }
  } catch (e) {
    console.warn('File watcher could not be attached:', e);
  }
}

const pathExists = (p) => fs.promises.access(p).then(() => true, () => false);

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
  ignoredDirs: IGNORED_DIRS,
  tmpPrefix: TMP_PREFIX,
  languageFromExt,
  fromMain,
  fromAgent: (e) => !!agentWindow && !agentWindow.isDestroyed() && e.sender === agentWindow.webContents,
  onWorkspaceOpened: () => { stopFileWatcher(); workspaceRoot = ''; }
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
  return w && !w.isDestroyed() && (w === mainWindow || w === agentWindow) ? w : null;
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

// ---- Ajanlar penceresi: ayrı görev çubuğu öğesi, kendi simgesi ----
// Aynı uygulama paketini yükler (?window=agent). Windows'ta ayrı AppUserModelID + kendi simgesi verilir; böylece görev çubuğunda ayrı öğe olur.
const AGENT_APP_ID = 'co.novacode.studio.agents';
const agentIcon = (ext) => path.join(__dirname, isDev ? 'public' : 'dist', `agent-icon.${ext}`);
// Ön ısıtma: pencere gizli yüklenir, düğmeye basınca yalnız gösterilir (soğuk açılış yüzlerce ms'dir); kapatınca yok edilmez, gizlenir.
// Ayarlar ana pencereden gelir (agent:prewarm / agent:always-on-top); hiçbir veri dışarı gitmez.
let agentPrewarm = false;
let agentOnTop = false;
let agentReady = false;     // ilk kare çizildi (ready-to-show)
let agentWantShow = false;  // kullanıcı açmak istedi; hazır olunca gösterilir
const agentLive = () => !!(agentWindow && !agentWindow.isDestroyed());
const agentVisible = () => agentLive() && agentWindow.isVisible();
const announceAgent = (open) => { if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('agent:state', open); };
function revealAgent() {
  const w = agentWindow;
  agentWantShow = true;
  if (!agentReady || !agentLive()) return; // ready-to-show gelince gösterilir
  if (process.env.NOVA_HEADLESS === '1') { w.setPosition(-3200, -3200); w.showInactive(); announceAgent(true); return; }
  if (w.isMinimized()) w.restore();
  w.show(); w.focus();
  announceAgent(true);
}
function buildAgentWindow() {
  agentReady = false;
  agentWindow = new BrowserWindow({
    width: 1280, height: 820, minWidth: 760, minHeight: 520,
    backgroundColor: '#181818',
    title: 'Agent Window',
    icon: agentIcon(process.platform === 'win32' ? 'ico' : 'png'),
    ...(process.platform === 'darwin' ? { titleBarStyle: 'hidden' } : { frame: false }),
    show: false,
    autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'electron-preload.cjs'), nodeIntegration: false, contextIsolation: true, sandbox: true, webSecurity: true },
  });
  const w = agentWindow;
  if (agentOnTop) w.setAlwaysOnTop(true);
  if (process.platform === 'win32') {
    try { w.setAppDetails({ appId: AGENT_APP_ID, appIconPath: agentIcon('ico'), appIconIndex: 0, relaunchCommand: `"${process.execPath}"`, relaunchDisplayName: 'Agent Window' }); } catch { /* eski Windows: ayrı öğe olmaz, pencere yine çalışır */ }
  }
  // Mikrofon (dikte) dışında izin yok; tam ekran yok
  w.webContents.session.setPermissionRequestHandler((wc, permission, cb, details) => {
    const types = (details && details.mediaTypes) || [];
    cb(permission === 'media' && types.length > 0 && types.every((m) => m === 'audio') && wc === w.webContents);
  });
  if (isDev) w.loadURL(`${DEV_ORIGIN}/?window=agent`);
  else w.loadFile(path.join(__dirname, 'dist', 'index.html'), { query: { window: 'agent' } });
  const sendMax = () => { if (!w.isDestroyed()) w.webContents.send('win:maximized', w.isMaximized()); };
  w.on('maximize', sendMax); w.on('unmaximize', sendMax);
  w.once('ready-to-show', () => { agentReady = true; if (agentWantShow) revealAgent(); });
  w.webContents.setWindowOpenHandler(({ url: u }) => { openExternalSafe(u); return { action: 'deny' }; });
  w.webContents.on('will-navigate', (ev, u) => { if (isAppUrl(u)) return; ev.preventDefault(); openExternalSafe(u); });
  w.webContents.on('will-attach-webview', (ev) => ev.preventDefault());
  // Ön ısıtma açıkken kapatma = gizleme (uygulama kapanırken ve ana pencere kapanırken gerçekten kapanır)
  w.on('close', (ev) => {
    if (quitting || !agentPrewarm || !agentReady) return;
    ev.preventDefault();
    agentWantShow = false;
    w.hide();
    announceAgent(false);
  });
  w.on('closed', () => {
    agentWindow = null; agentReady = false; agentWantShow = false;
    announceAgent(false);
  });
}
function createAgentWindow() {
  if (!agentLive()) buildAgentWindow();
  revealAgent();
}
ipcMain.handle('agent:open', (e) => { if (fromMain(e)) createAgentWindow(); return { success: true }; });
ipcMain.handle('agent:prewarm', (e, on) => {
  if (!fromMain(e) || typeof on !== 'boolean') return { success: false };
  agentPrewarm = on;
  if (on && !agentLive()) buildAgentWindow();
  else if (!on && agentLive() && !agentVisible() && !agentWantShow) agentWindow.destroy(); // görünürken açık kalır; kapatınca artık yok edilir
  return { success: true };
});
ipcMain.handle('agent:always-on-top', (e, on) => {
  if (!fromMain(e) || typeof on !== 'boolean') return { success: false };
  agentOnTop = on;
  if (agentLive()) agentWindow.setAlwaysOnTop(on);
  return { success: true };
});
ipcMain.handle('agent:is-open', (e) => (fromMain(e) ? agentVisible() : false));
// Ajan penceresinden ana pencereye istek: dosya aç, ayarlara git, yan panele al. Yalnız beyaz listedeki türler; yol çalışma klasörü içinde olmalı.
const AGENT_TO_MAIN = new Set(['open-file', 'open-settings', 'open-mcp', 'open-remote', 'remote-opened', 'dock']);
ipcMain.handle('agent:to-main', (e, kind, payload) => {
  if (!agentWindow || agentWindow.isDestroyed() || e.sender !== agentWindow.webContents || !AGENT_TO_MAIN.has(kind)) return { success: false };
  let data;
  if (kind === 'open-file') {
    if (typeof payload !== 'string' || !isValidPath(payload)) return { success: false };
    const abs = path.isAbsolute(payload) ? payload : path.join(workspaceRoot || '', payload);
    if (!workspaceRoot || !withinWorkspace(abs)) return { success: false };
    data = abs;
  }
  if (!mainWindow || mainWindow.isDestroyed()) return { success: false };
  mainWindow.webContents.send('agent:request', kind, data);
  if (kind !== 'dock' && kind !== 'remote-opened') { if (mainWindow.isMinimized()) mainWindow.restore(); mainWindow.show(); mainWindow.focus(); }
  if (kind === 'dock') agentWindow.close();
  return { success: true };
});
ipcMain.handle('agent:context', (e) => {
  if (!agentWindow || agentWindow.isDestroyed() || e.sender !== agentWindow.webContents) return { root: '' };
  return { root: workspaceRoot || '' };
});

// Ajan penceresinden klasör seçimi/geçişi (Bu bilgisayar sekmesi): yalnız ajan penceresi çağırabilir; ana pencere sonucu 'workspace-opened' isteğiyle alır.
// Rastgele yol açılmaz: diyalogla kullanıcı seçer ya da yalnız son klasörler listesindeki yol (workspace:open ile aynı kural).
function announceWorkspace(result) {
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send('agent:request', 'workspace-opened', result);
}
ipcMain.handle('agent:pick-folder', async (e) => {
  if (!agentWindow || agentWindow.isDestroyed() || e.sender !== agentWindow.webContents) return { error: 'forbidden' };
  try {
    const r = await dialog.showOpenDialog(agentWindow, { properties: ['openDirectory'], title: 'Çalışma Alanı Klasörü Seçin', buttonLabel: 'Klasörü Seç' });
    if (r.canceled || !r.filePaths.length) return null;
    const res = await openWorkspace(r.filePaths[0]);
    announceWorkspace(res);
    return { rootPath: res.rootPath, rootName: res.rootName };
  } catch (err) {
    return { error: err.message || 'Klasör açılamadı.' };
  }
});
ipcMain.handle('agent:open-recent', async (e, folderPath) => {
  if (!agentWindow || agentWindow.isDestroyed() || e.sender !== agentWindow.webContents) return { error: 'forbidden' };
  if (!isValidPath(folderPath) || !(await readRecent()).includes(folderPath)) return { error: 'not-recent' };
  try {
    const res = await openWorkspace(folderPath);
    announceWorkspace(res);
    return { rootPath: res.rootPath, rootName: res.rootName };
  } catch (err) {
    return { error: err.message || 'Klasör açılamadı.' };
  }
});

// GitHub deposu klonla ve klasör olarak aç (yalnız ajan penceresi). Depo adı biçim + kullanıcının kendi listesiyle doğrulanır;
// hedef klasörü kullanıcı diyalogla seçer, git kabuksuz (execFile) çalışır, token yalnız ortam değişkeniyle gider ve diske yazılmaz.
ipcMain.handle('agent:github-clone', async (e, fullName) => {
  if (!agentWindow || agentWindow.isDestroyed() || e.sender !== agentWindow.webContents) return { error: 'forbidden' };
  const repo = await github.findRepo(fullName);
  if (!repo) return { error: 'unknown-repo' };
  try {
    const r = await dialog.showOpenDialog(agentWindow, { properties: ['openDirectory', 'createDirectory'], title: repo.fullName, buttonLabel: 'Buraya klonla' });
    if (r.canceled || !r.filePaths.length) return null;
    const parent = r.filePaths[0];
    const dest = path.join(parent, repo.name);
    if (!isValidPath(parent) || !isValidPath(dest) || path.basename(dest) !== repo.name) return { error: 'bad-path' };
    if (await pathExists(dest)) {
      const entries = await fs.promises.readdir(dest).catch(() => ['?']);
      if (entries.length > 0) return { error: 'exists' };
    }
    const cloned = await new Promise((resolve) => {
      execFile('git', [...GIT_SAFE_ARGS, 'clone', '--', `https://github.com/${repo.fullName}.git`, dest], {
        cwd: parent, timeout: 600000, windowsHide: true, maxBuffer: 4 * 1024 * 1024,
        env: { ...process.env, GIT_TERMINAL_PROMPT: '0', LC_ALL: 'C', ...github.gitAuthEnv() }
      }, (error) => resolve(!error));
    });
    if (!cloned) return { error: 'clone-failed' };
    const res = await openWorkspace(dest);
    announceWorkspace(res);
    return { rootPath: res.rootPath, rootName: res.rootName };
  } catch (err) {
    return { error: 'clone-failed' };
  }
});

// WSL (yalnız Windows): kurulu dağıtımlar ve dağıtım içinden klasör seçimi. Renderer yalnız ad verir; ad listeyle doğrulanır, diyalog UNC köküne açılır.
const fromAgent = (e) => agentWindow && !agentWindow.isDestroyed() && e.sender === agentWindow.webContents;
ipcMain.handle('workspace:wsl-distros', async (e) => ((fromMain(e) || fromAgent(e)) ? ptyModule.wslDistros() : []));
ipcMain.handle('workspace:pick-wsl', async (e, distro) => {
  const agent = fromAgent(e);
  if (!agent && !fromMain(e)) return { error: 'forbidden' };
  try {
    if (!wslPaths.isValidDistro(distro) || !(await ptyModule.wslDistros()).includes(distro)) return { error: 'unknown-distro' };
    let defaultPath;
    for (const root of wslPaths.wslRoots(distro)) {
      try { if ((await fs.promises.stat(root)).isDirectory()) { defaultPath = root; break; } } catch { /* bu kök yok: sıradaki */ }
    }
    const r = await dialog.showOpenDialog((agent ? agentWindow : mainWindow) || undefined, { properties: ['openDirectory'], title: 'WSL klasörü seçin', defaultPath });
    if (r.canceled || !r.filePaths.length) return null;
    const res = await openWorkspace(r.filePaths[0]);
    if (agent) { announceWorkspace(res); return { rootPath: res.rootPath, rootName: res.rootName }; }
    return res;
  } catch (err) {
    return { error: err.message || 'Klasör açılamadı.' };
  }
});

// Son açılan klasörler: yalnız kullanıcının seçtiği klasör yolları, yerelde (userData) saklanır; hiçbir yere gönderilmez.
// Okuma tek seferde yapılır ve kısa süre paylaşılır (iki bileşenin aynı anda istemesi tek disk turu olur).
const RECENT_MAX = 8;
const RECENT_TTL_MS = 1000;
const recentFile = () => path.join(app.getPath('userData'), 'recent-folders.json');
let recentRaw = null; // { at, list }
let recentRawInflight = null;
let recentView = null; // { at, list } (var olanlar)
let recentViewInflight = null;

function readRecent() {
  if (recentRaw && Date.now() - recentRaw.at < RECENT_TTL_MS) return Promise.resolve(recentRaw.list);
  if (!recentRawInflight) {
    recentRawInflight = (async () => {
      let list = [];
      try {
        const parsed = JSON.parse(await fs.promises.readFile(recentFile(), 'utf8'));
        list = Array.isArray(parsed) ? parsed.filter((p) => typeof p === 'string') : [];
      } catch { /* dosya yok/bozuk: boş liste */ }
      recentRaw = { at: Date.now(), list };
      return list;
    })().finally(() => { recentRawInflight = null; });
  }
  return recentRawInflight;
}

async function pushRecent(folderPath) {
  const list = [folderPath, ...(await readRecent()).filter((p) => p !== folderPath)].slice(0, RECENT_MAX);
  recentRaw = { at: Date.now(), list };
  recentView = null;
  try {
    await fs.promises.writeFile(recentFile(), JSON.stringify(list), { mode: 0o600 });
  } catch (e) {
    console.warn('Son klasörler kaydedilemedi:', e);
  }
}

async function openWorkspace(folderPath) {
  ssh.leaveWorkspace(); // uzak oturum yerel klasöre geçişte kapanır
  let isDir = false;
  if (isValidPath(folderPath)) {
    try { isDir = (await fs.promises.stat(folderPath)).isDirectory(); } catch { /* yok */ }
  }
  if (!isDir) throw new Error('Seçilen klasör bulunamadı veya erişilemiyor.');
  startFileWatcher(folderPath);
  workspaceRoot = folderPath;
  if (mcpManager) { mcpManager.stopAll(); mcpManager.reload(); mcpManager.startAll().catch(() => {}); } // klasör değişince çalışma klasörü sunucuları yeniden uzlaştırılır
  await pushRecent(folderPath);
  return {
    rootPath: folderPath,
    rootName: path.basename(folderPath),
    trusted: trustModule.isTrusted(folderPath),
    tree: await scanDirectory(folderPath)
  };
}

ipcMain.handle('dialog:openFolder', async () => {
  try {
    const result = await dialog.showOpenDialog(mainWindow || undefined, {
      properties: ['openDirectory'],
      title: 'Çalışma Alanı Klasörü Seçin',
      buttonLabel: 'Klasörü Seç'
    });
    if (result.canceled || !result.filePaths.length) return null;
    return await openWorkspace(result.filePaths[0]);
  } catch (err) {
    console.error('Klasör açılamadı:', err);
    return { error: err.message || 'Klasör açılamadı.' };
  }
});

ipcMain.handle('workspace:recent', () => {
  if (recentView && Date.now() - recentView.at < RECENT_TTL_MS) return recentView.list;
  if (!recentViewInflight) {
    recentViewInflight = (async () => {
      const list = await readRecent();
      const exists = await Promise.all(list.map(pathExists));
      const view = list.filter((_p, i) => exists[i]).map((p) => ({ path: p, name: path.basename(p) }));
      recentView = { at: Date.now(), list: view };
      return view;
    })().finally(() => { recentViewInflight = null; });
  }
  return recentViewInflight;
});

// Yalnız daha önce diyalogla seçilmiş (son klasörler listesindeki) yollar açılır: rastgele yol açılamaz.
ipcMain.handle('workspace:open', async (_event, folderPath) => {
  if (!isValidPath(folderPath) || !(await readRecent()).includes(folderPath)) return { error: 'not-recent' };
  try {
    return await openWorkspace(folderPath);
  } catch (err) {
    return { error: err.message || 'Klasör açılamadı.' };
  }
});

// ---- Metin dosyası okuma: boyut sınırı, ikili tespiti, UTF-8 BOM ----
const MAX_OPEN_BYTES = 5 * 1024 * 1024;       // varsayılan eşik: üstü 'file-too-large'
const MAX_OPEN_BYTES_HARD = 64 * 1024 * 1024; // renderer eşiği artırsa bile üst sınır
const bomFiles = new Set(); // UTF-8 BOM'lu okunan dosyalar: yazarken BOM geri eklenir
const bomRemember = (p, has) => {
  const k = approvalKey(p);
  if (has) { if (bomFiles.size > 2000) bomFiles.clear(); bomFiles.add(k); } else bomFiles.delete(k);
};
const looksBinary = (buf) => {
  const n = Math.min(buf.length, 8000);
  for (let i = 0; i < n; i++) if (buf[i] === 0) return true;
  return false;
};

// -> { content } | { error: 'file-too-large' | 'binary-file', size }
async function readTextFile(filePath, maxBytes = MAX_OPEN_BYTES) {
  const st = await fs.promises.stat(filePath);
  if (!st.isFile()) throw new Error('Bu bir dosya değil.');
  if (st.size > maxBytes) return { error: 'file-too-large', size: st.size };
  const buf = await fs.promises.readFile(filePath);
  if (looksBinary(buf)) return { error: 'binary-file', size: buf.length };
  const hasBom = buf.length >= 3 && buf[0] === 0xEF && buf[1] === 0xBB && buf[2] === 0xBF;
  bomRemember(filePath, hasBom);
  return { content: buf.toString('utf8', hasBom ? 3 : 0) };
}

ipcMain.handle('dialog:openFiles', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile', 'multiSelections'],
    title: 'Açmak İçin Dosya Seçin'
  });
  if (result.canceled || !result.filePaths.length) return [];

  const files = [];
  for (const filePath of result.filePaths) {
    try {
      const r = await readTextFile(filePath);
      if (r.error) { console.warn('Dosya açılmadı (' + r.error + '):', path.basename(filePath)); continue; }
      approvedFiles.add(approvalKey(filePath));
      const name = path.basename(filePath);
      const ext = path.extname(name).toLowerCase().replace('.', '');
      files.push({
        id: filePath,
        name,
        path: filePath,
        type: 'file',
        content: r.content,
        language: ext === 'ts' ? 'typescript' : ext === 'js' ? 'javascript' : ext
      });
    } catch (e) {
      console.warn('Dosya okunamadı:', path.basename(filePath), e && e.message);
    }
  }
  return files;
});

// Önizleme içeriği (HTML) kısa ömürlü kimlikle bellekte tutulur; iframe `nova-preview://<kimlik>/` adresinden yükler. Yalnız ana pencerenin ana çerçevesi yazabilir.
ipcMain.handle('preview:put', (event, html) => {
  if (!mainWindow || mainWindow.isDestroyed() || event.sender !== mainWindow.webContents || !event.senderFrame || event.senderFrame.parent) return null;
  return previewStore.put(html);
});
ipcMain.handle('preview:drop', (event, id) => {
  if (!mainWindow || mainWindow.isDestroyed() || event.sender !== mainWindow.webContents) return false;
  previewStore.drop(id);
  return true;
});

// Önizleme için yerel varlık (görsel/yazı tipi) → data URL. Yalnız çalışma klasörü (veya diyalogla açılmış dosya), izinli uzantılar, en çok 4 MB.
const DATA_MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml', ico: 'image/x-icon', bmp: 'image/bmp', woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf' };
ipcMain.handle('fs:readDataUrl', async (_event, filePath) => {
  try {
    if (!isValidPath(filePath) || !(insideWorkspace(filePath) || approvedFiles.has(approvalKey(filePath)))) return { success: false, error: 'outside' };
    const mime = DATA_MIME[path.extname(filePath).slice(1).toLowerCase()];
    if (!mime) return { success: false, error: 'type' };
    const st = await fs.promises.stat(filePath);
    if (!st.isFile() || st.size > 4 * 1024 * 1024) return { success: false, error: 'size' };
    return { success: true, dataUrl: `data:${mime};base64,${(await fs.promises.readFile(filePath)).toString('base64')}` };
  } catch {
    return { success: false, error: 'read' };
  }
});

ipcMain.handle('fs:readDir', async (_event, dirPath, opts) => {
  if (ssh.isRemote(dirPath)) return ssh.fs.readDir(dirPath);
  if (!withinWorkspace(dirPath)) return [];
  // { shallow: true }: yalnız bu klasörün bir düzeyi (gizli/büyük klasörü açarken; alt klasörler lazy gelir)
  if (opts && opts.shallow === true) return scanDirectory(dirPath, { left: MAX_TREE_NODES }, 0, 0);
  return scanDirectory(dirPath); // yoksa/okunamazsa boş liste döner
});

// Okuma: çalışma klasörü içi veya kullanıcının "Dosya Aç" diyaloğuyla seçtiği dosyalar (rastgele yol okunamaz).
// Başarı: dize (içerik). Başarısız: { success:false, error:'file-too-large', size } | { success:false, error:'binary-file' }.
// İkinci bağımsız değişken { maxBytes }: eşiği artırır ("yine de aç"); en çok 64 MB.
ipcMain.handle('fs:readFile', async (_event, filePath, opts) => {
  try {
    if (ssh.isRemote(filePath)) return await ssh.fs.readFile(filePath, opts);
    if (!(withinWorkspace(filePath) || (isValidPath(filePath) && approvedFiles.has(approvalKey(filePath))))) throw new Error('Yol çalışma klasörü dışında.');
    const req = opts && Number.isFinite(opts.maxBytes) ? opts.maxBytes : MAX_OPEN_BYTES;
    if (opts && opts.optional === true && !fs.existsSync(filePath)) return { success: false, error: 'not-found' }; // isteğe bağlı dosya (ör. .nova/tasks.json) yoksa hata günlüğü yok
    const r = await readTextFile(filePath, Math.min(MAX_OPEN_BYTES_HARD, Math.max(1024, req)));
    if (r.error) return { success: false, error: r.error, size: r.size };
    return r.content;
  } catch (err) {
    throw new Error('Dosya okunamadı: ' + err.message);
  }
});

// Atomik yazma: aynı klasörde geçici dosyaya yaz, sonra rename (çökmede dosya kesilmez, ana süreç bloklanmaz).
// Hedef symlink ise gerçek hedefe yazılır. Windows'ta rename kilit yüzünden başarısız olursa doğrudan yazmaya düşer.
async function atomicWrite(filePath, data) {
  const target = guards.resolveReal(filePath) || path.resolve(filePath);
  const tmp = path.join(path.dirname(target), `${TMP_PREFIX}${process.pid}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`);
  let mode;
  try { mode = (await fs.promises.stat(target)).mode & 0o777; } catch { /* yeni dosya */ }
  try {
    await fs.promises.writeFile(tmp, data, mode === undefined ? { encoding: 'utf8' } : { encoding: 'utf8', mode });
    await fs.promises.rename(tmp, target);
  } catch (err) {
    await fs.promises.rm(tmp, { force: true }).catch(() => {});
    if (err && ['EPERM', 'EBUSY', 'EACCES', 'EXDEV'].includes(err.code)) {
      await fs.promises.writeFile(target, data, 'utf8');
      return;
    }
    throw err;
  }
}

// Yazma/silme/oluşturma: yol açık çalışma klasörünün içinde olmalı (yazma için ayrıca diyalogla açılmış dosyalar da olabilir).
const OUTSIDE = { success: false, error: 'Yol çalışma klasörü dışında.' };
const writable = (p) => insideWorkspace(p) || (isValidPath(p) && approvedFiles.has(approvalKey(p)));
ipcMain.handle('fs:writeFile', async (_event, filePath, content) => {
  try {
    if (ssh.isRemote(filePath)) return await ssh.fs.writeFile(filePath, content);
    if (!writable(filePath) || typeof content !== 'string') return OUTSIDE;
    // Okurken BOM atıldıysa geri eklenir (dosyanın özgün kodlaması korunur)
    const data = bomFiles.has(approvalKey(filePath)) && content.charCodeAt(0) !== 0xFEFF ? '\uFEFF' + content : content;
    markSelfWrite(filePath);
    await localHistory.snapshot(filePath, data); // F-07: eski içerik yerel geçmişe (hata fırlatmaz, kaydı engellemez)
    await atomicWrite(filePath, data);
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('fs:createFile', async (_event, filePath) => {
  try {
    if (ssh.isRemote(filePath)) return await ssh.fs.createFile(filePath);
    if (!insideWorkspace(filePath)) return OUTSIDE;
    try {
      await fs.promises.writeFile(filePath, '', { encoding: 'utf8', flag: 'wx' }); // varsa dokunma
    } catch (e) {
      if (!e || e.code !== 'EEXIST') throw e;
    }
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('fs:createFolder', async (_event, folderPath) => {
  try {
    if (ssh.isRemote(folderPath)) return await ssh.fs.createFolder(folderPath);
    if (!insideWorkspace(folderPath)) return OUTSIDE;
    await fs.promises.mkdir(folderPath, { recursive: true });
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

// Silme (B-04): varsayılan olarak çöp kutusuna taşınır (geri alınabilir). Çöp kutusu başarısızsa { trashFailed: true } döner;
// arayüz kullanıcıdan onay alırsa `{ permanent: true }` ile kalıcı silme istenir. Tek dosya silinirse yerel geçmişe de anlık görüntü alınır (F-07).
ipcMain.handle('fs:deleteItem', async (_event, targetPath, opts) => {
  try {
    if (ssh.isRemote(targetPath)) return await ssh.fs.deleteItem(targetPath, opts);
    if (!insideWorkspaceLink(targetPath)) return OUTSIDE; // kök klasörün kendisi de silinemez; symlink ise bağın kendisi silinir
    try { if ((await fs.promises.lstat(targetPath)).isFile()) await localHistory.snapshot(targetPath); } catch { /* yok/okunamaz */ }
    if (opts && opts.permanent === true) {
      await fs.promises.rm(targetPath, { recursive: true, force: true });
      return { success: true, trashed: false };
    }
    try {
      await shell.trashItem(path.resolve(targetPath));
      return { success: true, trashed: true };
    } catch (e) {
      return { success: false, trashFailed: true, error: e && e.message ? e.message : 'trash-failed' };
    }
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('fs:renameItem', async (_event, oldPath, newPath) => {
  try {
    if (ssh.isRemote(oldPath) || ssh.isRemote(newPath)) return await ssh.fs.renameItem(oldPath, newPath); // karışık yerel/uzak reddedilir
    if (!insideWorkspaceLink(oldPath) || !insideWorkspaceLink(newPath)) return { success: false, error: 'Yol çalışma klasörü dışında.' };
    if (path.resolve(newPath).toLowerCase().startsWith(path.resolve(oldPath).toLowerCase() + path.sep)) return { success: false, error: 'Klasör kendi içine taşınamaz.' };
    const samePathDifferentCase = path.resolve(oldPath).toLowerCase() === path.resolve(newPath).toLowerCase();
    if (!samePathDifferentCase && await pathExists(newPath)) return { success: false, error: 'Aynı adlı bir öğe zaten var.' };
    await fs.promises.rename(oldPath, newPath);
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

// Dosya gezgininde göster (Windows Gezgini / Finder): yalnız çalışma klasörü içindeki var olan yollar
ipcMain.handle('app:reveal', async (_event, target) => {
  try {
    if (!isValidPath(target) || !(await pathExists(target))) return { success: false };
    if (!withinWorkspace(target)) return { success: false };
    shell.showItemInFolder(path.resolve(target));
    return { success: true };
  } catch {
    return { success: false };
  }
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
  if (!isValidPath(cwd) || !(await pathExists(cwd))) {
    return { success: false, stdout: '', stderr: 'Geçersiz depo yolu.' };
  }
  // Güvenilmeyen klasörde (kısıtlı mod) yalnız okuma komutları çalışır; hook/filtre/harici fark kapalıdır (electron/security/trust.cjs).
  const gate = trustModule.gateGit(args, workspaceRoot || cwd, trustModule.isTrusted(workspaceRoot));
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
  try {
    if (mainWindow && !mainWindow.isDestroyed()) mainWindow.setBackgroundColor(mode === 'dark' ? '#1f1f1f' : '#ffffff');
  } catch (e) {
    console.warn('Pencere zemin rengi ayarlanamadı:', e);
  }
  return { success: true };
});

// Depo yolu = açık çalışma klasörü (veya içi); rastgele klasörde git/GitHub işlemi yapılamaz
github.register({ getWindow: () => mainWindow, getWindows: () => [mainWindow, agentWindow], runGit: runGitCommand, isValidPath: withinWorkspace });
gitModule.register({ runGit: runGitCommand, github, isValidPath: withinWorkspace });
trustModule.register({ getWindow: () => mainWindow, getRoot: () => workspaceRoot });

// ----------------------------------------------------
// Entegre terminal: çoklu kabuk oturumları (electron/terminal/term.cjs)
// ----------------------------------------------------
// Klasik terminal de gerçek terminal gibi çalışma klasörü dışında oturum açamaz (S-23).
const termModule = require('./electron/terminal/term.cjs');
termModule.register({ getWindow: () => mainWindow, isValidPath: withinWorkspace });
// Gerçek terminal (PTY, xterm.js ile): çalışma klasörü dışında oturum açılamaz (electron/terminal/pty.cjs)
const ptyModule = require('./electron/terminal/pty.cjs');
const wslPaths = require('./electron/workspace/wsl.cjs');
ptyModule.register({ getWindow: () => mainWindow, isValidPath: withinWorkspace, ssh });
ssh.register();

// Arama (Ctrl+P / Ctrl+Shift+F)
require('./electron/workspace/search.cjs').register({ getRoot: () => workspaceRoot });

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
  require('./electron/terminal/ports.cjs').register(); // Bağlantı noktaları sekmesi (yerel dinleyen portlar)
  lspModule = require('./electron/dev/lsp.cjs');
  lspModule.register({ getWindow: () => mainWindow, getRoot: () => workspaceRoot });
  const { McpOAuth } = require('./electron/mcp/mcp-oauth.cjs');
  const oauth = new McpOAuth({ openUrl: async (u) => openExternalSafe(u), store: require('./electron/mcp/mcp-store.cjs').createStore({ app, safeStorage }) });
  mcpManager = require('./electron/mcp/mcp.cjs').register({ ipcMain, getWindow: aiWindow, getRoot: () => workspaceRoot, userDir: app.getPath('userData'), oauth, sample: (r) => aiModule.sampleOnce(r), sampleVision: () => aiModule.sampleVision(), pickDir: async () => { const w = aiWindow(); const r = await dialog.showOpenDialog(w && !w.isDestroyed() ? w : undefined, { properties: ['openDirectory'] }); return r.canceled || !r.filePaths[0] ? null : r.filePaths[0]; } });
  mcpManager.reload();
  mcpManager.startAll().catch(() => {}); // kullanıcı + güvenilen çalışma klasörü sunucuları; hata biri diğerini durdurmaz
  perf.mark('deferred-core-loaded');
  aiModule = require('./electron/ai/ai.cjs');
  aiModule.register({ getWindow: aiWindow, getRoot: () => workspaceRoot, runGit: runGitCommand, github, isValidPath: withinWorkspace, getMcp: () => mcpManager });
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
});

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

app.whenReady().then(() => {
  protocol.handle(preview.PREVIEW_SCHEME, (request) => {
    const r = preview.previewResponse(previewStore, request.url, request.method);
    return new Response(r.body || null, { status: r.status, headers: r.headers });
  });
  perf.mark('app-ready');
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
