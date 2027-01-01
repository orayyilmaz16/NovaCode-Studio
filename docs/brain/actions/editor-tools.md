---
action: editor-tools
purpose: Editör yardımcıları: yer imleri (Ctrl+Alt+K/L/J), satır sonu (LF/CRLF), sekme bağlam menüsü, girinti menüsü, satır/metin dönüştürme komutları
reads: [CLAUDE, PROJECT, security-kvkk, ui-design, explorer, search-palette, settings, i18n]
writes: [CHANGELOG, DECISIONS, testing]
watches: [src/services/logLanguage.ts, src/services/textTools.ts, electron/dev/format-ext.cjs, src/services/editorConfig.ts, src/services/useSaveFile.ts, src/services/nextEdit.ts, src/services/nextEditMonaco.ts, src/components/NextEditPanel.tsx, src/services/envMask.ts, electron/dev/lsp-edit.cjs, src/services/lspRename.ts, src/components/RenamePreview.tsx, src/services/breadcrumbPath.ts, src/components/BreadcrumbBar.tsx, src/services/scrollSync.ts, src/services/bookmarks.ts, src/services/bookmarkEditor.ts, src/services/editorBridge.ts, src/components/StatusCursor.tsx, src/services/pinnedTabs.ts, src/services/useTabGroups.ts, src/services/tabMenu.ts, src/components/TabContextMenu.tsx, src/services/indentTools.ts, src/components/StatusIndent.tsx, src/services/textTransforms.ts, src/services/editorToolCommands.ts, src/i18n/uiTextEditor.ts, src/services/compareDisk.ts, src/i18n/uiTextWorkflow.ts, src/services/tabSets.ts, src/services/dirtyState.ts, src/services/indentUndo.ts, src/components/EditorNavHost.tsx, src/components/TabSetsDialog.tsx, src/services/changedNav.ts, src/services/gitScope.ts, src/services/recentChanged.ts, src/services/largeFile.ts, src/components/LargeFileView.tsx, electron/workspace/chunk-read.cjs]
enforcedBy: [scripts/tests/log-language.test.cjs, scripts/tests/text-tools.test.cjs, scripts/tests/format-ext.test.cjs, scripts/tests/editorconfig.test.cjs, scripts/tests/next-edit.test.cjs, scripts/tests/env-mask.test.cjs, scripts/tests/lsp-rename.test.cjs, scripts/tests/breadcrumb-menu.test.cjs, scripts/tests/scroll-sync.test.cjs, scripts/tests/bookmarks.test.cjs, scripts/tests/pinned-tabs.test.cjs, scripts/tests/editor-menus.test.cjs, scripts/tests/workflow-tools.test.cjs, scripts/tests/editor-explorer.test.cjs, scripts/tests/editor-nav4.test.cjs]
triggers: ["yer imi", "bookmark", "satır sonu", "CRLF", "LF", "EOL"]
type: aksiyon
status: güncel
---
# Aksiyon: Editör yardımcıları

