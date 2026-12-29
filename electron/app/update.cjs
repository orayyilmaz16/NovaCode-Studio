// Uygulama güncelleme (ana süreç): GitHub Releases üzerinden denetle → indir (yüzde ilerleme) → SESSİZCE yerinde kur → yeni sürümle yeniden aç.
// - Kurulum sihirbazı açılmaz (VS Code gibi): quitAndInstall(isSilent=true, isForceRunAfter=true) NSIS'i `/S --updated --force-run` ile çalıştırır;
//   mevcut kurulum klasörü ve kısayollar korunur, bitince uygulama kendiliğinden yeni sürümle açılır. Farklı (blockmap) indirme otomatiktir.
// - Kullanıcı "İndir ve güncelle"ye bastıysa çubuk %100 olunca kendiliğinden kurulur ('installing'). Arka planda otomatik indirilen paket
//   ise 'ready' kalır (kullanıcı onayı beklenir; çıkışta sessiz kurulur). Kaydedilmemiş değişiklikler oturum taslağı olarak saklanır ve geri yüklenir.
// - Motor: electron-updater (latest.yml + .exe, SHA-512 doğrulaması). Paketli uygulamada çalışır; geliştirmede devre dışıdır
//   (test için NOVA_UPDATE_FEED=<url> ile yerel/generic besleme verilebilir).
// - Gizlilik/KVKK: denetim github.com'a gider (IP, uygulama sürümü, platform; kişisel veri yok). Yalnız kullanıcı isteğiyle
//   veya "açılışta denetle" ayarı açıksa yapılır. İndirme kullanıcı onayıyla başlar (otomatik indirme ayarı varsayılan kapalı).
// - Sürüm seçimi (geri sürüm dahil): `update:versions` GitHub'daki sürümleri listeler, `update:switch` seçilen sürümün KENDİ Release klasörünü
//   (…/releases/download/vX.Y.Z/latest.yml | beta.yml) generic kaynak yapıp `allowDowngrade` açar; sonrası normal akış (indir → kur).
//   Sürüm numarası katı biçimle (X.Y.Z veya X.Y.Z-beta.N) doğrulanır, adres yalnız sabit OWNER/REPO'dan kurulur (rastgele adres yok).
//   Normal denetim (`update:check`) kaynağı tekrar GitHub sağlayıcısına alır ve geri sürümü kapatır.
// - Kurulum aralığı penceresi: editör kapanırken ayrı bir süreç küçük bir "Güncelleniyor" penceresi açar (Windows: PowerShell/WPF, Linux: zenity varsa,
//   macOS: yok), yeni editör görününce kapanır. Ayrıntı ve güvenlik: ./update-helper.cjs. Kapatmak için NOVA_NO_UPDATE_HELPER=1.
// - Sürüm notları GitHub API'den MARKDOWN olarak alınır (HTML basılmaz); arayüz güvenli biçimde çizer.
const fs = require('fs');
const path = require('path');
const { app, ipcMain, net, shell } = require('electron');
const { safeHttpsUrl } = require('../security/external-url.cjs');
const updateHelper = require('./update-helper.cjs');

const OWNER = 'orayyilmaz16';
const REPO = 'NovaCode-Studio';
const API = `https://api.github.com/repos/${OWNER}/${REPO}`;
// Besleme geçersiz kılma yalnız geliştirmede: paketli uygulamada ortam değişkeni güncelleme kaynağını değiştiremez.
const FEED = !app.isPackaged ? process.env.NOVA_UPDATE_FEED || '' : '';

let updater = null;
// Kanal: 'stable' = setup (.exe) ile kurulu uygulama → denetle/indir/kur; 'dev' = kaynaktan çalışan geliştirme sürümü → hiç denetleme yapmaz.
let betaOnly = false; // son denetim beta kanalında mı
const channel = () => (app.isPackaged || FEED ? 'stable' : 'dev');
let state = { status: 'idle', current: app.getVersion(), latest: '', notes: '', percent: 0, transferred: 0, total: 0, speed: 0, error: '', checkedAt: 0, supported: false, channel: 'dev', releaseUrl: '', downgrade: false, foreground: false };

