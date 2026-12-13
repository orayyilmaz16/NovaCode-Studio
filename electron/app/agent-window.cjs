// Ajanlar penceresi (electron-main.cjs'den ayrıldı): ayrı görev çubuğu öğesi, ön ısıtma, ajan → ana pencere istekleri,
// ajan penceresinden klasör seçimi / son klasör / GitHub klonlama ve WSL klasör seçimi.
// Güvenlik: pencere sandbox + contextIsolation; her agent:* kanalı gönderenin ajan (ya da ana) pencere olduğunu doğrular.
// Testler: scripts/tests/agent-window.test.cjs, location-picker.test.cjs, environments.test.cjs.
// create() IPC koruması (ipc-guard) kurulduktan SONRA çağrılmalıdır: işleyiciler bu çağrıda kaydedilir.
const path = require('path');
const fs = require('fs');
const { execFile } = require('child_process');
const { BrowserWindow, ipcMain, dialog } = require('electron');
const { isValidPath } = require('../security/paths.cjs');
const wslPaths = require('../workspace/wsl.cjs');

const ROOT = path.join(__dirname, '..', '..'); // uygulama kökü (public/, dist/, electron-preload.cjs)

/**
 * @param {object} ctx
 * @param {boolean} ctx.isDev
 * @param {string} ctx.devOrigin
 * @param {() => any} ctx.getMainWindow
 * @param {() => boolean} ctx.isQuitting
 * @param {() => string} ctx.getRoot
 * @param {(p: string) => boolean} ctx.withinWorkspace
 * @param {(e: any) => boolean} ctx.fromMain
 * @param {(u: string) => boolean} ctx.isAppUrl
 * @param {(u: string) => boolean} ctx.openExternalSafe
 * @param {any} ctx.github
 * @param {{ openWorkspace: Function, readRecent: Function, pathExists: Function }} ctx.fsIpc
 * @param {() => string[]} ctx.gitSafeArgs
 * @param {() => any} ctx.getPty
 */
