// Güncelleme modülü testleri (electron/app/update.cjs): kanal ve durum makinesi (denetle → indir → hazır → kur),
// kurulum yalnız hazır paket için, otomatik indirme ayarı, hata kodlarının sınıflandırılması, sürüm notları ve sürüm
// listesi, Hakkında (Electron son sürümü: sayısal karşılaştırma ve 6 saat önbellek), dış bağlantı izin listesi.
// `electron`, `electron-updater` (sahte EventEmitter) ve net.fetch taklit edilir; ağ yok.
// Kurulum sessiz ve yerinde yapılır (quitAndInstall(true, true)); kullanıcı "indir ve güncelle"ye bastıysa indirme bitince kendiliğinden kurulur.
// Çalıştırma: node scripts/tests/update.test.cjs
const Module = require('module');
const { EventEmitter } = require('events');
const path = require('path');
const fs = require('fs');
const os = require('os');
const tmpDirs = [];
const newTmp = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'nova-upd-')); tmpDirs.push(d); return d; };
let TMP = newTmp();

const MOD = path.join(__dirname, '..', '..', 'electron/app/update.cjs');
const API = 'https://api.github.com/repos/orayyilmaz16/NovaCode-Studio';
const FEED = 'http://localhost:9/feed';
const RUNTIME = 'https://electronjs.org/headers/index.json';

const handlers = {};
const sent = [];
const opened = [];
const netCalls = [];
let netRoute = () => { throw new TypeError('fetch failed: ağ kapalı (test)'); };
const res = (status, body) => ({ ok: status >= 200 && status < 300, status, json: async () => body });
const electron = {
  app: { isPackaged: false, getVersion: () => '1.10.1', getPath: () => TMP },
  ipcMain: { handle: (ch, fn) => { handlers[ch] = fn; } },
  net: { fetch: async (url) => { netCalls.push(String(url)); return netRoute(String(url)); } },
  shell: { openExternal: async (u) => { opened.push(String(u)); } }
};

// Sahte güncelleyici: her örnek yeni bir EventEmitter; olaylar testte elle yayınlanır.
const up = { cacheDir: '', last: null, check: 0, download: 0, quit: [], feeds: [], checkFails: '', downloadFails: false };
function makeUpdater() {
  const u = new EventEmitter();
  u.checkForUpdates = async () => {
    up.check++;
    u.emit('checking-for-update');
    if (up.checkFails) throw new Error(up.checkFails);
  };
  u.downloadUpdate = async () => {
    up.download++;
    if (up.downloadFails) throw new Error('net::ERR_INTERNET_DISCONNECTED');
  };
  u.quitAndInstall = (a, b) => { up.quit.push([a, b]); };
  u.setFeedURL = (cfg) => { up.feeds.push(cfg); };
  u.getOrCreateDownloadHelper = async () => ({ cacheDir: up.cacheDir });
  return u;
}

const origLoad = Module._load;
Module._load = function (req, ...rest) {
  if (req === 'electron') return electron;
  if (req === 'electron-updater') { up.last = makeUpdater(); return { autoUpdater: up.last }; }
  return origLoad.call(this, req, ...rest);
};

const win = { isDestroyed: () => false, getBounds: () => ({ x: 100, y: 200, width: 800, height: 600 }), webContents: { send: (ch, payload) => sent.push({ ch, payload }) } };

// Her senaryo yeni bir modül örneği açar (durum ve önbellek sıfırlanır).
function load(feed, helper) {
  TMP = newTmp();
  if (feed === undefined) delete process.env.NOVA_UPDATE_FEED; else process.env.NOVA_UPDATE_FEED = feed;
  delete require.cache[MOD];
  for (const k of Object.keys(handlers)) delete handlers[k];
  Object.assign(up, { last: null, check: 0, download: 0, quit: [], feeds: [], checkFails: '', downloadFails: false });
  sent.length = 0;
  global.__novaAutoDownload = undefined;
  const mod = require(MOD);
  mod.register({ getWindow: () => win, timing: { graceMs: 30, watchdogMs: 300, pinHoldMs: 100 }, helper });
  return mod;
}
const lastState = () => sent.filter((e) => e.ch === 'update:state').pop().payload;
const flush = () => new Promise((r) => setImmediate(r));
async function waitFor(fn, ms = 2000) {
  const t0 = Date.now();
  while (!(await fn())) {
    if (Date.now() - t0 > ms) return false;
    await flush();
  }
  return true;
}

let fails = 0;
const ok = (c, m) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m); };
const section = (t) => console.log(`\n# ${t}`);