## Yer imleri (23.12.2026)
- **Kısayollar:** Ctrl+Alt+K ekle/kaldır, Ctrl+Alt+L sonraki, Ctrl+Alt+J önceki (uçlarda sarar). Kenar işareti satır numarası kenarında tek vurgu renkli (`--color-indigo-500`) küçük kare; yeni renk/gölge yok.
- **Mantık** `src/services/bookmarks.ts` (saf: `normalizeLines`, `toggleLine`, `stepLine`, yükle/kaydet, sınırlar: 200 dosya, dosya başına 50 satır). **Monaco bağlantısı** `bookmarkEditor.ts` (`attachBookmarks`, `EditorArea` onMount'ta). Düzenlemede satırlar kayar; kalıcı kayıt Monaco'nun izlediği süs aralıklarından okunur (600 ms gecikmeli).
- **KVKK:** veri = dosya yolu (model URI) + satır numarası, kod içeriği yok; amaç = kullanıcının kendi gezinmesi; hukuki sebep = hizmetin sunulması (sözleşme); saklama = yalnız cihazda `localStorage` (`nova.bookmarks`), dışarı gönderilmez, 3. parti yok, yurt dışı aktarım yok; `clearBookmarks()` ile silinir.

## Satır sonu göstergesi (23.12.2026)
Durum çubuğunda `LF`/`CRLF`; tıklayınca öteki türe çevirir (`TextModel.pushEOL`, geri alınabilir düzenleme olarak işlenir; kaydedince diske yazılır). Dosyanın kendi satır sonunu Monaco algılar. Metin: `scmEolTip` (8 dil).

## Test
`scripts/tests/bookmarks.test.cjs` (saf mantık, sınırlar, bozuk kayıt, kaynak bağları), `scripts/e2e-live.cjs` arama/kaydet senaryosu (gerçek uygulamada Ctrl+Alt+K → localStorage + kenar işareti, LF ⇄ CRLF çevirme).

## Blame öğesiyle birlikte durum çubuğu (23.12.2026)
Durum çubuğunda sıra: imleç, girinti, UTF-8, **blame** (yalnız git deposunda), **LF/CRLF**, tamamlama, biçimlendirici, LSP, dil. Blame ayrıntısı [[actions/git-github|git-github]] notundadır.

## Sabitlenmiş sekmeler (23.12.2026)
Sekme üzerindeki iğne düğmesi (üzerine gelince görünür; sabitliyken her zaman, vurgu renginde) sekmeyi sabitler: sekme çubuğunda başa gelir (özgün sıra korunur, `pinnedFirst`), X düğmesi kalkar, orta tık ve Ctrl+W kapatmaz (`useTabGroups.closeInGroup` korur; dosya silinmesi gibi programatik kapatmalar etkilenmez). Sabitlemeyi kaldırınca X geri gelir. Durum `src/services/pinnedTabs.ts` (küçük dış depo, `useSyncExternalStore`); en çok 30 sekme. **KVKK:** veri = dosya yolu; amaç = kullanıcının kendi sekme düzeni; saklama = yalnız cihazda `localStorage` (`nova.pinnedTabs`), sabitleme kalkınca silinir; fark/karşılaştırma sekmeleri kalıcı saklanmaz; dışarı gönderilmez, 3. parti yok. Sınır: bölünmüş görünümde sıralama her grubun kendi listesine uygulanır. Testler: `pinned-tabs.test.cjs`, `e2e-live` (iğne, kalıcı kayıt, Ctrl+W, sabitleme kaldırma).

## Yer imi listesi (23.12.2026)
Git menüsü → **Yer imleri…** (ya da palette `*` yazmak): tüm dosyalardaki yer imleri `dosya:satır` + göreli yol olarak listelenir, bulanık aranır, seçilince dosya açılır ve satıra gidilir (`CommandPalette` `*` modu, `bookmarks.ts` `bookmarkEntries/uriToPath`, `App.openFileAt`). Yeni panel/yüzey yok; mevcut palet kalıbı. Yer imi yoksa Ctrl+Alt+K ipucu gösterilir. Veri yine yalnız cihazda (yol + satır). Test: `bookmarks.test.cjs`.

## Sekme bağlam menüsü (23.12.2026)
Sekmeye sağ tık, **Menü tuşu** ya da **Shift+F10** (klavyeyle, sekme odaktayken) menüyü açar: Kapat, **Diğerlerini kapat**, **Sağdakileri kapat**, **Kaydedilenleri kapat**, Yolu kopyala, Göreli yolu kopyala, Sabitle/Sabitlemeyi kaldır, Editörü sağa böl. Mevcut `PopupMenu` kullanılır (↑↓ Enter Esc, `role=menu`); yeni yüzey/renk yok. **Veri kaybettirmez:** toplu kapatma sabitlenmiş ve kaydedilmemiş sekmeleri her zaman atlar (kaydet/kaydetme sorusu çıkmaz); atlanacak olandan başka kapatılacak yoksa öğe kapalı ve ipucu verir. Bölünmüş görünümde hedefler o grubun görünen sırasına göre hesaplanır; başka grupta da açık dosya yalnız bu gruptan çıkar (`closeInGroup`). Mantık `src/services/tabMenu.ts` (saf: `closeTargets`, `tabPathText`), menü `TabContextMenu.tsx`. **KVKK:** yalnız kullanıcının isteğiyle dosya yolu panoya kopyalanır; saklama/ağ yok.

## Girinti göstergesi menüsü (23.12.2026)
Durum çubuğundaki girinti artık belgenin **gerçek** girintisini gösterir ("Boşluklar: 4" / "Sekme boyutu: 4"; eskiden yalnız ayar değeriydi) ve tıklanabilir bir düğmedir (`aria-haspopup=menu`): boşluk/sekme kullan, genişlik 2/3/4/8, **girintiyi boşluğa/sekmeye çevir** (Monaco `indentationToSpaces/Tabs`, tek geri alma adımı), **dosyadan algıla** (`model.detectIndentation`). Seçenekler yalnız o belge için geçerlidir, ayar dosyasına yazılmaz. Editör yoksa (ör. fark görünümü) düz metin kalır. `StatusIndent.tsx`, `indentTools.ts`, köprü `editorBridge.getIndent/setIndent/detectIndent/convertIndent`.

## Satır ve metin dönüştürme komutları (23.12.2026)
Komut paletinde (Ctrl+Shift+P): satırları sırala A→Z / Z→A (doğal sıra, harf büyüklüğü yok sayılır), yinelenenleri sil, ters çevir, boş satırları sil; BÜYÜK / küçük / Başlık Biçimi; camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE. Satır işleri seçimi tam satırlara genişletir (seçim yoksa tüm belge); biçim dönüşümleri seçime, seçim yoksa imlecin kelimesine uygulanır, girinti ve boş satırlar korunur. Tek geri alma adımı; değişiklik yoksa belge kirlenmez. `textTransforms.ts` (saf) + `editorBridge.transformActive` + `editorToolCommands.ts` (`appMenus` paletine eklenir). Büyük/küçük harf dil kuralı bağımsızdır (Türkçe i/İ özel eşlemesi yok). Metinler `src/i18n/uiTextEditor.ts` (8 dil).

## Test (yeni özellikler)
`scripts/tests/editor-menus.test.cjs`: dönüştürücüler (doğal sıra, CRLF, Unicode, kısaltma), `lineSpan`, `closeTargets` (kirli/sabit/fark atlama), yol metni, girinti etiketi, 8 dilli sözlük, komut listesi, kaynak bağları (sağ tık/Menü/Shift+F10, aria, KVKK). Gerçek Electron'da denenmedi: sağ tık menüsü konumu, girinti çevirme, palette komutların seçimde çalışması.

## Diskle karşılaştır (23.12.2026, ikinci tur)
Ayrıntı: [[details/editor-tools-diskle-karsilastir-23-12-2026-ikinci-tur|Diskle karşılaştır (23.12.2026, ikinci tur)]] (taşındı 30.12.2026).

## Sekme grupları, "Kaydedilmedi" ve girinti geri alma (23.12.2026, üçüncü tur)
Ayrıntı: [[details/editor-tools-sekme-gruplari-kaydedilmedi-ve-girinti-g|Sekme grupları, "Kaydedilmedi" ve girinti geri alma (23.12.2026, üçüncü tur)]] (taşındı 30.12.2026).

## Dördüncü tur (24.12.2026)
Ayrıntı: [[details/editor-tools-dorduncu-tur-24-12-2026|Dördüncü tur (24.12.2026)]] (taşındı 30.12.2026).

## Bölünmüş editörde kaydırma eşitleme (24.12.2026)
Bölünmüşken sekme çubuğunda **Kaydırmayı eşitle** düğmesi (`aria-pressed`, varsayılan kapalı). Açıkken bir grubun kaydırması diğerine **oranla** yansır (`scrollSync.ts`: `mapScrollTop(üst, kaynakAralık, hedefAralık)`, aralık = içerik yüksekliği − görünür yükseklik, oran [0,1]'e kıstırılır; hedefte aralık yoksa 0). Yankı döngüsü yok: eşitlemenin kendi ayarladığı konum `expected` ile yutulur. Editör kapanınca kayıt `onDidDispose` ile silinir. Tercih tek yerel anahtar (`nova.scrollSync`: 1/0); içerik/imleç verisi toplanmaz, ağ yok. Test: `scroll-sync.test.cjs` (sahte editörlerle iki yönlü, yankı, kapalıyken etkisiz).

## Gezinti izi menüsü (24.12.2026)
Ayrıntı: [[details/editor-tools-gezinti-izi-menusu-24-12-2026|Gezinti izi menüsü (24.12.2026)]] (taşındı 30.12.2026).

## .editorconfig ile kaydet eylemleri (ED3, 01.01.2027)
Kaydederken `trim_trailing_whitespace` ve `insert_final_newline` için dosyadan yukarı en fazla 12 klasörde `.editorconfig` aranır (`src/services/editorConfig.ts`; `root = true`'da durur, yakın dosya ve sonraki bölüm kazanır, glob: `*`, `**`, `?`, `{a,b}`, `[..]`). Tanımlıysa ayarın önüne geçer, yoksa ayar geçerli. Okuma `fs:readFile` ile (yol doğrulaması ana süreçte, 64 KB sınırı, hata yok sayılır); veri yerelde kalır, ağ yok, yeni arayüz metni yok. Test: `editorconfig.test.cjs`. Kapsam dışı: `indent_style/size`, `end_of_line`, `charset` (sonraki dilim).

## Harici biçimlendirici seçimi (DL2b, 01.01.2027)
Ayarlar > Dosyalar > Biçimlendirici: Prettier (varsayılan, yerleşik), Biome (JS/TS/JSON/CSS) ya da Black (Python). Harici araçlar `format-ext.cjs` ile belgeyi stdin'den alır, biçimli metni stdout'tan döner; dosyaya dokunmaz. Güvenlik LSP köprüsüyle aynı: yalnız **PATH**'teki `biome`/`black` (projenin `node_modules/.bin`'i ASLA), yalnız **güvenilen klasörde**, sabit argüman (`stdin.<uzantı>`), 10 sn, girdi ≤ 1 MB, çıktı ≤ 2 MB, kabuk yok, ortam izin listesi; renderer yalnız araç kimliği/uzantı/metin verir. Araç yok, klasör güvenilmez ya da tür desteklenmiyorsa dosya biçimlendirilmez: Prettier'a sessizce dönülmez. Kod yalnız yerel süreçle biçimlendirilir, ağa gitmez. Kapsam dışı: durum çubuğu göstergesi `.py` için görünmez, `git` "yalnız biçim farkı" hâlâ Prettier kullanır, araç kurulumu/sürüm denetimi yok. Test: `format-ext.test.cjs`.

## Metin araçları (ED9, 01.01.2027)
Seçili metin için bağlam menüsü/komut paleti: URL kodla/çöz, JSON kaçış/kaçış kaldır, Base64 kodla/çöz (`textTools.ts`, UTF-8, ≤ 1.000.000 karakter). Hatalı girdide dönüşüm null döner ve metne dokunulmaz. Büyük/küçük harf, satır sıralama, yinelenenleri silme ve satır birleştirme Monaco'nun yerleşik komutlarıdır (F1). Yalnız yerelde çalışır. Test: `text-tools.test.cjs`.

## Günlük (.log) renklendirme (GR9, 01.01.2027)
`.log` dosyaları `log` diliyle açılır (`lang.ts` ve ana süreç `languageFromExt` tablosu aynı): zaman damgası, hata/uyarı/bilgi/ayıklama seviyesi ve yığın izi satırları mevcut token adlarıyla (tüm temalarda karşılığı var) renklenir; yeni renk tanımı yok. Yalnız editör dil tanımı: içerik işlenmez, ağa gitmez. Kapsam dışı: seviye süzgeci, canlı izleme (tail). Test: `log-language.test.cjs`.

## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[security-kvkk]] · [[ui-design]] · [[explorer]] · [[search-palette]] · [[settings]] · [[i18n]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[testing]]
- **Ayrıntı notları:** [[editor-nav-4-tur]] · [[env-maske]] · [[sonraki-duzenleme]]
- **Denetleyen testler:** `next-edit.test.cjs`, `env-mask.test.cjs`, `lsp-rename.test.cjs`, `breadcrumb-menu.test.cjs`, `scroll-sync.test.cjs`, `bookmarks.test.cjs`, `pinned-tabs.test.cjs`, `editor-menus.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs`, `editor-nav4.test.cjs`
- **İzlediği kod:** `src/services/nextEdit.ts`, `src/services/nextEditMonaco.ts`, `src/components/NextEditPanel.tsx`, `src/services/envMask.ts`, `electron/dev/lsp-edit.cjs`, `src/services/lspRename.ts`, `src/components/RenamePreview.tsx`, `src/services/breadcrumbPath.ts`, `src/components/BreadcrumbBar.tsx`, `src/services/scrollSync.ts`, `src/services/bookmarks.ts`, `src/services/bookmarkEditor.ts`, `src/services/editorBridge.ts`, `src/components/StatusCursor.tsx`, `src/services/pinnedTabs.ts`, `src/services/useTabGroups.ts`, `src/services/tabMenu.ts`, `src/components/TabContextMenu.tsx`, `src/services/indentTools.ts`, `src/components/StatusIndent.tsx`, `src/services/textTransforms.ts`, `src/services/editorToolCommands.ts`, `src/i18n/uiTextEditor.ts`, `src/services/compareDisk.ts`, `src/i18n/uiTextWorkflow.ts`, `src/services/tabSets.ts`, `src/services/dirtyState.ts`, `src/services/indentUndo.ts`, `src/components/EditorNavHost.tsx`, `src/components/TabSetsDialog.tsx`, `src/services/changedNav.ts`, `src/services/gitScope.ts`, `src/services/recentChanged.ts`, `src/services/largeFile.ts`, `src/components/LargeFileView.tsx`, `electron/workspace/chunk-read.cjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[explorer]] (kod ×2, test ×2) · [[terminal]] (kod ×1, test ×1) · [[i18n]] (kod ×2) · [[search-palette]] (test ×1)
- **İlgili kararlar (tahmini):** [[karar-2026-12#24.12.2026 — Küçük işler + erişilebilirlik turu ortak onay köprüsü, roving tabindex, kontrast/açık tema AA, Agent Window "hatayı yapay zekâya sor", textbuffer son satır sonu, a11y-audit genişletme (yeni bağımlılık yok, veri cihazdan çıkmaz)|24.12.2026 — Küçük işler + erişilebilirlik turu: ortak …]] · [[karar-2026-12#24.12.2026 — Yeni/silinen/izlenmeyen dosyada satır seçimi, CRLF uyarısı, kalıcı başarı mesajı (veri cihazdan çıkmaz)|24.12.2026 — Yeni/silinen/izlenmeyen dosyada satır seçi…]] · [[karar-2026-12#06.12.2026 — Meta dosyaları ve satır sonu (electron taşıması sonrası)|06.12.2026 — Meta dosyaları ve satır sonu (electron taş…]]
- **Harita:** [[MAP]]


Sonraki düzenleme tahmini (G32; aynı parçanın sonraki geçtiği yeri Tab ile atla/uygula, model yok): [[sonraki-duzenleme]]. Model yanıtı tutarlılık denetiminden geçer (gerçek qwen2.5-coder:0.5b denemesi: satırı yarım düzelten yanıt reddedilir; `old` kullanıcının değişikliğini içeriyorsa `new` tüm eski→yeni değişimleri içermeli).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[security-kvkk]] · [[ui-design]] · [[explorer]] · [[search-palette]] · [[settings]] · [[i18n]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[testing]]
- **Ayrıntı notları:** [[editor-nav-4-tur]] · [[editor-tools-diskle-karsilastir-23-12-2026-ikinci-tur]] · [[editor-tools-dorduncu-tur-24-12-2026]] · [[editor-tools-gezinti-izi-menusu-24-12-2026]] · [[editor-tools-sekme-gruplari-kaydedilmedi-ve-girinti-g]] · [[env-maske]] · [[sonraki-duzenleme]]
- **Denetleyen testler:** `log-language.test.cjs`, `text-tools.test.cjs`, `format-ext.test.cjs`, `editorconfig.test.cjs`, `next-edit.test.cjs`, `env-mask.test.cjs`, `lsp-rename.test.cjs`, `breadcrumb-menu.test.cjs`, `scroll-sync.test.cjs`, `bookmarks.test.cjs`, `pinned-tabs.test.cjs`, `editor-menus.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs`, `editor-nav4.test.cjs`
- **İzlediği kod:** `src/services/logLanguage.ts`, `src/services/textTools.ts`, `electron/dev/format-ext.cjs`, `src/services/editorConfig.ts`, `src/services/useSaveFile.ts`, `src/services/nextEdit.ts`, `src/services/nextEditMonaco.ts`, `src/components/NextEditPanel.tsx`, `src/services/envMask.ts`, `electron/dev/lsp-edit.cjs`, `src/services/lspRename.ts`, `src/components/RenamePreview.tsx`, `src/services/breadcrumbPath.ts`, `src/components/BreadcrumbBar.tsx`, `src/services/scrollSync.ts`, `src/services/bookmarks.ts`, `src/services/bookmarkEditor.ts`, `src/services/editorBridge.ts`, `src/components/StatusCursor.tsx`, `src/services/pinnedTabs.ts`, `src/services/useTabGroups.ts`, `src/services/tabMenu.ts`, `src/components/TabContextMenu.tsx`, `src/services/indentTools.ts`, `src/components/StatusIndent.tsx`, `src/services/textTransforms.ts`, `src/services/editorToolCommands.ts`, `src/i18n/uiTextEditor.ts`, `src/services/compareDisk.ts`, `src/i18n/uiTextWorkflow.ts`, `src/services/tabSets.ts`, `src/services/dirtyState.ts`, `src/services/indentUndo.ts`, `src/components/EditorNavHost.tsx`, `src/components/TabSetsDialog.tsx`, `src/services/changedNav.ts`, `src/services/gitScope.ts`, `src/services/recentChanged.ts`, `src/services/largeFile.ts`, `src/components/LargeFileView.tsx`, `electron/workspace/chunk-read.cjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[explorer]] (kod ×2, test ×2) · [[terminal]] (kod ×1, test ×1) · [[debugging]] (kod ×2) · [[i18n]] (kod ×2)
- **Açık işler:** [[20261231-214523-editorconfig-decd|31.12.2026 · editorconfig]]: ED3 indent/eol kapsamı.
- **Son devir notları:** [[20270101-161829-gr9-log-cf2d|01.01.2027 · gr9-log]] · [[20270101-131332-ed5-denetim-14d2|01.01.2027 · ed5-denetim]] · [[20270101-114813-ed9-metin-araclari-2285|01.01.2027 · ed9-metin-araclari]]
- **İlgili kararlar (tahmini):** [[karar-2026-12#24.12.2026 — güvenlik Küçük işler + erişilebilirlik turu ortak onay köprüsü, roving tabindex, kontrast/açık tema AA, Agent Window "hatayı yapay zekâya sor", textbuffer son satır sonu, a11y-audit genişletme (yeni bağımlılık yok, veri cihazdan çıkmaz)|24.12.2026 — [güvenlik  Küçük işler + erişilebilirlik t…]] · [[karar-2026-12#24.12.2026 — genel Yeni/silinen/izlenmeyen dosyada satır seçimi, CRLF uyarısı, kalıcı başarı mesajı (veri cihazdan çıkmaz)|24.12.2026 — [genel  Yeni/silinen/izlenmeyen dosyada sa…]] · [[karar-2026-12#06.12.2026 — güvenlik Meta dosyaları ve satır sonu (electron taşıması sonrası)|06.12.2026 — [güvenlik  Meta dosyaları ve satır sonu (e…]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
