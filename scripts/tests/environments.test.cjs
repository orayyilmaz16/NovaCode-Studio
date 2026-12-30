// Ortam menüsü (Bu bilgisayar / Bulut / GitHub / Tünel / WSL / SSH) ve sol şerit açılır bölümleri testi.
// Saf mantık (environments.ts) TypeScript'ten derlenip çalıştırılır; WSL yardımcıları doğrudan yüklenir; geri kalanı sözleşme denetimidir.
// Çalıştırma: node scripts/tests/environments.test.cjs
const { appSource } = require('./_app-src.cjs');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m, `beklenen ${JSON.stringify(b)}, gelen ${JSON.stringify(a)}`);
const root = path.join(__dirname, '..', '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');
const LANGS = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];

(async () => {
// ---------- environments.ts (derlenip çalıştırılır) ----------
// TypeScript 7'nin JS API'si yok; projede zaten olan rolldown'un oxc dönüştürücüsü tipleri siler.
const { transformSync } = await import('rolldown/experimental');
const out = transformSync('environments.ts', read('src/services/environments.ts'), { lang: 'ts' });
const js = out.code.replace(/^export \{[^}]*\};?$/gm, '').replace(/^export (const|function) /gm, '$1 ') + '\nmodule.exports = { buildEnvironmentItems, githubDevUrl, disabledKey, CODESPACES_URL };';
const mod = { exports: {} };
vm.runInNewContext(js, { module: mod, exports: mod.exports });
const { buildEnvironmentItems, githubDevUrl, disabledKey, CODESPACES_URL } = mod.exports;
const ids = (ctx) => buildEnvironmentItems(ctx).map((i) => i.id);
const base = { desktop: true, canSsh: true, repoFullName: 'octo/cat', wslDistros: [] };

eq(ids(base), ['cloud', 'githubdev', 'tunnel', 'ssh', 'manage'], 'WSL yoksa WSL satırı çıkmaz');
eq(ids({ ...base, wslDistros: ['Ubuntu', 'Debian'] }), ['cloud', 'githubdev', 'tunnel', 'wsl:Ubuntu', 'wsl:Debian', 'ssh', 'manage'], 'her WSL dağıtımı kendi satırı');
eq(ids({ ...base, canSsh: false }), ['cloud', 'githubdev', 'tunnel'], 'SSH işleyicisi yoksa SSH ve "yönet" satırı çıkmaz');
const get = (ctx, id) => buildEnvironmentItems(ctx).find((i) => i.id === id);
ok(get(base, 'githubdev').disabled === undefined, 'bağlı depo varsa github.dev etkin');
ok(get({ ...base, repoFullName: null }, 'githubdev').disabled === 'needRepo', 'depo yoksa github.dev pasif (needRepo)');
ok(get({ ...base, repoFullName: 'a b/c' }, 'githubdev').disabled === 'needRepo', 'geçersiz depo adı pasif');
ok(get(base, 'tunnel').disabled === undefined, 'SSH tüneli: masaüstü + SSH işleyicisi varsa etkin');
ok(get({ ...base, canSsh: false }, 'tunnel').disabled === 'desktopOnly' && get({ ...base, desktop: false }, 'tunnel').disabled === 'desktopOnly', 'SSH tüneli: masaüstü/SSH yoksa pasif');
ok(get({ ...base, desktop: false }, 'cloud').disabled === 'desktopOnly' && get({ ...base, desktop: false }, 'githubdev').disabled === 'desktopOnly', 'masaüstü dışında bulut/github pasif');
ok(get(base, 'cloud').external === true && get(base, 'githubdev').external === true, 'bulut ve github dış bağlantı');
ok(get({ ...base, wslDistros: ['Ubuntu'] }, 'wsl:Ubuntu').distro === 'Ubuntu' && get({ ...base, wslDistros: ['Ubuntu'] }, 'wsl:Ubuntu').label === 'WSL: Ubuntu', 'WSL satırı dağıtım adını taşır');
ok(new Set(ids({ ...base, wslDistros: ['Ubuntu'] })).size === ids({ ...base, wslDistros: ['Ubuntu'] }).length, 'satır kimlikleri benzersiz');
ok(githubDevUrl('octo/cat') === 'https://github.dev/octo/cat', 'githubDevUrl dalsız');
ok(githubDevUrl('octo/cat', 'feat/x-1') === 'https://github.dev/octo/cat/tree/feat/x-1', 'githubDevUrl güvenli dalla');
ok(githubDevUrl('octo/cat', 'a b;rm') === 'https://github.dev/octo/cat', 'githubDevUrl güvensiz dal adını yok sayar');
ok(githubDevUrl('../evil') === null && githubDevUrl('') === null && githubDevUrl(null) === null && githubDevUrl('a/b/c') === null, 'githubDevUrl geçersiz depoda null');
ok(CODESPACES_URL.startsWith('https://github.com/'), 'Codespaces adresi izinli GitHub kökünde (github:openExternal beyaz listesi)');
ok(disabledKey('soon') === 'rwSoon' && disabledKey('needRepo') === 'rwNeedRepo' && disabledKey('desktopOnly') === 'rwDesktopOnly', 'pasif neden anahtarları');

// ---------- WSL yardımcıları ----------
const wsl = require(path.join(root, 'electron/workspace/wsl.cjs'));
ok(wsl.isValidDistro('Ubuntu-22.04') && wsl.isValidDistro('kali_linux'), 'geçerli dağıtım adları');
ok(!wsl.isValidDistro('') && !wsl.isValidDistro('a b') && !wsl.isValidDistro('..\\x') && !wsl.isValidDistro('a/b') && !wsl.isValidDistro('docker-desktop') && !wsl.isValidDistro('docker-desktop-data') && !wsl.isValidDistro(null) && !wsl.isValidDistro('x'.repeat(65)), 'geçersiz/iç dağıtım adları reddedilir');
eq(wsl.wslRoots('Ubuntu'), ['\\\\wsl.localhost\\Ubuntu', '\\\\wsl$\\Ubuntu'], 'UNC kökleri');
eq(wsl.wslRoots('../etc'), [], 'geçersiz ad için kök yok');
const u16 = (s) => Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(s, 'utf16le')]);
eq(wsl.parseDistroList(u16('Ubuntu\r\ndocker-desktop\r\nDebian\r\n')), ['Ubuntu', 'Debian'], 'UTF-16LE çıktı ayrıştırılır, docker-desktop elenir');
eq(wsl.parseDistroList(Buffer.from('Ubuntu\nUbuntu\nHata: komut bulunamadı\n', 'utf8')), ['Ubuntu'], 'UTF-8, yinelenen ve açıklama satırları elenir');
eq(wsl.parseDistroList(Buffer.alloc(0)), [], 'boş çıktı = boş liste');
eq(wsl.parseDistroList(Buffer.from(Array.from({ length: 30 }, (_, i) => `d${i}`).join('\n'))).length, 12, 'en çok 12 dağıtım');

