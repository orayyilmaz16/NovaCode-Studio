---
action: terminal
purpose: Entegre terminal: gerçek PTY (xterm.js) ve klasik boru terminali, çoklu oturum, panel davranışı
reads: [CLAUDE, PROJECT, security-kvkk, i18n, settings]
writes: [CHANGELOG, DECISIONS, testing]
watches: [src/i18n/uiTextOpenItems.ts, electron/terminal/, src/components/Terminal.tsx, src/services/ptyBus.ts, src/services/terminalBridge.ts, src/services/terminalMenu.ts, src/services/terminalText.ts, src/components/PtyView.tsx, src/components/TerminalSearchBar.tsx, src/services/terminalSearch.ts]
enforcedBy: [scripts/tests/term.test.cjs, scripts/tests/terminal-menu.test.cjs, scripts/tests/pty.test.cjs, scripts/tests/ports.test.cjs, scripts/tests/commit-type.test.cjs, scripts/tests/terminal-wrap-split.test.cjs]

watches: [electron/terminal/, src/components/Terminal.tsx, src/services/ptyBus.ts, src/services/terminalBridge.ts, src/services/terminalMenu.ts, src/services/terminalText.ts, src/components/PtyView.tsx, src/components/TerminalSearchBar.tsx, src/services/terminalSearch.ts, src/services/terminalExport.ts, src/i18n/uiTextWorkflow.ts]
enforcedBy: [scripts/tests/term.test.cjs, scripts/tests/terminal-menu.test.cjs, scripts/tests/pty.test.cjs, scripts/tests/ports.test.cjs, scripts/tests/commit-type.test.cjs, scripts/tests/workflow-tools.test.cjs]
triggers: ["terminal", "powershell", "cmd", "istem", "ansi", "panel"]
type: aksiyon
---
# Aksiyon: Terminal

