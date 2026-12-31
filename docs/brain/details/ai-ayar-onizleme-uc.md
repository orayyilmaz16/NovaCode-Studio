---
type: ayrinti
parent: ai-assistant
purpose: AI/ayar/önizleme üçüncü tur: oturumlar arası arama, komut yöneticisi, çalışma alanı ayarı, Ollama yöneticisi, satır satır kabul, tema yuvaları, onay penceresi, dipnot ve tablo sıralama
status: güncel
---
# AI / ayar / önizleme: üçüncü tur ayrıntıları (24.12.2026)

> Üst aksiyon: [[actions/ai-assistant|ai-assistant]] (kurallar ve güvenlik sınırları orada). Ayarlar kuralları [[settings]], önizleme kuralları [[preview]] içinde. Bu not ayrıntı bölümleridir.

## 1. Sohbet aramasında satır içi sınırı aşan eşleşme
`chatSearch.findAcrossParts(parts, query)`: aynı blok (`p, li, pre, h1-h6, td, th, blockquote, div, tr, br` en yakın atası) içindeki metin düğümleri birleştirilip aranır; eşleşme **kalın / kod / bağlantı** sınırını aşabilir. Sonuç (parça, ofset) çiftidir, `ChatFind.tsx` bunu `Range`'e çevirip CSS Özel Vurgu ile boyar (yeni renk yok). Bloklar arası eşleşme yok (paragraf sonu/başı birleşmez).

## 2. Oturumlar arası arama
`chatSearch.searchSessions(sessions, query)` + `makeSnippet`: her oturum için ilk eşleşen ileti + toplam eşleşen ileti sayısı + alıntı (±36 karakter, satır sonları tek boşluk). Büyük/küçük harf ve Türkçe i/ı/İ farkı yok sayılır. `ChatSessions.tsx` listeyi bununla süzer, satırın altına alıntıyı **düz metin** olarak koyar; sonuca tıklayınca `onSelect(id, messageId)` → `AIAssistant` sohbeti açar ve `data-msg-id` ile iletiyi ortaya kaydırır (`stick` kapanır). Kapsam: o an görünen moddaki (Sor/Ajan) cihazda saklı sohbetler; ağa/ana sürece bir şey gitmez.

## 3. Şablon parametre tipleri
`{{ad:uzun}}` (çok satırlı, ≤ 4000 karakter), `{{ad:seç(a|b|c)}}` (2-20 seçenek, her biri ≤ 60, boş/yinelenen olamaz; ilk seçenek varsayılan; `long`/`select` İngilizce takma ad). Geçersiz liste düz varsayılan metin kalır (geriye uyum). Genişletmede seçim listesinde olmayan değer varsayılana döner. `parseParamSpec` tek kaynaktır (`promptLibrary.ts`); form `PromptParamForm.tsx`.

## 4. Komut yöneticisi (`.nova/commands`)
`command-file.cjs`: `listCommandFiles` (yalnız düz `.md`, sembolik bağ/dizin atlanır, ≤ 50, ≤ 8000 karakter; `editable` = yazıcı ad kuralına uyuyor mu) ve `deleteCommandFile` (güvenilen klasör, ad `[\w-]{1,37}`, hedef gerçek dosya, `.nova` ve `commands` gerçek klasör + kök içinde). IPC `ai:commandList`, `ai:commandDelete`. Düzenleme = mevcut yazıcı (`writeCommand`, `overwrite`, gizli değer reddi, atomik yazma) ve her zaman onaylı. UI: `FolderCommands.tsx` (PromptLibrary penceresinde), silme `ConfirmDialog` ile.