function create(ctx) {
  const { isDev, github, withinWorkspace, fromMain, isAppUrl, openExternalSafe } = ctx;
  const DEV_ORIGIN = ctx.devOrigin;
  const { openWorkspace, readRecent, pathExists } = ctx.fsIpc;
  const mainWin = () => ctx.getMainWindow();
  let agentWindow = null; // ayrı Ajanlar penceresi (kendi görev çubuğu öğesi); aynı uygulama paketi


  // ---- Ajanlar penceresi: ayrı görev çubuğu öğesi, kendi simgesi ----
  // Aynı uygulama paketini yükler (?window=agent). Windows'ta ayrı AppUserModelID + kendi simgesi verilir; böylece görev çubuğunda ayrı öğe olur.
  const AGENT_APP_ID = 'co.novacode.studio.agents';
  const agentIcon = (ext) => path.join(ROOT, isDev ? 'public' : 'dist', `agent-icon.${ext}`);
  // Ön ısıtma: pencere gizli yüklenir, düğmeye basınca yalnız gösterilir (soğuk açılış yüzlerce ms'dir); kapatınca yok edilmez, gizlenir.
  // Ayarlar ana pencereden gelir (agent:prewarm / agent:always-on-top); hiçbir veri dışarı gitmez.
  let agentPrewarm = false;
  let agentOnTop = false;
  let agentReady = false;     // ilk kare çizildi (ready-to-show)
  let agentWantShow = false;  // kullanıcı açmak istedi; hazır olunca gösterilir
  const agentLive = () => !!(agentWindow && !agentWindow.isDestroyed());
  const agentVisible = () => agentLive() && agentWindow.isVisible();
  const announceAgent = (open) => { if (mainWin() && !mainWin().isDestroyed()) mainWin().webContents.send('agent:state', open); };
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
      webPreferences: { preload: path.join(ROOT, 'electron-preload.cjs'), nodeIntegration: false, contextIsolation: true, sandbox: true, webSecurity: true },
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
    else w.loadFile(path.join(ROOT, 'dist', 'index.html'), { query: { window: 'agent' } });
    const sendMax = () => { if (!w.isDestroyed()) w.webContents.send('win:maximized', w.isMaximized()); };
    w.on('maximize', sendMax); w.on('unmaximize', sendMax);
    w.once('ready-to-show', () => { agentReady = true; if (agentWantShow) revealAgent(); });
    w.webContents.setWindowOpenHandler(({ url: u }) => { openExternalSafe(u); return { action: 'deny' }; });
    w.webContents.on('will-navigate', (ev, u) => { if (isAppUrl(u)) return; ev.preventDefault(); openExternalSafe(u); });
    w.webContents.on('will-attach-webview', (ev) => ev.preventDefault());
    // Ön ısıtma açıkken kapatma = gizleme (uygulama kapanırken ve ana pencere kapanırken gerçekten kapanır)
    w.on('close', (ev) => {
      if (ctx.isQuitting() || !agentPrewarm || !agentReady) return;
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
      const abs = path.isAbsolute(payload) ? payload : path.join(ctx.getRoot() || '', payload);
      if (!ctx.getRoot() || !withinWorkspace(abs)) return { success: false };
      data = abs;
    }
    if (!mainWin() || mainWin().isDestroyed()) return { success: false };
    mainWin().webContents.send('agent:request', kind, data);
    if (kind !== 'dock' && kind !== 'remote-opened') { if (mainWin().isMinimized()) mainWin().restore(); mainWin().show(); mainWin().focus(); }
    if (kind === 'dock') agentWindow.close();
    return { success: true };
  });
  ipcMain.handle('agent:context', (e) => {
    if (!agentWindow || agentWindow.isDestroyed() || e.sender !== agentWindow.webContents) return { root: '' };
    return { root: ctx.getRoot() || '' };
  });

  // Ajan penceresinden klasör seçimi/geçişi (Bu bilgisayar sekmesi): yalnız ajan penceresi çağırabilir; ana pencere sonucu 'workspace-opened' isteğiyle alır.
  // Rastgele yol açılmaz: diyalogla kullanıcı seçer ya da yalnız son klasörler listesindeki yol (workspace:open ile aynı kural).
  function announceWorkspace(result) {
    if (mainWin() && !mainWin().isDestroyed()) mainWin().webContents.send('agent:request', 'workspace-opened', result);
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
        execFile('git', [...ctx.gitSafeArgs(), 'clone', '--', `https://github.com/${repo.fullName}.git`, dest], {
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
  ipcMain.handle('workspace:wsl-distros', async (e) => ((fromMain(e) || fromAgent(e)) ? ctx.getPty().wslDistros() : []));
  ipcMain.handle('workspace:pick-wsl', async (e, distro) => {
    const agent = fromAgent(e);
    if (!agent && !fromMain(e)) return { error: 'forbidden' };
    try {
      if (!wslPaths.isValidDistro(distro) || !(await ctx.getPty().wslDistros()).includes(distro)) return { error: 'unknown-distro' };
      let defaultPath;
      for (const root of wslPaths.wslRoots(distro)) {
        try { if ((await fs.promises.stat(root)).isDirectory()) { defaultPath = root; break; } } catch { /* bu kök yok: sıradaki */ }
      }
      const r = await dialog.showOpenDialog((agent ? agentWindow : mainWin()) || undefined, { properties: ['openDirectory'], title: 'WSL klasörü seçin', defaultPath });
      if (r.canceled || !r.filePaths.length) return null;
      const res = await openWorkspace(r.filePaths[0]);
      if (agent) { announceWorkspace(res); return { rootPath: res.rootPath, rootName: res.rootName }; }
      return res;
    } catch (err) {
      return { error: err.message || 'Klasör açılamadı.' };
    }
  });

  return {
    window: () => agentWindow,
    fromAgent,
    // Ana pencere kapanınca gizli (ön ısıtılmış) ajan penceresi de yok edilir (süreç sızmaz)
    destroy: () => { if (agentLive()) agentWindow.destroy(); },
  };
}

module.exports = { create };