// ---------- Ana süreç / preload ----------
const main = read('electron/app/agent-window.cjs'); // WSL klasör seçimi ajan penceresi modülünde (electron-main.cjs'den ayrıldı)
for (const ch of ['workspace:wsl-distros', 'workspace:pick-wsl']) ok(main.includes(`ipcMain.handle('${ch}'`), `${ch} kayıtlı`);
const pw = main.slice(main.indexOf("ipcMain.handle('workspace:pick-wsl'"), main.indexOf("ipcMain.handle('workspace:pick-wsl'") + 1400);
ok(/!agent && !fromMain\(e\)/.test(pw), 'pick-wsl: yalnız ana ve ajan penceresi');
ok(/isValidDistro\(distro\)/.test(pw) && /wslDistros\(\)\)\.includes\(distro\)/.test(pw), 'pick-wsl: ad doğrulanır ve kurulu listeyle eşleşir');
ok(/announceWorkspace\(res\)/.test(pw), 'ajan penceresinden seçim ana pencereye bildirilir');
ok(/module\.exports\s*=\s*{[^}]*\bwslDistros\b[^}]*}/.test(read('electron/terminal/pty.cjs')) && /parseDistroList/.test(read('electron/terminal/pty.cjs')), 'pty.cjs: wslDistros dışa aktarılır, ayrıştırma ortak modülden');
const pre = read('electron-preload.cjs');
ok(/distros: \(\) => ipcRenderer\.invoke\('workspace:wsl-distros'\)/.test(pre) && /pickFolder: \(distro\) => ipcRenderer\.invoke\('workspace:pick-wsl', distro\)/.test(pre), 'preload: wsl köprüsü');
ok(/wsl\?: \{/.test(read('src/types.ts')), 'types: wsl tanımlı');

// ---------- Arayüz ----------
const picker = read('src/components/LocationPicker.tsx');
ok(/buildEnvironmentItems\(/.test(picker) && /onOpenWsl/.test(picker), 'LocationPicker: satırlar saf fonksiyondan, WSL bağlı');
ok(/ArrowDown/.test(picker) && /ArrowUp/.test(picker) && /Home/.test(picker), 'LocationPicker: ok tuşlarıyla gezinme');
ok(/aria-disabled=\{it\.disabled \? true : undefined\}/.test(picker), 'LocationPicker: pasif satır aria-disabled');
const app = appSource() + '\n' + read('src/services/useWorkspaceOpen.ts'); // çalışma alanı açma useWorkspaceOpen.ts'te (22.12.2026)
ok((app.match(/onOpenWsl=\{\(d\) => void handleOpenWsl\(d\)\}/g) || []).length === 2 && /const handleOpenWsl = async/.test(app), 'App: iki AIAssistant WSL işleyicisine bağlı');
ok(/onOpenWsl=\{\(d\) => void api\?\.wsl\?\.pickFolder\(d\)/.test(read('src/AgentApp.tsx')), 'AgentApp: WSL bağlı');
ok(/onOpenWsl=\{onOpenWsl\}/.test(read('src/components/AIAssistant.tsx')), 'AIAssistant: onOpenWsl iletilir');

const rail = read('src/components/RailSection.tsx');
ok(/aria-expanded=\{open\}/.test(rail) && /aria-controls=\{bodyId\}/.test(rail) && /localStorage/.test(rail), 'RailSection: aria-expanded/controls ve kalıcı durum');
ok(/try \{[^}]*localStorage/.test(rail), 'RailSection: depolama kapalıysa çökmez');
const aw = read('src/components/AgentWindow.tsx');
ok((aw.match(/<RailSection /g) || []).length === 2 && /storageKey="nova\.agentWin\.chatsOpen"/.test(aw) && /storageKey="nova\.agentWin\.doneOpen"/.test(aw), 'AgentWindow: Sohbetler ve Biten işlemler açılır/kapanır');
ok(/countFinishedTools\(chats\)/.test(aw) && /export function countFinishedTools/.test(read('src/services/agentPaneUtils.ts')), 'Biten işlem sayısı rozeti');

// ---------- Metinler ----------
const txt = read('src/i18n/uiTextAi.ts');
const body = txt.slice(txt.indexOf('= {', txt.indexOf('export const')) + 2, txt.lastIndexOf('}') + 1);
let dict = {};
try { dict = vm.runInNewContext('(' + body.replace(/\}\s*(as const|satisfies[^;]*)?;?\s*$/, '}') + ')'); } catch (e) { ok(false, 'uiTextAi ayrıştırılamadı', String(e)); }
for (const k of ['aiEnvCloud', 'aiEnvGithub', 'aiEnvManage']) {
  const d = dict[k];
  const miss = d ? LANGS.filter((l) => typeof d[l] !== 'string' || !d[l].trim()) : LANGS;
  ok(d && miss.length === 0 && Object.keys(d).length === 8, `${k}: 8 dil dolu`, miss.join());
}
const devSrc = read('src/i18n/uiTextDev.ts');
ok(['rwSoon', 'rwNeedRepo', 'rwDesktopOnly', 'rwTunnel'].every((k) => devSrc.includes('  ' + k + ': {')), 'yeniden kullanılan rw* anahtarları var');

console.log(fails ? `\n${fails} test başarısız` : '\nTüm testler geçti');
})().catch((e) => { console.log('FAIL beklenmeyen hata', e); process.exitCode = 1; });
