---
action: terminal
purpose: Entegre terminal: gerçek PTY (xterm.js) ve klasik boru terminali, çoklu oturum, panel davranışı
reads: [CLAUDE, PROJECT, security-kvkk, i18n, settings]
writes: [CHANGELOG, DECISIONS, testing]
watches: [src/i18n/uiTextOpenItems.ts, electron/terminal/, src/components/Terminal.tsx, src/services/ptyBus.ts, src/services/terminalBridge.ts, src/services/terminalMenu.ts, src/services/terminalText.ts, src/components/PtyView.tsx, src/components/TerminalSearchBar.tsx, src/services/terminalSearch.ts, src/services/terminalExport.ts, src/i18n/uiTextWorkflow.ts, src/services/terminalBuffer.ts, src/services/terminalLinks.ts, src/services/terminalLayout.ts, src/components/TerminalDividers.tsx, src/i18n/uiTextTerm.ts, src/services/terminalOsc.ts, src/services/terminalHtml.ts, src/services/terminalHtmlClip.ts, src/services/terminalAsk.ts, src/services/terminalBlockOps.ts, src/components/TerminalAskDialog.tsx, src/i18n/uiTextShellInt.ts]
enforcedBy: [scripts/tests/term.test.cjs, scripts/tests/terminal-menu.test.cjs, scripts/tests/pty.test.cjs, scripts/tests/ports.test.cjs, scripts/tests/commit-type.test.cjs, scripts/tests/terminal-wrap-split.test.cjs, scripts/tests/workflow-tools.test.cjs, scripts/tests/terminal-blocks.test.cjs, scripts/tests/terminal-layout.test.cjs, scripts/tests/terminal-osc.test.cjs, scripts/tests/shell-integration.test.cjs]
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

## Yan yana bölme ve sarılmış satır araması (23.12.2026)
- **Bölme:** başlıktaki "Terminali yan yana böl" düğmesi (`data-term-split`, yalnız gerçek PTY oturumunda) etkin oturumun kabuğuyla yeni bir PTY oturumu açar ve ikisini `[a, b]` çifti olarak yarı yarıya gösterir (`Terminal.tsx` `split`/`pair`; `PtyView` `pane='start'|'end'`, `shown`, `onFocusPane`). Odaklanan (tıklanan) terminal etkin oturum olur: başlık, temizle ve kapat ona uygular. Eşlerden biri kapanınca bölme kalkar; etkin oturum çiftte değilse tek görünüm gösterilir (çift korunur). Ekran okuyucuya `announce` ile bildirilir, her bölme `role=group` + ad taşır. Yeni durum, yeni IPC, yeni bağımlılık yok; veri cihazdan çıkmaz.
- **Sarılmış satır araması:** xterm sarılmış satırı birden çok tampon satırına böler (`isWrapped`). `terminalSearch.ts` `joinWrapped` sarılmış parçaları mantıksal satırda birleştirir (sondaki boşluk yalnız son parçadan kırpılır), `toBufferPos` bulunan ofseti tampon satır/sütununa çevirir; bu yüzden sarma sınırını kesen eşleşme de bulunur. Geniş (2 hücreli) karakter sınırı üçüncü turda kalktı (aşağıya bak).
- **Gerçek Electron:** `E2E_ONLY=newui` (ConPTY): 400 karakterlik satırda "9012" 39/39 bulundu, bölme iki eşit genişlikte, yazı yalnız odaktaki terminale gitti.
- Çıktıdaki `yol:satır` bağlantısı sınırı üçüncü turda kalktı (aşağıya bak).

## Çıktıyı dosyaya kaydet (23.12.2026, ikinci tur)
Terminal sekmesinde başlıkta **indir** düğmesi (temizle düğmesinin yanı): etkin oturumun çıktısı düz metin dosyası olarak dışa aktarılır (`<kabuk>-YYYY-AA-GG-SSDD.txt`). Gerçek terminalde xterm kaydırma tamponunun tamamı okunur (`PtyHandle.getText`; sarılmış satırlar tek satır, sondaki boş satırlar atılır), klasik terminalde çıktı ANSI kaçışlarından arındırılır. Saf işlevler `src/services/terminalExport.ts`; kaydetme `downloadText` (blob + `<a download>`, **yeni IPC yok**, Electron kaydetme penceresini açar). Boşsa dosya yazılmaz, `announce` ile "kaydedilecek çıktı yok" denir. **KVKK:** veri = terminal çıktısı (parola/anahtar içerebilir); amaç = kullanıcının kendi kaydı; yalnız kullanıcının seçtiği yere, isteğiyle yazılır, uygulama saklamaz/göndermez; paylaşmadan önce gözden geçirmesi kullanıcıya aittir. Sınır: bellekte tutulan tampon (xterm `scrollback`) kadar. Test: `workflow-tools.test.cjs`. Elle denenmedi (gerçek Electron): kaydetme penceresinin açılması ve varsayılan konum.