## 5. Çalışma alanı ayarı (`.nova/settings.json`)
`electron/workspace/workspace-settings.cjs`: yalnız güvenilen klasör; biçim ("settings-diff", ≤ 64 KB, ≤ 200 ilkel değer, anahtar `[A-Za-z][A-Za-z0-9_]{0,63}`) doğrulanır, atomik yazılır, sembolik bağ reddedilir. Şema doğrulaması ve süzgeç **renderer'da** (`workspaceSettings.ts` → `settingsDiff`): rıza/kimlik/sunucu/anahtar adları (`NEVER_PORTABLE`, `SECRET_ID`) **ve** komut çalıştıran ayarlar (`runCommand*`, `defaultShell`, `aiAllowCommands`, `aiAgentAutonomy`), AI talimat metinleri (istem enjeksiyonu), eklenti ve güncelleme ayarları (`WS_BLOCKED`) hem yazılmaz hem **uygulanmaz** (klonlanan depo dosyası saldırı yolu olmasın). Uygulama otomatik değil: Ayarlar > Hakkında > "Çalışma alanı ayarlarını uygula" onay ister, yalnız gerçekten değişecek ayarları `importJson`'a verir. IPC `ai:wsSettingsWrite/Read`.

## 6. Ollama model yöneticisi
`electron/ai/ollama-manager.cjs` (fabrika; `safeBase('ollama')` + `isLoopback`): liste (`/api/tags`), çek (`/api/pull`, NDJSON ilerleme, tek indirme, iptal), sil (`/api/delete`). Ad kuralı `[alan/]ad[:etiket]`, özel kayıt sunucusu adresi reddedilir. Çek/sil için ana süreç `confirmed === true` ister, arayüz `ConfirmDialog` ile sorar. İndirmeyi yerel Ollama yapar (internet kotası/disk); NovaCode içerik göndermez. UI `OllamaManager.tsx` (Ayarlar > Yapay zekâ); ilerleme `ai:ollamaPull` olayıyla (`onOllamaPull`).

