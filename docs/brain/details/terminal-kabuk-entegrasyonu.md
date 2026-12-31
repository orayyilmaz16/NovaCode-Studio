---
type: ayrinti
parent: terminal
purpose: Kabuk entegrasyonu (OSC 133), hatayı yapay zekâya sor, renkli HTML kopyası, bölme düzeni saklama, Alt+Ok, Enter sezgisi düzeltmeleri (24.12.2026)
status: güncel
---
# Terminal: kabuk entegrasyonu, hatayı yapay zekâya sor, renkli kopya (24.12.2026)

> Üst aksiyon: [[actions/terminal|terminal]] (kurallar, güvenlik sınırları ve doğrulama orada). Bu not dördüncü turun ayrıntısıdır.

## 1. Kabuk entegrasyonu (OSC 133) — ayar `terminalShellIntegration`, varsayılan KAPALI
- **Ne yapar:** yeni bir **gerçek terminal (PTY)** oturumu açılırken kabuğa geçici bir başlangıç betiği verir; kabuk her istemde `OSC 133;A` (istem başı), `B` (komut başı), `C` (çıktı başı, bash/zsh) ve `D;<çıkış kodu>` (komut bitti) kaçış dizilerini basar. Komut sınırı ve çıkış kodu böylece kabuktan gelir.
- **Profil dosyalarına YAZILMAZ** (`~/.bashrc`, `~/.zshrc`, `$PROFILE` ...). Değişen tek şey o oturumun başlatma argümanı/ortamıdır (`electron/terminal/shell-integration.cjs`):
  - **PowerShell (pwsh / Windows PowerShell):** `-NoExit -EncodedCommand <betik>`; dosya yok, yürütme ilkesine takılmaz, profil yine yüklenir (özel `prompt` — oh-my-posh vb. — sarılır). `prompt` işlevi sarılır; çıkış kodu `$?` ve `$LASTEXITCODE`'dan, eski bir yerel komuttan kalan kod sonradan başarısız olan cmdlet'e yazılmayacak biçimde (`Get-Command` ile `Application` denetimi) hesaplanır. Boş Enter `D` üretmez.
  - **bash (Git Bash, MSYS2, Linux/macOS):** `--rcfile <uygulama verisi>/shell-integration/bash-init.bash -i`; betik önce kullanıcının profilini/rc dosyasını okur (oturum açma kabuğu `NOVA_LOGIN` ile taklit edilir), sonra `PROMPT_COMMAND` (dizi/metin) ve `PS0` kancalarını ekler. Boş Enter `C`/`D` üretmez (`__nova_ran` bayrağı).
  - **zsh:** `ZDOTDIR` geçici klasöre alınır; oradaki `.zshenv/.zprofile/.zshrc` kullanıcının dosyalarını okur, `ZDOTDIR` ve `HISTFILE` kullanıcıya geri verilir, `precmd`/`preexec` kancaları eklenir.
  - **Desteklenmez (oturum olduğu gibi açılır, `integrated: false`):** CMD, WSL, Nushell, Cygwin, SSH, fish ve tanınmayan kabuklar.
- **Yazılan dosyalar** (yalnız bash/zsh): uygulama verisi klasöründe `shell-integration/` (kullanıcı başına, 0700; simge bağı reddedilir; içerik değişmedikçe yeniden yazılmaz). İçerik sabit metindir, kullanıcı verisi içermez. Renderer yol/komut veremez: `pty:start` yalnız `integration === true` (katı boolean) kabul eder.
- **Renderer:** `PtyView` `integration` açıkken `parser.registerOscHandler(133)` ile `ShellBlockTracker`'ı (`services/terminalOsc.ts`) besler. Etkinse blok sınırı/çıkış kodu kabuktan gelir; **başarısız blok** satır solunda ince çizgiyle (`.term-fail-mark`, mevcut `--ansi-1`, yeni renk yok) işaretlenir ve ekran okuyucuya duyurulur; `Ctrl+↑/↓` ("önceki/sonraki komut") kabuğun işaretlerini kullanır. PowerShell `C` göndermediği için çıktı başlangıcı Enter anından bulunur (yedek sezgi tracker içinde). OSC gelmezse eski Enter-tabanlı sezgi aynen çalışır.
- **KVKK:** veri = yalnız bellekteki işaretçi satırları ve çıkış kodu; amaç = komut bloğu işaretleme; hukuki sebep = kullanıcının ayarı açması; saklama yok (diske/loga yazılmaz), 3. parti ve yurt dışı aktarım yok. OSC 133 dizileri yalnız ayar açık oturumda yorumlanır; çıktıdaki sahte dizi yalnız yerel arayüz işaretini etkiler.
- **Sınırlar:** ayar yalnız bundan sonra açılan oturumları etkiler; kabuğun kendi iç içe oturumları (ssh, su, docker) kendi istemini basmazsa işaretsiz kalır; PowerShell'de `Get-History`'ye girmeyen komutlar (ayrıştırma hatası) blok açmaz; bash'te başka bir araç `PS0`/`PROMPT_COMMAND` ile çakışıyorsa betik sonuna eklenir ama sıralamayı garanti edemez. Gerçek zsh/macOS/Linux'ta **denenmedi** (geliştirme Windows'ta; betikler metin olarak denetlendi, Git Bash ve PowerShell gerçek PTY'de denendi).

