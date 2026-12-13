---
action: terminal
purpose: Entegre terminal: gerçek PTY (xterm.js) ve klasik boru terminali, çoklu oturum, panel davranışı
reads: [CLAUDE, PROJECT, security-kvkk, i18n, settings]
writes: [CHANGELOG, DECISIONS, testing]
watches: [electron/terminal/, src/components/Terminal.tsx]
enforcedBy: [scripts/tests/term.test.cjs, scripts/tests/terminal-menu.test.cjs, scripts/tests/pty.test.cjs, scripts/tests/ports.test.cjs]
triggers: ["terminal", "powershell", "cmd", "istem", "ansi", "panel"]
type: aksiyon
---
# Aksiyon: Terminal

## Mimari
| Parça | Dosya | Görev |
|---|---|---|
| Ana süreç | `electron/terminal/term.cjs` | Kimlikli (`id`) kalıcı kabuk oturumları; PowerShell 7 varsa `pwsh`, yoksa `powershell.exe`; CMD `/Q`. En çok 12 oturum. |
| Preload / tipler | `electron-preload.cjs`, `src/types.ts` | `termStart(shell, cwd, id)`, `termInput(id, line)`, `termStop(id)`; olaylar `term:output|cwd|exit` (hepsi `id` taşır) |
| Arayüz | `src/components/Terminal.tsx` | VS Code tarzı panel: sekmeler, çoklu terminal, satır içi istem |
| Metin | `src/services/terminalText.ts` | ANSI ayrıştırma, komut renklendirme (React span'i, HTML yok) |
| Menü | `src/components/Menu.tsx` | Ortak açılır menü (kabuk seçici, Gezgin menüleri) |

## Gerçek terminal (PTY) — varsayılan
- `electron/terminal/pty.cjs` (`@lydell/node-pty`, ConPTY) + `src/components/PtyView.tsx` (`@xterm/xterm`, `@xterm/addon-fit`) + `src/services/ptyBus.ts` (tekrar oynatma tamponu). Tam ekran programlar (vim, htop), gerçek Ctrl+C, yeniden boyutlandırma çalışır.
- Ayar `terminalMode`: `pty` (varsayılan) / `classic`. PTY yüklenemezse klasik kullanılır. Menüde "· tam/klasik" girişleri.
- Güvenlik: kabuk izin listesi (powershell/cmd), `id` `[a-z0-9-]{1,40}`, `cwd` çalışma klasörü içinde (`withinWorkspace`), en çok 8 oturum, tek yazma 1 MB sınırı, `stopAll` çıkışta.
- Ctrl+Tık: `yol:satır` dosyayı açar, URL tarayıcıda açılır (`nova:open-file`).
- Paketleme: `asarUnpack` içinde `node_modules/@lydell/**/*`; `electron/terminal/pty.cjs` `build.files` içinde. Yalnız Windows'ta denendi.
- Test: `scripts/tests/pty.test.cjs` (gerçek PowerShell/CMD, yeniden boyutlandırma, Ctrl+C).

## Panel davranışı (VS Code gibi)
- Panel **varsayılan kapalı**; `Ctrl+\``, başlık çubuğu düğmesi veya karşılama kartıyla açılır. İlk açılışta (klasör varsa) varsayılan kabukla bir terminal başlar.
- Üst çubuk: **TERMINAL | GÜNLÜK** sekmeleri; sağda **+ ▾** (yeni terminal / kabuk seç), temizle, sonlandır, **büyüt/küçült** (panelin %70'i), kapat.
- Birden fazla terminal varsa sağda **oturum listesi** (etkin olanın solunda çizgi, üzerine gelince kapatma). Son terminal kapanınca panel kapanır.
- Panel gizliyken oturumlar **canlı kalır** (bileşen her zaman bağlıdır; yükseklik animasyonla 0'a iner).
- İstem satırı çıktının sonunda **satır içidir** (ayrı çubuk yok): blok/çubuk/alt çizgi imleç (`terminalCursor`), komut renklendirme, ↑/↓ geçmiş, `Ctrl+L` temizle, `Ctrl+C` seçim yoksa satırı iptal eder (`^C`).
- Çıktı üst sınırı `terminalScrollback`; kullanıcı en alttaysa yeni çıktı izlenir, yukarı kaydırdıysa yerinde kalır.

## Çalışma klasörü işareti
Her komuttan sonra kabuğa `@@NOVA_CWD@@<yol>` yazdırılır; `makeCwdFilter` bu satırları ayıklayıp `term:cwd` gönderir (istemdeki yol buradan). CMD için `prompt $E[0m` ile kendi istemi görünmez yapılır ve ilk işarete kadar açılış başlığı atılır.

## Kurallar
- **Klasik** terminal PTY değil, borudur: tam ekran programlar ve gerçek Ctrl+C yoktur; bunlar için PTY kullanılır.
- `id` yalnız `[a-z0-9-]{1,40}`; `\0` içeren veya 10000+ karakterlik girdi reddedilir.
- Renkler `var(--ansi-N)` değişkenleridir (koyu/açık tema); sabit hex yok.
- Yeni metin [[i18n]] ile 8 dilde; ayarlar [[settings]] şemasında (`terminal*`, `defaultShell`).

## Test
`npm test` → `scripts/tests/term.test.cjs`: süzgeç davranışı, kimlik/sınır reddi ve (Windows'ta) gerçek PowerShell + CMD turu. Arayüz için [[testing]] (gizli profil + DevTools).

## Denetim düzeltmeleri (17.11.2026)
Klasik terminal `cwd` çalışma klasörüyle sınırlı; PowerShell `RemoteSigned` (Bypass kalktı). Kabuk hazır olunca `term:ready` olayı (renderer'da `setTimeout` yerine). Kapanışta süreç ağaçları `taskkill /T /F`; PTY'de ağaç öldürüldükten sonra `p.kill()` çağrılmaz (ConPTY).

`cd` komutu `cdCommand(shell, dir)` ile kabuğa uygun alıntılanır (PowerShell tek tırnak, cmd çift tırnak); denetim karakteri/yeni satır/4096+ karakter reddedilir, cmd'de `%` ve `"` içeren yolda `cd` yapılmaz. Bekleyen komutlar FIFO kuyruğu (`cd` ve `run` birbirini ezmez).

## Alt panel sekmeleri ve Test sekmesi (21.11.2026)
`Terminal.tsx` alt panelin kabuğudur; sekmeler: Sorunlar (`ProblemsPanel`), Çıktı (`OutputPanel`: uygulama/git/görev günlüğü, düzey süzgeci, arama, kopyala, otomatik kaydır), Hata ayıklama konsolu (`DebugConsolePanel`: `debugStore.lines` + `evalExpr`, ↑/↓ geçmiş, `clearDebugConsole`), Terminal (üstte kabuk/klasör/dal şeridi) ve Test (`TestPanel`). Sekme etiketleri dar panelde (`@md` altı) gizlenir, yalnız simge kalır. Köprü: `sendTerminal({ action: 'tab', tab })` artık `debug` ve `tests` da kabul eder; `run`/`cd` eylemleri `stay: true` ile sekme değiştirmez.

**Test sekmesi:** `loadTasks` çıktısından `isTestTask` ile süzülen görevler (package.json `test*`/`vitest`/`jest`/`e2e`/`coverage` betikleri, `.nova/tasks.json`) `runTask(task, root, { stay: true })` ile terminalde çalışır (güvenilmeyen klasörde onay istemi aynıdır). Sonuç yeni süreç açılmadan, etkin oturumun çıktısından `services/testParse.ts` ile okunur: Jest, Vitest, Node test runner (`ℹ tests/pass/fail`) ve pytest özet satırları + başarısız test adları. PTY çıktısı `ptyBus.getPtyBuffer`/`tapPty` ile, klasik oturum `session.output` ile okunur. Çıktı ve kod dışarı gönderilmez (KVKK etkisi yok). Metinler `uiTextDev.ts` (`pnl*`, 8 dil).

### Fluent görünümü (21.11.2026)
Alt panelde yumuşak, katmanlı yüzeyler: sekmeler `h-7` dolgulu hap (`bg-white/[0.07]` etkin, hover `/[0.05]`) ve altta 14 px vurgu çubuğu; süzgeç rozetleri `rounded-full` (etkin `indigo-500/20`); arama ve ifade alanları `bg-white/[0.05]` + odakta alt çizgi (`inset 0 -2px`, indigo); satırlar/kartlar `rounded-md/lg/xl` ve `white/[0.04–0.06]` katmanları. Sert kenarlık çizgileri yerine katman farkı kullanılır; gölge eklenmedi ([[ui-design]] kural 9).

### Fluent geçişleri (22.11.2026)
- **Kayan hap:** Etkin sekmenin zemini ve alttaki 14 px vurgu çubuğu tek `<span>`'dır (`listRef` içinde, `absolute`); `offsetLeft/Top/Width/Height` ölçülür, `ResizeObserver` etiket gizlenmesi/rozet değişimini izler. Geçiş `transform + width`, `--dur-slow` + `--ease-out-soft`; ilk yerleşim kaymasızdır (`pillReady`). Düğmelerin kendi zemini yalnız hover'dadır. Renkler `--hover-overlay` / `--active-overlay` (açık temada da görünür; eski `white/[…]` açıkta görünmüyordu).
- **İçerik geçişi:** Terminal dışı paneller ve klasik terminal `animate-pane-in` sarmalayıcısındadır; anahtar sekme (terminalde oturum kimliği de) olduğundan değişimde yeniden belirir. Yön `TAB_ORDER` ile hesaplanır (`--pane-dir` ±1, RTL'de `--pane-flip`). Gerçek terminal (`PtyView`) kendi `animate-editor-in` solmasını yapar (yalnız opaklık; xterm yeniden boyutu etkilenmesin).
- **Araç çubuğu:** + ve ▾ tek bölünmüş düğme (yuvarlak, `--hover-overlay` zemin, ince ayraç). Kabuk şeridi oturum değişince yeniden belirir.
- **Oturum listesi:** `p-1.5` kenar boşluğu, `h-8` yuvarlak kart satırları, etkinde `--active-overlay` + yumuşak açılan sol çizgi; kapat düğmesi `focus-visible`'da da görünür.

### Git Bash (22.11.2026)
- Üçüncü kabuk: `gitbash`, **yalnız gerçek terminalde (PTY)**; boru (klasik) terminali bash için uygun değildir (istem/cwd işareti yok), bu yüzden `createSession` `gitbash` için türü PTY'ye zorlar ve menüde yalnız "· tam" girişi vardır.
- `electron/terminal/pty.cjs` `findGitBash()`: `Program Files\Git\bin\bash.exe` (ProgramFiles / ProgramW6432 / x86 / `%LOCALAPPDATA%\Programs`) ve PATH'teki `git.exe`'ye göre bulunur. Yol rendererdan gelmez; System32'deki WSL `bash.exe` aranmaz. Argümanlar `--login -i`, ortam `CHERE_INVOKING=1` (oturum çalışma klasöründe kalır).
- `pty:available` → `{ available, gitBash }`; açılır listede "Git Bash · tam" her zaman vardır (`gitBash` yoksa `disabled` + `termNoGitBash` ipucu), `+` yanındaki Git simgeli hızlı düğme yalnız `gitBash` doğruysa görünür. Ana süreç değişikliği için uygulamayı yeniden başlatmak gerekir (eski ana süreç `gitBash` alanını döndürmez). Bulunamazsa `pty:start` `no-gitbash` döner (`termNoGitBash`, 8 dil).
- Ayar `defaultShell`: `gitbash` seçeneği eklendi; Git Bash/PTY yoksa sessizce PowerShell'e düşer.
- `cdCommand('gitbash', dir)`: `cd 'C:/yol'` (ters eğik çizgi düzleşir, tek tırnak `'\''` ile kaçırılır).
- Test: `scripts/tests/pty.test.cjs` (Git Bash kuruluysa gerçek oturum, çalışma klasörü; yoksa `no-gitbash` hatası).
- KVKK: yerel süreç; veri dışarı gönderilmez.

**Başlatma hatası (22.11.2026):** PTY oturumunda `pty:start` başarısızsa `Session.failed` işaretlenir ve panelin üstünde `role="alert"` kırmızı uyarı çıkar (PTY'de kabuk çıktısı olmadığından hata önceden hiç görünmüyordu). Ana süreç dosyaları (`electron-*.cjs`) değişince çalışan uygulama eski kodla kalır: Git Bash gibi ana süreç özellikleri için `electron:dev` yeniden başlatılmalıdır.

### Uzak (SSH) kabuk (23.11.2026)
Uzak çalışma alanında (`cwd` `ssh://<ana>/…`) varsayılan kabuk `ssh:<ana>` olur (`Terminal.tsx` `remoteId`); `pty:profiles` bağlı sunucuları `SSH: <ad>` olarak ekler, `pty:start` bu kimlikte `electron/remote/ssh.cjs` `openShell`'e gider (yerel `fs.existsSync(cwd)` denetimi atlanır; başlangıç klasörü uzak kök içinde olmalı). `cdCommand('ssh:…')` sanal yolu sunucu yoluna çevirir. Ayrıntı: [[remote-ssh]].

### Kurulu kabuk profilleri (22.11.2026)
- `electron/terminal/pty.cjs` `detectProfiles()` bilgisayardaki kabukları bulur ve 15 sn önbelleğe alır (zorla yenileme en sık 2 sn'de bir): `powershell` (PowerShell 7 varsa o, yoksa Windows PowerShell), `winps` (7 varken Windows PowerShell 5.1), `cmd`, `gitbash`, `wsl:<dağıtım>` (`wsl -l -q`, UTF-16LE çıktı; docker-desktop ve boşluklu/hata satırları elenir; `wsl.exe -d <ad> --cd <klasör>`), `cygwin`, `msys2` (`MSYSTEM=UCRT64|MINGW64`), `nu`. Windows dışında: `powershell` kimliği = kullanıcının `$SHELL`'i, ek olarak `/etc/shells` girişleri (`sh:<yol>`).
- **Güvenlik:** `pty:profiles` arayüze yalnız `{id, label}` verir (dosya yolu/argüman yok). `pty:start` `shell` alanı bu listede olmak zorundadır; liste dışı kimlik `invalid-shell` (Git Bash için `no-gitbash`) döner. Çalıştırılacak dosya yalnız bilinen konumlardan/PATH'ten çözülür, argüman olarak yalnız doğrulanmış dağıtım adı ve açık çalışma klasörü geçer (kabuk dizesi birleştirilmez).
- Arayüz: `+` yanındaki ok listesi profilleri sıralar (açılırken `pty.profiles(true)` ile yeniden taranır); PowerShell/CMD dışındakiler yalnız PTY ile açılır. Klasik (boru) girişleri ayraçtan sonra "· klasik" ile kalır. `cdCommand` profile göre: PowerShell `Set-Location`, CMD `cd /d`, Git Bash/Cygwin/MSYS2 `cygpath -u`, WSL `wslpath -u`, Nushell `cd "…"`, `sh:` düz `cd`.
- Ayarlar → Varsayılan kabuk yalnız PowerShell/CMD/Git Bash sunar; seçilen profil kurulu değilse PowerShell'e düşer.
- KVKK: yerel tarama, veri dışarı gönderilmez.

**Ayar çizimi (P-13, 29.11.2026):** bu bileşen `useSettings()` yerine `useSettingValue(id)` / `useSettingsActions()` kullanır; yalnız kendi ayarı değişince yeniden çizilir (kaydırıcı sürüklerken). Yeni ayar okuyan kod aynı yolu izler.

## Bağlantı noktaları sekmesi (04.12.2026)
- Sekme sırası: Sorunlar, Çıktı, Hata ayıklama konsolu, Terminal, Bağlantı noktaları, Test. Ok/Home/End ile gezinilir (roving tabindex).
- Ana süreç: `electron/terminal/ports.cjs` — `ports:list` (Windows `netstat`+`tasklist`, Linux `ss`, macOS `lsof`; sabit argümanlı `execFile`), `ports:kill` (yalnız o an o portu dinleyen, uygulamanın kendisi olmayan PID; `killTree`).
- Arayüz: `PortsPanel.tsx` (3 sn yoklama, pencere gizliyken durur, değişmeyen liste yeniden çizilmez, satır içi onay) + `src/services/ports.ts`.
- Veri: yalnız yerelden okunur, saklanmaz, hiçbir yere gönderilmez. Web sürümünde sekme "yalnız masaüstü" mesajı gösterir.
- Test: `scripts/tests/ports.test.cjs` (ayrıştırıcılar, gerçek dinleyen port, sonlandırma kuralları).

## Sekme çubuğu VS Code düzeni (04.12.2026)
Sekmeler tam yükseklikte, düz metin, aralarında `after:` ince ayraç; etkin sekmenin altında tek 2 px vurgu çizgisi (`pill` ölçümüyle `translateX`/`width` geçişi, jeton `--dur-slow`). Simge yalnız `@md` altında (etiket gizlenince). Basma ölçeği yok.

### Yuvarlatılmış çerçeve ve koyu sekme çubuğu (04.12.2026)
Panel `m-1.5 rounded-xl border` ile iç çerçevede; üst sekme çubuğu `bg-(--term-bar)` (koyu; açıkta `rgba(0,0,0,.045)`). Etkin sekme, altta çizgi yerine `rounded-lg` (8 px = çerçeve 12 px − iç boşluk 4 px, iç içe radius) `--active-overlay` zeminli kayan hap (`top-1 bottom-1`, aynı `pill` ölçümü). Sekme düğmesi de `rounded-lg`. Pasif sekmenin hover zemini kaldırıldı (çift katman bozulması); yalnız metin rengi değişir. Panelin üstündeki `border-top` (App.tsx `.terminal-shell`) kaldırıldı; ayrım çerçevenin yuvarlatılmış kenarıyla yapılır. Güncelleme: panel `m-1.5` kenar boşluğunu bıraktı; editör kartına (`App.tsx` `float-card`) yapışık, yalnız `rounded-t-xl border-t`; alt köşeler kartın `overflow-hidden` + `--frame-r` yarıçapını izler. Sekme düğmesi `h-7 self-center` (önceki `h-full my-1` 4 px aşağı kayıp hap ile hizasızlık yaratıyordu), hap `top-1 bottom-1` ile birebir örtüşür. Sekmelerin ayracı yok.

## Fast Refresh düzeni (04.12.2026)
`cdCommand` `Terminal.tsx` dışına, `src/services/terminalText.ts` içine taşındı: bileşen dosyası yalnız bileşen export eder, aksi halde Vite React Fast Refresh tam yeniden yükleme yapar. Davranış aynı. Yeni yardımcı fonksiyonlar bileşen dosyasından export edilmez.

## Agent Window terminal "…" menüsü ve yan konum (08.12.2026)
Mantık `src/services/terminalMenu.ts` (saf; `terminal-menu.test.cjs` rolldown `transformSync` ile derleyip çalıştırır, TS 7'nin JS API'si yok). Menü (`buildTerminalMenu`): Önceki/Sonraki komuta kaydır (Ctrl+↑/↓), Terminali temizle, Etkin dosyayı çalıştır, Seçili metni çalıştır, Dikteyi başlat/durdur, Son klasöre git (Ctrl+G), Son komutu çalıştır (Ctrl+Alt+R). Pasiflik nedeni `noTerminal | noFile | noSelection | noMic` ipucuna çevrilir. Komut gezinme: `PtyView` Enter'da `registerMarker(0)` tutar (en çok 500, tampondan düşen atılır); `pickCommandLine` görünüm üstüne göre prev/next seçer, sonraki yoksa en alta iner. Ctrl+↑/↓ yalnız modsuz basışta yakalanır (kabuk geçmişi ↑/↓ etkilenmez). Seçili metin `selectionToCommand` ile temizlenir (4000 karakter sınırı, NUL yok). Son klasör: açık klasör + `recentFolders`, komut `cdCommand(kabuk, yol)`: cmd `cd /d "…"` (çift tırnaklı yol reddedilir), PowerShell `Set-Location -LiteralPath '…'` (tek tırnak ikilenir), diğerleri `cd -- '…'`; denetim karakteri/aşırı uzun yol → null (komut enjeksiyonu yok). Son komut: ajan araç kartlarındaki `input.command` (tek satır, ≤500, yinelenen yok). **Yazılan tuşlardan komut geçmişi tutulmaz**: parola girişleri kaydolurdu. Dikte yerel whisper (`useDictation`), metni yalnız yazar, Enter'ı kullanıcı basar; ses diske yazılmaz. Etkin dosyayı çalıştır `runCommandFor` (Çalıştır ayarlarıyla) kullanır; `runTarget` yalnız editör kaplamasında verilir. Konum: `nova.aw.term.side` ile alt çekmece ↔ sağ yan sütun (`aw-term-side`, 44% / büyütünce 62%, min 280 px); PTY oturumları taşınırken `ptyBus` tamponu yeni görünüme oynatır, çıktı kaybolmaz.

## Alt terminal tam genişlik (08.12.2026)
Alt terminal `main` kartının içinden çıkarıldı: `aw-body` içinde sütun sarmalayıcı → üst satır [main, yan terminal, sağ panel, simge listesi], altta `aw-term aw-card` (yükseklik `min(18rem, 42%)`, büyütünce `70%`). Sağ panel kısalır ve içeriği kendi içinde kayar. Dar pencerede çekmece konumlar sarmalayıcı konumlanmadığı için hâlâ `aw-body`ya göre.
- Menü konumu (08.12.2026): `Menu.tsx` `PopupMenu` ölçüyü `scrollHeight` ile alır (getBoundingClientRect scale animasyonunda küçük çıkıyordu), `resize`'da yeniden yerleşir, `maxHeight` görünür alana eşitlenir.

Agent Window PTY oturum hook'u (`useAgentTerminals`, grup/panel tipleri, `MAX_SPLIT` vb.) 08.12.2026'da `src/services/agentTerminals.ts` dosyasına taşındı; `AgentTerminal.tsx` yalnız `TerminalDock` bileşenini dışa aktarır (Fast Refresh uyumu).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[security-kvkk]] · [[i18n]] · [[settings]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[testing]]
- **Kullanıcı belgesi:** [[Terminal-ve-Calistirma]] · [[Terminal-and-Run]]
- **Denetleyen testler:** `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`
- **İzlediği kod:** `electron/terminal/`, `src/components/Terminal.tsx` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Harita:** [[MAP]]
<!-- vault:links:end -->