const VER_RE = /^(\d+)\.(\d+)\.(\d+)(?:-beta\.(\d+))?$/;
// Sürüm karşılaştırma: aynı X.Y.Z'de beta < kararlı. -1 | 0 | 1; geçersiz biçim → 0.
function cmpVer(a, b) {
  const x = VER_RE.exec(String(a)), y = VER_RE.exec(String(b));
  if (!x || !y) return 0;
  for (let i = 1; i <= 3; i++) { const d = Number(x[i]) - Number(y[i]); if (d) return d < 0 ? -1 : 1; }
  const bx = x[4] === undefined ? Infinity : Number(x[4]), by = y[4] === undefined ? Infinity : Number(y[4]);
  return bx === by ? 0 : bx < by ? -1 : 1;
}

const supported = () => app.isPackaged || !!FEED;

function setState(patch, send) {
  state = { ...state, ...patch };
  send('update:state', state);
}

function getUpdater() {
  if (updater) return updater;
  const { autoUpdater } = require('electron-updater');
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.allowPrerelease = false;
  autoUpdater.allowDowngrade = false;
  if (FEED) {
    autoUpdater.forceDevUpdateConfig = true;
    autoUpdater.setFeedURL({ provider: 'generic', url: FEED });
  }
  updater = autoUpdater;
  return updater;
}

async function fetchJson(url) {
  const res = await net.fetch(url, { headers: { accept: 'application/vnd.github+json', 'user-agent': 'NovaCode-Studio' } });
  if (!res.ok) throw new Error('http-' + res.status);
  return res.json();
}

// GitHub sürüm gövdesi (markdown); yoksa boş
async function notesFor(version) {
  try {
    const r = await fetchJson(`${API}/releases/tags/v${encodeURIComponent(version)}`);
    return String(r.body || '').slice(0, 20000);
  } catch { return ''; }
}

const errCode = (e) => {
  const m = String((e && e.message) || e);
  if (/ENOTFOUND|ECONNREFUSED|ETIMEDOUT|ENETUNREACH|ERR_INTERNET|ERR_NAME|ERR_CONNECTION|net::/i.test(m)) return 'network';
  if (/404|latest\.yml|Cannot find/i.test(m)) return 'no-release';
  if (/sha512|checksum/i.test(m)) return 'checksum';
  return 'failed';
};

// Son kurulum süresi (yerel, kişisel veri yok): yardımcı pencerenin tahmini yüzdesini ölçülen süreye oturtur.
const DEFAULT_INSTALL_MS = 20000;
const userFile = (name) => path.join(app.getPath('userData'), name);
function readExpectedMs() {
  try { const n = Number(JSON.parse(fs.readFileSync(userFile('update-timing.json'), 'utf8')).installMs); return n >= 3000 && n <= 300000 ? n : DEFAULT_INSTALL_MS; } catch { return DEFAULT_INSTALL_MS; }
}
function markInstall(to) {
  try {
    const startedAt = Date.now(), file = userFile('update-install.json'), mark = { startedAt, from: app.getVersion(), to };
    fs.writeFileSync(file, JSON.stringify(mark));
    // Uygulama kapanırken anı işle: kapanış süresi ile kurulum süresi ayrılır
    app.once('will-quit', () => { try { fs.writeFileSync(file, JSON.stringify({ ...mark, quitAt: Date.now() })); } catch { /* sorun değil */ } });
  } catch { /* sorun değil */ }
}
// Yeni sürüm ilk açılışında: kurulum işaretini oku, süreyi kaydet, işareti sil.
function settleInstall() {
  try {
    const f = userFile('update-install.json');
    const m = JSON.parse(fs.readFileSync(f, 'utf8'));
    fs.unlinkSync(f);
    const ms = Date.now() - Number(m.startedAt);
    if (m && m.to === app.getVersion() && ms >= 2000 && ms <= 600000) {
      const t = { installMs: ms };
      // Ayrıntı (yalnız yerel tanılama): kapanış ile kurulum+açılış ayrı kaydedilir; sürenin nereye gittiği görünür.
      const q = Number(m.quitAt);
      if (q >= Number(m.startedAt) && q <= Date.now()) { t.quitMs = q - Number(m.startedAt); t.installerMs = ms - t.quitMs; }
      fs.writeFileSync(userFile('update-timing.json'), JSON.stringify(t));
    }
  } catch { /* işaret yok ya da okunamadı */ }
}