## 2. Başarısız komutun çıktısını yapay zekâya sor
- **Düğme** (`data-term-ask-ai`) alt başlık satırında yalnız son bitmiş komutun çıkış kodu **≠ 0** iken görünür (entegrasyon yoksa çıkış kodu bilinmediği için hiç görünmez).
- **Gönderimden önce AÇIK ONAY penceresi** (`TerminalAskDialog.tsx`, `role=dialog`, `aria-modal`, Esc = vazgeç, başlangıç odağı "Vazgeç"): gidecek metnin **tamamı** önizlenir, alıcı yazılır (yerel Ollama + model adı; model `:cloud` / `-cloud` ile bitiyorsa "internet üzerinden bulut hizmetine gider" uyarısı), çıktı kısaltıldıysa belirtilir. `looksSensitive` olası parola/anahtar bulursa uyarı çıkar ve **Gönder, "önizlemeyi gözden geçirdim" kutusu işaretlenene kadar kapalıdır**. Vazgeçince/Esc'te hiçbir şey gönderilmez (test: `askAssistant` yalnız `sendAsk` içinde çağrılır).
- **Ne gider** (`services/terminalAsk.ts`): yerelleştirilmiş giriş cümlesi (çıkış kodu, kabuk adı), komut satırı (istem metni ve klasör yolu olmadan; B sütunundan), çıktının **son 200 satırı** (satır ≤ 500 karakter, toplam ≤ 12.000 karakter, sondan korunur). Çalışma klasörü yolu, kullanıcı adı, ortam bilgisi eklenmez. Gönderim yalnız **Sohbet kipinde** (`askAssistant(text, 'ask')`: araç/dosya erişimi yok).
- **KVKK:** veri = komut satırı + çıktı son satırları (parola/anahtar/yol içerebilir); amaç = hatayı açıklatmak; hukuki sebep = kullanıcının açık onayı; saklama = uygulama saklamaz (sohbet geçmişi AI aksiyonundaki mevcut yerel kurallara tabidir); alıcı = yerel Ollama (bu bilgisayar), bulut modeli seçilmişse internet üzerinden Ollama bulutu (yurt dışı aktarım olabilir: pencere bunu söyler).

## 3. Bölme düzenini klasöre göre sakla + Alt+Ok
- `terminalLayout.ts`: `folderKey` (FNV-1a özeti; **yol düz metin saklanmaz**), `rememberFolder`/`folderLayout` (yön, sayı, boyut kesirleri; en çok 40 klasör, en eskisi atılır), `localStorage` `nova.termLayouts.v1`. Kullanıcı bölünce/yön değiştirince/boyutlandırınca/bölmeyi kaldırınca yazılır; panel ilk açıldığında klasörün saklı düzeni varsa ilk terminalin yanına eksik terminaller açılıp düzen kurulur (`restoreSplit`; geri yükleme sırasında yazma yapılmaz; ekran okuyucuya duyurulur). Yalnız gerçek terminal kipinde.
- **Alt+Ok** (`neighborPane`): yan yana düzende ←/→, alt alta düzende ↑/↓ komşu bölmeye geçer, odak xterm'e taşınır, bölme adı duyurulur; RTL'de yön ters; komşu yoksa (uç, ters eksen) tuş kabuğa gider (kabuğun Alt+Ok kullanımı bozulmaz).

## 4. Komut işaretçisi hataları (Enter-tabanlı yedek sezgi)
- **Boş istem / Ctrl+C sonrası:** yazı ya da geri çağırma (↑, Tab, Ctrl+R) olmadan Enter, imleç satırı boş bir istem gibi bitiyorsa (`shouldMarkEnter`) blok açmaz.
- **Çok satırlı komut:** her blok artık iki işaretçi taşır (komutun ilk ve son satırı); ilk satır devam istemleriyle (`>> `, `> `, `... `, `More? `) yukarı çıkılarak bulunur (`commandStartRow`, en çok 100 satır, önceki komut satırında durur); çıktı son satırdan sonra başlar. Böylece yapıştırılan komutun devam satırları önceki komutun çıktısına ya da kendi çıktısına karışmaz. Sonraki komut satırının başı olan boş istem satırları blok çıktısından atılır (`trimBlockTail`).
- **Sınır (belgelenen):** kabuk entegrasyonu kapalıyken de bunlar sezgidir: özel devam istemi, `> ` ile başlayan çıktı satırı üstüne tırmanma, parantezli olmayan çok komutlu yapıştırma (tek blok sayılır) hâlâ yanılabilir; kesin sonuç için kabuk entegrasyonunu aç.

