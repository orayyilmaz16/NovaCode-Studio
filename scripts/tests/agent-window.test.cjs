// Ajan penceresi sözleşme testi: 8 dil, App bağlantısı (yan panelle karşılıklı dışlama), hareket/duyarlılık CSS'i, güvenlik (ham HTML yok).
// Çalıştırma: node scripts/tests/agent-window.test.cjs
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
const txt = read('src/i18n/uiTextAgentWin.ts');
const body = txt.slice(txt.indexOf('export const AGENT_WIN_TEXT = ') + 'export const AGENT_WIN_TEXT = '.length, txt.indexOf('} satisfies')) + '}';
const dict = vm.runInNewContext('(' + body + ')');
const keys = Object.keys(dict);
ok(keys.length >= 15, 'ajan penceresi metin anahtarları var (' + keys.length + ')');
for (const k of keys) {
  const miss = LANGS.filter((l) => typeof dict[k][l] !== 'string' || !dict[k][l].trim());
  ok(miss.length === 0 && Object.keys(dict[k]).length === 8, `${k}: 8 dil dolu`, miss.join());
}
ok(dict.agentWinTools.tr.includes('{n}') && LANGS.every((l) => dict.agentWinTools[l].includes('{n}')), 'agentWinTools her dilde {n} içerir');
const comp = read('src/components/AgentWindow.tsx');
const used = [...comp.matchAll(/t\('(\w+)'\)/g)].map((m) => m[1]);
const OTHER = ['aiGroupToday', 'aiGroupYesterday', 'aiGroupWeek', 'aiGroupOlder', 'aiAgentNeedsFolder', 'aiModeAsk', 'aiModeAgent', 'wcClose', 'layoutClose', 'czOpen', 'czMore', 'agentWinName', 'cnTitle', 'cnWinTitle', 'cnSignIn', 'cnSignInFail']; // başka sözlüklerde tanımlı, çekirdekte yüklü
const otherSrc = ['uiText', 'uiTextAi', 'uiTextAiRest', 'uiTextTheme', 'uiTextThemeOpts', 'uiTextCustom', 'uiTextConnectors'].map((f) => read('src/i18n/' + f + '.ts')).join(' ');
ok(OTHER.every((k) => otherSrc.includes('  ' + k + ': {')), 'paylaşılan anahtarlar başka sözlüklerde var');
ok(used.every((k) => keys.includes(k) || OTHER.includes(k)), 'bileşende kullanılan tüm anahtarlar tanımlı', used.filter((k) => !keys.includes(k)).join());
ok(read('src/i18n/uiText.ts').includes('AgentWinTextKey'), 'TextKey birleşiminde AgentWinTextKey var');