> **Ayrıntı notu (13.12.2026'da bölündü):** [[terminal-sekmeler-ve-gecmis]] (Test sekmesi, başlatma hatası, sekme çubuğu, bağlantı noktaları, Agent Window menüsü). Kural ve doğrulama bu notta kalır.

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

## Çıktıda arama (23.12.2026)
Gerçek terminalde (PTY) `Ctrl+F` (⌘+F) arama çubuğunu açar (`TerminalSearchBar.tsx`, `PtyView` içinde; kabuğa gitmez). Enter / Shift+Enter sonraki / önceki sonuç, Esc kapatır ve odağı terminale döndürür. Büyük/küçük harf ve düzenli ifade düğmeleri; geçersiz ifade `aria-invalid` + "Geçersiz ifade" (hata fırlatmaz); sayaç `role="status"` (`3/12`, en çok 2000 sonra `+`). Eşleştirme saf işlevdir (`services/terminalSearch.ts`): kaydırma tamponunun tüm satırları `translateToString` ile okunur, sonuç xterm seçimiyle gösterilir ve gerekirse ortalanarak kaydırılır; arama başlarken ekranda görünen satırdan sonraki ilk sonuca gider. Yeni bağımlılık yok (`@xterm/addon-search` eklenmedi). `PtyHandle.openSearch()` dışarıdan açmak içindir.
- **Sınırlar:** satır sarmasında bölünen eşleşme bulunmaz (her tampon satırı ayrı aranır); geniş (CJK/emoji) karakterli satırlarda seçim sütunu birkaç hücre kayabilir; arama çubuğu açıkken gelen yeni çıktı için sonuçlar otomatik yenilenmez (Enter / yazı değişikliği yeniler). Klasik (boru) terminalde yok.
- **KVKK:** tampon yalnız bellekte okunur, hiçbir yere yazılmaz/gönderilmez.
- Test: `scripts/tests/commit-type.test.cjs` (terminalSearch bölümü: harf duyarlılığı, düz metin kaçışı, regex, geçersiz ifade, boş eşleşme döngüsü, sınır, sarmalı gezinme). Elle denenmedi (gerçek Electron): xterm seçim/kaydırma davranışı, `Ctrl+F` ile Gezgin `Ctrl+F` çakışması yok (yalnız terminal odaktayken).

## Yan yana bölme ve sarılmış satır araması (23.12.2026)
- **Bölme:** başlıktaki "Terminali yan yana böl" düğmesi (`data-term-split`, yalnız gerçek PTY oturumunda) etkin oturumun kabuğuyla yeni bir PTY oturumu açar ve ikisini `[a, b]` çifti olarak yarı yarıya gösterir (`Terminal.tsx` `split`/`pair`; `PtyView` `pane='start'|'end'`, `shown`, `onFocusPane`). Odaklanan (tıklanan) terminal etkin oturum olur: başlık, temizle ve kapat ona uygular. Eşlerden biri kapanınca bölme kalkar; etkin oturum çiftte değilse tek görünüm gösterilir (çift korunur). Ekran okuyucuya `announce` ile bildirilir, her bölme `role=group` + ad taşır. Yeni durum, yeni IPC, yeni bağımlılık yok; veri cihazdan çıkmaz.
- **Sarılmış satır araması:** xterm sarılmış satırı birden çok tampon satırına böler (`isWrapped`). `terminalSearch.ts` `joinWrapped` sarılmış parçaları mantıksal satırda birleştirir (sondaki boşluk yalnız son parçadan kırpılır), `toBufferPos` bulunan ofseti tampon satır/sütununa çevirir; bu yüzden sarma sınırını kesen eşleşme de bulunur. Geniş (2 hücreli) karakterlerde ofset hücre değil dizge indeksidir (eski sınır; seçim kayabilir).
- **Gerçek Electron:** `E2E_ONLY=newui` (ConPTY): 400 karakterlik satırda "9012" 39/39 bulundu, bölme iki eşit genişlikte, yazı yalnız odaktaki terminale gitti.
- **Sınır:** çıktıdaki `yol:satır` bağlantıları (Ctrl+Tık) hâlâ tek tampon satırında aranır; sarılmış bir yol bağlantı olmaz.

## Çıktıyı dosyaya kaydet (23.12.2026, ikinci tur)
Terminal sekmesinde başlıkta **indir** düğmesi (temizle düğmesinin yanı): etkin oturumun çıktısı düz metin dosyası olarak dışa aktarılır (`<kabuk>-YYYY-AA-GG-SSDD.txt`). Gerçek terminalde xterm kaydırma tamponunun tamamı okunur (`PtyHandle.getText`; sarılmış satırlar tek satır, sondaki boş satırlar atılır), klasik terminalde çıktı ANSI kaçışlarından arındırılır. Saf işlevler `src/services/terminalExport.ts`; kaydetme `downloadText` (blob + `<a download>`, **yeni IPC yok**, Electron kaydetme penceresini açar). Boşsa dosya yazılmaz, `announce` ile "kaydedilecek çıktı yok" denir. **KVKK:** veri = terminal çıktısı (parola/anahtar içerebilir); amaç = kullanıcının kendi kaydı; yalnız kullanıcının seçtiği yere, isteğiyle yazılır, uygulama saklamaz/göndermez; paylaşmadan önce gözden geçirmesi kullanıcıya aittir. Sınır: bellekte tutulan tampon (xterm `scrollback`) kadar. Test: `workflow-tools.test.cjs`. Elle denenmedi (gerçek Electron): kaydetme penceresinin açılması ve varsayılan konum.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[security-kvkk]] · [[i18n]] · [[settings]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[testing]]
- **Kullanıcı belgesi:** [[Terminal-ve-Calistirma]] · [[Terminal-and-Run]]
- **Ayrıntı notları:** [[terminal-sekmeler-ve-gecmis]]
- **Denetleyen testler:** `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `terminal-wrap-split.test.cjs`
- **İzlediği kod:** `src/i18n/uiTextOpenItems.ts`, `electron/terminal/`, `src/components/Terminal.tsx`, `src/services/ptyBus.ts`, `src/services/terminalBridge.ts`, `src/services/terminalMenu.ts`, `src/services/terminalText.ts`, `src/components/PtyView.tsx`, `src/components/TerminalSearchBar.tsx`, `src/services/terminalSearch.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[git-github]] (test ×1) · [[i18n]] (kod ×1)
- **İlgili kararlar (tahmini):** [[DECISIONS#23.12.2026 — Açık işlerin kapatılması gerçek Electron senaryosu (newui), kapsam her arama kipinde, eklenti kod-değişim algısı, terminal bölme|23.12.2026 — Açık işlerin kapatılması: gerçek Electron …]] · [[DECISIONS#23.12.2026 — Git/terminal dal karşılaştırma, commit türü/şablonu, terminalde arama (veri cihazdan çıkmaz)|23.12.2026 — Git/terminal: dal karşılaştırma, commit tü…]] · [[karar-2026-12#18.12.2026 — Panel yerleşim servisi; denetim bulguları|18.12.2026 — Panel yerleşim servisi; denetim bulguları]] · [[karar-2026-12#17.12.2026 — .http istemcisi ve Mermaid; App.tsx bölmesi 2. dilim|17.12.2026 — .http istemcisi ve Mermaid; App.tsx bölmes…]] · [[karar-2026-12#09.12.2026 — Bağlayıcılar = mevcut MCP istemcisi; plugin = Claude uyumlu klasör|09.12.2026 — Bağlayıcılar = mevcut MCP istemcisi; plugi…]]

- **Denetleyen testler:** `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `workflow-tools.test.cjs`
- **İzlediği kod:** `electron/terminal/`, `src/components/Terminal.tsx`, `src/services/ptyBus.ts`, `src/services/terminalBridge.ts`, `src/services/terminalMenu.ts`, `src/services/terminalText.ts`, `src/components/PtyView.tsx`, `src/components/TerminalSearchBar.tsx`, `src/services/terminalSearch.ts`, `src/services/terminalExport.ts`, `src/i18n/uiTextWorkflow.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[editor-tools]] (kod ×1, test ×1) · [[explorer]] (kod ×1, test ×1) · [[git-github]] (test ×1) · [[i18n]] (kod ×1)
- **İlgili kararlar (tahmini):** [[DECISIONS#23.12.2026 — Editör/gezgin/terminal ikinci tur diskle karşılaştır, yalnız değişen dosyalar, terminal çıktısını kaydet (yeni bağımlılık/IPC/ayar yok, veri cihazdan çıkmaz)|23.12.2026 — Editör/gezgin/terminal ikinci tur: diskle …]] · [[DECISIONS#23.12.2026 — Git/terminal dal karşılaştırma, commit türü/şablonu, terminalde arama (veri cihazdan çıkmaz)|23.12.2026 — Git/terminal: dal karşılaştırma, commit tü…]] · [[karar-2026-12#18.12.2026 — Panel yerleşim servisi; denetim bulguları|18.12.2026 — Panel yerleşim servisi; denetim bulguları]] · [[karar-2026-12#17.12.2026 — .http istemcisi ve Mermaid; App.tsx bölmesi 2. dilim|17.12.2026 — .http istemcisi ve Mermaid; App.tsx bölmes…]] · [[karar-2026-12#09.12.2026 — Bağlayıcılar = mevcut MCP istemcisi; plugin = Claude uyumlu klasör|09.12.2026 — Bağlayıcılar = mevcut MCP istemcisi; plugi…]]
- **Son sürümler (tahmini):** [[v1.28.0]] · [[v1.22.0]] · [[v1.21.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

**Bkz:** [[devcontainer]] (kapsayıcıda terminal açma).
