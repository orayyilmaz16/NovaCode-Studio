// electron/app/agent-window.cjs davranış testi: `electron` taklit edilir, agent:* işleyicileri sahte olayla çağrılır.
// Denetler: gönderen doğrulaması (yalnız ajan / ana pencere), boolean doğrulaması, ön ısıtma = gizli pencere, ajan→ana beyaz listesi,
// open-file yolunun çalışma klasörü içinde olması, ana pencere kapanınca destroy. Ağ ve gerçek pencere yok.
const Module = require('module');
const path = require('path');
const assert = require('assert');

const ok = (c, m) => { assert.ok(c, m); console.log('ok   ' + m); };

const handlers = {};
const sent = []; // ana pencereye giden olaylar
class FakeWC {
  constructor(name) { this.name = name; this.session = { setPermissionRequestHandler() {} }; this.destroyed = false; }
  send(ch, ...a) { sent.push([this.name, ch, ...a]); }
  setWindowOpenHandler() {} on() {} once() {}
  isDestroyed() { return this.destroyed; }
}
const created = [];
class FakeWindow {
  constructor(opts) { this.opts = opts; this.webContents = new FakeWC('agent'); this.visible = false; this.destroyed = false; this.events = {}; created.push(this); }
  on(ev, fn) { this.events[ev] = fn; } once(ev, fn) { this.events[ev] = fn; }
  loadURL() {} loadFile() {} setAlwaysOnTop(v) { this.onTop = v; } setAppDetails() {}
  isDestroyed() { return this.destroyed; } isVisible() { return this.visible; } isMinimized() { return false; }
  show() { this.visible = true; } showInactive() { this.visible = true; } hide() { this.visible = false; } focus() {} restore() {} setPosition() {}
  close() { this.closed = true; } destroy() { this.destroyed = true; if (this.events.closed) this.events.closed(); }
}
const electron = {
  BrowserWindow: FakeWindow,
  ipcMain: { handle: (ch, fn) => { handlers[ch] = fn; }, on: () => {} },
  dialog: { showOpenDialog: async () => ({ canceled: true, filePaths: [] }) },
};
const origLoad = Module._load;
Module._load = function (req, ...rest) { return req === 'electron' ? electron : origLoad.call(this, req, ...rest); };

const ROOT_WS = path.resolve(path.sep, 'ws', 'proj');
const mainWC = new FakeWC('main');
const mainWindow = { webContents: mainWC, isDestroyed: () => false, isMinimized: () => false, restore() {}, show() {}, focus() {} };

const agent = require('../../electron/app/agent-window.cjs').create({
  isDev: true,
  devOrigin: 'http://localhost:5173',
  getMainWindow: () => mainWindow,
  isQuitting: () => false,
  getRoot: () => ROOT_WS,
  withinWorkspace: (p) => path.resolve(p).startsWith(ROOT_WS + path.sep),
  fromMain: (e) => e.sender === mainWC,
  isAppUrl: () => true,
  openExternalSafe: () => true,
  github: { findRepo: async () => null, gitAuthEnv: () => ({}) },
  fsIpc: { openWorkspace: async () => ({}), readRecent: async () => [], pathExists: async () => false },
  gitSafeArgs: () => [],
  getPty: () => ({ wslDistros: async () => [] }),
});

const fromMainEv = { sender: mainWC };
const strangerEv = { sender: new FakeWC('stranger') };