## Komut çıktısı, bölme düzeni ve hücre bazlı konumlar (23.12.2026, üçüncü tur)
**1. Tek komutun çıktısını kopyala / kaydet.** Terminal başlığında **Komut çıktısı** düğmesi (`data-term-block`, pano simgesi) 4 öğeli menü açar: son komutun / görünümdeki (Ctrl+↑/↓ ile gidilen) komutun çıktısını kopyala ya da dosyaya kaydet. Blok, `PtyView`'in Enter'da koyduğu komut işaretçilerinden (`registerMarker`) bulunur: `PtyHandle.getCommandOutput('last'|'view')` → `terminalBuffer.ts` `extractBlock` (komut satırı hariç; sondaki boş satırlar ve alttaki boş istem satırı atılır; işaretçi sarılmış komutun devam satırındaysa blok mantıksal satırın başından başlar). Klasik (boru) terminalde yoktur (menü pasif, ipucu "tüm çıktıyı indir düğmesiyle kaydedebilirsin" der). Boş çıktı / işaretçi yok için kısa not gösterilir. **Kaydetme ana süreçte:** yeni IPC `pty:saveText` (`electron/terminal/pty.cjs`, preload `pty.saveText`): metin ≤16 MB, NUL yok, tür denetimi; önerilen ad `safeSaveName` ile taban ad + `[A-Za-z0-9._-]` + `.txt/.log`; **kayıt penceresini ana süreç açar**, dosya yalnız kullanıcının seçtiği yola yazılır, iptal/hata ayrı sonuç döner (`invalid|cancelled|write`). Mevcut "tüm çıktıyı kaydet" (`saveActive`) de artık aynı köprüyü kullanır (`saveTextFile`; tarayıcı sürümünde indirmeye düşer); böylece renderer dosya yazmaz. **Sır uyarısı:** kopyalanan/kaydedilen metin `looksSensitive` ile taranır (özel anahtar başlığı, GitHub/`sk-`/AWS/Slack önekleri, JWT, Bearer, `parola=…` atamaları; sezgisel, engellemez); eşleşirse başlıkta ve ekran okuyucuya "parola/anahtar olabilir, paylaşmadan önce gözden geçir" notu çıkar. **KVKK:** veri = terminal çıktısı (sır içerebilir); amaç = kullanıcının kendi kaydı/panosu; hukuki sebep = kullanıcının açık eylemi; saklama yok (bellekte, uygulama dosyaya/loga yazmaz), 3. parti ve yurt dışı aktarım yok. Panoya yazma ve dosya paylaşma kullanıcının sorumluluğundadır (uyarı bunun için).