(async () => {
  // ---------------------------------------------------------------- geliştirme kanalı
  section('geliştirme kanalı (besleme yok, paketli değil)');
  load(undefined);
  const st0 = await handlers['update:state']({});
  ok(st0.supported === false && st0.channel === 'dev' && st0.status === 'unsupported', 'besleme ve paketleme yoksa kanal dev, durum unsupported');
  const net0 = netCalls.length;
  const c1 = await handlers['update:check']({}, { autoDownload: true });
  const d1 = await handlers['update:download']({});
  const i1 = await handlers['update:install']({});
  ok(c1.status === 'unsupported' && d1.status === 'unsupported' && i1.success === false, 'geliştirme kanalında denetle, indir ve kur yanıtı değişmez');
  ok(up.last === null && up.check === 0 && up.download === 0 && up.quit.length === 0 && netCalls.length === net0,
    'geliştirme kanalında güncelleyici oluşturulmaz ve ağ isteği gitmez');

  // ---------------------------------------------------------------- sürüm listesi ve notlar
  section('sürüm listesi');
  const releases = [
    { tag_name: 'v1.11.0', name: 'taslak', published_at: '', body: 'gizli taslak', html_url: '', draft: true },
    ...Array.from({ length: 10 }, (_, i) => ({
      tag_name: `v1.${i}.0`, name: `NovaCode 1.${i}.0`, published_at: '2026-11-28T10:00:00Z',
      body: i === 0 ? 'x'.repeat(25000) : 'not', html_url: `https://github.com/orayyilmaz16/NovaCode-Studio/releases/tag/v1.${i}.0`, draft: false
    }))
  ];
  netRoute = (u) => (u === `${API}/releases?per_page=8` ? res(200, releases) : (() => { throw new Error('beklenmeyen istek: ' + u); })());
  const rel = await handlers['update:releases']({});
  ok(rel.success === true && rel.releases.length === 8, 'sürüm listesi en fazla 8 kayıt döner');
  ok(rel.releases.every((x) => !x.version.startsWith('v') && x.version !== '1.11.0'), 'taslak sürümler listelenmez; sürüm adından "v" öneki atılır');
  ok(rel.releases[0].notes.length === 20000 && rel.releases[0].url.endsWith('/releases/tag/v1.0.0'), 'sürüm notu 20000 karakterle sınırlanır');
  netRoute = () => res(404, {});
  const rel404 = await handlers['update:releases']({});
  ok(rel404.success === false && rel404.error === 'no-release' && rel404.releases.length === 0, 'GitHub 404 yanıtı no-release olarak bildirilir');
  netRoute = () => { throw new Error('net::ERR_INTERNET_DISCONNECTED'); };
  const relNet = await handlers['update:releases']({});
  ok(relNet.success === false && relNet.error === 'network', 'ağ hatası network olarak bildirilir');

  // ---------------------------------------------------------------- dış bağlantı izin listesi
  section('dış bağlantı (app:openLink)');
  load(undefined);
  const okLinks = ['https://github.com/orayyilmaz16/NovaCode-Studio', 'https://example.com/a?b=1'];
  const badLinks = ['http://example.com', 'https://user:pass@example.com/', 'javascript:alert(1)', 'file:///C:/Windows/win.ini', 'no url', undefined];
  const okRes = [];
  for (const u of okLinks) okRes.push((await handlers['app:openLink']({}, u)).success);
  const badRes = [];
  for (const u of badLinks) badRes.push((await handlers['app:openLink']({}, u)).success);
  ok(okRes.every(Boolean) && opened.length === okLinks.length, 'yalnız https ve kimlik bilgisi içermeyen adresler dış tarayıcıda açılır');
  ok(badRes.every((v) => v === false), 'http, kimlik bilgili, javascript:, file: ve geçersiz adresler reddedilir');

  // ---------------------------------------------------------------- Hakkında: Electron son sürümü
  section('Hakkında: Electron son sürümü');
  const runtimeList = [
    { version: '31.0.0-beta.2', chrome: '140.0.1', node: '22.0.0' },
    { version: '29.4.6', chrome: '130.0.6723.191', node: '20.18.1' },
    { version: '29.10.0', chrome: '132.0.6834.83', node: '20.19.0' },
    { version: '28.3.3', chrome: '128.0.6613.162', node: '20.9.0' }
  ];
  let rtCalls = 0;
  load(undefined);
  netRoute = (u) => { if (u === RUNTIME) { rtCalls++; return res(200, runtimeList); } throw new Error('beklenmeyen: ' + u); };
  const rt1 = await handlers['update:runtime-latest']({});
  ok(rt1.success === true && rt1.electron === '29.10.0' && rt1.chrome === '132.0.6834.83' && rt1.node === '20.19.0',
    'en yüksek kararlı sürüm sayısal karşılaştırmayla seçilir (29.10.0 > 29.4.6; beta hariç)');
  const rt2 = await handlers['update:runtime-latest']({});
  ok(rt2.electron === '29.10.0' && rtCalls === 1, 'Hakkında sonucu önbelleğe alınır: ikinci çağrı ağa gitmez');
  load(undefined);
  netRoute = () => res(500, {});
  const rtErr = await handlers['update:runtime-latest']({});
  ok(rtErr.success === false && rtErr.supported === true && rtErr.error === 'failed', 'sunucu hatasında success: false ve kısa hata kodu döner');

  // ---------------------------------------------------------------- kararlı kanal: denetle → indir → kur
  section('kararlı kanal: denetle → indir → kur');
  load(FEED);
  const st1 = await handlers['update:state']({});
  ok(st1.supported === true && st1.channel === 'stable' && st1.status === 'idle', 'besleme tanımlıysa kanal stable, durum idle');
  netRoute = (u) => { if (u === `${API}/releases/tags/v1.11.0`) return res(200, { body: '## Yenilikler\n- Test' }); throw new Error('beklenmeyen: ' + u); };
  await handlers['update:check']({}, { autoDownload: false });
  ok(up.check === 1 && up.feeds.length === 1 && up.feeds[0].provider === 'generic' && up.feeds[0].url === FEED,
    'denetim: besleme URL\'si genel sağlayıcıya verilir ve denetleme başlar');
  ok(up.last.autoDownload === false && up.last.allowDowngrade === false && up.last.allowPrerelease === false && up.last.autoInstallOnAppQuit === true,
    'güncelleyici: otomatik indirme kapalı, sürüm düşürme ve ön sürüm kapalı, çıkışta kurulum açık');
  ok(lastState().status === 'checking', 'denetim sırasında durum checking');
  await handlers['update:check']({}, {});
  ok(up.check === 1, 'denetim sürerken yeniden denetleme başlatılmaz');
  up.last.emit('update-available', { version: '1.11.0' });
  ok(await waitFor(async () => (await handlers['update:state']({})).notes !== ''), 'güncelleme bulununca sürüm notu GitHub\'dan markdown olarak alınır');
  let s = await handlers['update:state']({});
  ok(s.status === 'available' && s.latest === '1.11.0' && s.notes.includes('## Yenilikler') && up.download === 0,
    'bulunan güncelleme "available" olur; otomatik indirme kapalıyken kendiliğinden inmez');
  const early = await handlers['update:install']({});
  await flush();
  ok(early.success === false && up.quit.length === 0, 'indirilmemiş güncelleme kurulmaz (kurulum yalnız hazır paket için)');
  // fark indirme: kurulmamış sürümden kalan blockmap önbelleği her indirmeden önce silinir (installer.exe ile uyuşmaz, 153 MB tam indirmeye yol açıyordu)
  up.cacheDir = newTmp();
  fs.writeFileSync(path.join(up.cacheDir, 'current.blockmap'), 'eski');
  fs.writeFileSync(path.join(up.cacheDir, 'installer.exe'), 'kurulu');
  const dl = await handlers['update:download']({});
  ok(!fs.existsSync(path.join(up.cacheDir, 'current.blockmap')) && fs.existsSync(path.join(up.cacheDir, 'installer.exe')), 'indirmeden önce eski blockmap silinir, kurulu installer.exe\'ye dokunulmaz');
  ok(dl.status === 'downloading' && up.download === 1, 'kullanıcı isteğiyle indirme başlar (durum downloading)');
  up.last.emit('download-progress', { percent: 42.7, transferred: 100, total: 200, bytesPerSecond: 5 });
  s = lastState();
  ok(s.status === 'downloading' && s.percent === 43, 'ilerleme yüzdesi yuvarlanarak bildirilir');
  up.last.emit('update-available', { version: '9.9.9' });
  await flush();
  s = await handlers['update:state']({});
  ok(s.status === 'downloading' && s.latest === '1.11.0', 'indirme sürerken gelen yeni denetim olayı durumu geri almaz');
  await handlers['update:download']({});
  ok(up.download === 1, 'indirme sürerken yeniden indirme başlatılmaz');
  up.last.emit('update-downloaded', {});
  ok(sent.filter((e) => e.ch === 'update:state').some((e) => e.payload.status === 'ready' && e.payload.percent === 100), 'indirme bitince durum önce ready (%100) olur');
  s = await handlers['update:state']({});
  ok(s.status === 'installing' && up.quit.length === 0, 'kullanıcı indirdiyse bitince kendiliğinden "installing" olur; çubuk %100 görünsün diye hemen çıkılmaz');
  await handlers['update:check']({}, {});
  ok(up.check === 1 && (await handlers['update:state']({})).status === 'installing', 'kurulum sürerken yeniden denetleme durumu bozmaz');
  const dup = await handlers['update:install']({});
  ok(dup.success === false, 'kurulum başlamışken ikinci kurulum isteği reddedilir (çift tetik yok)');
  ok(await waitFor(() => up.quit.length === 1), 'kısa beklemeden sonra sessiz kurulum başlar');
  up.last.emit('update-downloaded', {});
  await new Promise((r) => setTimeout(r, 80));
  ok(JSON.stringify(up.quit) === JSON.stringify([[true, true]]), 'kurulum quitAndInstall(true, true) ile yapılır: sessiz + bitince yeni sürümü aç (tek kez, tekrarlanan olay çift kurmaz)');

  // ---------------------------------------------------------------- arka plan indirmesi: onay bekler
  section('güncelleme kanalı: beta yalnız açıkça istenince ön sürümleri kabul eder');
  load(FEED);
  netRoute = () => res(200, { body: '' });
  await handlers['update:check']({}, { beta: true });
  ok(up.last.allowPrerelease === true && up.last.allowDowngrade === false, 'beta kanalı: ön sürüm açılır, sürüm düşürme yine kapalı');
  up.last.emit('update-not-available', {});
  await new Promise((r) => setTimeout(r, 60));
  await handlers['update:check']({}, { beta: 'evet' });
  ok(up.last.allowPrerelease === false, 'yalnız beta === true ön sürümü açar (başka değer kararlı sayılır)');

  section('arka plan indirmesi (otomatik indirme ayarı): kendiliğinden kurulmaz');
  load(FEED);
  netRoute = () => res(200, { body: '' });
  await handlers['update:check']({}, { autoDownload: true });
  up.last.emit('update-available', { version: '1.12.0' });
  ok(await waitFor(() => up.download === 1), 'autoDownload ile paket arka planda iner');
  up.last.emit('update-downloaded', {});
  await new Promise((r) => setTimeout(r, 120));
  s = await handlers['update:state']({});
  ok(s.status === 'ready' && s.percent === 100 && up.quit.length === 0, 'arka plan indirmesi "ready" kalır; kullanıcı onayı olmadan yeniden başlatılmaz');
  await handlers['update:check']({}, {});
  ok(up.check === 1 && (await handlers['update:state']({})).status === 'ready', 'hazır paket varken yeniden denetleme durumu bozmaz');
  const inst = await handlers['update:install']({});
  ok(inst.success === true && (await handlers['update:state']({})).status === 'installing', 'kullanıcı "yeniden başlat"a basınca kurulum başlar (durum installing)');
  ok((await handlers['update:state']({})).foreground === true, 'arka planda inen güncellemede de kurulum ekranı görünsün (foreground true)');
  ok(await waitFor(() => up.quit.length === 1), 'düğmeyle kurulum gecikmesiz başlar');
  ok(JSON.stringify(up.quit) === JSON.stringify([[true, true]]), 'düğmeyle kurulum da sessiz + yeniden aç (quitAndInstall(true, true))');
  ok((await handlers['update:install']({})).success === false, 'kurulum başlamışken düğmeye tekrar basmak ikinci kurulum başlatmaz');
  ok(await waitFor(async () => (await handlers['update:state']({})).status === 'ready', 1500), 'uygulama kapanmazsa (kurulum başlamadı) bekçi durumu "ready"ye geri alır');
  const retry = await handlers['update:install']({});
  ok(retry.success === true && await waitFor(() => up.quit.length === 2), 'bekçiden sonra kullanıcı yeniden deneyebilir');

  // quitAndInstall hata verirse: error, ikinci deneme mümkün
  load(FEED);
  netRoute = () => res(200, { body: '' });
  await handlers['update:check']({}, { autoDownload: true });
  up.last.emit('update-available', { version: '1.13.0' });
  await waitFor(() => up.download === 1);
  up.last.emit('update-downloaded', {});
  up.last.quitAndInstall = () => { throw new Error('spawn EACCES'); };
  await handlers['update:install']({});
  ok(await waitFor(async () => (await handlers['update:state']({})).status === 'error'), 'kurucu başlatılamazsa durum error olur (takılı kalmaz)');

  // ---------------------------------------------------------------- hata sınıflandırması
  section('hata sınıflandırması');
  load(FEED);
  netRoute = () => res(200, { body: '' });
  up.checkFails = 'net::ERR_INTERNET_DISCONNECTED';
  const cf = await handlers['update:check']({}, {});
  ok(cf.status === 'error' && cf.error === 'network', 'denetim ağ hatasıyla biterse durum error, kod network');
  up.checkFails = '';
  load(FEED);
  netRoute = () => res(200, { body: '' });
  await handlers['update:check']({}, {});
  const warn = console.warn;
  console.warn = () => {};
  const errs = [
    [new Error('sha512 checksum mismatch, computed ...'), 'checksum'],
    [new Error('Cannot find channel "latest.yml"'), 'no-release'],
    [new Error('net::ERR_CONNECTION_RESET'), 'network'],
    [new Error('beklenmeyen bir şey'), 'failed']
  ];
  const got = [];
  for (const [e] of errs) {
    up.last.emit('error', e);
    got.push((await handlers['update:state']({})).error);
  }
  console.warn = warn;
  ok(JSON.stringify(got) === JSON.stringify(errs.map(([, code]) => code)),
    'güncelleyici hataları kısa koda çevrilir: checksum, no-release, network, failed (ham metin renderer\'a gitmez)');
  load(FEED);
  netRoute = (u) => (u.endsWith('/releases/tags/v1.11.0') ? res(200, { body: '' }) : (() => { throw new Error('beklenmeyen: ' + u); })());
  await handlers['update:check']({}, {});
  up.last.emit('update-available', { version: '1.11.0' });
  up.downloadFails = true;
  const dErr = await handlers['update:download']({});
  ok(dErr.status === 'error' && dErr.error === 'network', 'indirme ağ hatasıyla biterse durum error, kod network');
  const beforeInstall = up.quit.length;
  await handlers['update:install']({});
  await flush();
  ok(up.quit.length === beforeInstall, 'hata durumunda kurulum başlamaz');

  // ---------------------------------------------------------------- otomatik indirme ayarı
  section('otomatik indirme ayarı');
  load(FEED);
  netRoute = (u) => (u.endsWith('/releases/tags/v2.0.0') ? res(200, { body: '' }) : (() => { throw new Error('beklenmeyen: ' + u); })());
  await handlers['update:check']({}, { autoDownload: true });
  up.last.emit('update-available', { version: '2.0.0' });
  ok(await waitFor(() => up.download === 1), 'autoDownload açıkken bulunan güncelleme kendiliğinden indirilir');

  // ---------------------------------------------------------------- tam pencere güncelleme ekranı (foreground)
  section('güncelleme ekranı: kullanıcı başlattıysa foreground');
  load(FEED);
  netRoute = (u) => (/\/releases\/tags\/v/.test(u) ? res(200, { body: '' }) : (() => { throw new Error('beklenmeyen istek: ' + u); })());
  await handlers['update:check']({}, { autoDownload: true });
  up.last.emit('update-available', { version: '2.0.0' });
  await waitFor(() => up.download === 1);
  ok(lastState().foreground === false, 'arka plan (otomatik) indirmesi tam pencere ekranı istemez (foreground false)');
  up.last.emit('update-not-available', { version: '2.0.0' });
  load(FEED);
  await handlers['update:check']({}, {});
  up.last.emit('update-available', { version: '2.0.0' });
  await handlers['update:download']({});
  ok(lastState().status === 'downloading' && lastState().foreground === true, 'kullanıcı "indir"e basınca foreground true');
  up.last.emit('error', new Error('net::ERR_INTERNET_DISCONNECTED'));
  ok(lastState().status === 'error' && lastState().foreground === false, 'hata olunca foreground kapanır');

  // ---------------------------------------------------------------- kurulum aralığı penceresi (yardımcı süreç) entegrasyonu
  section('kurulum aralığı penceresi: sıra, hata yolları, süre ölçümü');
  const hc = [];
  const mkHelper = (o = {}) => ({
    buildPlan: (a) => { if (o.planThrows) throw new Error('plan patladı'); hc.push(['plan', a]); return { kind: 'x' }; },
    usable: () => o.usable !== false,
    launch: () => { hc.push(['launch']); return { kill: () => hc.push(['kill']) }; }
  });
  const readyInstall = async (helper, dlOpts, quit) => {
    hc.length = 0;
    load(FEED, helper);
    netRoute = (u) => (/\/releases\/tags\/v/.test(u) ? res(200, { body: '' }) : (() => { throw new Error('beklenmeyen: ' + u); })());
    await handlers['update:check']({}, {});
    up.last.emit('update-available', { version: '2.0.0' });
    up.last.quitAndInstall = (a, b) => { hc.push(['quit', a, b]); if (quit) quit(); };
    await handlers['update:download']({}, dlOpts);
    up.last.emit('download-progress', { percent: 100, transferred: 81700000, total: 81700000, bytesPerSecond: 1 });
    up.last.emit('update-downloaded', {});
  };
  await readyInstall(mkHelper(), { lang: 'de' });
  ok(await waitFor(() => hc.some((c) => c[0] === 'quit')), 'indirme bitince kurulum başlar');
  ok(hc.map((c) => c[0]).join() === 'plan,launch,quit', 'sıra: önce yardımcı pencere planı ve başlatma, sonra quitAndInstall');
  const pl = hc.find((c) => c[0] === 'plan')[1];
  ok(pl.pid === process.pid && pl.lang === 'de' && pl.from === '1.10.1' && pl.to === '2.0.0' && pl.sizeBytes === 81700000, 'plan: pid, dil, eski/yeni sürüm ve boyut doğru');
  ok(pl.exeName === path.basename(process.execPath, path.extname(process.execPath)) && pl.center.x === 500 && pl.center.y === 500 && pl.expectedMs === 20000, 'plan: exe adı, pencere merkezi, varsayılan 20 sn beklenti');
  const marker = JSON.parse(fs.readFileSync(path.join(TMP, 'update-install.json'), 'utf8'));
  ok(marker.from === '1.10.1' && marker.to === '2.0.0' && Math.abs(Date.now() - marker.startedAt) < 5000, 'kurulum işareti diske yazılır (sonraki açılışta süre ölçümü için)');

  await readyInstall(mkHelper(), { lang: 'xx' });
  await waitFor(() => hc.some((c) => c[0] === 'plan'));
  ok(hc.find((c) => c[0] === 'plan')[1].lang === 'en', 'geçersiz dil yok sayılır (en)');

  await readyInstall(mkHelper(), {}, () => { throw new Error('quit patladı'); });
  ok(await waitFor(() => hc.some((c) => c[0] === 'kill')) && lastState().status === 'error', 'quitAndInstall patlarsa yardımcı pencere kapatılır ve hata bildirilir');

  await readyInstall(mkHelper(), {});
  ok(await waitFor(() => hc.some((c) => c[0] === 'kill'), 3000) && lastState().status === 'ready', 'kurulum başlamazsa (bekçi) yardımcı pencere kapatılır, durum ready');

  await readyInstall(mkHelper({ planThrows: true }), {});
  ok(await waitFor(() => hc.some((c) => c[0] === 'quit')), 'yardımcı plan hatası kurulumu ENGELLEMEZ');
  await readyInstall(mkHelper({ usable: false }), {});
  ok(await waitFor(() => hc.some((c) => c[0] === 'quit')) && !hc.some((c) => c[0] === 'launch'), 'PowerShell yok/kullanılamaz: pencere açılmaz, kurulum sürer');
  await readyInstall(undefined, {});
  ok(await waitFor(() => hc.some((c) => c[0] === 'quit')) && !hc.some((c) => c[0] === 'plan'), 'yardımcı yoksa (geliştirme/paketsiz) kurulum olduğu gibi sürer');

  // süre ölçümü: yeni sürüm ilk açılışta işareti okur, süreyi kaydeder, sonraki plan bunu kullanır
  load(FEED, mkHelper());
  fs.writeFileSync(path.join(TMP, 'update-install.json'), JSON.stringify({ startedAt: Date.now() - 12000, from: '1.9.0', to: '1.10.1' }));
  const keepTmp = TMP;
  delete require.cache[MOD];
  for (const k of Object.keys(handlers)) delete handlers[k];
  require(MOD).register({ getWindow: () => win, timing: { graceMs: 30, watchdogMs: 300 }, helper: mkHelper() });
  const tm = JSON.parse(fs.readFileSync(path.join(keepTmp, 'update-timing.json'), 'utf8'));
  ok(tm.installMs >= 11500 && tm.installMs <= 16000 && !fs.existsSync(path.join(keepTmp, 'update-install.json')), 'ilk açılışta kurulum süresi (~12 sn) kaydedilir ve işaret silinir');
  ok(tm.quitMs === undefined, 'kapanış anı yoksa ayrıntı yazılmaz (eski işaret uyumlu)');
  fs.writeFileSync(path.join(keepTmp, 'update-install.json'), JSON.stringify({ startedAt: Date.now() - 12000, quitAt: Date.now() - 9000, from: '1.9.0', to: '1.10.1' }));
  delete require.cache[MOD];
  for (const k of Object.keys(handlers)) delete handlers[k];
  require(MOD).register({ getWindow: () => win, timing: { graceMs: 30, watchdogMs: 300 }, helper: mkHelper() });
  const tm2 = JSON.parse(fs.readFileSync(path.join(keepTmp, 'update-timing.json'), 'utf8'));
  ok(tm2.quitMs >= 2800 && tm2.quitMs <= 3300 && tm2.installerMs >= 8800 && tm2.installerMs <= 9400 && tm2.quitMs + tm2.installerMs === tm2.installMs, 'kapanış ve kurulum süresi ayrı kaydedilir, toplamı installMs eder');
  fs.writeFileSync(path.join(keepTmp, 'update-install.json'), JSON.stringify({ startedAt: Date.now() - 500, from: '1.9.0', to: '1.10.1' }));
  fs.rmSync(path.join(keepTmp, 'update-timing.json'));
  delete require.cache[MOD];
  for (const k of Object.keys(handlers)) delete handlers[k];
  require(MOD).register({ getWindow: () => win, timing: { graceMs: 30, watchdogMs: 300 }, helper: mkHelper() });
  ok(!fs.existsSync(path.join(keepTmp, 'update-timing.json')) && !fs.existsSync(path.join(keepTmp, 'update-install.json')), 'saçma kısa süre (500 ms) kaydedilmez; işaret yine silinir');
  fs.writeFileSync(path.join(keepTmp, 'update-install.json'), JSON.stringify({ startedAt: Date.now() - 20000, from: '1.9.0', to: '9.9.9' }));
  delete require.cache[MOD];
  for (const k of Object.keys(handlers)) delete handlers[k];
  require(MOD).register({ getWindow: () => win, timing: { graceMs: 30, watchdogMs: 300 }, helper: mkHelper() });
  ok(!fs.existsSync(path.join(keepTmp, 'update-timing.json')), 'hedef sürüm açılan sürüm değilse (kurulum başarısız) süre kaydedilmez');
  fs.writeFileSync(path.join(keepTmp, 'update-timing.json'), JSON.stringify({ installMs: 12000 }));
  hc.length = 0;
  netRoute = (u) => (/\/releases\/tags\/v/.test(u) ? res(200, { body: '' }) : (() => { throw new Error('beklenmeyen: ' + u); })());
  await handlers['update:check']({}, {});
  up.last.emit('update-available', { version: '2.0.0' });
  up.last.quitAndInstall = () => { hc.push(['quit']); };
  await handlers['update:download']({}, {});
  up.last.emit('update-downloaded', {});
  await waitFor(() => hc.some((c) => c[0] === 'plan'));
  ok(hc.find((c) => c[0] === 'plan')[1].expectedMs === 12000, 'sonraki kurulum planı ölçülen süreyi (12 sn) kullanır');

  // ---------------------------------------------------------------- sürüm seçici (geri/belirli sürüme geçiş)
  section('sürüm seçici: karşılaştırma ve liste');
  const { cmpVer } = require(MOD);
  ok(cmpVer('1.9.0', '1.10.0') === -1 && cmpVer('1.43.1', '1.43.1') === 0 && cmpVer('2.0.0', '1.99.9') === 1, 'sürüm karşılaştırma sayısal (1.9.0 < 1.10.0)');
  ok(cmpVer('1.43.2-beta.1', '1.43.1') === 1 && cmpVer('1.43.2-beta.1', '1.43.2') === -1 && cmpVer('1.43.2-beta.2', '1.43.2-beta.10') === -1, 'beta, kendi kararlısından küçük; beta numaraları sayısal');
  load(undefined);
  const vDev = await handlers['update:versions']({}, { beta: true });
  ok(vDev.success === false && vDev.supported === false && vDev.versions.length === 0, 'geliştirme kanalında sürüm listesi boş ve ağ isteği yok');
  load(FEED);
  const mk = (tag, pre, draft) => ({ tag_name: tag, prerelease: !!pre, draft: !!draft, published_at: '2026-12-01T00:00:00Z', html_url: `https://github.com/orayyilmaz16/NovaCode-Studio/releases/tag/${tag}` });
  netRoute = (u) => (u === `${API}/releases?per_page=100` ? res(200, [mk('v1.11.0'), mk('v1.11.1-beta.1', true), mk('v1.10.1'), mk('v1.12.0', false, true), mk('nightly'), mk('v1.9.0')]) : (() => { throw new Error('beklenmeyen istek: ' + u); })());
  const vStable = await handlers['update:versions']({}, { beta: false });
  ok(vStable.success === true && vStable.versions.map((v) => v.version).join() === '1.11.0,1.10.1,1.9.0', 'kararlı kanal yalnız kararlıları listeler (ön sürüm, taslak ve geçersiz etiket yok)');
  const vBeta = await handlers['update:versions']({}, { beta: true });
  ok(vBeta.versions.map((v) => v.version).join() === '1.11.1-beta.1' && vBeta.versions[0].prerelease === true, 'beta kanalı yalnız betaları listeler (kararlı yok)');
  ok(vStable.versions.filter((v) => v.current).map((v) => v.version).join() === '1.10.1' && vBeta.current === '1.10.1', 'kurulu sürüm current işaretlidir (kendi kanalının listesinde)');
  netRoute = () => { throw new Error('net::ERR_INTERNET_DISCONNECTED'); };
  const vNet = await handlers['update:versions']({}, { beta: true });
  ok(vNet.success === false && vNet.error === 'network' && vNet.versions.length === 0, 'liste alınamazsa network hatası bildirilir');

  section('sürüm seçici: seçilen sürüme geçiş');
  load(FEED);
  netRoute = (u) => (/\/releases\/tags\/v/.test(u) ? res(200, { body: 'not' }) : (() => { throw new Error('beklenmeyen istek: ' + u); })());
  for (const bad of ['', 'abc', '1.2', '1.2.3-rc.1', '1.2.3/../../evil', 'v1.2.3', '1.2.3-beta.1; calc', 5, null, undefined]) {
    const r = await handlers['update:switch']({}, { version: bad });
    ok(r.status === 'error' && r.error === 'failed', `geçersiz sürüm reddedilir: ${JSON.stringify(bad)}`);
  }
  ok(up.check === 0 && up.feeds.length === 0, 'geçersiz sürümde kaynak değişmez, denetim başlamaz');
  const s1 = await handlers['update:switch']({}, { version: '1.9.0' });
  const f1 = up.feeds[up.feeds.length - 1];
  ok(f1.provider === 'generic' && f1.url === `${FEED}/v1.9.0` && f1.channel === 'latest', 'kararlı sürüm: kaynak o sürümün klasörü, kanal latest');
  ok(up.last.allowDowngrade === true && up.check === 1 && s1.status === 'checking', 'geri sürüme izin açılır ve denetim başlar');
  const chk0 = up.check;
  await handlers['update:switch']({}, { version: '1.8.0' });
  ok(up.check === chk0, 'denetim sürerken ikinci geçiş isteği yok sayılır');
  up.last.emit('update-available', { version: '1.9.0' });
  ok(lastState().status === 'available' && lastState().downgrade === true, 'eski sürüm bulununca downgrade bayrağı true');
  up.last.emit('update-not-available', { version: '1.9.0' });
  await handlers['update:switch']({}, { version: '1.10.0-beta.2' });
  ok(up.feeds[up.feeds.length - 1].channel === 'beta', 'beta sürüm: kanal beta (beta.yml)');
  up.last.emit('update-available', { version: '1.10.0-beta.2' });
  ok(lastState().downgrade === true, '1.10.0-beta.2, kurulu 1.10.1\'den eski sayılır (downgrade)');
  up.last.emit('update-not-available', { version: '1.10.0-beta.2' });
  await handlers['update:switch']({}, { version: '1.11.0' });
  up.last.emit('update-available', { version: '1.11.0' });
  ok(lastState().status === 'available' && lastState().downgrade === false, 'yeni sürüm seçilirse downgrade false');
  up.last.emit('update-not-available', { version: '1.11.0' });
  const feedsBefore = up.feeds.length;
  await handlers['update:check']({}, {});
  const fr = up.feeds[up.feeds.length - 1];
  ok(up.feeds.length === feedsBefore + 1 && fr.provider === 'generic' && fr.url === FEED && up.last.allowDowngrade === false,
    'normal denetim kaynağı eski haline alır ve geri sürümü kapatır');
  const feedsAfter = up.feeds.length;
  up.last.emit('update-not-available', { version: '1.10.1' });
  await handlers['update:check']({}, {});
  ok(up.feeds.length === feedsAfter, 'sabitleme yokken denetim kaynağa dokunmaz');
  up.last.emit('update-not-available', { version: '1.10.1' });
  // beta kanalı yalnız beta önerir (kararlıya kanal değiştirerek ya da Sürümler sekmesinden geçilir)
  await handlers['update:check']({}, { beta: true });
  up.last.emit('update-available', { version: '1.99.0' });
  ok(lastState().status === 'none', 'beta kanalı: daha yeni kararlı sürüm önerilmez');
  await handlers['update:check']({}, { beta: true });
  up.last.emit('update-available', { version: '2.0.0-beta.1' });
  ok(lastState().status === 'available' && lastState().latest === '2.0.0-beta.1', 'beta kanalı: yeni beta önerilir');
  up.last.emit('update-not-available', { version: '2.0.0-beta.1' });
  await handlers['update:check']({}, { beta: false });
  up.last.emit('update-available', { version: '1.99.0' });
  ok(lastState().status === 'available' && lastState().latest === '1.99.0', 'kararlı kanal: kararlı sürüm önerilir');
  up.last.emit('update-not-available', { version: '1.99.0' });
  up.last.emit('update-not-available', { version: '1.10.1' });
  // bekleyen sürüm seçimi: arka plan denetimi onay beklerken seçimi ezmez; süre dolunca ya da seçim bitince denetim yine çalışır
  await handlers['update:switch']({}, { version: '1.9.0' });
  up.last.emit('update-available', { version: '1.9.0' });
  const chkPinned = up.check;
  const kept = await handlers['update:check']({}, { autoDownload: true });
  ok(up.check === chkPinned && kept.status === 'available' && kept.latest === '1.9.0', 'seçilen sürüm onay beklerken arka plan denetimi seçimi ezmez (gerçek denemede bulundu)');
  await new Promise((r) => setTimeout(r, 120));
  await handlers['update:check']({}, {});
  ok(up.check === chkPinned + 1, 'bekletme süresi dolunca denetim yine çalışır (seçim sonsuza dek kilitlemez)');
  up.last.emit('update-not-available', { version: '1.10.1' });

  for (const d of tmpDirs) { try { fs.rmSync(d, { recursive: true, force: true }); } catch { /* sorun değil */ } }
  // Bütün denetimler bittikten sonra modül kancasını bırak.
  Module._load = origLoad;
  delete process.env.NOVA_UPDATE_FEED;
  console.log(fails ? `\n${fails} test başarısız` : '\nTüm güncelleme testleri geçti');
})().catch((e) => { console.error('FAIL beklenmeyen hata:', e); process.exitCode = 1; });
