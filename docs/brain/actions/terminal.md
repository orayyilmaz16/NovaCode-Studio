---
action: terminal
purpose: Entegre terminal: gerçek PTY (xterm.js) ve klasik boru terminali, çoklu oturum, panel davranışı
reads: [CLAUDE, PROJECT, security-kvkk, i18n, settings]
writes: [CHANGELOG, DECISIONS, testing]
watches: [electron/ai/ai-shell.cjs, src/services/terminalNl.ts, src/services/castPlayer.ts, src/components/CastView.tsx, src/services/terminalRecord.ts, src/i18n/uiTextTerm.ts, electron/terminal/, src/components/Terminal.tsx, src/services/ptyBus.ts, src/services/terminalBridge.ts, src/services/terminalMenu.ts, src/services/terminalText.ts, src/components/PtyView.tsx, src/components/TerminalSearchBar.tsx, src/services/terminalSearch.ts, src/services/terminalExport.ts, src/i18n/uiTextWorkflow.ts, src/services/terminalBuffer.ts, src/services/terminalLinks.ts, src/services/terminalLayout.ts, src/components/TerminalDividers.tsx, src/i18n/uiTextTerm.ts, src/services/terminalOsc.ts, src/services/terminalHtml.ts, src/services/terminalHtmlClip.ts, src/services/terminalAsk.ts, src/services/terminalBlockOps.ts, src/components/TerminalAskDialog.tsx, src/i18n/uiTextShellInt.ts]
enforcedBy: [scripts/tests/terminal-nl.test.cjs, scripts/tests/terminal-errors.test.cjs, scripts/tests/cast-player.test.cjs, scripts/tests/terminal-record.test.cjs, scripts/tests/block-rerun.test.cjs, scripts/tests/port-preview.test.cjs, scripts/tests/term.test.cjs, scripts/tests/terminal-menu.test.cjs, scripts/tests/pty.test.cjs, scripts/tests/ports.test.cjs, scripts/tests/commit-type.test.cjs, scripts/tests/terminal-wrap-split.test.cjs, scripts/tests/workflow-tools.test.cjs, scripts/tests/terminal-blocks.test.cjs, scripts/tests/terminal-layout.test.cjs, scripts/tests/terminal-osc.test.cjs, scripts/tests/shell-integration.test.cjs]
triggers: ["terminal", "powershell", "cmd", "istem", "ansi", "panel"]
type: aksiyon
---
# Aksiyon: Terminal

> **Ayrıntı notları:** [[terminal-sekmeler-ve-gecmis]] (Test sekmesi, başlatma hatası, sekme çubuğu, bağlantı noktaları, Agent Window menüsü) · [[terminal-kabuk-entegrasyonu]] (24.12.2026: OSC 133, hatayı yapay zekâya sor, renkli HTML kopyası, bölme düzeni saklama, Alt+Ok). Kural ve doğrulama bu notta kalır.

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

## Ayrıntılar taşındı (24.12.2026)
Panel davranışı, çıktıda arama, yan yana bölme, çıktıyı dosyaya kaydet. Mimari, PTY ve kurallar bu notta kalır. Ayrıntı: [[terminal-turlar]].

## Çalışma klasörü işareti
Her komuttan sonra kabuğa `@@NOVA_CWD@@<yol>` yazdırılır; `makeCwdFilter` bu satırları ayıklayıp `term:cwd` gönderir (istemdeki yol buradan). CMD için `prompt $E[0m` ile kendi istemi görünmez yapılır ve ilk işarete kadar açılış başlığı atılır.

## Kurallar
- **Klasik** terminal PTY değil, borudur: tam ekran programlar ve gerçek Ctrl+C yoktur; bunlar için PTY kullanılır.
- `id` yalnız `[a-z0-9-]{1,40}`; `\0` içeren veya 10000+ karakterlik girdi reddedilir.
- Renkler `var(--ansi-N)` değişkenleridir (koyu/açık tema); sabit hex yok.
- Yeni metin [[i18n]] ile 8 dilde; ayarlar [[settings]] şemasında (`terminal*`, `defaultShell`).