## 7. Satır satır kabul/ret
`electron/ai/partial-edit.cjs`: eski ↔ yeni satırlar LCS ile ctx/del/add işlemlerine çevrilir, silme/ekleme öbekleri çiftlenir (sil, ekle, sil, ekle). Seçim = değişen işlemlerin sıra numarası (parçalar arası ortak). `ai-tools.cjs` `edit_lines` ve `replace_in_file` onayında `ops` + `total` gönderir; `ai:approve` yanıtı boolean **ya da** sıra numarası dizisi (IPC'de `cleanApproval`, en çok 2000, tamsayı). Seçilmeyen silme satırı dosyada kalır, seçilmeyen ekleme eklenmez; boş seçim = ret; hepsi seçili = tam onay; model sonuçta "yalnız n/m satır kabul edildi" notunu görür. > 1000 değişen satırda yalnız hepsi/hiçbiri. UI `ApprovalLines.tsx` (kartta "Satırları seç"), `partialApproval.sanitizeOps` gelen veriyi doğrular; `ops` (dosya içeriği) localStorage'a yazılmaz. Geri alma: dosya yazımı ajan düzenlemesiyle aynıdır, mevcut yerel geçmişten/git'ten geri dönülür (bu tur ayrı bir "geri al" düğmesi eklenmedi).

## 8. Özel tema yuvaları ve galeri
`palettes.ts`: 5 yuva (`custom`, `custom2`…`custom5`; yuva 1 eski `nova.theme.custom.v1` anahtarıyla), adlar `nova.theme.names.v1`. `setCustomPalette(seed, slot, name)` geçersiz yuva/temada `false` döner ve mevcut yuvaya dokunmaz. Şemada `colorTheme` seçenekleri yuvaları içerir; ayarlardaki palet kartları yalnız dolu yuvaları listeler. `ThemeGallery.tsx`: yuvaya uygula / geçerli temayı kaydet / sil (onaylı; etkin tema silinirse `auto`). `ThemeIo.tsx` içe aktarmayı ilk boş yuvaya yazar (dolu yuva için onay).

## 9. `window.confirm` yerine uygulama içi onay
`ConfirmDialog.tsx` + `useConfirm()`: `role="alertdialog"`, `aria-modal`, `useFocusTrap` (Esc = vazgeç, odak geri verilir), varsayılan odak "Vazgeç" (yıkıcı işlem Enter ile onaylanmaz), canlı bölge yok. Taşınan: Ayarlar sayfası, istem kitaplığı, şablon kaydet, düşünme menüsü, zaman çizelgesi. Başka alanların (git, terminal, gezgin, geliştirme konteyneri) `window.confirm` çağrıları o alanların ajanlarına bırakıldı.

## 10. Markdown dipnot ve tablo sıralama
`mdBlocks.extractFootnotes` (`[^ad]` başvuru + `[^ad]: metin` tanım, 4 boşluk girintili devam satırı; tanım satırları boşaltılır, satır numaraları/kaydırma eşlemesi korunur; ≤ 100, ilk tanım kazanır, kod çiti içi atlanır). `MdTable.tsx`: başlık düğmesi artan → azalan → sırasız; sayısal sütun sayısal (1.250,75 / 1,250.75 / %40 / 12 ₺), boş hücreler hep sonda, kararlı; yalnız ekranda, kaynak dosya değişmez; `aria-sort`. `mdExport` sıralama/dipnot düğmelerini atar, metni bırakır. **Matematik (KaTeX vb.) için yeni bağımlılık eklenmedi** (bilinçli; raporlandı).

## Doğrulama
`partial-edit`, `ollama-manager`, `workspace-settings`, `command-manager`, `chat-session-search`, `theme-slots`, `confirm-dialog`, `md-blocks`, `chat-find`, `prompt-library` testleri. Gerçek Electron'da denenmedi (izin yok): satır seçimi kartı, Ollama indirme akışı, dosya yazma, galeri.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[docs/brain/actions/ai-assistant|ai-assistant]]
- **Kardeş notlar:** [[ai-agent-modu]] · [[ai-agent-ozellestirme]] · [[ai-agent-window]] · [[ai-ajan-akis]] · [[ai-ajan-guvenligi]] · [[ai-assistant-mimari]] · [[ai-bagimlilik-taramasi]] · [[ai-baglam-anmalari]] · [[ai-baglam-kisaltma]] · [[ai-chat]] · [[ai-completion]] · [[ai-dikte-komutlar-baglam]] · [[ai-karar-tek-saglayici]] · [[ai-panel-duzeni-edit-lines]] · [[ai-sablonlar-ve-plan]] · [[ai-saglayici-ve-secici]] · [[ai-satir-ici-duzenleme]] · [[ai-sohbet-arama-sablon]] · [[ai-sohbet-ozellikleri]] · [[is-yuku-7-tur-sohbet-git-olcum]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Önerilen modeller ve bellek uygunluğu (G39)
Ollama yöneticisinde (Ollama çalışıyorsa) 'Önerilen modeller': qwen2.5-coder 0.5b/1.5b/3b/7b/14b/32b, tipik rol (tamamlama/sohbet/ajan) ve yaklaşık boyut. Uygunluk `fit()`: gereken ≈ boyut×1,3 + 1 GB; toplam bellek yetmiyorsa 'yetersiz', toplam yeter ama boş bellek yetmiyorsa 'sınırda'. Bellek `ai:systemMemory` ile (argümansız; yalnız toplam/boş GB iki sayı; `os.totalmem/freemem`), doğrulanır (`toMemory`). Kuruluysa 'kurulu' (`isInstalled`, `:latest` toleranslı), değilse 'Seç' **yalnız adı kutuya yazar**; indirme mevcut onaylı akıştan (`start` → onay penceresi) geçer, kendiliğinden indirme yok. Ollama kurulu/çalışıyor mu bilgisi mevcut 'Ollama çalışmıyor' uyarısıyla verilir. Boyutlar yaklaşıktır (4-bit etiketler). Açık: Ollama'yı kurma bağlantısı/sihirbaz yok; GPU belleği ayrı hesaplanmaz (yalnız sistem RAM); model listesi sabit (Qwen2.5-Coder ailesi). Test: `ollama-advice.test.cjs`.

## Yanıt karşılaştırma (G42)
Ollama yöneticisinde (≥2 kurulu model) 'Modelleri karşılaştır' (`ModelComparePanel`, `src/services/modelCompare.ts`): aynı soru A ve B modeline **sırayla** sorulur (`ai:explain` türü `compare`, istek başına `model`; ana süreçte tek açıklama isteği yenisiyle kesildiği için paralel değil), yanıtlar yan yana + satır benzerliği özeti (`lineDiff`, büyük/küçük harf ve boşluk duyarsız). Bir model düşerse diğer yanıt korunur. Veri: yalnız kullanıcının yazdığı soru (≤1500), ana süreçte `scrubSecrets`, yalnız loopback Ollama, saklanmaz; model yalnız kurulu+güvenli adsa kullanılır (`preferredModel`). Panel dosya/ayar yazmaz; 'seç ve devam et' = yanıtı kopyala. Açık: 'bu modeli varsayılan yap' düğmesi yok (ayar sayfası durumunu bozmamak için); sohbet geçmişi/akış yok; kod bağlamı otomatik eklenmez. Test: `model-compare.test.cjs`.

## Başarısız oturumdan ders (G9)
Çalışma klasörü açık, ajan/sohbet oturumunda ileti hatası ya da hatalı araç kartı varken (≥3 ileti, yanıt akmıyorken) sohbetin üstünde 'Bu oturumdan ders çıkar' bağlantısı (`LessonCard`, `src/services/lessons.ts`). Son 14 ileti (metin ≤500, araç adı+durum, hata ucu; `redactText` + `stripThink`) yerel modele (`ai:explain` türü `lesson`) gider; yanıttan yalnız madde satırları (≤5) alınır ve **düzenlenebilir** gösterilir. 'Proje hafızasına ekle' onay penceresinden sonra `ai:appendLesson` ile (`confirmed === true` zorunlu, `typeof` doğrulama) `project-memory.cjs appendLesson`: mevcut NOVA.md/.nova/instructions.md/AGENTS.md'nin **sonuna** `## Ders (GG.AA.YYYY)` olarak ekler (yoksa kökte NOVA.md); üzerine yazmaz, sembolik bağ izlemez, kök dışına yazmaz, sırlar `scrubSecrets` ile temizlenir, metin ≤1200, dosya >8000 karakterse eklemez (modele zaten ilk 8000 gider). Kendiliğinden yazma yok. KVKK: sohbet ucu yalnız yerel Ollama'ya gider, saklanmaz; hafıza dosyası kullanıcının klasöründe, sonraki çalıştırmalarda modele (sağlayıcı yerel ya da onaylı) gideceği onayda yazar. Açık: oturum sonunda kendiliğinden öneri yok (kullanıcı tıklar); kullanıcı genel hafızasına (`~/.nova`) ekleme yok; kopya ders denetimi yok. Test: `lessons.test.cjs`.

## Referans kitaplık (G25)
Ayarlar > Yapay zekâ > 'Referans kitaplık' (`LibraryPanel`): klasör **yalnız sistem diyaloğuyla** seçilir (`ai:libraryChoose`, renderer yol veremez). `electron/ai/library.cjs` md/markdown/txt/html dosyalarını (en çok 400 dosya, ≤512 KB, derinlik ≤6; sembolik bağ, `.` ile başlayanlar, node_modules/dist vb., gizli adlar (.env, anahtar, secret/password/gizli/şifre/parola) atlanır; html'den etiket/script/stil ayıklanır) ~800 karakterlik parçalara böler ve **yalnız bellekte** dizinler (60 sn'den eskiyse aramada yeniden kurulur). Arama anahtar sözcük tf×idf (gömme modeli yok). Sohbette `@library` yazınca iletinin kendisi sorgu olur (`ai:librarySearch`, `typeof` doğrulama), en iyi ≤4 parça (≤900 karakter, `scrubSecrets`) bağlama `[@library]` bloğu olarak eklenir (formatCtxBlock: redactText + 6000 sınırı). Diske yalnız klasör yolu yazılır (`userData/library.json`); 'Kitaplığı kaldır' yolu siler. Ağ yok, internetten çekme yok. KVKK: belgeler cihazdan çıkmaz; eşleşen parçalar yalnız seçili yerel modele gider; kullanıcı kendi belgelerinde kişisel veri tutuyorsa sorumluluk klasörü seçende. Açık: gömme (anlamsal) arama yok; PDF yok; klasör değişimini izlemez (60 sn tazeleme); parça başına yalnız en iyi 4 gösterilir; arayüzde arama önizlemesi yok. Test: `library.test.cjs`.
