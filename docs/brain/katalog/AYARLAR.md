---
type: katalog
purpose: Ayar anahtarı, tür, varsayılan, aralık ve kategori; settingsSchema.json'dan
---
# Ayarlar (tam tablo)

> Üretilir (`npm run brain`), **elle düzenleme**. Özet: [[STATE]]. Giriş: [[MAP]].

165 ayar, 13 kategori. Tek kaynak: `src/services/settingsSchema.json`. Ekleme kuralı: [[settings]].

| Kategori | Kimlik | Ad (tr) | Tür | Varsayılan | Aralık / seçenekler |
|---|---|---|---|---|---|
| Görünüm | `colorTheme` | Renk teması | palette | `"auto"` | auto, midnight, forest, orchid, ember, atlas, ink, paper, mist, mint, rose, custom, custom2, custom3, custom4, custom5 |
| Görünüm | `themeMode` | Tema modu | select | `"dark"` | dark, light, system |
| Görünüm | `accent` | Vurgu rengi | accent | `"indigo"` | indigo, blue, teal, green, orange, pink, violet, cyan, red, amber, lime |
| Görünüm | `uiFont` | Arayüz yazı tipi | select | `"system"` | system, segoe, bahnschrift, calibri, corbel, trebuchet, verdana, tahoma, arial, inter, roboto, ibmplex, georgia, mono |
| Görünüm | `uiZoom` | Arayüz yakınlaştırma | slider | `100` | 80–150 % |
| Görünüm | `sidebarPosition` | Kenar çubuğu konumu | select | `"left"` | left, right |
| Görünüm | `activityBarVisible` | Etkinlik çubuğunu göster | toggle | `true` |  |
| Görünüm | `powerSaver` | Güç tasarrufu (animasyonları kapat) | select | `"auto"` | auto, on, off |
| Görünüm | `statusBarVisible` | Durum çubuğunu göster | toggle | `true` |  |
| Görünüm | `stShowLastCommit` | Durum çubuğunda son commit | toggle | `true` |  |
| Görünüm | `stShowIndent` | Durum çubuğunda girinti | toggle | `true` |  |
| Görünüm | `stShowEncoding` | Durum çubuğunda kodlama | toggle | `true` |  |
| Görünüm | `stShowBlame` | Durum çubuğunda satır yazarı | toggle | `true` |  |
| Görünüm | `stShowEol` | Durum çubuğunda satır sonu (LF/CRLF) | toggle | `true` |  |
| Görünüm | `aiButtonVisible` | Yapay zekâ düğmesini başlıkta göster | toggle | `true` |  |
| Görünüm | `menuBarVisible` | Menü çubuğunu göster | toggle | `true` |  |
| Görünüm | `centeredLayout` | Ortalanmış düzen (editör) | toggle | `false` |  |
| Görünüm | `quickInputPosition` | Hızlı giriş (komut paleti) konumu | select | `"top"` | top, center |
| Görünüm | `layoutDensity` | Düzen yoğunluğu | select | `"default"` | default, compact |
| Görünüm | `animations` | Animasyonlar | toggle | `true` |  |
| Görünüm | `language` | Dil | select | `"auto"` | auto, tr, en, de, ru, ar, es, fr, az |
| Editör | `editorTheme` | Editör teması | select | `"auto"` | auto, nova-dark, nova-light, vs-dark, vs, hc-black |
| Editör | `extTheme` | Eklenti teması | text | `""` | ≤200 karakter |
| Editör | `fontFamily` | Kod yazı tipi | select | `"cascadia"` | cascadia, fira, jetbrains, sourcecode, ibmplex, hack, iosevka, dejavu, consolas, lucida, courier, monospace, custom |
| Editör | `fontFamilyCustom` | Özel yazı tipi | text | `""` | ≤120 karakter |
| Editör | `fontSize` | Yazı boyutu | slider | `14` | 10–32 px |
| Editör | `lineHeight` | Satır yüksekliği | slider | `0` | 0–2.4 |
| Editör | `fontWeight` | Yazı kalınlığı | select | `"normal"` | normal, 300, 400, 500, 600, bold |
| Editör | `letterSpacing` | Harf aralığı | slider | `0` | -1–4 px |
| Editör | `fontLigatures` | Yazı tipi ligatürleri | toggle | `true` |  |
| Editör | `tabSize` | Sekme boşluğu | select | `2` | 2, 3, 4, 8 |
| Editör | `insertSpaces` | Sekme yerine boşluk kullan | toggle | `true` |  |
| Editör | `wordWrap` | Satır kaydırma | select | `"off"` | off, on, bounded |
| Editör | `rulers` | Cetvel sütunları | text | `""` | ≤40 karakter |
| Editör | `lineNumbers` | Satır numaraları | select | `"on"` | on, off, relative |
| Editör | `minimap` | Mini harita | toggle | `true` |  |
| Editör | `renderWhitespace` | Boşlukları göster | select | `"selection"` | none, boundary, selection, trailing, all |
| Editör | `bracketColorization` | Parantez çiftlerini renklendir | toggle | `true` |  |
| Editör | `indentGuides` | Girinti kılavuzları | toggle | `true` |  |
| Editör | `renderLineHighlight` | Etkin satırı vurgula | select | `"all"` | none, gutter, line, all |
| Editör | `folding` | Kod katlama | toggle | `true` |  |
| Editör | `stickyScroll` | Yapışkan kaydırma (üstte bağlam) | toggle | `false` |  |
| Editör | `scrollBeyondLastLine` | Son satırın ötesine kaydır | toggle | `false` |  |
| Editör | `showBreadcrumbs` | Dosya yolu göstergesi (breadcrumb) | toggle | `true` |  |
| Editör | `cursorStyle` | İmleç stili | select | `"line"` | line, block, underline, line-thin, block-outline, underline-thin |
| Editör | `cursorBlinking` | İmleç yanıp sönmesi | select | `"smooth"` | blink, smooth, phase, expand, solid |
| Editör | `smoothCaret` | Yumuşak imleç animasyonu | toggle | `true` |  |
| Editör | `multiCursorModifier` | Çoklu imleç için tuş | select | `"alt"` | alt, ctrlCmd |
| Editör | `linkedEditing` | Bağlı düzenleme (eşleşen etiketi birlikte yeniden adlandır) | toggle | `false` |  |
| Editör | `smoothScrolling` | Yumuşak kaydırma | toggle | `true` |  |
| Editör | `autoClosingBrackets` | Parantezleri otomatik kapat | select | `"languageDefined"` | languageDefined, always, beforeWhitespace, never |
| Editör | `quickSuggestions` | Yazarken öneri göster | toggle | `true` |  |
| Editör | `suggestOnTriggerCharacters` | Tetikleyici karakterlerde öner | toggle | `true` |  |
| Editör | `parameterHints` | Parametre ipuçları | toggle | `true` |  |
| Editör | `hover` | Üzerine gelince bilgi | toggle | `true` |  |
| Editör | `lspEnabled` | Dil sunucuları (LSP) | toggle | `true` |  |
| Editör | `formatOnPaste` | Yapıştırırken biçimlendir | toggle | `true` |  |
| Editör | `formatOnType` | Yazarken biçimlendir | toggle | `false` |  |
| Dosyalar ve kayıt | `autoSave` | Otomatik kaydet | select | `"off"` | off, afterDelay, onFocusChange |
| Dosyalar ve kayıt | `autoSaveDelay` | Otomatik kayıt gecikmesi | slider | `1000` | 500–5000 ms |
| Dosyalar ve kayıt | `trimTrailingWhitespace` | Kayıtta satır sonu boşluklarını sil | toggle | `false` |  |
| Dosyalar ve kayıt | `insertFinalNewline` | Kayıtta sona boş satır ekle | toggle | `false` |  |
| Dosyalar ve kayıt | `formatOnSave` | Kayıtta kodu biçimlendir | toggle | `true` |  |
| Dosyalar ve kayıt | `formatter` | Biçimlendirici | select | `"prettier"` | prettier, biome, black |
| Dosyalar ve kayıt | `formatProjectConfig` | Proje Prettier ayarını kullan | toggle | `true` |  |
| Dosyalar ve kayıt | `formatPrintWidth` | Biçimlendirme satır genişliği | slider | `100` | 60–140 |
| Dosyalar ve kayıt | `formatSemi` | Biçimlendirmede noktalı virgül | toggle | `true` |  |
| Dosyalar ve kayıt | `formatSingleQuote` | Biçimlendirmede tek tırnak | toggle | `false` |  |
| Dosyalar ve kayıt | `formatTrailingComma` | Biçimlendirmede sondaki virgül | select | `"all"` | all, es5, none |
| Dosyalar ve kayıt | `localHistory` | Yerel geçmiş | toggle | `true` |  |
| Dosyalar ve kayıt | `localHistoryMax` | Dosya başına sürüm sayısı | slider | `30` | 5–30 |
| Dosyalar ve kayıt | `welcomeOnStartup` | Açılışta karşılama sayfasını göster | toggle | `true` |  |
| Dosyalar ve kayıt | `showOpenEditors` | Gezginde "Açık düzenleyiciler" | toggle | `true` |  |
| Dosyalar ve kayıt | `showGitDecorations` | Dosya ağacında Git durumunu göster | toggle | `true` |  |
| Dosyalar ve kayıt | `treeDensity` | Ağaç satır yüksekliği | select | `"compact"` | compact, comfortable, spacious |
| Dosyalar ve kayıt | `treeIndentGuides` | Girinti kılavuz çizgileri (ağaç) | toggle | `true` |  |
| Dosyalar ve kayıt | `treeSort` | Gezgin sıralaması | select | `"foldersFirst"` | foldersFirst, filesFirst, mixed, type, modified, size |
| Dosyalar ve kayıt | `treeShowHidden` | Gizli dosyaları göster | toggle | `true` |  |
| Dosyalar ve kayıt | `treeCompactFolders` | Klasörleri sıkıştır | toggle | `false` |  |
| Dosyalar ve kayıt | `treeIconStyle` | Dosya simgesi stili | select | `"color"` | color, minimal |
| Dosyalar ve kayıt | `treeAutoReveal` | Etkin dosyayı Gezgin'de göster | toggle | `true` |  |
| Dosyalar ve kayıt | `treeChangedOnly` | Gezginde yalnız değişen dosyalar | toggle | `false` |  |
| Çalıştır ve önizleme | `previewAutoOpen` | HTML açılınca önizlemeyi otomatik aç | toggle | `true` |  |
| Çalıştır ve önizleme | `runSaveBefore` | Çalıştırmadan önce kaydet | toggle | `true` |  |
| Çalıştır ve önizleme | `runClearTerminal` | Çalıştırmadan önce terminali temizle | toggle | `false` |  |
| Çalıştır ve önizleme | `runCommandNode` | JavaScript çalıştırma komutu | text | `""` | ≤200 karakter |
| Çalıştır ve önizleme | `runCommandTs` | TypeScript çalıştırma komutu | text | `""` | ≤200 karakter |
| Çalıştır ve önizleme | `runCommandPython` | Python çalıştırma komutu | text | `""` | ≤200 karakter |
| Çalıştır ve önizleme | `runCommandGo` | Go çalıştırma komutu | text | `""` | ≤200 karakter |
| Çalıştır ve önizleme | `runCommandPhp` | PHP çalıştırma komutu | text | `""` | ≤200 karakter |
| Terminal | `terminalFontSize` | Terminal yazı boyutu | slider | `12` | 10–20 px |
| Terminal | `terminalLineHeight` | Terminal satır yüksekliği | slider | `1.4` | 1–2 |
| Terminal | `terminalCursor` | Terminal imleç şekli | select | `"block"` | block, bar, underline |
| Terminal | `terminalColorInput` | Komutları renklendir | toggle | `true` |  |
| Terminal | `terminalShowBranch` | İstemde Git dalını göster | toggle | `true` |  |
| Terminal | `terminalMode` | Terminal türü | select | `"pty"` | pty, classic |
| Terminal | `defaultShell` | Varsayılan kabuk | select | `"powershell"` | powershell, cmd, gitbash |
| Terminal | `termNlCommand` | Terminalde '# istek' ile komut öner | toggle | `false` |  |
| Terminal | `terminalScrollback` | Terminal geçmiş sınırı (karakter) | select | `200000` | 50000, 100000, 200000, 500000 |
| Terminal | `terminalShellIntegration` | Kabuk entegrasyonu (komut blokları) | toggle | `false` |  |
| Git ve GitHub | `gitAutoFetch` | Uzak değişiklikleri otomatik getir (fetch) | toggle | `true` |  |
| Git ve GitHub | `gitFetchInterval` | Otomatik fetch aralığı | select | `60` | 30, 60, 120, 300 |
| Git ve GitHub | `gitStatusInterval` | Git durumu yenileme aralığı | select | `8` | 5, 8, 15, 30, 60 |
| Git ve GitHub | `gitIgnoreFormatOnly` | Yalnız biçim farkını değişiklik sayma | toggle | `true` |  |
| Eklentiler | `extAutoUpdate` | Eklentileri otomatik güncelle | toggle | `true` |  |
| Eklentiler | `extSandbox` | Yerel eklentileri çalıştır (deneysel) | toggle | `false` |  |
| Eklentiler | `extMemWarnMb` | Eklenti bellek uyarı eşiği | slider | `256` | 128–512 MB |
| Eklentiler | `extMemKillMb` | Eklenti bellek sonlandırma eşiği | slider | `768` | 384–1536 MB |
| Eklentiler | `extSlowIgnore` | “Yavaş” uyarısı kapatılan eklentiler | text | `""` | ≤900 karakter |
| Yapay Zekâ | `aiCompletion` | AI kod tamamlama (hayalet metin) | toggle | `true` |  |
| Yapay Zekâ | `aiCompletionTrigger` | Öneri tetikleme | select | `"auto"` | auto, manual |
| Yapay Zekâ | `aiCompletionEffort` | Düşünme seviyesi / çaba | select | `"fast"` | instant, fast, balanced, deep |
| Yapay Zekâ | `aiCompletionModel` | Tamamlama modeli | text | `"qwen2.5-coder:0.5b"` | ≤60 karakter |
| Yapay Zekâ | `aiExplainModel` | Açıklama ve özet modeli | text | `""` | ≤60 karakter |
| Yapay Zekâ | `aiCompletionLength` | Öneri biçimi | select | `"block"` | line, block, long |
| Yapay Zekâ | `aiCompletionDelay` | Tamamlama süresi | slider | `100` | 0–3000 ms |
| Yapay Zekâ | `aiCompletionCooldown` | Tamamlama soğuma süresi (ms) | slider | `100` | 0–5000 |
| Yapay Zekâ | `aiCompletionMaxTokens` | Öneri uzunluğu üst sınırı (token) | slider | `32` | 16–256 |
| Yapay Zekâ | `aiCompletionPrefix` | İmleçten önceki bağlam (karakter) | slider | `2000` | 500–12000 |
| Yapay Zekâ | `aiCompletionSuffix` | İmleçten sonraki bağlam (karakter) | slider | `600` | 0–4000 |
| Yapay Zekâ | `aiCompletionTemperature` | Yaratıcılık (sıcaklık) | slider | `0.05` | 0–1 |
| Yapay Zekâ | `aiCompletionCount` | Alternatif öneri sayısı | slider | `1` | 1–3 |
| Yapay Zekâ | `aiCompletionToolbar` | Öneri araç çubuğunu göster | toggle | `true` |  |
| Yapay Zekâ | `aiAskModel` | Sohbet modeli (panelden seçilir) | text | `"qwen2.5-coder:7b"` | ≤60 karakter |
| Yapay Zekâ | `aiAgentModel` | Ajan modeli (panelden seçilir) | text | `"qwen2.5-coder:7b"` | ≤60 karakter |
| Yapay Zekâ | `aiDictationModel` | Dikte modeli (panelden seçilir) | text | `"ggml-small.bin"` | ≤60 karakter |
| Yapay Zekâ | `aiDefaultMode` | Varsayılan mod | select | `"ask"` | ask, agent |
| Yapay Zekâ | `aiPersonaStyle` | Yanıt tarzı | select | `"balanced"` | concise, balanced, detailed |
| Yapay Zekâ | `aiPersonaTone` | Ton | select | `"friendly"` | friendly, neutral, formal |
| Yapay Zekâ | `aiPersonaLevel` | Deneyim seviyen | select | `"intermediate"` | beginner, intermediate, expert |
| Yapay Zekâ | `aiPersonaProfile` | Hakkında / tercihlerin | text | `""` | ≤300 karakter |
| Yapay Zekâ | `aiPersonaLangNotes` | Dile özel notlar | text | `""` | ≤600 karakter |
| Yapay Zekâ | `aiSmartInsight` | Akıllı başlık ve devam önerileri | toggle | `true` |  |
| Yapay Zekâ | `aiContextPreview` | Gönderilecek bağlamı göster | toggle | `true` |  |
| Yapay Zekâ | `aiAskThinking` | Sohbet: düşünme seviyesi | select | `"balanced"` | fast, balanced, deep |
| Yapay Zekâ | `aiCtxBudget` | Uzun sohbeti otomatik kısalt (bağlam bütçesi) | select | `0` | 0, 4096, 8192, 16384, 32768 |
| Yapay Zekâ | `aiCtxSummary` | Atılan eski iletileri özetle (yerel model) | toggle | `false` |  |
| Yapay Zekâ | `aiMaxTokens` | En çok yanıt uzunluğu (token) | slider | `4096` | 1024–16000 |
| Yapay Zekâ | `aiIncludeContext` | Açık dosyayı bağlam olarak gönder | toggle | `true` |  |
| Yapay Zekâ | `aiAskInstructions` | Sohbet: özel yönerge | text | `""` | ≤600 karakter |
| Yapay Zekâ | `aiAgentThinking` | Ajan: düşünme seviyesi | select | `"deep"` | fast, balanced, deep |
| Yapay Zekâ | `aiAgentMaxTokens` | Ajan: en çok yanıt uzunluğu (token) | slider | `8192` | 1024–16000 |
| Yapay Zekâ | `aiAgentIncludeContext` | Ajan: açık dosyayı bağlam olarak gönder | toggle | `true` |  |
| Yapay Zekâ | `aiAgentMaxSteps` | Ajan: en çok adım | slider | `20` | 6–40 |
| Yapay Zekâ | `aiAgentAutonomy` | Ajan: otonomi | select | `"ask"` | ask, edits, auto |
| Yapay Zekâ | `aiAllowCommands` | Ajan komut çalıştırabilsin | toggle | `true` |  |
| Yapay Zekâ | `aiAgentProfile` | Ajan kısıtlama profili | select | `"full"` | full, readonly, folder, tests |
| Yapay Zekâ | `aiAgentProfileDir` | Profil klasörü (klasör profili için) | text | `""` | ≤200 karakter |
| Yapay Zekâ | `aiAgentMaxRepeat` | Aynı hata tekrar sınırı | slider | `3` | 2–6 |
| Yapay Zekâ | `aiAgentStepMode` | Tek adım kipi | toggle | `false` |  |
| Yapay Zekâ | `aiAgentVerify` | Bitirmeden önce otomatik doğrula | toggle | `false` |  |
| Yapay Zekâ | `aiAgentInstructions` | Ajan: özel yönerge | text | `""` | ≤600 karakter |
| Yapay Zekâ | `aiDictationLang` | Dikte dili | select | `"ui"` | ui, auto |
| Yapay Zekâ | `aiDictationAutoSend` | Dikteden sonra otomatik gönder | toggle | `false` |  |
| Yapay Zekâ | `agentWinPrewarm` | Ajan Penceresi'ni arka planda hazır tut | toggle | `true` |  |
| Yapay Zekâ | `agentWinAlwaysOnTop` | Ajan Penceresi her zaman üstte | toggle | `false` |  |
| Yapay Zekâ | `agentWinButton` | Ajan Penceresi düğmesini başlıkta göster | toggle | `true` |  |
| Ortak düzenleme | `collabEnabled` | Ortak düzenlemeyi aç | toggle | `false` |  |
| Ortak düzenleme | `collabShowName` | Adımı ortak düzenlemede göster | toggle | `true` |  |
| Ortak düzenleme | `collabUrl` | Sunucu adresi | text | `""` | ≤200 karakter |
| Hakkında ve yedek | `updateAutoCheck` | Açılışta güncellemeleri denetle | toggle | `true` |  |
| Hakkında ve yedek | `updateChannel` | Güncelleme kanalı | select | `"stable"` | stable, beta |
| Hakkında ve yedek | `updateAutoDownload` | Güncellemeyi otomatik indir | toggle | `true` |  |
| Hakkında ve yedek | `whatsNewOnUpdate` | Güncellemeden sonra yenilikleri göster | toggle | `true` |  |
| Hakkında ve yedek | `analyticsEnabled` | Anonim kullanım istatistiklerini paylaş | toggle | `false` |  |
