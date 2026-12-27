// Konum sekmesi (Bu bilgisayar / klasör) sözleşme testi: 8 dil, ana süreç yetki kontrolleri, preload köprüsü, App/AgentApp bağlantısı, erişilebilirlik.
// Çalıştırma: node scripts/tests/location-picker.test.cjs
const { appSource } = require('./_app-src.cjs');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
let fails = 0;
const ok = (c, m, extra) => { if (!c) { fails++; process.exitCode = 1; } console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : (extra || '')); };
const root = path.join(__dirname, '..', '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');
const LANGS = ['tr', 'en', 'de', 'ru', 'ar', 'es', 'fr', 'az'];

// ---------- Metinler ----------
const txt = read('src/i18n/uiTextAi.ts');
const start = txt.indexOf('= {', txt.indexOf('export const')) + 2;
const body = txt.slice(start, txt.lastIndexOf('}') + 1);
let dict = {};
try { dict = vm.runInNewContext('(' + body.replace(/\}\s*(as const|satisfies[^;]*)?;?\s*$/, '}') + ')'); } catch (e) { ok(false, 'uiTextAi ayrıştırılamadı', String(e)); }
for (const k of ['aiThisComputer', 'aiLocPick', 'aiLocRecent', 'aiLocRemote', 'aiLocNone', 'aiEmptyTitle', 'aiPlaceholderIdea', 'aiEditorWindow']) {
  const d = dict[k];
  const miss = d ? LANGS.filter((l) => typeof d[l] !== 'string' || !d[l].trim()) : LANGS;
  ok(d && miss.length === 0 && Object.keys(d).length === 8, `${k}: 8 dil dolu`, miss.join());
}

// ---------- Ana süreç ----------
const main = read('electron/app/agent-window.cjs'); // agent:* kanalları (electron-main.cjs'den ayrıldı)
for (const ch of ['agent:pick-folder', 'agent:open-recent']) {
  const i = main.indexOf(`ipcMain.handle('${ch}'`);
  ok(i > 0, `${ch} kayıtlı`);
  const blk = main.slice(i, i + 900);
  ok(/e\.sender !== agentWindow\.webContents/.test(blk), `${ch}: yalnız ajan penceresi çağırabilir`);
}
const rec = main.slice(main.indexOf("ipcMain.handle('agent:open-recent'"), main.indexOf("ipcMain.handle('agent:open-recent'") + 900);
ok(/isValidPath\(folderPath\)/.test(rec) && /readRecent\(\)\)\.includes\(folderPath\)/.test(rec), 'agent:open-recent: yol doğrulanır ve yalnız son klasörler açılır');
ok(/showOpenDialog\(agentWindow/.test(main), 'klasör diyaloğu ajan penceresine bağlı (yetim pencere yok)');
ok(/webContents\.send\('agent:request', 'workspace-opened', result\)/.test(main), 'ana pencereye workspace-opened bildirilir');

// ---------- Preload / tipler ----------
const pre = read('electron-preload.cjs');
ok(/pickFolder: \(\) => ipcRenderer\.invoke\('agent:pick-folder'\)/.test(pre), 'preload: pickFolder');
ok(/openRecent: \(folderPath\) => ipcRenderer\.invoke\('agent:open-recent', folderPath\)/.test(pre), 'preload: openRecent');
const types = read('src/types.ts');
ok(/pickFolder:/.test(types) && /openRecent:/.test(types), 'types: pickFolder/openRecent tanımlı');

// ---------- Renderer bağlantısı ----------
const app = appSource();
ok(/kind === 'workspace-opened'/.test(app) && /applyWorkspace\(data as/.test(app), 'App: workspace-opened çalışma alanını uygular');
ok((app.match(/onPickFolder=\{handleOpenFolderDialog\}/g) || []).length === 2, 'App: iki AIAssistant da klasör seçimine bağlı');
const agentApp = read('src/AgentApp.tsx');
ok(/aw\?\.pickFolder\(\)/.test(agentApp) && /aw\?\.openRecent\(p\)/.test(agentApp) && /nova:open-remote/.test(agentApp), 'AgentApp: klasör seç/son klasör/SSH bağlı');
ok(/'nova:open-remote'/.test(read('src/components/AgentWindow.tsx')), 'AgentWindow: SSH penceresi olayı dinler');
const ai = read('src/components/AIAssistant.tsx');
ok(/<LocationPicker /.test(ai) && /onPickFolder && onOpenRecent && !session\?\.messages\.length/.test(ai), 'AIAssistant: sekme yalnız boş sohbette ve işleyiciler varken');
ok(/@container/.test(ai) && /hidden @md:flex/.test(fs.readFileSync(path.join(root, 'src/components/AgentHeroDiagram.tsx'), 'utf8')), 'şema dar panelde gizlenir (container query)');

// ---------- LocationPicker ----------
const lp = read('src/components/LocationPicker.tsx');
ok(/aria-haspopup="menu"/.test(lp) && /aria-expanded=\{menuKind === 'env'\}/.test(lp) && /aria-expanded=\{menuKind === 'folder'\}/.test(lp) && /role="menu"/.test(lp) && /role="menuitem"/.test(lp), 'erişilebilirlik rolleri');
ok(/Escape/.test(lp) && /mousedown/.test(lp), 'Esc ve dışarı tıklama menüyü kapatır');
ok(!/dangerouslySetInnerHTML|innerHTML|eval\(/.test(lp), 'ham HTML yok');
ok(/slice\(0, needle \? 12 : 5\)/.test(lp), 'son klasör listesi sınırlı');
ok(/title=\{r\.path\}/.test(lp) && /title=\{rootPath/.test(lp), 'tam yol yalnız ipucunda');

console.log(fails ? `\n${fails} test başarısız` : '\nTüm testler geçti');