**2. Bölme düzeni (yan yana / alt alta, 2-4 terminal, ayırıcı).** Eski "iki terminal" çifti (`split: [a,b]`) yerine `PaneLayout { dir: 'row'|'col', ids[2..4], sizes[] }` (saf mantık `src/services/terminalLayout.ts`: `addPane`, `removePane`, `resizeAt`, `paneRects`, `dividers`, `setDir`, `equalize`). Başlıktaki **Terminali böl** düğmesi menü açar (`data-term-split`): düzen yokken "Yan yana böl / Alt alta böl"; varken "Bölmeye terminal ekle (en çok 4), Yönü değiştir, Boyutları eşitle, Bölmeyi kaldır". Tek yön vardır (hepsi bir satırda ya da bir sütunda); ızgara (iki boyutlu) bölme yoktur. `PtyView` artık `rect` (yüzde) alır ve `insetInlineStart` ile konumlanır (RTL'de ilk bölme sağda); her bölme `role=group` + "Terminal bölmesi n/toplam". Ayırıcı bileşeni `TerminalDividers.tsx`: `role=separator`, `aria-orientation`, `aria-valuenow/min/max`, odaklanabilir; **fareyle sürükle** (işaretçi yakalama), **ok tuşları** (RTL'de yatay yön ters, Shift = 5× adım), çift tık / Enter eşitler. **xterm maliyeti:** sürüklerken yalnız ayırıcı çizgisi kayar (önizleme `resizeAt` ile aynı sınırlardan geçer), bölmeler bırakınca BİR KEZ yeniden boyutlanır (yeniden akış + PTY resize tek sefer); klavye adımı başına bir yeniden boyutlandırma. En küçük pay %15 (xterm en az ~10 sütun). **Boyut saklama:** yön + bölme sayısı başına kesirler `localStorage` `nova.termSplit.v1` (yalnız sayılar, kişisel veri yok, ağa gitmez; bozuk kayıt yok sayılır, depolama kapalıysa oturumluk). Yeni bölme saklı boyutla açılır. Yeni geçiş/animasyon/gölge/renk yok (ayırıcı hover/odak/sürüklemede tek vurgu rengi, `--dur-fast`). Eski `oiSplit`, `oiSplitOn`, `oiPaneA`, `oiPaneB` anahtarları artık kullanılmaz (i18n-split %40 eşiği yüzünden `uiTextOpenItems.ts`'ten silinmedi); yeni metinler `src/i18n/uiTextTerm.ts`.

**3. Sarılmış satırlarda bağlantılar, geniş karakterlerde hücre bazlı konum.** Bağlantılar (`provideLinks`) artık satırın **mantıksal satırı** üzerinde aranır (`terminalBuffer.logicalAt` + `terminalLinks.findLinks`): terminal genişliğinde bölünen `yol:satır` ya da adres tek bağlantıdır, aralık birden çok satıra yayılır; adresin içindeki `x.js:3` ayrıca dosya bağlantısı sayılmaz. Geniş (2 hücreli: CJK, emoji), birleşik ve vekil çift karakterli satırlar `getCell` ile **hücre hücre** okunur (`readRows`; yalnız U+0300 ve sonrasını içeren satırlar yavaş yola girer, ASCII satırlar hızlı yolda kalır): her UTF-16 birimi için başladığı sütun (`cols`) ve hücre genişliği (`cw`) tutulur. Bağlantı aralığı, arama sonucu seçimi (`toBufferSpan`: başlangıç satırı/sütunu + **hücre** uzunluğu) ve komut bloğu bu haritayı kullanır. Satır sonuna sığmayan geniş karakterde xterm'in bıraktığı **doldurma hücresi** (boş, genişlik 1) metne girmez (araya sahte boşluk karışmaz); sarılmış satırlarda seçim uzunluğu `(son satır - ilk satır) × cols + sütun farkı` ile hesaplanır. Dışa aktarma (`getText` → `bufferText`) aynı mantıksal satır yolunu kullanır. Yeni bağımlılık yok.

**Test:** `terminal-blocks.test.cjs` (sahte tampon + **gerçek `@xterm/xterm` tamponu**, DOM'suz: geniş+sarılmış+doldurma, hücre bazlı seçim aralığı, gerçek işaretçilerle blok, kaydırma tamponu; sır deseni; `pty:saveText` işleyicisi sahte `dialog` ile: doğrulama, iptal, uzantı ekleme, yazma hatası), `terminal-layout.test.cjs` (ekle/kaldır/sınır/boyut/saklama/ayırıcı bileşeni çizimi), `terminal-wrap-split.test.cjs` (bağlar), `i18n.test.cjs` + `i18n-split.test.cjs` (`uiTextTerm`). **Gerçek Electron'da denenmedi:** kayıt penceresi (`showSaveDialog`) ve pano izni, sürükleme/odak davranışı ve ayırıcıların xterm üstündeki fare olayları, RTL yerleşim, ConPTY'de gerçek geniş karakter çıktısı. xterm'in `select()` çağrısı DOM gerektirdiği için seçim aralığı tampon hücreleriyle doğrulandı, görsel vurgu denenmedi.
- **Sınırlar:** komut bloğu yalnız Enter ile işaretlenen komutlarda vardır (kabuk istemi/OSC 133 anlaşılmaz; yapıştırılan çok satırlı komut ya da `Ctrl+C` sonrası boş istem ayrı blok olabilir); son bloktaki istem satırı sezgiseldir (`>`, `$`, `#`, `%`, `❯`, `»` ile biten imleç satırı atılır); `Ctrl+L`/`clear` işaretçileri kaydırma tamponundan düşürür; bölme tek yönlüdür (2B ızgara yok).

## Kabuk entegrasyonu ve dördüncü tur (24.12.2026, ayrıntı: [[terminal-kabuk-entegrasyonu]])
- **Kural:** `terminalShellIntegration` (varsayılan KAPALI) açıkken yeni PTY oturumuna geçici betik enjekte edilir (PowerShell `-EncodedCommand`, bash `--rcfile`, zsh `ZDOTDIR`); **kullanıcı profil dosyalarına yazılmaz**; CMD/WSL/Nushell/SSH desteklenmez. `pty:start` yalnız `integration === true` kabul eder.
- **Kural:** "Hatayı yapay zekâya sor" yalnız çıkış kodu ≠ 0 blokta; **AÇIK ONAY penceresi** olmadan hiçbir şey gitmez; son 200 satır, klasör yolu eklenmez, sır taraması (`looksSensitive`) onay kutusu ister, yalnız Sohbet kipi.
- Bölme düzeni klasöre göre saklanır (yol özeti, düz yol yok); Alt+Ok komşu bölmeye geçer; boş istem/çok satırlı yapıştırma blok sezgisi düzeltildi; Agent Window terminaline komut bloğu menüsü ve renkli HTML kopyası eklendi.
- `oiSplit`/`oiSplitOn`/`oiPaneA`/`oiPaneB` kullanılmıyor ama silinmedi (silmek `uiTextOpenItems` i18n-split %40 eşiğini bozar).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[security-kvkk]] · [[i18n]] · [[settings]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[testing]]
- **Kullanıcı belgesi:** [[Terminal-ve-Calistirma]] · [[Terminal-and-Run]]
- **Ayrıntı notları:** [[terminal-sekmeler-ve-gecmis]] · [[terminal-turlar]]
- **Denetleyen testler:** `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `terminal-wrap-split.test.cjs`, `workflow-tools.test.cjs`, `terminal-blocks.test.cjs`, `terminal-layout.test.cjs`
- **İzlediği kod:** `src/i18n/uiTextOpenItems.ts`, `electron/terminal/`, `src/components/Terminal.tsx`, `src/services/ptyBus.ts`, `src/services/terminalBridge.ts`, `src/services/terminalMenu.ts`, `src/services/terminalText.ts`, `src/components/PtyView.tsx`, `src/components/TerminalSearchBar.tsx`, `src/services/terminalSearch.ts`, `src/services/terminalExport.ts`, `src/i18n/uiTextWorkflow.ts`, `src/services/terminalBuffer.ts`, `src/services/terminalLinks.ts`, `src/services/terminalLayout.ts`, `src/components/TerminalDividers.tsx`, `src/i18n/uiTextTerm.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[editor-tools]] (kod ×1, test ×1) · [[explorer]] (kod ×1, test ×1) · [[i18n]] (kod ×3) · [[git-github]] (test ×1)
- **Açık işler:** [[20261223-185828-terminal-ucuncu-tur-898f|23.12.2026 · terminal-ucuncu-tur]]: gerçek Electron'da denenmedi (kayıt penceresi, pano izni, sürükleme/RTL, ConPTY geniş kar…
- **İlgili kararlar (tahmini):** [[DECISIONS#23.12.2026 — Terminal üçüncü tur tek komutun çıktısı (kopyala/kaydet, ana süreçte kayıt penceresi), 2-4 terminalli bölme (yan yana/alt alta, sürüklenen ayırıcı), hücre bazlı konumlar|23.12.2026 — Terminal üçüncü tur: tek komutun çıktısı (…]] · [[DECISIONS#23.12.2026 — Açık işlerin kapatılması gerçek Electron senaryosu (newui), kapsam her arama kipinde, eklenti kod-değişim algısı, terminal bölme|23.12.2026 — Açık işlerin kapatılması: gerçek Electron …]] · [[DECISIONS#23.12.2026 — Editör/gezgin/terminal ikinci tur diskle karşılaştır, yalnız değişen dosyalar, terminal çıktısını kaydet (yeni bağımlılık/IPC/ayar yok, veri cihazdan çıkmaz)|23.12.2026 — Editör/gezgin/terminal ikinci tur: diskle …]] · [[DECISIONS#23.12.2026 — Git/terminal dal karşılaştırma, commit türü/şablonu, terminalde arama (veri cihazdan çıkmaz)|23.12.2026 — Git/terminal: dal karşılaştırma, commit tü…]] · [[karar-2026-12#18.12.2026 — Panel yerleşim servisi; denetim bulguları|18.12.2026 — Panel yerleşim servisi; denetim bulguları]]

- **Ayrıntı notları:** [[terminal-kabuk-entegrasyonu]] · [[terminal-sekmeler-ve-gecmis]]
- **Denetleyen testler:** `term.test.cjs`, `terminal-menu.test.cjs`, `pty.test.cjs`, `ports.test.cjs`, `commit-type.test.cjs`, `terminal-wrap-split.test.cjs`, `workflow-tools.test.cjs`, `terminal-blocks.test.cjs`, `terminal-layout.test.cjs`, `terminal-osc.test.cjs`, `shell-integration.test.cjs`
- **İzlediği kod:** `src/i18n/uiTextOpenItems.ts`, `electron/terminal/`, `src/components/Terminal.tsx`, `src/services/ptyBus.ts`, `src/services/terminalBridge.ts`, `src/services/terminalMenu.ts`, `src/services/terminalText.ts`, `src/components/PtyView.tsx`, `src/components/TerminalSearchBar.tsx`, `src/services/terminalSearch.ts`, `src/services/terminalExport.ts`, `src/i18n/uiTextWorkflow.ts`, `src/services/terminalBuffer.ts`, `src/services/terminalLinks.ts`, `src/services/terminalLayout.ts`, `src/components/TerminalDividers.tsx`, `src/i18n/uiTextTerm.ts`, `src/services/terminalOsc.ts`, `src/services/terminalHtml.ts`, `src/services/terminalHtmlClip.ts`, `src/services/terminalAsk.ts`, `src/services/terminalBlockOps.ts`, `src/components/TerminalAskDialog.tsx`, `src/i18n/uiTextShellInt.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[i18n]] (kod ×4) · [[editor-tools]] (kod ×1, test ×1) · [[explorer]] (kod ×1, test ×1) · [[git-github]] (test ×1)
- **Açık işler:** [[20261224-061709-terminal-dorduncu-tur-4873|24.12.2026 · terminal-dorduncu-tur]]: zsh/Linux/macOS gerçek denemesi; Agent Window'da hatayı yapay zekâya sor yok; oiSplit* an… · [[20261223-185828-terminal-ucuncu-tur-898f|23.12.2026 · terminal-ucuncu-tur]]: gerçek Electron'da denenmedi (kayıt penceresi, pano izni, sürükleme/RTL, ConPTY geniş kar…
- **İlgili kararlar (tahmini):** [[DECISIONS#24.12.2026 — Terminal dördüncü tur isteğe bağlı kabuk entegrasyonu (OSC 133), başarısız komutu yapay zekâya sorma (açık onaylı), bölme düzeni saklama, renkli HTML kopyası|24.12.2026 — Terminal dördüncü tur: isteğe bağlı kabuk …]] · [[DECISIONS#23.12.2026 — Terminal üçüncü tur tek komutun çıktısı (kopyala/kaydet, ana süreçte kayıt penceresi), 2-4 terminalli bölme (yan yana/alt alta, sürüklenen ayırıcı), hücre bazlı konumlar|23.12.2026 — Terminal üçüncü tur: tek komutun çıktısı (…]] · [[DECISIONS#23.12.2026 — Açık işlerin kapatılması gerçek Electron senaryosu (newui), kapsam her arama kipinde, eklenti kod-değişim algısı, terminal bölme|23.12.2026 — Açık işlerin kapatılması: gerçek Electron …]] · [[DECISIONS#23.12.2026 — Editör/gezgin/terminal ikinci tur diskle karşılaştır, yalnız değişen dosyalar, terminal çıktısını kaydet (yeni bağımlılık/IPC/ayar yok, veri cihazdan çıkmaz)|23.12.2026 — Editör/gezgin/terminal ikinci tur: diskle …]] · [[DECISIONS#23.12.2026 — Git/terminal dal karşılaştırma, commit türü/şablonu, terminalde arama (veri cihazdan çıkmaz)|23.12.2026 — Git/terminal: dal karşılaştırma, commit tü…]]
- **Son sürümler (tahmini):** [[v1.28.0]] · [[v1.22.0]] · [[v1.21.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

**Bkz:** [[devcontainer]] (kapsayıcıda terminal açma).
