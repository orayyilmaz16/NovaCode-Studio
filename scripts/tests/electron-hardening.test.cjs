// Electron sertleştirme denetimi (statik, modül çalıştırılmaz): güvenlik ayarları gevşetilirse CI kırmızı olur.
// Kapsam: BrowserWindow webPreferences, gezinme/pencere kısıtları, IPC gönderen koruması sırası, paket sigortaları (fuses), CSP, shell.openExternal.
// Çalıştırma: node scripts/tests/electron-hardening.test.cjs  (npm run harden:check)
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0;
const ok = (cond, msg) => { if (!cond) { fails++; process.exitCode = 1; } console.log(cond ? 'ok  ' : 'FAIL', msg); };
const walkCjs = (dir) => fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walkCjs(`${dir}/${e.name}`) : /\.cjs$/.test(e.name) ? [`${dir}/${e.name}`] : []));

const main = read('electron-main.cjs');
const wp = (main.match(/webPreferences:\s*\{[\s\S]*?\n\s{4}\}/) || [''])[0];
ok(/contextIsolation:\s*true/.test(wp), 'webPreferences: contextIsolation açık');
ok(/nodeIntegration:\s*false/.test(wp), 'webPreferences: nodeIntegration kapalı');
ok(/sandbox:\s*true/.test(wp), 'webPreferences: sandbox açık');
ok(/webSecurity:\s*true/.test(wp), 'webPreferences: webSecurity açık');
const all = ['electron-main.cjs', 'electron-preload.cjs', ...walkCjs('electron')];
for (const [name, re] of [['allowRunningInsecureContent', /allowRunningInsecureContent:\s*true/], ['nodeIntegrationInSubFrames', /nodeIntegrationInSubFrames:\s*true/], ['webviewTag', /webviewTag:\s*true/], ['enableRemoteModule', /enableRemoteModule/], ['experimentalFeatures', /experimentalFeatures:\s*true/], ['nodeIntegrationInWorker', /nodeIntegrationInWorker:\s*true/]]) {
  ok(!all.some((f) => re.test(read(f))), `yasak ayar yok: ${name}`);
}
ok(/setWindowOpenHandler\([\s\S]{0,200}action:\s*'deny'/.test(main), "pencere açma reddedilir (setWindowOpenHandler → deny)");
ok(/on\('will-navigate'[\s\S]{0,200}preventDefault\(\)/.test(main), 'will-navigate yabancı adresi engeller');
ok(/will-attach-webview[\s\S]{0,80}preventDefault/.test(main), 'webview eklenemez');

// Ajanlar penceresi (electron/app/agent-window.cjs) aynı kurallara uyar
const agent = read('electron/app/agent-window.cjs');
const awp = (agent.match(/webPreferences:\s*\{[^}]*\}/) || [''])[0];
ok(/contextIsolation:\s*true/.test(awp) && /nodeIntegration:\s*false/.test(awp) && /sandbox:\s*true/.test(awp) && /webSecurity:\s*true/.test(awp), 'ajan penceresi webPreferences: contextIsolation/sandbox/webSecurity açık, nodeIntegration kapalı');
ok(/setWindowOpenHandler\([\s\S]{0,200}action:\s*'deny'/.test(agent) && /on\('will-navigate'[\s\S]{0,200}preventDefault\(\)/.test(agent) && /will-attach-webview[\s\S]{0,80}preventDefault/.test(agent), 'ajan penceresi: pencere açma, yabancı gezinme ve webview engelli');

// İzin politikası: istek + yoklama + cihaz işleyicileri üçü birden (yoklama/cihaz açıkta kalırsa izin penceresi atlanabilir); cihaz seçimi hiç verilmez
ok(/setPermissionRequestHandler\(/.test(main) && /setPermissionCheckHandler\([\s\S]{0,400}wc !== mainWindow\.webContents\) return false/.test(main) && /setDevicePermissionHandler\(\(\) => false\)/.test(main), 'ana pencere: izin isteği + yoklama + cihaz işleyicileri (yalnız tam ekran/mikrofon, cihaz yok)');

// IPC gönderen koruması, ilk kanal kaydından ÖNCE kurulmalı (sonradan eklenen kanal da korunur).
// İşleyicilerini create() içinde kaydeden ayrılmış modüller de korumadan sonra oluşturulmalı.
const guardAt = main.indexOf("ipc-guard.cjs').install(");
const firstReg = main.search(/ipcMain\.(handle|on)\(|\/(fs-ipc|agent-window)\.cjs'\)\.create\(/);
ok(guardAt > 0 && firstReg > guardAt, 'ipc-guard ilk ipcMain kaydından (ve fs-ipc/agent-window create çağrısından) önce kurulu');

// shell.openExternal: her çağrıdan önceki 500 karakterde https ya da izin listesi doğrulaması bulunmalı (ham adres açılmaz)
let unguarded = 0;
for (const f of all) {
  const t = read(f);
  for (const m of t.matchAll(/shell\.openExternal\(/g)) {
    if (!/safeHttpsUrl\(|protocol\s*!==\s*'https:'/.test(t.slice(Math.max(0, m.index - 500), m.index))) { unguarded++; console.log('  doğrulamasız:', f); }
  }
}
ok(unguarded === 0, 'shell.openExternal çağrıları doğrulamalı (safeHttpsUrl / https)');

// Paket sigortaları
const fuses = JSON.parse(read('package.json')).build.electronFuses || {};
ok(fuses.onlyLoadAppFromAsar === true, 'fuse: onlyLoadAppFromAsar');
ok(fuses.enableEmbeddedAsarIntegrityValidation === true, 'fuse: ASAR bütünlük doğrulaması');
ok(fuses.enableCookieEncryption === true, 'fuse: çerez şifreleme');
ok(fuses.enableNodeOptionsEnvironmentVariable === false, 'fuse: NODE_OPTIONS yok sayılır');
// Bilinçli istisna: hata ayıklayıcı process.execPath'i ELECTRON_RUN_AS_NODE + --inspect-brk ile başlatır; bu iki fuse kapatılırsa bozulur.
ok(fuses.runAsNode !== false && fuses.enableNodeCliInspectArguments !== false, 'fuse istisnası: hata ayıklayıcı için runAsNode/inspect açık kalır (debug.cjs)');

// CSP (üretim sayfası)
const html = read('index.html');
const csp = (html.match(/Content-Security-Policy"\s+content="([^"]+)"/) || [])[1] || '';
const dir = (n) => (csp.split(';').map((s) => s.trim()).find((s) => s.startsWith(n + ' ')) || '');
ok(csp.length > 0, 'CSP tanımlı');
ok(!/unsafe-eval/.test(csp), "CSP: 'unsafe-eval' yok");
ok(!/unsafe-inline/.test(dir('script-src')) && /'self'/.test(dir('script-src')), "CSP: script-src 'unsafe-inline' içermez");
ok(/object-src 'none'/.test(csp) && /base-uri 'self'/.test(csp), 'CSP: object-src none, base-uri self');

console.log(fails ? `\n${fails} denetim başarısız` : '\nTüm sertleştirme denetimleri geçti');