let logoCache = null;
function logoPng() {
  if (logoCache !== null) return logoCache || null;
  try {
    const { nativeImage } = require('electron');
    const img = nativeImage.createFromPath(path.join(__dirname, '..', '..', app.isPackaged ? 'dist' : 'public', 'icon.png'));
    logoCache = img.isEmpty() ? false : img.resize({ width: 112, quality: 'best' }).toPNG();
  } catch { logoCache = false; }
  return logoCache || null;
}

// Kullanıcı bir sürüm seçtiyse (update:switch) bu süre boyunca arka plan/otomatik denetim seçimi ezmez (deneme: onay metnini okurken durum "yeni sürüm" ile değişiyordu)
const PIN_HOLD_MS = 10 * 60 * 1000;
const INSTALL_GRACE_MS = 1500; // %100 görünsün ve oturum taslakları (800 ms'lik erteleme) diske yazılsın
const INSTALL_WATCHDOG_MS = 45000; // kurulum başlamadıysa 'ready'ye dön: kullanıcı yeniden deneyebilsin

function register({ getWindow, timing, helper }) {
  const graceMs = (timing && timing.graceMs) ?? INSTALL_GRACE_MS;
  const watchdogMs = (timing && timing.watchdogMs) ?? INSTALL_WATCHDOG_MS;
  const pinHoldMs = (timing && timing.pinHoldMs) ?? PIN_HOLD_MS;
  let installAfterDownload = false; // yalnız kullanıcı "indir"e bastıysa
  let installStarted = false;
  let uiLang = 'en'; // yardımcı pencere metinleri için (arayüz dili, indir/kur çağrısıyla gelir)
  let helperProc = null;
  // Paketli uygulamada gerçek yardımcı; testte sahte (helper) verilir. Geliştirmede (paketsiz) açılmaz.
  const helperImpl = helper || (app.isPackaged && process.env.NOVA_NO_UPDATE_HELPER !== '1' ? updateHelper : null);
  const setLang = (o) => { if (o && updateHelper.LANGS.includes(o.lang)) uiLang = o.lang; };
  const send = (channel, payload) => {
    const w = getWindow();
    if (w && !w.isDestroyed()) w.webContents.send(channel, payload);
  };
  state.supported = supported();
  state.channel = channel();
  if (state.supported) settleInstall();
  if (!state.supported) state.status = 'unsupported';

  const bind = () => {
    const u = getUpdater();
    if (u.__novaBound) return u;
    u.__novaBound = true;
    u.on('checking-for-update', () => setState({ status: 'checking', error: '', foreground: false }, send));
    u.on('update-available', async (info) => {
      // Beta kanalı yalnız beta sürümlerini önerir; kararlıya geçmek için kanal elle değiştirilir (ya da Sürümler sekmesinden seçilir)
      if (betaOnly && !u.__novaPinned && !/-beta\.\d+$/.test(String(info && info.version))) {
        setState({ status: 'none', latest: app.getVersion(), notes: '', checkedAt: Date.now(), downgrade: false, foreground: false }, send);
        return;
      }
      if (state.status === 'ready' || state.status === 'downloading') return;
      setState({ status: 'available', latest: info.version, notes: '', percent: 0, checkedAt: Date.now(), downgrade: cmpVer(info.version, app.getVersion()) < 0 }, send);
      const notes = await notesFor(info.version);
      if (state.latest === info.version) setState({ notes }, send);
      if (global.__novaAutoDownload) void dropStaleBlockmap(u).then(() => u.downloadUpdate()).catch(() => undefined);
    });
    u.on('update-not-available', (info) => setState({ status: 'none', latest: info.version, checkedAt: Date.now(), downgrade: false, foreground: false }, send));
    u.on('download-progress', (p) => setState({ status: 'downloading', percent: Math.round(p.percent || 0), transferred: p.transferred || 0, total: p.total || 0, speed: p.bytesPerSecond || 0 }, send));
    u.on('update-downloaded', () => {
      setState({ status: 'ready', percent: 100 }, send);
      if (installAfterDownload) startInstall(graceMs);
    });
    u.on('error', (e) => { console.warn('Güncelleme hatası:', e && e.message); setState({ status: 'error', error: errCode(e), foreground: false }, send); });
    return u;
  };

  ipcMain.handle('update:state', () => state);

  ipcMain.handle('update:check', async (_e, opts) => {
    // Geliştirme kanalı (kaynak koddan çalışma): güncelleme denetimi YOK, ağ isteği gitmez; güncellemeyi git ile alırsın.
    if (!supported()) {
      if (state.status !== 'unsupported') setState({ status: 'unsupported', error: '' }, send);
      return state;
    }
    global.__novaAutoDownload = !!(opts && opts.autoDownload);
    // İndirilmiş (hazır) veya indirilen güncelleme varken yeniden denetleme: durumu bozmaz
    if (['checking', 'downloading', 'ready', 'installing'].includes(state.status)) return state;
    if (updater && updater.__novaPinned && state.status === 'available' && Date.now() - (updater.__novaPinnedAt || 0) < pinHoldMs) return state;
    restoreFeed(bind());
    // Kanal: beta = ön sürümler (GitHub "pre-release") de aday olur; varsayılan kararlı. Normal denetim geri sürüme geçmez; geri/belirli sürüm yalnız sürüm seçiciyle (update:switch).
    betaOnly = !!(opts && opts.beta === true);
    bind().allowPrerelease = betaOnly;
    try { await bind().checkForUpdates(); } catch (e) { setState({ status: 'error', error: errCode(e) }, send); }
    return state;
  });

  // GitHub dosya sunucusu çoklu aralık isteğine 501 döner; "generic" sağlayıcı bunu varsayılan ister ve fark indirme çöküp tam pakete düşer
  // (gerçek denemede: geri dönüşte 34 MB yerine 153 MB). Seçili sürüm GitHub adresindeyse tek aralığa zorla.
  function singleRange(u) {
    try { Promise.resolve(u.clientPromise).then((p) => { if (p && p.runtimeOptions) p.runtimeOptions = { ...p.runtimeOptions, isUseMultipleRangeRequest: false }; }).catch(() => undefined); } catch { /* sürüm eski */ }
  }
  // Fark indirmenin "eski" blockmap'i önbellekten okunur; indirilip kurulmamış bir sürümden kalan blockmap kurulu installer.exe ile uyuşmaz ve
  // fark indirme sağlama hatasıyla tam pakete düşer. Önbelleği silince eski blockmap kurulu sürümün yayınından (küçük dosya) alınır.
  async function dropStaleBlockmap(u) {
    try {
      const h = await u.getOrCreateDownloadHelper();
      if (h && h.cacheDir) fs.rmSync(path.join(h.cacheDir, 'current.blockmap'), { force: true });
    } catch { /* önbellek yok ya da güncelleyici sürümü farklı: tam indirme yedeği zaten var */ }
  }

  // Seçilen sürümden önce kaynak GitHub sağlayıcısındaysa dokunma; sürüm seçimi kaynağı sabitlediyse geri al.
  function restoreFeed(u) {
    if (!u.__novaPinned) return;
    u.__novaPinned = false;
    u.allowDowngrade = false;
    u.setFeedURL(FEED ? { provider: 'generic', url: FEED } : { provider: 'github', owner: OWNER, repo: REPO });
  }

  // Sürüm seçici: kararlı sürümler her zaman, ön sürümler yalnız beta kanalında listelenir. Yalnız sürüm numarası/tarih/adres döner.
  ipcMain.handle('update:versions', async (_e, opts) => {
    if (!supported()) return { success: false, supported: false, error: 'unsupported', current: app.getVersion(), versions: [] };
    try {
      const beta = !!(opts && opts.beta === true);
      const list = await fetchJson(`${API}/releases?per_page=100`);
      const current = app.getVersion();
      const versions = (Array.isArray(list) ? list : []).filter((r) => r && !r.draft)
        .map((r) => ({ version: String(r.tag_name || '').replace(/^v/, ''), prerelease: !!r.prerelease, date: String(r.published_at || ''), url: String(r.html_url || '') }))
        .filter((v) => VER_RE.test(v.version) && v.prerelease === beta) // beta kanalı yalnız betaları, kararlı kanal yalnız kararlıları listeler
        .map((v) => ({ ...v, current: v.version === current }));
      return { success: true, supported: true, current, versions };
    } catch (e) {
      return { success: false, supported: true, error: errCode(e), current: app.getVersion(), versions: [] };
    }
  });

  // Seçilen sürüme geç (yeni ya da eski): kaynağı o sürümün Release klasörüne sabitler, geri sürüme izin verir, denetler.
  // Sonuç normal 'available' durumudur (downgrade bayrağıyla); indirme/kurulum mevcut akışla (indir → sessiz kur → yeniden aç).
  ipcMain.handle('update:switch', async (_e, opts) => {
    if (!supported()) return state;
    const version = String((opts && opts.version) || '');
    if (!VER_RE.test(version)) { setState({ status: 'error', error: 'failed' }, send); return state; }
    if (['checking', 'downloading', 'ready', 'installing'].includes(state.status)) return state;
    global.__novaAutoDownload = false;
    const u = bind();
    u.__novaPinned = true;
    u.__novaPinnedAt = Date.now();
    u.allowDowngrade = true;
    u.setFeedURL({
      provider: 'generic',
      url: FEED ? `${FEED.replace(/\/$/, '')}/v${version}` : `https://github.com/${OWNER}/${REPO}/releases/download/v${version}`,
      channel: /-beta\./.test(version) ? 'beta' : 'latest'
    });
    if (!FEED) singleRange(u);
    try { await u.checkForUpdates(); } catch (e) { setState({ status: 'error', error: errCode(e) }, send); }
    return state;
  });

  ipcMain.handle('update:download', async (_e, opts) => {
    if (opts && typeof opts === 'object') setLang(opts);
    if (!supported() || state.status !== 'available') return state;
    installAfterDownload = true; // indirme bitince kendiliğinden kur ve yeniden aç
    // foreground: kullanıcı kendisi başlattı → arayüz tam pencere güncelleme ekranı gösterir (arka plan indirmesinde göstermez)
    try { setState({ status: 'downloading', percent: 0, foreground: true }, send); await dropStaleBlockmap(bind()); await bind().downloadUpdate(); } catch (e) { installAfterDownload = false; console.warn('İndirme hatası:', e && e.message); setState({ status: 'error', error: errCode(e), foreground: false }, send); }
    return state;
  });

  // Kurulum aralığı penceresi (ayrı süreç). Hata/engel olursa kurulum etkilenmez (yalnız pencere açılmaz).
  function startHelper() {
    if (!helperImpl) return null;
    try {
      const w = getWindow();
      let center;
      if (w && !w.isDestroyed()) { const b = w.getBounds(); center = { x: b.x + b.width / 2, y: b.y + b.height / 2 }; }
      const plan = helperImpl.buildPlan({
        platform: process.platform, pid: process.pid, exeName: path.basename(process.execPath, path.extname(process.execPath)), lang: uiLang,
        from: app.getVersion(), to: state.latest, sizeBytes: state.total, expectedMs: readExpectedMs(), center, logoPng: logoPng(), systemRoot: process.env.SystemRoot
      });
      return helperImpl.usable(plan) ? helperImpl.launch(plan) : null;
    } catch { return null; }
  }
  function killHelper() { try { if (helperProc && typeof helperProc.kill === 'function') helperProc.kill(); } catch { /* zaten bitti */ } helperProc = null; }

  // Sessiz yerinde kurulum: sihirbaz yok, uygulama kapanır, güncelleyici kurar ve yeni sürümü açar.
  function startInstall(delayMs) {
    // Güvenlik: kurulum yalnız indirilmiş ve doğrulanmış paket için, tek kez çağrılır
    if (state.status !== 'ready' || installStarted) return false;
    installStarted = true;
    // foreground: arka planda (otomatik) inen güncellemede de "Yeniden başlat ve güncelle" tam pencere ekranı göstersin (gerçek denemede görünmüyordu)
    setState({ status: 'installing', foreground: true }, send);
    helperProc = startHelper();
    const run = () => {
      markInstall(state.latest);
      try { bind().quitAndInstall(true, true); } catch (e) { console.warn('Kurulum başlatılamadı:', e && e.message); killHelper(); installStarted = false; installAfterDownload = false; setState({ status: 'error', error: 'failed', foreground: false }, send); return; }
      // Uygulama kapanmadıysa (kurulum başlamadı): hazır duruma dön, kullanıcı yeniden deneyebilsin
      setTimeout(() => { if (state.status === 'installing') { killHelper(); installStarted = false; installAfterDownload = false; setState({ status: 'ready', foreground: false }, send); } }, watchdogMs).unref();
    };
    if (delayMs > 0) setTimeout(run, delayMs); else setImmediate(run);
    return true;
  }

  ipcMain.handle('update:install', (_e, opts) => { if (opts && typeof opts === 'object') setLang(opts); return startInstall(0) ? { success: true } : { success: false }; });

  // Hakkında: Electron'un son kararlı sürümü ve onunla gelen Chromium/Node.js (electronjs.org/headers/index.json, resmî sürüm dizini).
  // Hakkında açılınca çağrılır (IP gider, kişisel veri gitmez); 6 saat önbellek. Geliştirme modunda da çalışır (yalnız sürüm bilgisi okunur).
  let rtCache = { at: 0, data: null };
  ipcMain.handle('update:runtime-latest', async () => {
    if (rtCache.data && Date.now() - rtCache.at < 6 * 3600 * 1000) return { success: true, supported: true, ...rtCache.data };
    try {
      const res = await net.fetch('https://electronjs.org/headers/index.json', { headers: { 'user-agent': 'NovaCode-Studio' } });
      if (!res.ok) throw new Error('http-' + res.status);
      const list = await res.json();
      const num = (v) => String(v).split('.').map((x) => parseInt(x, 10) || 0);
      const gt = (a, b) => { const x = num(a), y = num(b); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
      let best = null;
      for (const r of Array.isArray(list) ? list : []) {
        if (!r || typeof r.version !== 'string' || /-/.test(r.version)) continue; // beta/nightly hariç
        if (!best || gt(r.version, best.version)) best = r;
      }
      if (!best) throw new Error('empty');
      rtCache = { at: Date.now(), data: { electron: String(best.version), chrome: String(best.chrome || ''), node: String(best.node || '') } };
      return { success: true, supported: true, ...rtCache.data };
    } catch (e) {
      return { success: false, supported: true, error: errCode(e) };
    }
  });

  // Son sürümler ve notları (Yardım → Sürüm notları)
  ipcMain.handle('update:releases', async () => {
    try {
      const list = await fetchJson(`${API}/releases?per_page=8`);
      return {
        success: true,
        releases: (Array.isArray(list) ? list : []).filter((r) => !r.draft).slice(0, 8).map((r) => ({
          version: String(r.tag_name || '').replace(/^v/, ''),
          name: String(r.name || r.tag_name || ''),
          date: String(r.published_at || ''),
          notes: String(r.body || '').slice(0, 20000),
          url: String(r.html_url || '')
        }))
      };
    } catch (e) {
      return { success: false, error: errCode(e), releases: [] };
    }
  });

  // Kullanıcı tıklamasıyla dış bağlantı (yalnız https; kimlik bilgisi içeren adres reddedilir)
  ipcMain.handle('app:openLink', async (_e, url) => {
    try {
      const safe = safeHttpsUrl(url);
      if (!safe) return { success: false };
      await shell.openExternal(safe);
      return { success: true };
    } catch { return { success: false }; }
  });
}

module.exports = { register, cmpVer };
