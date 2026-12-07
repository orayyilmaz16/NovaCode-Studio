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
ok(used.every((k) => keys.includes(k) || k === 'layoutClose'), 'bileşende kullanılan tüm anahtarlar tanımlı', used.filter((k) => !keys.includes(k)).join());
ok(read('src/i18n/uiText.ts').includes('AgentWinTextKey'), 'TextKey birleşiminde AgentWinTextKey var');

// ---------- Güvenlik / davranış ----------
ok(!/dangerouslySetInnerHTML|innerHTML|eval\(/.test(comp), 'AgentWindow ham HTML basmaz');
ok(/role="dialog"/.test(comp) && /aria-label=\{t\('agentWinTitle'\)\}/.test(comp), 'pencere rolü ve etiketi var');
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
ok(/t\('agentWinOpen'\)/.test(app), 'başlıkta düğme var');

// ---------- CSS ----------
const css = read('src/style.css');
ok(/\.aw-panel\s*\{/.test(css) && /@keyframes awPanelIn/.test(css) && /@keyframes awPanelOut/.test(css), 'açılış/kapanış animasyonu tanımlı');
ok(/\.aw-backdrop\[data-closing="true"\] \.aw-panel/.test(css), 'kapanış animasyonu bağlı');
ok(/@media \(max-width: 768px\)\s*\{[^}]*\.aw-panel/.test(css), 'dar ekranda tam ekran kâğıt');
ok(/prefers-reduced-motion[\s\S]*\.aw-panel/.test(css), 'azaltılmış hareket destekli');
ok(/\.aw-panel\s*\{[^}]*var\(--ease-spring\)/.test(css), 'hareket jetonları kullanılır (sabit ms yok)');

console.log(fails ? `\n${fails} test başarısız` : '\nAjan penceresi testleri geçti');
