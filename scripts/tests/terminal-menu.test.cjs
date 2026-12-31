// Terminal "…" menüsü ve yana/alta konum testi: saf mantık (terminalMenu.ts) derlenip çalıştırılır; arayüz bağlantıları sözleşme olarak denetlenir.
// Çalıştırma: node scripts/tests/terminal-menu.test.cjs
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
  // TypeScript 7'nin JS API'si yok; projede olan rolldown'un oxc dönüştürücüsü tipleri siler.
  const { transformSync } = await import('rolldown/experimental');
  const out = transformSync('terminalMenu.ts', read('src/services/terminalMenu.ts'), { lang: 'ts' });
  const js = out.code.replace(/^export \{[^}]*\};?$/gm, '').replace(/^export (const|function) /gm, '$1 ')
    + '\nmodule.exports = { buildTerminalMenu, pickCommandLine, recentCommands, cdCommand, selectionToCommand };';
  const mod = { exports: {} };
  vm.runInNewContext(js, { module: mod, exports: mod.exports });
  const { buildTerminalMenu, pickCommandLine, recentCommands, cdCommand, selectionToCommand } = mod.exports;

  // ---------- Menü modeli ----------
  const all = { hasTerminal: true, canRunFile: true, hasSelection: true, canDictate: true, dictating: false };
  eq(buildTerminalMenu(all).map((i) => i.id), ['prevCmd', 'nextCmd', 'clear', 'runFile', 'runSel', 'dictation', 'recentDir', 'recentCmd'], 'VS Code terminal menüsündeki 8 işlem sırasıyla');
  eq(buildTerminalMenu(all).filter((i) => i.separatorBefore).map((i) => i.id), ['runFile', 'recentDir'], 'ayırıcılar: dosya/seçim grubu ve son klasör/komut grubu öncesi');
  ok(buildTerminalMenu(all).every((i) => !i.disabled), 'her koşul varken hiçbir satır pasif değil');
  const sc = Object.fromEntries(buildTerminalMenu(all).filter((i) => i.shortcut).map((i) => [i.id, i.shortcut]));
  eq(sc, { prevCmd: 'Ctrl+↑', nextCmd: 'Ctrl+↓', recentDir: 'Ctrl+G', recentCmd: 'Ctrl+Alt+R' }, 'kısayol etiketleri VS Code ile aynı');
  const dis = (ctx, id) => buildTerminalMenu({ ...all, ...ctx }).find((i) => i.id === id).disabled;
  ok(dis({ hasTerminal: false }, 'clear') === 'noTerminal' && buildTerminalMenu({ ...all, hasTerminal: false }).every((i) => i.disabled === 'noTerminal'), 'terminal yoksa tüm satırlar pasif (noTerminal)');
  ok(dis({ canRunFile: false }, 'runFile') === 'noFile', 'çalıştırılabilir dosya yoksa "Etkin dosyayı çalıştır" pasif (noFile)');
  ok(dis({ hasSelection: false }, 'runSel') === 'noSelection', 'seçim yoksa "Seçili metni çalıştır" pasif (noSelection)');
  ok(dis({ canDictate: false }, 'dictation') === 'noMic', 'dikte yoksa pasif (noMic)');
  ok(dis({ hasTerminal: false, canRunFile: false }, 'runFile') === 'noTerminal', 'terminal yokluğu diğer nedenden önce gelir');
  ok(buildTerminalMenu({ ...all, dictating: true }).find((i) => i.id === 'dictation').active === true, 'kayıt sürerken dikte satırı etkin işaretli');

  // ---------- Komutlar arası gezinme ----------
  const marks = [10, 40, 25, 25, -3, NaN];
  ok(pickCommandLine(marks, 30, 'prev') === 25, 'prev: görünüm üstünden önceki en yakın komut');
  ok(pickCommandLine(marks, 30, 'next') === 40, 'next: sonraki en yakın komut');
  ok(pickCommandLine(marks, 10, 'prev') === null, 'prev: öncesinde komut yoksa null');
  ok(pickCommandLine(marks, 40, 'next') === null, 'next: sonrasında komut yoksa null (arayüz en alta iner)');
  ok(pickCommandLine([], 5, 'prev') === null && pickCommandLine([], 5, 'next') === null, 'işaretçi yokken null');
  ok(pickCommandLine([5, 5, 5], 6, 'prev') === 5, 'yinelenen işaretçiler tek sayılır');
  ok(pickCommandLine([7], 7, 'prev') === null && pickCommandLine([7], 7, 'next') === null, 'tam görünüm üstündeki komut ne önceki ne sonraki');

  // ---------- Son komutlar ----------
  const card = (command) => ({ input: { command } });
  const chat = (updatedAt, ...msgs) => ({ id: String(updatedAt), updatedAt, messages: msgs.map((tools) => ({ tools })) });
  const chats = [
    chat(1, [card('npm install')], [card('npm test')]),
    chat(5, [card('git status')], [card('npm test'), card('  ls -la  ')]),
  ];
  eq(recentCommands(chats), ['ls -la', 'npm test', 'git status', 'npm install'], 'en yeni sohbet ve en yeni komut önce; yinelenen atılır; boşluk kırpılır');
  eq(recentCommands(chats, 2), ['ls -la', 'npm test'], 'en çok max adet');
  eq(recentCommands([chat(1, [card('a\nrm -rf x')], [card('')], [card('x'.repeat(501))], [{ input: { path: 'f' } }], [{ input: {} }])]), [], 'çok satırlı, boş, çok uzun ve komutsuz kartlar elenir');
  eq(recentCommands([]), [], 'sohbet yokken boş');

  // ---------- Klasör değiştirme komutu ----------
  eq(cdCommand('cmd', 'C:\\Users\\a b\\proje'), 'cd /d "C:\\Users\\a b\\proje"', 'cmd: sürücü değiştiren cd /d');
  eq(cdCommand('powershell', "C:\\Users\\o'neil"), "Set-Location -LiteralPath 'C:\\Users\\o''neil'", 'PowerShell: tek tırnak ikilenir');
  eq(cdCommand('pwsh', 'D:\\x'), "Set-Location -LiteralPath 'D:\\x'", 'pwsh de PowerShell gibi');
  eq(cdCommand('gitbash', '/c/proje'), "cd -- '/c/proje'", 'bash: cd -- tek tırnaklı');
  eq(cdCommand('gitbash', "/tmp/it's"), "cd -- '/tmp/it'\\''s'", 'bash: tek tırnak güvenli kaçırılır');
  ok(cdCommand('cmd', 'C:\\a"&calc') === null, 'cmd: çift tırnaklı yol reddedilir (enjeksiyon)');
  ok(cdCommand('powershell', 'C:\\a\nrm -r x') === null && cdCommand('gitbash', '/a\r/b') === null && cdCommand('gitbash', '/a\u0007') === null, 'satır sonu/denetim karakteri reddedilir');
  ok(cdCommand('cmd', '') === null && cdCommand('cmd', '   ') === null && cdCommand('cmd', 'x'.repeat(1025)) === null, 'boş ve aşırı uzun yol reddedilir');
  ok(cdCommand('powershell', "a$(calc)'; calc; '") === "Set-Location -LiteralPath 'a$(calc)''; calc; '''", 'PowerShell: tek tırnaklı dizgede $() çalışmaz');

  // ---------- Seçili metin ----------
  ok(selectionToCommand('  npm run build \r\n') === 'npm run build', 'kırpılır, CRLF → LF');
  ok(selectionToCommand('a\r\nb') === 'a\nb', 'çok satırlı seçim satırlarını korur');
  ok(selectionToCommand('   ') === null && selectionToCommand('') === null && selectionToCommand('x'.repeat(4001)) === null && selectionToCommand('a\0b') === null, 'boş/aşırı uzun/NUL içeren seçim reddedilir');

  // ---------- Arayüz bağlantıları ----------
  const pty = read('src/components/PtyView.tsx');
  ok(/scrollToCommand/.test(pty) && /getSelection: \(\) => x\.getSelection\(\)/.test(pty), 'PtyView: scrollToCommand ve getSelection');
  ok(/registerMarker\(0\)/.test(pty) && /MAX_MARKS/.test(pty), 'PtyView: Enter satırı işaretlenir, işaretçi sayısı sınırlı');
  ok(/attachCustomKeyEventHandler/.test(pty) && /e\.ctrlKey && !e\.altKey && !e\.shiftKey/.test(pty) && /return false/.test(pty), 'PtyView: yalnız Ctrl+↑/↓ yakalanır (kabuk geçmişi ↑/↓ etkilenmez)');
  const dock = read('src/components/AgentTerminal.tsx');
  ok(/buildTerminalMenu\(/.test(dock) && /aria-haspopup="menu"/.test(dock), 'AgentTerminal: menü modelden üretilir, aria-haspopup');
  ok(/k === 'g'/.test(dock) && /e\.altKey && k === 'r'/.test(dock) && /onKeyDownCapture=\{onKeys\}/.test(dock), 'AgentTerminal: Ctrl+G ve Ctrl+Alt+R kısayolları');
  ok(/useDictation\(/.test(dock) && /onText: \(text\) => send\(text, false\)/.test(dock), 'dikte yalnız yazar, Enter göndermez');
  ok(/cdCommand\(activePane\?\.shell \?\? shell, d\)/.test(dock) && /recentCommands\(chats\)/.test(dock), 'son klasör kabuğa uygun komutla, son komutlar ajan geçmişinden');
  ok(/selectionToCommand\(/.test(dock), 'seçili metin temizlenerek çalıştırılır');
  ok(!/localStorage\.setItem\([^)]*history/i.test(dock), 'yazılan tuşlar/komutlar kaydedilmez (parola sızıntısı riski yok)');
  ok(/onToggleSide/.test(dock) && /agentWinTermDockSide/.test(dock) && /agentWinTermDockBottom/.test(dock), 'AgentTerminal: yana/alta al düğmesi');
  const aw = read('src/components/AgentWindow.tsx');
  ok(/'nova\.aw\.term\.side'/.test(aw) && /aw-term-side/.test(aw) && /\{!termSide && \(/.test(aw) && /\{termSide && \(/.test(aw), 'AgentWindow: yan sütun ve alt çekmece karşılıklı dışlayan, konum hatırlanır');
  const iMain = aw.indexOf('</main>'); const iNav = aw.indexOf('</nav>'); const iTerm = aw.indexOf('aw-term aw-card');
  ok(iMain > 0 && iNav > iMain && iTerm > iNav, 'alt terminal ana kartın değil, sağ panel + simge listesinin ALTINDA (tam genişlik)');
  ok(/overflow-y-auto overflow-x-hidden py-1/.test(aw), 'sağ panel içeriği kısalınca kendi içinde kayar');
  ok(/\.aw-body \.aw-rail \{ transition-property:/.test(read('src/style.css')), 'CSS: şerit geçişi torun seçiciyle (sarmalayıcı sonrası)');
  ok((aw.match(/runTarget=\{runTarget\}/g) || []).length === 2, 'AgentWindow: runTarget iki konuma da iletilir');
  ok(/runTarget=\{activeView\?\.path/.test(appSource()), 'App: etkin editör dosyası terminale verilir');
  ok(!/dangerouslySetInnerHTML|innerHTML|eval\(/.test(dock), 'AgentTerminal: ham HTML yok');

  // ---------- Metinler ----------
  const txt = read('src/i18n/uiTextAgentWin.ts');
  const body = txt.slice(txt.indexOf('export const AGENT_WIN_TEXT = ') + 'export const AGENT_WIN_TEXT = '.length, txt.indexOf('} satisfies')) + '}';
  const dict = vm.runInNewContext('(' + body + ')');
  const keys = ['agentWinTermMore', 'agentWinTermPrevCmd', 'agentWinTermNextCmd', 'agentWinTermClear', 'agentWinTermRunFile', 'agentWinTermRunSel', 'agentWinTermDictStart', 'agentWinTermDictStop', 'agentWinTermRecentDir', 'agentWinTermRecentCmd', 'agentWinTermNoFile', 'agentWinTermNoSel', 'agentWinTermNoMic', 'agentWinTermNoTerm', 'agentWinTermNoRecent', 'agentWinTermDockSide', 'agentWinTermDockBottom'];
  for (const k of keys) {
    const d = dict[k];
    const miss = d ? LANGS.filter((l) => typeof d[l] !== 'string' || !d[l].trim()) : LANGS;
    ok(d && miss.length === 0 && Object.keys(d).length === 8, `${k}: 8 dil dolu`, miss.join());
  }
  const used = [...dock.matchAll(/\bt\('(\w+)'\)/g)].map((m) => m[1]);
  const other = ['uiText', 'uiTextAi', 'uiTextAiRest', 'uiTextTheme', 'uiTextThemeOpts', 'uiTextShellInt'].map((f) => read('src/i18n/' + f + '.ts')).join(' ');
  ok(used.every((k) => dict[k] || other.includes('  ' + k + ': {')), 'AgentTerminal: kullanılan tüm anahtarlar tanımlı', used.filter((k) => !dict[k] && !other.includes('  ' + k + ': {')).join());

  {
    const css = read('src/style.css'); const aw2 = read('src/components/AgentWindow.tsx'); const rs = read('src/components/RailSection.tsx');
    const blk = css.slice(css.indexOf('Agent Window: terminal ve yan şerit'));
    ok(aw2.includes("data-open={termOpen}") && blk.includes(".aw-term[data-open=\"true\"]"), 'terminal açılış/kapanış: data-open + opacity/transform geçişi');
    ok(!/\b\d+ms\b|cubic-bezier/.test(blk), 'yeni geçiş CSS: sabit ms/cubic-bezier yok (jeton)');
    ok(/prefers-reduced-motion/.test(blk), 'yeni geçiş: azaltılmış hareket desteği');
    ok(/rail-collapse/.test(rs) && rs.includes("inert={!open}") && /grid-template-rows: 0fr/.test(blk), 'RailSection: grid 0fr→1fr animasyonu, kapalıyken inert');
    ok(aw2.includes("inert={!termOpen}"), 'kapalı terminal odak almaz (inert)');
    ok(/@4xl:w-52 @6xl:w-60/.test(aw2) && aw2.includes("@4xl:max-w-[760px]"), 'responsive: sol şerit ve sohbet sütunu kapsayıcıya göre kademeli');
  }

  {
    const hero = read('src/components/AgentHeroDiagram.tsx'); const css2 = read('src/style.css'); const ai = read('src/components/AIAssistant.tsx');
    const hb = css2.slice(css2.indexOf('Karşılama şeması: iki'));
    ok(ai.includes('<AgentHeroDiagram />') && !ai.includes("t('aiEditorWindow')"), 'AIAssistant: şema ayrı bileşende');
    ok(hero.includes('onClick') && hero.includes('setInterval') && hero.includes('prefers-reduced-motion'), 'şema: tıklama + otomatik dönüş + azaltılmış hareket');
    ok(!/\b\d+ms\b|cubic-bezier/.test(hb) && hb.includes('.aw-hero:hover'), 'şema CSS: jeton, hover');
    ok(css2.includes('min(var(--ai-w), 82%)') && css2.includes('min(calc(var(--ai-w) + 32px), 88%)'), 'sohbet sütunu pencere modunda en çok %82/%88');
  }

  {
    const ex = read('src/services/exclusiveMenu.ts');
    ok(ex.includes('nova:menu-open') && ex.includes('dispatchEvent'), 'exclusiveMenu: açılan menü diğerlerini kapatır');
    for (const f of ['ModelMenu', 'ThinkingMenu', 'LocationPicker']) ok(read('src/components/' + f + '.tsx').includes('useExclusiveMenu('), f + ': tek açık menü kuralı');
    const mm = read('src/components/ModelMenu.tsx') + read('src/components/ThinkingMenu.tsx');
    ok(!mm.includes('inset-x-0') && mm.includes('max-h-[min(42dvh'), 'menüler: tam genişlik/70vh taşması yok');
  }

  {
    const aw3 = read('src/components/AgentWindow.tsx'); const css3 = read('src/style.css'); const mn = read('src/components/Menu.tsx');
    const blk3 = css3.slice(css3.indexOf("Özelleştirme 'Daha fazla'"));
    ok(aw3.includes('rail-collapse" data-open={moreOpen}') && aw3.includes('rail-item'), 'Daha fazla: animasyonlu açılış, sıralı satırlar');
    ok(aw3.includes('onPointerEnter={() => setWarm(true)}') && aw3.includes('moreOpen || custOpen || warm'), 'Daha fazla: tarama üzerine gelince önceden başlar');
    ok(!aw3.includes('<X size={14} /></button>\n                  </div>'), 'sağ panel başlığında eski çarpı düğmesi yok');
    ok(mn.includes('popup-row') && blk3.includes('.popup-menu') && !/\b\d+ms\b|cubic-bezier/.test(blk3), 'PopupMenu: kısa pencerede sıkılaşır, jetonlu');
  }

  {
    const ps = read('src/components/PaneSwitcher.tsx'); const aw5 = read('src/components/AgentWindow.tsx');
    ok(aw5.includes('<PaneSwitcher') && aw5.includes('onClose={toggleRight}') && !aw5.includes('PANES.find((x) => x.k === tab)'), 'sağ panel başlığı: açılır liste + kapat çarpısı');
    ok(ps.includes("aria-haspopup=\"menu\"") && ps.includes('menuitemradio') && ps.includes("t('wcClose')") && ps.includes('useExclusiveMenu('), 'PaneSwitcher: açılır liste, etkin işaretli, kapat etiketi, tek açık menü');
    ok(aw5.includes('if (k !== tab) pickTab(k)'), 'listeden etkin bölmeyi seçmek paneli kapatmaz');
  }

  {
    const hero2 = read('src/components/AgentHeroDiagram.tsx'); const css6 = read('src/style.css');
    ok(hero2.includes('function EditorCard') && hero2.includes('function AgentCard') && hero2.includes('useTilt'), 'şema: editör ve ajan bağımsız kartlar, 3B eğim');
    ok((hero2.match(/setInterval/g) || []).length === 2, 'şema: iki kart kendi zamanlayıcısıyla bağımsız döner');
    ok(['awHeroType', 'awHeroBlink', 'awHeroPop', 'awHeroFlow'].every((k) => css6.includes('@keyframes ' + k)), 'şema CSS: yazma, imleç, tik, akış animasyonları');
  }

  {
    const mn2 = read('src/components/Menu.tsx');
    ok(mn2.includes('el.scrollHeight') && !mn2.includes('getBoundingClientRect'), 'PopupMenu: ölçü scale animasyonundan etkilenmez (scrollHeight)');
    ok(mn2.includes("addEventListener('resize', place)") && mn2.includes('maxHeight: pos.maxH'), 'PopupMenu: pencere boyutu değişince yeniden konumlanır, yükseklik ekrana sığar');
  }

  {
    const css8 = read('src/style.css'); const ai8 = read('src/components/AIAssistant.tsx');
    ok(ai8.includes('aw-herozone absolute inset-0 overflow-hidden') && css8.includes('container-name: herozone'), 'karşılama bölgesi: yükseklik kapsayıcısı, taşma kırpılır');
    ok(css8.includes('@container herozone (max-height: 270px)') && css8.includes('@container herozone (max-height: 160px)') && css8.includes('.aw-hero { display: none !important; }'), 'karşılama: kısa pencerede şema küçülür, çok kısaysa gizlenir');
  }

  {
    const lp = read('src/components/LocationPicker.tsx');
    ok(lp.includes('useLayoutEffect') && lp.includes('getComputedStyle(p).overflowY') && lp.includes('maxHeight: menuMax'), 'LocationPicker: menü yüksekliği düğmelerin üstündeki görünür alana sığar');
    ok(lp.includes("addEventListener('resize', fit)") && lp.includes('overscroll-contain'), 'LocationPicker: pencere boyutu değişince yeniden sığar, iç kaydırma sayfayı kaydırmaz');
  }

  {
    const lp2 = read('src/components/LocationPicker.tsx');
    ok(lp2.includes('MENU_COL') && lp2.includes('lp-body min-h-0 flex-1 overflow-y-auto') && lp2.includes("t('lpSearch')") && !lp2.includes("toggle('repo')") && !lp2.includes('MENU_REPO'), 'klasör+GitHub tek menü: arama kaydırmanın dışında sabit, yalnız gövde kayar, ayrı GitHub sekmesi yok');
    ok(lp2.includes('agentWinGhPrivate') && lp2.includes('agentWinGhForks') && lp2.includes('agentWinGhPublic') && lp2.includes('aria-expanded={isOpen}'), 'GitHub depoları özel/herkese açık/fork kategorilerinde, başlıklar açılır-kapanır');
  }

  {
    const aw9 = read('src/components/AgentWindow.tsx');
    ok(!aw9.includes("sd?.dataset.open === 'true' && lf?.dataset.open === 'true' && vw2.dataset.drag"), 'görüntüleyici tabanı sol şerit kapalıyken de ölçülür (panel kapanınca genişler)');
  }

  {
    const rw = read('src/services/useResizableWidth.ts'); const aw0 = read('src/components/AgentWindow.tsx');
    ok(/const CHAT_MIN = 300;/.test(rw) && /const VW_MAX = 1400;/.test(aw0), 'görüntüleyici sınırı genişledi: sohbet asgarisi 300, üst sınır 1400');
  }

  {
    const rw2 = read('src/services/useResizableWidth.ts');
    ok(rw2.includes('me.parentElement') && rw2.includes('row.children') && rw2.includes('row.clientWidth - others'), 'useResizableWidth: kardeş sütunlar kendi satırından ölçülür (üst sınır asgariye çökmez)');
  }

  {
    const aw10 = read('src/components/AgentWindow.tsx'); const css10 = read('src/style.css');
    ok(aw10.includes('window.setTimeout(read, 360)') && aw10.includes("vw2.dataset.grown !== 'true'") && aw10.includes('data-grown={grow > 0}'), 'görüntüleyici tabanı animasyon bitince ölçülür, büyütülmüşken ölçülmez');
    ok(css10.includes('.aw-viewer[data-open="true"][data-sized="true"] .aw-rail-in { width: 100% !important; }'), 'görüntüleyici içeriği dış kartı izler (sıçrama yok)');
  }

  console.log(fails ? `\n${fails} test başarısız` : '\nTüm testler geçti');
})().catch((e) => { console.log('FAIL beklenmeyen hata', e); process.exitCode = 1; });
