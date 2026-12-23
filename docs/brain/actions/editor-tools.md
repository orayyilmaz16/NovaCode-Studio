---
action: editor-tools
purpose: Editör yardımcıları: yer imleri (Ctrl+Alt+K/L/J), satır sonu (LF/CRLF), sekme bağlam menüsü, girinti menüsü, satır/metin dönüştürme komutları
reads: [CLAUDE, PROJECT, security-kvkk, ui-design, explorer, search-palette, settings, i18n]
writes: [CHANGELOG, DECISIONS, testing]
watches: [src/services/bookmarks.ts, src/services/bookmarkEditor.ts, src/services/editorBridge.ts, src/components/StatusCursor.tsx, src/services/pinnedTabs.ts, src/services/useTabGroups.ts, src/services/tabMenu.ts, src/components/TabContextMenu.tsx, src/services/indentTools.ts, src/components/StatusIndent.tsx, src/services/textTransforms.ts, src/services/editorToolCommands.ts, src/i18n/uiTextEditor.ts, src/services/compareDisk.ts, src/i18n/uiTextWorkflow.ts]
enforcedBy: [scripts/tests/bookmarks.test.cjs, scripts/tests/pinned-tabs.test.cjs, scripts/tests/editor-menus.test.cjs, scripts/tests/workflow-tools.test.cjs]
triggers: ["yer imi", "bookmark", "satır sonu", "CRLF", "LF", "EOL"]
type: aksiyon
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
Sekme bağlam menüsünde ve komut paletinde **Diskle karşılaştır**: sekmedeki kaydedilmemiş içerik ile diskteki dosya yan yana fark sekmesinde açılır (`diff:disk:<yol>`, aynı dosya için tek sekme, yeniden çalıştırınca yerinde yenilenir; sabitlenmez, kalıcı saklanmaz). Sol = disk, sağ = sekme. Yalnız satır sonu (CRLF/LF) farkı değişiklik sayılmaz; fark yoksa sekme açılmaz, `announce` + çıktı paneli günlüğü "kaydedilmemiş değişiklik yok" der. Menüde kirli olmayan/fark/yolsuz sekmede pasif. Tetik: `window` olayı `nova:compare-disk` (`{ id? }`, kimlik yoksa etkin sekme); dinleyici `useFileOperations.ts` içinde (App.tsx'e satır eklenmedi, yalnız `activeFileId` mevcut çağrıya geçirildi). Saf mantık `src/services/compareDisk.ts`. Okuma `electronAPI.readFile` (yol doğrulaması ana süreçte); ikili/çok büyük dosya "okunamadı" uyarısı verir. Uzak (SSH) sekmeler denenmedi. **KVKK:** veri = dosya içeriği; amaç = kullanıcının kendi farkı; yalnız bellekte, saklanmaz/gönderilmez. Metinler `src/i18n/uiTextWorkflow.ts`. Test: `scripts/tests/workflow-tools.test.cjs`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[security-kvkk]] · [[ui-design]] · [[explorer]] · [[search-palette]] · [[settings]] · [[i18n]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[testing]]
- **Denetleyen testler:** `bookmarks.test.cjs`, `pinned-tabs.test.cjs`, `editor-menus.test.cjs`
- **İzlediği kod:** `src/services/bookmarks.ts`, `src/services/bookmarkEditor.ts`, `src/services/editorBridge.ts`, `src/components/StatusCursor.tsx`, `src/services/pinnedTabs.ts`, `src/services/useTabGroups.ts`, `src/services/tabMenu.ts`, `src/components/TabContextMenu.tsx`, `src/services/indentTools.ts`, `src/components/StatusIndent.tsx`, `src/services/textTransforms.ts`, `src/services/editorToolCommands.ts`, `src/i18n/uiTextEditor.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[ui-design]] (kod ×2) · [[i18n]] (kod ×1) · [[text-buffer]] (kod ×1)
- **Son devir notları:** [[20261223-163958-editor-menuleri-ccd8|23.12.2026 · editor-menuleri]] · [[20261223-100347-sekme-sabitleme-4380|23.12.2026 · sekme-sabitleme]] · [[20261223-093041-yer-imleri-satir-sonu-def3|23.12.2026 · yer-imleri-satir-sonu]]

- **Komşu aksiyonlar:** [[ui-design]] (kod ×2) · [[i18n]] (kod ×1) · [[preview]] (kod ×1) · [[text-buffer]] (kod ×1)
- **Açık işler:** [[20261223-163958-editor-menuleri-ccd8|23.12.2026 · editor-menuleri]]: gerçek Electron'da sağ tık menüsü konumu, girinti çevirme ve palette komutları elle denen…
- **Son devir notları:** [[20261223-100347-sekme-sabitleme-4380|23.12.2026 · sekme-sabitleme]] · [[20261223-093041-yer-imleri-satir-sonu-def3|23.12.2026 · yer-imleri-satir-sonu]]

- **Denetleyen testler:** `bookmarks.test.cjs`, `pinned-tabs.test.cjs`, `editor-menus.test.cjs`, `workflow-tools.test.cjs`
- **İzlediği kod:** `src/services/bookmarks.ts`, `src/services/bookmarkEditor.ts`, `src/services/editorBridge.ts`, `src/components/StatusCursor.tsx`, `src/services/pinnedTabs.ts`, `src/services/useTabGroups.ts`, `src/services/tabMenu.ts`, `src/components/TabContextMenu.tsx`, `src/services/indentTools.ts`, `src/components/StatusIndent.tsx`, `src/services/textTransforms.ts`, `src/services/editorToolCommands.ts`, `src/i18n/uiTextEditor.ts`, `src/services/compareDisk.ts`, `src/i18n/uiTextWorkflow.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[explorer]] (kod ×1, test ×1) · [[terminal]] (kod ×1, test ×1) · [[i18n]] (kod ×2) · [[ui-design]] (kod ×2)
- **Açık işler:** [[20261223-175241-workflow-ikinci-tur-5a3e|23.12.2026 · workflow-ikinci-tur]]: gerçek Electron'da elle denenmedi (sekme menüsü, görünüm menüsü, indirme/kaydetme pencere… · [[20261223-163958-editor-menuleri-ccd8|23.12.2026 · editor-menuleri]]: gerçek Electron'da sağ tık menüsü konumu, girinti çevirme ve palette komutları elle denen…
- **Son devir notları:** [[20261223-100347-sekme-sabitleme-4380|23.12.2026 · sekme-sabitleme]]
- **İlgili kararlar (tahmini):** [[karar-2026-12#06.12.2026 — Meta dosyaları ve satır sonu (electron taşıması sonrası)|06.12.2026 — Meta dosyaları ve satır sonu (electron taş…]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