// ---------- Güvenlik / davranış ----------
ok(!/dangerouslySetInnerHTML|innerHTML|eval\(/.test(comp), 'AgentWindow ham HTML basmaz');
ok(/role=\{standalone \? 'main' : 'dialog'\}/.test(comp) && /aria-label=\{t\('agentWinName'\)\}/.test(comp), 'pencere rolü ve etiketi var');
ok(/data-overlay-open/.test(comp), 'açıkken başlık sürükleme bölgesi kapatılır');
ok(/Escape/.test(comp) && /TEXTAREA/.test(comp), 'Esc kapatır ama mesaj kutusundaki Esc\'i yutmaz');
ok(/pointer-events-none/.test(comp), 'pencere kalıcı (arka plan etkileşimli)');

// ---------- App bağlantısı ----------
const app = appSource() + '\n' + read('src/services/appMenus.ts') + '\n' + read('src/services/usePanelState.ts') + '\n' + read('src/services/usePanelActions.ts'); // menü ve palet tanımı appMenus.ts'e taşındı (15.12.2026)
ok(/const toggleAgent = /.test(app) && /agentOpen/.test(app), 'App: toggleAgent ve agentOpen var');
ok(/showRightPanel === 'ai'\) setAgentOpen\(false\)/.test(app), 'yan panel AI açılınca ajan penceresi kapanır (sohbet deposu çakışmaz)');
ok(/setShowRightPanel\(closeInlineAi\)/.test(app) && /p === 'ai' \? null : p/.test(read('src/services/panelLayout.ts')), 'pencere açılınca yan panel AI kapanır (closeInlineAi: yalnız ai kapanır, önizleme kalır)');
ok(/<AgentWindow\s/.test(app) && /preferAgent/.test(app), 'pencere AIAssistant\'ı ajan modunda barındırır');
ok(/id: 'agentWin'/.test(app), 'komut paletinde girdi var');
ok(/label: t\('agentWinName'\)/.test(app) && /hdr-ai-label">\{t\('agentWinName'\)\}/.test(app), 'başlıktaki düğme ve komut adı seçili dile çevrilir (agentWinName, 8 dil)');
ok(['tr','en','de','ru','ar','es','fr','az'].every((l) => new RegExp('agentWinName: \\{[^}]*' + l + ': "[^"]+"').test(read('src/i18n/uiText.ts'))), 'agentWinName çekirdek sözlükte 8 dilde var');

// ---------- CSS ----------
const css = read('src/style.css');
ok(/\.aw-panel\s*\{/.test(css) && /@keyframes awPanelIn/.test(css) && /@keyframes awPanelOut/.test(css), 'açılış/kapanış animasyonu tanımlı');
ok(/\.aw-backdrop\[data-closing="true"\] \.aw-panel/.test(css), 'kapanış animasyonu bağlı');
ok(/@media \(max-width: 768px\)\s*\{[^}]*\.aw-panel/.test(css), 'dar ekranda tam ekran kâğıt');
ok(/prefers-reduced-motion[\s\S]*\.aw-panel/.test(css), 'azaltılmış hareket destekli');
ok(/\.aw-panel\s*\{[^}]*var\(--ease-spring\)/.test(css), 'hareket jetonları kullanılır (sabit ms yok)');

console.log(fails ? `\n${fails} test başarısız` : '\nAjan penceresi testleri geçti');

// ---------- Ayrı pencere (görev çubuğunda kendi öğesi), eklentiler ----------
// Ana süreç: giriş dosyası + ayrılmış ajan penceresi modülü (electron/app/agent-window.cjs)
const mainOnly = read('electron-main.cjs');
const main = mainOnly + '\n' + read('electron/app/agent-window.cjs');
const pre = read('electron-preload.cjs');
ok(/function createAgentWindow/.test(main) && /setAppDetails\(\{ appId: AGENT_APP_ID/.test(main), 'ana süreç ayrı AppUserModelID ile ajan penceresi açar');
ok(/getWindows: \(\) => \[mainWindow, agentWindow\(\)\]/.test(mainOnly) && /require\('\.\/electron\/security\/ipc-guard\.cjs'\)\.install/.test(mainOnly), 'IPC koruması yalnız ana + ajan penceresini güvenilir sayar');
ok(/AGENT_TO_MAIN = new Set\(\['open-file', 'open-settings', 'open-mcp', 'open-remote', 'remote-opened', 'dock']\)/.test(main) && /withinWorkspace\(abs\)/.test(main), 'ajan->ana istekleri beyaz listeli, dosya yolu klasör içinde');
ok(/agentWin: \{/.test(pre) && /agent:to-main/.test(pre), 'preload agentWin köprüsü var');
ok(!/nodeIntegration: true|sandbox: false/.test(main), 'ajan penceresi sandbox + contextIsolation korur');
for (const f of ['agent-icon.png', 'agent-icon.ico', 'agent-logo.svg']) ok(fs.existsSync(path.join(root, 'public', f)), 'simge var: ' + f);
ok(fs.readFileSync(path.join(root, 'public', 'agent-icon.ico')).readUInt16LE(2) === 1, 'agent-icon.ico geçerli ICO başlığı');
ok(/isAgentWin/.test(read('src/main.tsx')), 'giriş ?window=agent ile ajan köküne ayrılır');
ok(/FileTypeIcon/.test(read('src/components/AgentWindow.tsx')) && /SplitName/.test(read('src/components/AgentWindow.tsx')), 'dosya ağacında gerçek simgeler ve uzantı korumalı ad');
ok(/split\(\/\[\\\\\/\]\//.test(read('src/AgentApp.tsx')), 'klasör adı Windows yolundan doğru ayrılır');
ok(/item\.lazy/.test(read('src/components/AgentWindow.tsx')) && /shallow: true/.test(read('src/components/AgentWindow.tsx')), 'lazy (gizli/@) klasörler açılınca yüklenir');
ok(/\.aw-rail\[data-open="false"\]/.test(read('src/style.css')) && /aw-scrim\[data-show/.test(read('src/style.css')), 'şerit ve perde animasyonlu geçişler tanımlı');

// ---------- Ayarlar, ön ısıtma, hızlı açılış, kenar çubuğu animasyonu ----------
{
  const schema = JSON.parse(read('src/services/settingsSchema.json'));
  const defs = Object.fromEntries(schema.settings.map((d) => [d.id, d]));
  const want = { agentWinPrewarm: true, agentWinAlwaysOnTop: false, agentWinButton: true };
  const aiSrc = read('src/i18n/uiTextAi.ts') + read('src/i18n/uiTextAiRest.ts');
  const entry = (k) => { const m = aiSrc.match(new RegExp('\\n  ' + k + ': \\{\\r?\\n([^\\r\\n]+)')); return m ? m[1] : ''; };
  ok(schema.settings.length > 0 && !!entry('grpAgentWin'), 'grpAgentWin grup başlığı var');
  for (const [id, def] of Object.entries(want)) {
    const d = defs[id];
    ok(!!d && d.category === 'ai' && d.group === 'grpAgentWin' && d.type === 'toggle' && d.default === def && d.desc === true, `ayar şemada: ${id} (ai/grpAgentWin, varsayılan ${def})`);
    for (const k of ['set_' + id, 'setDesc_' + id]) ok(LANGS.every((l) => new RegExp('\\b' + l + ': "[^"]+"').test(entry(k))), 'i18n 8 dil: ' + k);
  }
  ok(/grpAgentWin/.test(aiSrc), 'grup çevirisi uiTextAi içinde');
  // Ana süreç: ön ısıtma + gizleme + doğrulama
  ok(/ipcMain\.handle\('agent:prewarm'/.test(main) && /typeof on !== 'boolean'/.test(main) && /ipcMain\.handle\('agent:always-on-top'/.test(main), 'agent:prewarm ve agent:always-on-top yalnız ana pencereden, boolean doğrulamalı');
  ok(/w\.on\('close', \(ev\) => \{[\s\S]*?if \(ctx\.isQuitting\(\) \|\| !agentPrewarm \|\| !agentReady\) return;[\s\S]*?ev\.preventDefault\(\);[\s\S]*?w\.hide\(\)/.test(main) && /isQuitting: \(\) => quitting/.test(mainOnly), 'ön ısıtma açıkken kapatma = gizleme; çıkışta ve kapalıyken gerçekten kapanır');
  ok(/mainWindow\.on\('closed'[\s\S]*?agentMod\.destroy\(\)/.test(mainOnly) && /destroy: \(\) => \{ if \(agentLive\(\)\) agentWindow\.destroy\(\); \}/.test(main), 'ana pencere kapanınca gizli ajan penceresi yok edilir (süreç sızmaz)');
  ok(/function revealAgent[\s\S]*?if \(!agentReady/.test(main) && /once\('ready-to-show', \(\) => \{ agentReady = true; if \(agentWantShow\)/.test(main), 'hazır değilken istek hatırlanır, ilk kare gelince gösterilir');
  ok(/'agent:is-open', \(e\) => \(fromMain\(e\) \? agentVisible\(\)/.test(main), 'isOpen gizli (ısıtılmış) pencereyi açık saymaz');
  ok(/agent:state', open\)/.test(main) && !/webContents\.send\('agent:state', true\);\s*\n\}/.test(main), 'durum olayı pencere gösterilince/gizlenince gider (yüklenirken değil)');
  ok(/prewarm: \(on\) => ipcRenderer\.invoke\('agent:prewarm', !!on\)/.test(pre) && /setAlwaysOnTop: \(on\) => ipcRenderer\.invoke\('agent:always-on-top', !!on\)/.test(pre), 'preload köprüsü boolean zorlar');
  // App bağlantısı
  const app2 = appSource();
  ok(/useSettingValue\('agentWinPrewarm'\) !== false/.test(app2) && /useSettingValue\('agentWinAlwaysOnTop'\) === true/.test(app2) && /useSettingValue\('agentWinButton'\) !== false/.test(app2), 'App üç ayarı okur (varsayılanlar şemayla aynı)');
  ok(/requestIdleCallback[\s\S]*?aw\.prewarm\(true\)/.test(app2) && /aw\.prewarm\(false\)/.test(app2), 'ön ısıtma açılış sakinleşince (boşta) başlar, ayar kapanınca bırakılır');
  ok(/setAlwaysOnTop\(onTop\)/.test(app2), 'her zaman üstte ayarı ana sürece iletilir');
  // Ajan penceresi hızlı ilk çizim
  const aa = read('src/AgentApp.tsx');
  ok(/setRoot\(ctx\.root\);\s*\n\s*setReady\(true\);/.test(aa), 'ilk çizim yalnız klasör yoluna bağlı; ağaç/git arkadan gelir');
  ok(/seq\.current/.test(aa) && /visibilitychange/.test(aa), 'eski yanıt yenisini ezmez; gizliden görünür olunca yenilenir');
  // Kenar çubuğu animasyonu
  const css = read('src/style.css');
  ok(/\.sidebar-shell \{ contain: layout paint style; \}/.test(css), 'kenar çubuğu kabuğu contain ile yalıtılır (komşu yerleşim yeniden hesaplanmaz)');
  ok(/\.sidebar-shell\[data-open="true"\] > \* \{ transition-delay: calc\(var\(--stagger\) \/ 2\); \}/.test(css) && !/transition-delay: \d+ms/.test(css.slice(css.indexOf('.sidebar-shell'), css.indexOf('.terminal-shell'))), 'açılışta kart gecikmeyle gelir; süre sabit ms değil, jeton');
  ok(/\(sbMounted \|\| sidebarShown\) &&/.test(app2), 'kenar çubuğu içeriği açılışta aynı karede bağlanır (bir kare gecikme yok)');
  ok(/setSbMounted\(false\), 300\)/.test(app2) && /--dur-slow:\s*260ms/.test(css), 'kapanışta içerik genişlik animasyonundan (260 ms) sonra kalkar');
}

// ---------- Sağ panel sekmeleri (Plan / Tarayıcı / Terminal / Biten / Otomasyon) ----------
{
  const panes = read('src/components/AgentSidePanes.tsx') + read('src/services/agentPaneUtils.ts'); // bileşen + taşınan yardımcılar (Fast Refresh ayrımı)
  const auto = read('src/services/agentAutomations.ts');
  const pty = read('electron/terminal/pty.cjs');
  const ai = read('src/components/AIAssistant.tsx');
  const usedP = [...panes.matchAll(/\bt\('(\w+)'\)/g)].map((m) => m[1]);
  ok(usedP.every((k) => keys.includes(k) || otherSrc.includes('  ' + k + ': {')), 'AgentSidePanes: kullanılan tüm anahtarlar tanımlı', usedP.filter((k) => !keys.includes(k) && !otherSrc.includes('  ' + k + ': {')).join());
  ok(['plan', 'browser'].every((k) => comp.includes("'" + k + "'")) && /<AutomationsPane/.test(comp), 'AgentWindow: yeni sekmeler (sağ simge şeridi) ve sol Otomasyonlar bağlı');
  ok(/aw-term/.test(comp) && /toggleTerm/.test(comp) && !/tab === 'terminal'/.test(comp), 'AgentWindow: terminal üst çubuktan açılan alt çekmece (sağ sekme değil)');
  const ai0 = read('src/components/AIAssistant.tsx');
  ok(!/function ModeSwitch|<ModeSwitch/.test(comp), 'AgentWindow: Sohbet/Ajan anahtarı yok (ajan tabanlı)');
  ok(!/'done'/.test(comp) && /<DonePane/.test(comp), 'Biten işlemler sağ sekmede değil, sol şeritte');
  ok(/prevRoot/.test(comp) && /setTab\('files'\)/.test(comp), 'klasör değişince Dosyalar sekmesi açılır');
  ok(!/const TASKS = /.test(ai0) && !/TASKS.map/.test(ai0), 'AIAssistant: hızlı adım çipleri (Derle ve düzelt vb.) yok');
  ok(/!\(llm && !session\?\.messages\.length\) && <div/.test(ai0), 'AIAssistant: boş sohbette Yeni sohbet üst çubuğu gizli');
  const mainSrc = read('electron-main.cjs'); const sshSrc = read('electron/remote/ssh.cjs');
  ok(/const aiWindow = \(\) => \{ const a = agentWindow\(\); return a && !a\.isDestroyed\(\) && a\.isVisible\(\) \? a : mainWindow; \}/.test(mainSrc), 'AI olayları gizli (ön ısıtılmış) ajan penceresine gitmez');
  ok(/const wc = originWc;/.test(sshSrc) && /verifyHostKey\(profile, wc[,)]/.test(sshSrc) && /\}, c\.wc\)/.test(sshSrc), 'SSH olayları bağlantıyı başlatan pencereye gider (eşzamanlı istekte ezilmez)');
  ok(!/dangerouslySetInnerHTML|innerHTML|eval\(/.test(panes + auto), 'paneller ham HTML basmaz');
  ok(/u\.hostname !== 'localhost' && u\.hostname !== '127\.0\.0\.1'/.test(panes) && /u\.protocol !== 'http:'/.test(panes), 'Tarayıcı yalnız localhost/127.0.0.1 (http) açar');
  ok(!/allow-same-origin/.test(panes), 'Tarayıcı iframe allow-same-origin vermez');
  ok(/e\.sender/.test(pty) && /send\('pty:data', \{ id: r\.id, data \}, wc\)/.test(pty), 'PTY çıktısı oturumu açan pencereye gider');
  ok(/nova:ai-send/.test(ai) && /nova:ai-send/.test(panes), 'otomasyon köprüsü (nova:ai-send) iki uçta var');
  ok(/AUTO_LIMIT = 20/.test(auto) && /PROMPT_MAX = 2000/.test(auto), 'otomasyon sınırları tanımlı');
}

// ---------- Otomasyon sekmesi, Değişiklikler (git durumu), Uzak bağlantılar ----------
{
  const panes = read('src/components/AgentSidePanes.tsx') + read('src/services/agentPaneUtils.ts'); // bileşen + taşınan yardımcılar (Fast Refresh ayrımı)
  const remote = read('src/components/AgentRemote.tsx');
  const ssh = read('electron/remote/ssh.cjs');
  const main2 = read('electron-main.cjs');
  const pre2 = read('electron-preload.cjs');
  const app2 = appSource();
  const usedR = [...remote.matchAll(/\bt\('(\w+)'\)/g)].map((m) => m[1]);
  ok(usedR.every((k) => keys.includes(k)), 'AgentRemote: kullanılan tüm anahtarlar tanımlı', usedR.filter((k) => !keys.includes(k)).join());
  const usedG = [...panes.matchAll(/\bt\('(\w+)'\)/g)].map((m) => m[1]);
  ok(usedG.every((k) => keys.includes(k) || otherSrc.includes('  ' + k + ': {')), 'AgentSidePanes (git dahil) anahtarları tanımlı', usedG.filter((k) => !keys.includes(k) && !otherSrc.includes('  ' + k + ': {')).join());
  ok(/view === 'auto'/.test(comp) && /setView\(\(v\) => \(v === 'auto'/.test(comp), 'Otomasyonlar sol şeritte ayrı görünüm düğmesi');
  ok(!/\['auto', /.test(comp), 'Otomasyonlar sağ sekmelerde değil');
  ok(/<ChangesPane/.test(comp) && /agentWinGitClean/.test(panes) && /agentWinGitStaged/.test(panes) && /agentWinStDeleted/.test(panes), 'Değişiklikler: commit/hazırlandı/silindi durumu gösterilir');
  ok(/gitLog\(root, 5\)/.test(panes), 'Değişiklikler son commitleri okur');
  ok(/ssh:statusAgent/.test(ssh) && /fromAgent/.test(ssh) && /fromAgent: \(e\) =>/.test(main2) && /ssh:statusAgent/.test(pre2), 'uzak durum kanalı ajan penceresine özel ve bağlı');
  const handler = ssh.slice(ssh.indexOf("'ssh:statusAgent'"), ssh.indexOf("'ssh:status',"));
  ok(!/host:|user:|keyPath|password|secret|port:/.test(handler.replace(/hostId|hosts\./g, '')), 'uzak durum özeti sunucu adresi/kullanıcı/anahtar/gizli bilgi içermez');
  ok(/open-remote/.test(app2) && /setShowRemote\(true\)/.test(app2), 'ana pencere open-remote isteğinde Uzak Sunucu penceresini açar');
  ok(/<AgentRemote/.test(comp) && /onOpenRemote=/.test(read('src/AgentApp.tsx')), 'üst çubukta uzak bağlantı düğmesi bağlı');
  ok(!/dangerouslySetInnerHTML|innerHTML|eval\(/.test(remote), 'AgentRemote ham HTML basmaz');
}

// ---------- Düzeltme turu: satır sayıları, görünür Otomasyonlar düğmesi, her zaman görünen uzak düğmesi ----------
{
  const panes = read('src/components/AgentSidePanes.tsx') + read('src/services/agentPaneUtils.ts'); // bileşen + taşınan yardımcılar (Fast Refresh ayrımı)
  const remote = read('src/components/AgentRemote.tsx');
  const git = read('electron/git/git.cjs');
  ok(/git:numstat/.test(git) && /git:numstat/.test(read('electron-preload.cjs')) && /gitNumstat/.test(panes), 'git:numstat kanalı main/preload/panelde bağlı');
  ok(/agentWinGitTotals/.test(panes) && /num\.add/.test(panes) && /c\.added/.test(panes), 'Değişiklikler: dosya ve commit başına +/− satır sayıları gösterilir');
  ok(/SECRET_FILE\.test\(rel\)/.test(git), 'numstat gizli dosyaları saymaz');
  const iAuto = comp.indexOf("v === 'auto' ? 'chat' : 'auto'"), iChats = comp.indexOf("t('agentWinChats')");
  ok(iAuto > 0 && iAuto < iChats, 'Otomasyonlar düğmesi sohbet listesinin üstünde (görünür)');
  ok(!/if \(!aw\?\.remoteStatus\) return null;/.test(remote), 'uzak düğmesi eski önyükleme betiğinde de görünür');
}
