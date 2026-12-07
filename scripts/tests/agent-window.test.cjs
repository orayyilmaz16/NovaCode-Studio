// Ajan penceresi sözleşme testi: 8 dil, App bağlantısı (yan panelle karşılıklı dışlama), hareket/duyarlılık CSS'i, güvenlik (ham HTML yok).
// Çalıştırma: node scripts/tests/agent-window.test.cjs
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
const OTHER = ['aiAgentNeedsFolder', 'aiModeAsk', 'aiModeAgent', 'wcClose', 'layoutClose']; // başka sözlüklerde tanımlı, çekirdekte yüklü
const otherSrc = ['uiText', 'uiTextAi', 'uiTextTheme'].map((f) => read('src/i18n/' + f + '.ts')).join(' ');
ok(OTHER.every((k) => otherSrc.includes('  ' + k + ': {')), 'paylaşılan anahtarlar başka sözlüklerde var');
ok(used.every((k) => keys.includes(k) || OTHER.includes(k)), 'bileşende kullanılan tüm anahtarlar tanımlı', used.filter((k) => !keys.includes(k)).join());
ok(read('src/i18n/uiText.ts').includes('AgentWinTextKey'), 'TextKey birleşiminde AgentWinTextKey var');

// ---------- Güvenlik / davranış ----------
ok(!/dangerouslySetInnerHTML|innerHTML|eval\(/.test(comp), 'AgentWindow ham HTML basmaz');
ok(/role=\{standalone \? 'main' : 'dialog'\}/.test(comp) && /aria-label="Agent Window"/.test(comp), 'pencere rolü ve etiketi var');
ok(/data-overlay-open/.test(comp), 'açıkken başlık sürükleme bölgesi kapatılır');
ok(/Escape/.test(comp) && /TEXTAREA/.test(comp), 'Esc kapatır ama mesaj kutusundaki Esc\'i yutmaz');
ok(/pointer-events-none/.test(comp), 'pencere kalıcı (arka plan etkileşimli)');

// ---------- App bağlantısı ----------
const app = read('src/App.tsx');
ok(/const toggleAgent = /.test(app) && /agentOpen/.test(app), 'App: toggleAgent ve agentOpen var');
ok(/showRightPanel === 'ai'\) setAgentOpen\(false\)/.test(app), 'yan panel AI açılınca ajan penceresi kapanır (sohbet deposu çakışmaz)');
ok(/setShowRightPanel\(\(p\) => \(p === 'ai' \? null : p\)\)/.test(app), 'pencere açılınca yan panel AI kapanır');
ok(/<AgentWindow\s/.test(app) && /preferAgent/.test(app), 'pencere AIAssistant\'ı ajan modunda barındırır');
ok(/id: 'agentWin'/.test(app), 'komut paletinde girdi var');
ok(/label: 'Agent Window'/.test(app) && /hdr-ai-label">\{?'Agent Window'/.test(app), 'başlıkta düğme sabit "Agent Window" adıyla (anahtar adı sızmaz)');

// ---------- CSS ----------
const css = read('src/style.css');
ok(/\.aw-panel\s*\{/.test(css) && /@keyframes awPanelIn/.test(css) && /@keyframes awPanelOut/.test(css), 'açılış/kapanış animasyonu tanımlı');
ok(/\.aw-backdrop\[data-closing="true"\] \.aw-panel/.test(css), 'kapanış animasyonu bağlı');
ok(/@media \(max-width: 768px\)\s*\{[^}]*\.aw-panel/.test(css), 'dar ekranda tam ekran kâğıt');
ok(/prefers-reduced-motion[\s\S]*\.aw-panel/.test(css), 'azaltılmış hareket destekli');
ok(/\.aw-panel\s*\{[^}]*var\(--ease-spring\)/.test(css), 'hareket jetonları kullanılır (sabit ms yok)');

console.log(fails ? `\n${fails} test başarısız` : '\nAjan penceresi testleri geçti');

// ---------- Ayrı pencere (görev çubuğunda kendi öğesi), eklentiler ----------
const main = read('electron-main.cjs');
const pre = read('electron-preload.cjs');
ok(/function createAgentWindow/.test(main) && /setAppDetails\(\{ appId: AGENT_APP_ID/.test(main), 'ana süreç ayrı AppUserModelID ile ajan penceresi açar');
ok(/getWindows: \(\) => \[mainWindow, agentWindow\]/.test(main), 'IPC koruması yalnız ana + ajan penceresini güvenilir sayar');
ok(/AGENT_TO_MAIN = new Set\(\['open-file', 'open-settings', 'open-mcp', 'dock'\]\)/.test(main) && /withinWorkspace\(abs\)/.test(main), 'ajan->ana istekleri beyaz listeli, dosya yolu klasör içinde');
ok(/agentWin: \{/.test(pre) && /agent:to-main/.test(pre), 'preload agentWin köprüsü var');
ok(!/nodeIntegration: true|sandbox: false/.test(main), 'ajan penceresi sandbox + contextIsolation korur');
for (const f of ['agent-icon.png', 'agent-icon.ico', 'agent-logo.svg']) ok(fs.existsSync(path.join(root, 'public', f)), 'simge var: ' + f);
ok(fs.readFileSync(path.join(root, 'public', 'agent-icon.ico')).readUInt16LE(2) === 1, 'agent-icon.ico geçerli ICO başlığı');
const plg = read('src/services/agentPlugins.ts');
ok(/PLUGIN_BUDGET = 880/.test(plg) && /composePluginInstructions/.test(plg), 'eklenti yönerge bütçesi tanımlı');
ok(/composePluginInstructions\(\{ mode, fileName: activeFile\?\.name \}\)/.test(read('src/components/AIAssistant.tsx')), 'etkin eklenti yönergeleri isteme eklenir');
ok(/isAgentWin/.test(read('src/main.tsx')), 'giriş ?window=agent ile ajan köküne ayrılır');
const plg2 = read('src/services/agentPlugins.ts');
ok(/live: 'git'/.test(plg2) && /live: 'mcp'/.test(plg2) && /live: 'workspace'/.test(plg2), 'üç canlı bağlantı tanımlı');
ok(/getGitStatus\(root\)/.test(plg2) && /getMcpServers\(\)/.test(plg2) && /readDirectory\(root/.test(plg2), 'canlı veri gerçek kaynaklardan okunur (sahte yok)');
ok(/livePluginContext/.test(read('src/components/AIAssistant.tsx')), 'canlı veri iletiye eklenir');
ok(/FileTypeIcon/.test(read('src/components/AgentWindow.tsx')) && /SplitName/.test(read('src/components/AgentWindow.tsx')), 'dosya ağacında gerçek simgeler ve uzantı korumalı ad');
ok(/split\(\/\[\\\\\/\]\//.test(read('src/AgentApp.tsx')), 'klasör adı Windows yolundan doğru ayrılır');
ok(/item\.lazy/.test(read('src/components/AgentWindow.tsx')) && /shallow: true/.test(read('src/components/AgentWindow.tsx')), 'lazy (gizli/@) klasörler açılınca yüklenir');
ok(/\.aw-rail\[data-open="false"\]/.test(read('src/style.css')) && /aw-scrim\[data-show/.test(read('src/style.css')), 'şerit ve perde animasyonlu geçişler tanımlı');