## Test
`npm test` → `scripts/tests/term.test.cjs`: süzgeç davranışı, kimlik/sınır reddi ve (Windows'ta) gerçek PowerShell + CMD turu. Arayüz için [[testing]] (gizli profil + DevTools).


> Denetim düzeltmeleri (17.11.2026: `cwd` sınırı, `RemoteSigned`, `term:ready`, `taskkill /T /F`, `cd` alıntılama, komut kuyruğu) [[terminal-sekmeler-ve-gecmis]] notuna taşındı.

> Çıktıda arama (Ctrl+F, `TerminalSearchBar`, `terminalSearch.ts`; 23.12.2026) ayrıntısı [[terminal-kabuk-entegrasyonu]] notunun sonuna taşındı.

## Bölme, arama, çıktı kaydı ve konumlar (23.12.2026)
Ayrıntı: [[terminal-bolme-cikti-konum]] (yan yana bölme, sarılmış satır araması, çıktıyı dosyaya kaydet, komut çıktısı, bölme düzeni, hücre bazlı konumlar).

## Kabuk entegrasyonu ve dördüncü tur (24.12.2026, ayrıntı: [[terminal-kabuk-entegrasyonu]])
- **Kural:** `terminalShellIntegration` (varsayılan KAPALI) açıkken yeni PTY oturumuna geçici betik enjekte edilir (PowerShell `-EncodedCommand`, bash `--rcfile`, zsh `ZDOTDIR`); **kullanıcı profil dosyalarına yazılmaz**; CMD/WSL/Nushell/SSH desteklenmez. `pty:start` yalnız `integration === true` kabul eder.
- **Kural:** "Hatayı yapay zekâya sor" yalnız çıkış kodu ≠ 0 blokta; **AÇIK ONAY penceresi** olmadan hiçbir şey gitmez; son 200 satır, klasör yolu eklenmez, sır taraması (`looksSensitive`) onay kutusu ister, yalnız Sohbet kipi.
- Bölme düzeni klasöre göre saklanır (yol özeti, düz yol yok); Alt+Ok komşu bölmeye geçer; boş istem/çok satırlı yapıştırma blok sezgisi düzeltildi; Agent Window terminaline komut bloğu menüsü ve renkli HTML kopyası eklendi.
- Kullanılmayan `oiSplit`/`oiSplitOn`/`oiPaneA`/`oiPaneB` silindi (24.12.2026); `uiTextOpenItems.ts` dağıtıldı: `oiUnsplit`/`oiSplitOff`/`oiSplitMax` → `uiTextTerm.ts`, `oiExtChanged` → `uiTextExtSandbox.ts` (hiçbir 8 dil metni kaybolmadı, i18n-split %40 eşiği gevşetilmedi).
- **Agent Window terminali "hatayı yapay zekâya sor"** (24.12.2026): `AgentTerminal.tsx` ana terminaldeki `TerminalAskDialog` (AÇIK ONAY, sır uyarısı + onay kutusu, alıcı yerel/bulut, son 200 satır) ile aynı akışı kullanır; kabuk entegrasyonu açıkken başarısız komutta başlıkta düğme çıkar (`onBlocks`), onaydan sonra metin `askAssistant(text, 'ask')` ile Agent Window sohbetine gider (yalnız Sohbet kipi). Onay yoksa hiçbir şey gitmez. Test: `terminal-osc.test.cjs`.

### Port → uygulama içi önizleme (24.12.2026)
Portlar panelinde her satırda **"Uygulama içi önizlemede aç"** düğmesi: `requestPreviewUrl(port)` → `nova:preview-url` olayı (adres her zaman `http://localhost:<port>`, geçersiz portta düz `localhost`); App yalnız `^http://localhost(:\d{1,5})?$` desenini kabul eder, sağ paneli önizlemeye alır ve `Preview` isteği yine `safeLocalUrl` ile doğrular (çift savunma, dış adres açılmaz). Tarayıcıda açma düğmesi yerinde. Veri cihazdan çıkmaz. Test: `port-preview.test.cjs`.

### Komut bloğunu yeniden çalıştır (24.12.2026)
Komut bloğu menüsüne (Terminal paneli ve Ajanlar penceresi) **"Son komutu / görünümdeki komutu yeniden çalıştır"** eklendi: `PtyHandle.getCommandText` bloğun komut satırını (istem hariç) işaretçilerden okur, `rerunBlock` kabuğa `komut + Enter` yazar. Güvenlik: yalnız **tek satır**, en çok 4000 karakter; CR/LF/NUL içeren ya da boş komut gönderilmez (uyarı); kullanıcı menüden açıkça seçer, komut hiçbir yere gönderilmez/saklanmaz. Terminal çalışmıyorsa/klasik boru ise pasif. Test: `block-rerun.test.cjs`. (Kopyala/HTML/kaydet önceden vardı.)

### Oturum kaydı (25.12.2026)
Blok menüsü **"Oturum kaydını başlat / durdur ve kaydet (.cast)"** (Terminal paneli ve Ajanlar penceresi). Biçim asciicast v2 (açık; asciinema oynatıcısıyla oynar). **Yalnız çıktı** kaydedilir (yazılan tuşlar değil), bellekte; en çok 5 MB / 100.000 olay (dolunca durur, kaydedilen kısım saklanır). Durdurunca satır bazlı gruplanıp tüm metin `maskSecrets` ile maskelenir (iki parçaya bölünmüş ve çok satırlı özel anahtar blokları dahil) ve dosya yalnız kullanıcının seçtiği yere yazılır. KVKK: kayıt başlamadan veri toplanmaz; cihazdan çıkmaz; saklama = kullanıcının dosyası. Uygulama içi yeniden oynatıcı yok (açık biçim harici oynatıcıda oynar). Test: `terminal-record.test.cjs`.

### Uygulama içi kayıt oynatıcısı (25.12.2026)
`.cast` (asciicast v2) dosyası artık editörde oynatıcıyla açılır (`CastView`, xterm): oynat/duraklat, başa sar, çubukla sarma, 1x/2x/4x hız, iki olay arası bekleme 2 sn ile kısaltılır. `parseCast` yalnız çıktı ("o") olaylarını alır; en çok 100.000 olay, 6 MB, boyut 500x200; bozuk satırlar atlanıp sayılır. Salt okunur (`disableStdin`), çıktı yalnız ekrana yazılır (HTML basılmaz, komut çalışmaz). Dosya yerelde okunur. Metin olarak düzenlemek için dosya başka editörle açılır. Test: `cast-player.test.cjs`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[security-kvkk]] · [[i18n]] · [[settings]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[testing]]
- **Kullanıcı belgesi:** [[Terminal-ve-Calistirma]] · [[Terminal-and-Run]]
- **Ayrıntı notları:** [[terminal-bolme-cikti-konum]] · [[terminal-kabuk-entegrasyonu]] · [[terminal-sekmeler-ve-gecmis]] · [[terminal-turlar]]
- **Denetleyen testler:** `terminal-nl.test.cjs`, `terminal-errors.test.cjs`, `cast-player.test.cjs`, `terminal-record.test.cjs`, `block-rerun.test.cjs`, `port-preview.test.cjs`, `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `terminal-wrap-split.test.cjs`, `workflow-tools.test.cjs`, `terminal-blocks.test.cjs`, `terminal-layout.test.cjs`, `terminal-osc.test.cjs`, `shell-integration.test.cjs`
- **İzlediği kod:** `electron/ai/ai-shell.cjs`, `src/services/terminalNl.ts`, `src/services/castPlayer.ts`, `src/components/CastView.tsx`, `src/services/terminalRecord.ts`, `src/i18n/uiTextTerm.ts`, `electron/terminal/`, `src/components/Terminal.tsx`, `src/services/ptyBus.ts`, `src/services/terminalBridge.ts`, `src/services/terminalMenu.ts`, `src/services/terminalText.ts`, `src/components/PtyView.tsx`, `src/components/TerminalSearchBar.tsx`, `src/services/terminalSearch.ts`, `src/services/terminalExport.ts`, `src/i18n/uiTextWorkflow.ts`, `src/services/terminalBuffer.ts`, `src/services/terminalLinks.ts`, `src/services/terminalLayout.ts`, `src/components/TerminalDividers.tsx`, `src/i18n/uiTextTerm.ts`, `src/services/terminalOsc.ts`, `src/services/terminalHtml.ts`, `src/services/terminalHtmlClip.ts`, `src/services/terminalAsk.ts`, `src/services/terminalBlockOps.ts`, `src/components/TerminalAskDialog.tsx`, `src/i18n/uiTextShellInt.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[i18n]] (kod ×4) · [[editor-tools]] (kod ×1, test ×1) · [[explorer]] (kod ×1, test ×1) · [[git-github]] (test ×1)
- **Açık işler:** [[20261225-133710-is-yuku-7-dilim-10-a7fe|25.12.2026 · is-yuku-7-dilim-10]]: gerçek Ollama ile elle deneme yapılmadı (sahte fetch testli). · [[20261225-131004-is-yuku-7-dilim-9-e76e|25.12.2026 · is-yuku-7-dilim-9]]: uzun çıktıyı yapay zekâya özetletme mevcut onaylı akışta. · [[20261225-061058-ozellik-dilim-14-kayit-55fd|25.12.2026 · ozellik-dilim-14-kayit]]: uygulama içi oynatıcı yok (harici asciinema oynatıcısı).
- **İlgili kararlar (tahmini):** [[DECISIONS#24.12.2026 — Terminal dördüncü tur isteğe bağlı kabuk entegrasyonu (OSC 133), başarısız komutu yapay zekâya sorma (açık onaylı), bölme düzeni saklama, renkli HTML kopyası|24.12.2026 — Terminal dördüncü tur: isteğe bağlı kabuk …]] · [[DECISIONS#23.12.2026 — Terminal üçüncü tur tek komutun çıktısı (kopyala/kaydet, ana süreçte kayıt penceresi), 2-4 terminalli bölme (yan yana/alt alta, sürüklenen ayırıcı), hücre bazlı konumlar|23.12.2026 — Terminal üçüncü tur: tek komutun çıktısı (…]] · [[DECISIONS#23.12.2026 — Açık işlerin kapatılması gerçek Electron senaryosu (newui), kapsam her arama kipinde, eklenti kod-değişim algısı, terminal bölme|23.12.2026 — Açık işlerin kapatılması: gerçek Electron …]] · [[DECISIONS#23.12.2026 — Editör/gezgin/terminal ikinci tur diskle karşılaştır, yalnız değişen dosyalar, terminal çıktısını kaydet (yeni bağımlılık/IPC/ayar yok, veri cihazdan çıkmaz)|23.12.2026 — Editör/gezgin/terminal ikinci tur: diskle …]] · [[DECISIONS#23.12.2026 — Git/terminal dal karşılaştırma, commit türü/şablonu, terminalde arama (veri cihazdan çıkmaz)|23.12.2026 — Git/terminal: dal karşılaştırma, commit tü…]]
- **Son sürümler (tahmini):** [[v1.39.0]] · [[v1.28.0]] · [[v1.22.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

**Bkz:** [[devcontainer]] (kapsayıcıda terminal açma).