## 5. Agent Window terminali
`AgentTerminal.tsx` "…" menüsüne, `terminalMenu.ts` `buildBlockMenu` modelinden 6 satır eklendi: son/görünümdeki komutun çıktısını **kopyala**, **renkli HTML kopyala**, **dosyaya kaydet** (ayırıcılarla). İşlemler Terminal paneliyle ortak `services/terminalBlockOps.ts`'ten gelir. Kabuk entegrasyonu ayarı Agent Window oturumlarına da iletilir (`useAgentTerminals(..., integration)`). "Hatayı yapay zekâya sor" yalnız ana penceredeki Terminal panelindedir (Agent Window'un kendi sohbet akışı vardır; bu turda eklenmedi).

## 6. Komut bloğunu ANSI renkli HTML olarak kopyala
`PtyHandle.getCommandHtml(which)`: bloğun hücreleri xterm'den renk/kalın/italik/altı çizili/soluk/ters/üstü çizili özellikleriyle okunur (`services/terminalHtml.ts`: palet 0-15 temadan `--ansi-N`, 16-231 küp, 232-255 gri, 24 bit RGB). Üretilen `<pre><span style>` dizgesinde metin kaçışlıdır, renkler yalnız `#rrggbb`; panoya yazmadan önce `dompurify` (`ALLOWED_TAGS: pre, span`, `ALLOWED_ATTR: style`) ile **bir kez daha** temizlenir (`terminalHtmlClip.ts`) ve `text/html` + `text/plain` birlikte yazılır; `ClipboardItem` yoksa düz metne düşülür. **Yalnız panoya** (dosya/ağ/log yok); sır uyarısı diğer kopyalarla aynıdır.

## Test
`terminal-osc.test.cjs` (gerçek `@xterm/xterm` tamponunda OSC işleyicisi, işaretçiler, blok metni; ayrıştırma; sezgiler; HTML; ask hazırlığı; düzen saklama), `shell-integration.test.cjs` (betik üretimi, profil dosyalarına dokunulmadığı, **gerçek PowerShell ve Git Bash PTY'sinde** A/B/C/D;kod), `terminal-menu` (blok menü modeli `terminal-osc` içinde). Gerçek Electron: `E2E_ONLY=termx` (`scripts/e2e-live.cjs`).

## Çıktıda arama (23.12.2026)
Gerçek terminalde (PTY) `Ctrl+F` (⌘+F) arama çubuğunu açar (`TerminalSearchBar.tsx`, `PtyView` içinde; kabuğa gitmez). Enter / Shift+Enter sonraki / önceki sonuç, Esc kapatır ve odağı terminale döndürür. Büyük/küçük harf ve düzenli ifade düğmeleri; geçersiz ifade `aria-invalid` + "Geçersiz ifade" (hata fırlatmaz); sayaç `role="status"` (`3/12`, en çok 2000 sonra `+`). Eşleştirme saf işlevdir (`services/terminalSearch.ts`): kaydırma tamponunun tüm satırları `translateToString` ile okunur, sonuç xterm seçimiyle gösterilir ve gerekirse ortalanarak kaydırılır; arama başlarken ekranda görünen satırdan sonraki ilk sonuca gider. Yeni bağımlılık yok (`@xterm/addon-search` eklenmedi). `PtyHandle.openSearch()` dışarıdan açmak içindir.
- **Sınırlar:** (sarma ve geniş karakter sınırları 23.12.2026 üçüncü turda kalktı, aşağıya bak); arama çubuğu açıkken gelen yeni çıktı için sonuçlar otomatik yenilenmez (Enter / yazı değişikliği yeniler). Klasik (boru) terminalde yok.
- **KVKK:** tampon yalnız bellekte okunur, hiçbir yere yazılmaz/gönderilmez.
- Test: `scripts/tests/commit-type.test.cjs` (terminalSearch bölümü: harf duyarlılığı, düz metin kaçışı, regex, geçersiz ifade, boş eşleşme döngüsü, sınır, sarmalı gezinme). Elle denenmedi (gerçek Electron): xterm seçim/kaydırma davranışı, `Ctrl+F` ile Gezgin `Ctrl+F` çakışması yok (yalnız terminal odaktayken).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[terminal]]
- **Kardeş notlar:** [[terminal-bolme-cikti-konum]] · [[terminal-sekmeler-ve-gecmis]] · [[terminal-turlar]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