(async () => {
  for (const ch of ['agent:open', 'agent:prewarm', 'agent:always-on-top', 'agent:is-open', 'agent:to-main', 'agent:context', 'agent:pick-folder', 'agent:open-recent', 'agent:github-clone', 'workspace:wsl-distros', 'workspace:pick-wsl']) {
    ok(typeof handlers[ch] === 'function', `${ch} kayıtlı`);
  }

  // Boolean doğrulaması ve gönderen denetimi
  ok((await handlers['agent:prewarm'](fromMainEv, 'evet')).success === false, 'prewarm: boolean olmayan değer reddedilir');
  ok((await handlers['agent:prewarm'](strangerEv, true)).success === false, 'prewarm: yabancı gönderen reddedilir');
  ok(agent.window() === null, 'reddedilen istek pencere açmaz');

  // Ön ısıtma: gizli pencere kurulur, açık sayılmaz
  ok((await handlers['agent:prewarm'](fromMainEv, true)).success === true, 'prewarm: ana pencereden kabul');
  const w = agent.window();
  ok(!!w && created.length === 1 && w.visible === false, 'ön ısıtılmış pencere gizli kurulur');
  ok(w.opts.webPreferences.sandbox === true && w.opts.webPreferences.contextIsolation === true && w.opts.webPreferences.nodeIntegration === false, 'ajan penceresi sandbox + contextIsolation, nodeIntegration kapalı');
  ok((await handlers['agent:is-open'](fromMainEv)) === false, 'gizli (ısıtılmış) pencere açık sayılmaz');

  // Açma: hazır olmadan gösterilmez, ready-to-show gelince gösterilir
  await handlers['agent:open'](fromMainEv);
  ok(w.visible === false, 'ilk kare gelmeden gösterilmez');
  w.events['ready-to-show']();
  ok(w.visible === true && (await handlers['agent:is-open'](fromMainEv)) === true, 'ilk kare gelince gösterilir ve açık sayılır');
  ok(sent.some(([to, ch, v]) => to === 'main' && ch === 'agent:state' && v === true), 'ana pencereye agent:state true bildirilir');

  // Ön ısıtma açıkken kapatma = gizleme
  let prevented = false;
  w.events.close({ preventDefault: () => { prevented = true; } });
  ok(prevented && w.visible === false && !w.destroyed, 'ön ısıtma açıkken kapatma pencereyi gizler, yok etmez');

  // fromAgent yalnız ajan penceresini tanır
  const agentEv = { sender: w.webContents };
  ok(agent.fromAgent(agentEv) === true && agent.fromAgent(fromMainEv) === false, 'fromAgent yalnız ajan penceresi');

  // agent:context / agent:to-main yalnız ajan penceresinden
  ok((await handlers['agent:context'](fromMainEv)).root === '', 'agent:context ana pencereye kök vermez');
  ok((await handlers['agent:context'](agentEv)).root === ROOT_WS, 'agent:context ajan penceresine kökü verir');
  ok((await handlers['agent:to-main'](fromMainEv, 'open-settings')).success === false, 'to-main: ajan dışı gönderen reddedilir');
  ok((await handlers['agent:to-main'](agentEv, 'run-shell')).success === false, 'to-main: beyaz liste dışı tür reddedilir');
  ok((await handlers['agent:to-main'](agentEv, 'open-file', path.resolve(path.sep, 'etc', 'passwd'))).success === false, 'to-main: klasör dışı dosya reddedilir');
  ok((await handlers['agent:to-main'](agentEv, 'open-file', '..' + path.sep + '..' + path.sep + 'x.txt')).success === false, 'to-main: ../ ile kaçış reddedilir');
  sent.length = 0;
  ok((await handlers['agent:to-main'](agentEv, 'open-file', 'src' + path.sep + 'a.ts')).success === true, 'to-main: klasör içi göreli dosya kabul');
  ok(sent.some(([to, ch, kind, data]) => to === 'main' && ch === 'agent:request' && kind === 'open-file' && data === path.join(ROOT_WS, 'src', 'a.ts')), 'to-main: mutlak yol ana pencereye iletilir');

  // Klasör seçimi / klon: ajan dışı gönderen
  ok((await handlers['agent:pick-folder'](fromMainEv)).error === 'forbidden', 'pick-folder: ajan dışı reddedilir');
  ok((await handlers['agent:open-recent'](agentEv, ROOT_WS)).error === 'not-recent', 'open-recent: listede olmayan yol açılmaz');
  ok((await handlers['agent:github-clone'](agentEv, 'acme/x')).error === 'unknown-repo', 'github-clone: kullanıcının listesinde olmayan depo reddedilir');
  ok((await handlers['workspace:pick-wsl'](strangerEv, 'Ubuntu')).error === 'forbidden', 'pick-wsl: yabancı gönderen reddedilir');
  ok((await handlers['workspace:pick-wsl'](fromMainEv, 'Ubuntu')).error === 'unknown-distro', 'pick-wsl: kurulu olmayan dağıtım reddedilir');

  // always-on-top canlı pencereye uygulanır; ana pencere kapanınca destroy
  await handlers['agent:always-on-top'](fromMainEv, true);
  ok(w.onTop === true, 'always-on-top canlı pencereye uygulanır');
  agent.destroy();
  ok(w.destroyed && agent.window() === null, 'destroy gizli pencereyi yok eder, durum sıfırlanır');
  ok(sent.some(([to, ch, v]) => to === 'main' && ch === 'agent:state' && v === false), 'kapanınca agent:state false bildirilir');
})().catch((e) => { console.error(e); process.exit(1); });
