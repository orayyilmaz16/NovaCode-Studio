---
action: explorer
purpose: Gezgin (dosya ağacı): görünüm seçenekleri, filtre, sürükle-bırak taşıma, bağlam menüsü, simge stilleri, güvenlik kuralları
reads: [CLAUDE, PROJECT, STATE, security-kvkk, i18n, settings, ui-design]
writes: [CHANGELOG, DECISIONS, STATE, settings]
watches: [src/services/fileTreeUtils.ts, src/components/FileTree.tsx, src/services/explorerSmart.ts, electron/workspace/fs-ipc.cjs, src/components/FileTypeIcon.tsx, src/components/SidebarSection.tsx, src/data/fileIconLoaders.ts, src/mockFiles.ts, src/services/brandIcons.ts, src/services/fileOps.ts, src/services/useFileMoves.ts, src/services/useFileOperations.ts, src/services/useWorkspaceOpen.ts, src/services/fileUndo.ts]
enforcedBy: [scripts/tests/file-tree-utils.test.cjs, scripts/tests/explorer-smart.test.cjs, scripts/tests/tree-visibility.test.cjs, scripts/tests/fs-handlers.test.cjs, scripts/tests/file-ops.test.cjs, scripts/tests/panel-layout.test.cjs, scripts/tests/file-undo.test.cjs]
triggers: ["gezgin", "explorer", "dosya ağacı", "filtre", "sürükle", "taşı", "sırala", "gizli dosya", "klasör sıkıştır", "simge stili"]
type: aksiyon
---
# Aksiyon: Gezgin

`src/components/FileTree.tsx` (kenar çubuğu → Gezgin). Veriyi App'ten alır (`files`, `openFiles`, Git işaretleri); düzenleme işlemleri App'e geri döner (`onCreate`, `onRename`, `onMove`, `onDelete`, `onCloseAll`, `onOpenInTerminal`, `onOpenRecent`).

## Gizli ve takip dışı öğeler
`electron/workspace/fs-ipc.cjs` `scanDirectory` (12.12.2026'da `electron-main.cjs`'den ayrıldı): `IGNORED_DIRS` (node_modules, .git, .venv, dist…) ve `.gitignore` eşleşenleri atlanmaz; `ignored:true` + `lazy:true` ile boş döner, FileTree soluk çizer (`expIgnoredTip`) ve açılınca `onLoadChildren` → `fs:readDir {shallow:true}` ile tek seviye yükler (`@scope` klasörleri dahil). Ağaç üst sınırı 5000 öğe; sınır aşılınca klasör lazy olur. Ignored öğeler palet dosya dizinine girmez. SSH uzak ağaç değişmedi. Test: `tree-visibility.test.cjs`.

## Özellikler
- **Araç çubuğu (başlıkta, hep görünür):** Yeni dosya, Yeni klasör, Yenile, Filtrele, Görünüm seçenekleri (…). Klasör yokken soluk (`aria-disabled`) ve ipucu "Önce bir klasör aç" ([[ui-design]] kapalı düğme kuralı).
- **Filtre (Ctrl+F, ağaç odaktayken):** ada göre alt dize eşleşmesi, eşleşme vurgulanır, üst klasörler otomatik açılır, sonuç sayısı gösterilir; `Esc` temizler/kapatır. Eşleşen klasörün çocukları süzülmeden görünür.
- **Görünüm seçenekleri menüsü (✓ işaretli):** sıralama (klasörler önce / dosyalar önce / karışık / türe göre), gizli dosyaları göster, klasörleri sıkıştır (`a / b / c` tek satır), etkin dosyayı göster, girinti çizgileri, açık düzenleyiciler, Git durumu, simge stili (renkli rozet / sade tek renk), satır yüksekliği (sıkı 22 / rahat 28 / geniş 34 px). Her seçenek bir **ayardır** (`settingsSchema.json` → kategori `files`); menüden değiştirmek ayarlar sayfasındakiyle aynıdır, anında uygulanır ve saklanır.
- **Etkin dosyayı göster (`treeAutoReveal`):** sekme değişince/dosya açılınca üst klasörler açılır ve satıra kaydırılır (yalnız etkin dosya değişince; kullanıcının elle daralttığını sürekli geri açmaz).
- **Sürükle-bırak taşıma:** satır sürüklenip klasör satırına (ya da boş alana = kök) bırakılır; kapalı klasör üstünde 700 ms beklerse açılır; hedef vurgulanır. Geçersiz hedefler (zaten orada, klasörü kendi içine) vurgulanmaz/yapılmaz. Açık sekmeler yeni yola taşınır (`App.tsx` → `handleMove`).
- **Bağlam menüsü:** yeni dosya/klasör, yeniden adlandır (F2), sil (Del), yolu/göreli yolu kopyala, **Dosya gezgininde göster**, **Terminalde aç** (etkin kabuğa uygun `cd` — `terminalBridge` `cd` eylemi).
- **Açık düzenleyiciler:** hover'da "Tümünü kapat" (kaydedilmemiş varsa onay), kaydedilmemiş nokta, etkin satırda vurgu çubuğu.
- **Boş durumlar:** klasör yoksa ikonlu kart + Klasör/Dosya Aç düğmeleri + **Son açılanlar** (5); klasör boşsa "Yeni dosya/klasör"; filtre sonuçsuzsa mesaj.
- Çalışma alanı başlığı **yapışkan** (uzun ağaçta kayarken görünür).

## Güvenlik (bozulmaz)
Ana süreçteki dosya IPC'leri yolu doğrular (`electron/workspace/fs-ipc.cjs`; korumalar `electron/security/paths.cjs`, testi `fs-handlers.test.cjs`): `fs:renameItem` (taşıma dahil), `fs:createFile`, `fs:createFolder`, `fs:deleteItem` yalnız **açık çalışma klasörünün içinde** çalışır; kök klasörün kendisi silinemez/taşınamaz; hedef varsa **üzerine yazılmaz**; klasör kendi içine taşınamaz. `fs:writeFile` çalışma klasörü içinde ya da kullanıcının "Dosya Aç" diyaloğuyla seçtiği dosyalara yazar. `app:reveal` yalnız çalışma klasörü içindeki var olan yolları gösterir. `cd` komutu tırnak/kabuk metakarakteri içeren yolu reddeder.

## Ayarlar (kategori: Dosyalar ve kayıt)
`treeSort`, `treeShowHidden`, `treeCompactFolders`, `treeIconStyle`, `treeAutoReveal`, `treeDensity` (3 değer), `treeIndentGuides`, `showOpenEditors`, `showGitDecorations`. Yeni seçenek = şemaya satır + [[i18n]] `set_<id>` (8 dil) + `FileTree.tsx` içinde okuma + görünüm menüsüne öğe.

## Doğrulama
Geçici bir çalışma alanında (depo dışı) gerçek Electron + CDP: dosya→klasör, klasör→klasör taşıma diskte doğrulandı, klasörü kendi içine bırakma engellendi; IPC güvenliği (dışarı/dışarıdan taşıma, üzerine yazma) test edildi. **Not:** Vite'ın dosya izleyicisi silinen klasörü kısa süre "silinmeyi bekliyor" tutabilir (Windows); testleri depo içinde değil geçici klasörde yap.

## Denetim düzeltmeleri (17.11.2026)
Dosya izleyici: kendi içerik yazımımız 800 ms bastırılır, azami bekleme 1 sn, ignore listesi `out, build, target, .cache, .turbo, dist, .next`. `workspace:recent` asenkron ve 1 sn paylaşımlı.

## Denetim düzeltmeleri, ikinci dalga (17.11.2026)
Silme önce çöp kutusuna (`shell.trashItem`); başarısızsa onayla kalıcı silme. Klasör silinince alt sekmeler kapanır. Kök `.gitignore` desenleri (`electron/git/gitignore.cjs`): eşleşen klasörler görünür kalır ama yalnız ilk düzeyi taranır. Watcher olayında yalnız değişen klasörler (en çok 6) yeniden okunur. Yerel geçmiş ve zaman çizelgesi: bkz. [[security-kvkk]]; `electron/workspace/history.cjs`, `history:*` IPC, ayarlar `localHistory` ve `localHistoryMax`; Diff sekmesiyle karşılaştır, geri yükle, silinenleri kurtar. Sınır: yeniden adlandırılan dosyanın geçmişi eski yolda kalır.

**Klasörü kapat (25.11.2026):** `App.tsx` `handleCloseFolder` kaydedilmemişleri sorar (`confirmDirty`), sekmeleri onaysız kapatır, uzak oturumu keser, kök/ağaç/git durumunu sıfırlar ve `showLanding` açar. Girişler: Gezgin başlığında ev düğmesi (`onCloseFolder`), Dosya menüsü, komut paleti `closeFolder`. i18n: `expCloseFolder`.

**Ana sayfada kenar çubuğu (25.11.2026):** `sidebarShown` artık `showLanding`e bağlı değil; karşılama sayfasında da Gezgin açık kalır, yalnız kullanıcı kapatınca kapanır.

**Ayar çizimi (P-13, 29.11.2026):** bu bileşen `useSettings()` yerine `useSettingValue(id)` / `useSettingsActions()` kullanır; yalnız kendi ayarı değişince yeniden çizilir (kaydırıcı sürüklerken). Yeni ayar okuyan kod aynı yolu izler.

## Akıllı Gezgin (04.12.2026)
`src/services/explorerSmart.ts` (saf TS, testi `scripts/tests/explorer-smart.test.cjs`). **Tamamen yerel**: yalnız dosya yolu + açılış zamanı, `localStorage` (`nova.explorer.history.v1`, çalışma alanı başına, en çok 20 alan / 400 dosya / 12 damga), 3. partiye gitmez; KVKK etkisi yok. Çalışma alanı yolu içerebileceğinden dışa aktarım/analitiğe girmez.
- **Bulanık filtre (`fuzzyMatch`):** sıralı alt dizi + DP ile en iyi hizalama; bonus: bitişik, sözcük/camelCase başı, metin başı, düz alt dize. Ağaç süzme ve vurgu aynı fonksiyonu kullanır (`fuzzyTest`, `ranges`).
- **Öneri (`suggest`):** puan = frecency (yarı ömür 3 gün, ≤4) + Git değişikliği (2.5, silinen/klasör hariç) + birlikte açılma (20 dk pencere, ≤3) + komşuluk (0.6); etkin ve açık dosyalar önerilmez; ≥0.5 eşiği, en çok 5. Sebep etiketi en yüksek bileşenden gelir (`expSug*`).
- **Arayüz:** "Önerilen" bölümü (açık düzenleyicilerle çalışma alanı arasında, filtre varken gizli). Not: AI'lı öneri bilinçli eklenmedi (dosya adı dışarı gideceği için ayrı onay/KVKK kararı gerekir); kurucu 04.12.2026'da yerel algoritmayı seçti.
- **Üç nokta düğmesi:** menü açıkken basınca kapanır (`viewMenuWasOpen`: PopupMenu dışarı-tıklaması menüyü kapatınca click yeniden açmaz).

## Geliştirme modunda donma (04.12.2026)
Belirti: `npm run electron:dev` ile IDE açıkken (özellikle NovaCode-Studio klasörü açıkken) dosyalar değişince takılma. Depoda `.claude/worktrees` (ajan çalışma ağaçları, ~3.400 dosya, kaynak ağacından fazla) var; Vite'ın izleyicisi ve ana süreç izleyicisi bunları da izliyordu. Önlem: `vite.config.ts` `server.watch.ignored` (`.claude`, `.venv`, `dist`, `release`, `health-out`, `docs`, `scripts`, `*.md`), `electron-main.cjs` izleyicisi `.claude/worktrees` yolunu atlar (`isAgentWorktree`). **Not:** neden ölçülerek kanıtlanmadı (çalışan uygulamada profil alınmadı); donma sürerse DevTools Performance kaydı al.

## Ağaç yardımcıları (21.12.2026)
`findItem` ve `getAllFiles` `App.tsx`'ten `src/services/fileTreeUtils.ts`'e taşındı (saf işlev, derinlik sınırı 200, `file-tree-utils.test.cjs`). `App.tsx` 2551 → 2534 satır; kalan bölme adayları (`remapTabs`, panel açma/kapama işleyicileri) bileşen durumuna sıkı bağlı olduğundan ayrı, arayüz denetimli adımlara bırakıldı. Regresyon ağı: `npm run smoke:ui` / `smoke:matrix` (24 kombinasyon).

## Dosya işlemleri kancası (22.12.2026)
Ağacı yenileme, oluşturma, taşıma/yeniden adlandırma (açık sekmeleri yeni yola çevirir) ve silme `src/services/useFileOperations.ts` kancasına taşındı; davranış aynı, durum App.tsx'te kalır. Yol çevirme (`remapPath`) ve diske yazma mantığı eski yerlerinde (`appHelpers.ts`, `fileOps.ts`, `useFileMoves.ts`).

## Çoğalt (22.12.2026)
Bağlam menüsü **Çoğalt**: `duplicateName` (`fileTreeUtils.ts`, saf, büyük/küçük harfe duyarsız) çakışmayan "ad copy.uzantı" adını üretir, `useFileOperations.handleDuplicate` kopyalar, ağacı yeniler ve dosyaysa açar. Ana süreçte `fs:copyItem` (`fs-ipc.cjs`): yalnız yerel, kaynak ve hedef çalışma klasörü içinde, var olanı ezmez, klasörü kendi içine kopyalamaz, kök/üst düzey sembolik bağ reddedilir. Testler: `fs-handlers.test.cjs` (sınırlar), `file-tree-utils.test.cjs` (ad üretimi ve bağlar). Karar: DECISIONS 22.12.2026.

## Çalışma alanı açma kancası ve Kopyala/Kes/Yapıştır (22.12.2026)
Klasör iletişim kutusu, WSL, son açılanlar ve önizleme/geri alma/uygulama mantığı `src/services/useWorkspaceOpen.ts` kancasına taşındı (davranış aynı; sonradan tanımlanan `refreshGitStatus` ve `handleOpenFilesViaInput` işlev olarak geçer). Gezgin bağlam menüsü ve Ctrl+C/X/V: **Kopyala/Kes/Yapıştır** uygulama içi panoyla çalışır (sistem panosuna yazılmaz): kopya yapıştırınca `copyItem` ile çoğalır (ad çakışırsa "copy"), kes yapıştırınca `onMove` ile taşınır; aynı klasöre kesip yapıştırmak bir şey yapmaz; filtre kutusunda tuşlar normal metin işlemi olarak kalır.

## Ctrl+sürükle kopyalama (22.12.2026)
Sürükle-bırakta Ctrl (macOS'ta Option/Alt) basılıysa taşıma yerine kopyalanır (`dropEffect: copy`, `effectAllowed: copyMove`); kopya aynı klasöre bırakılırsa çoğaltır, klasör kendi içine bırakılamaz. Kopya `onPaste(item, 'copy', hedef)` yolunu kullanır, yeni IPC yok. Gerçek arayüz sınaması: `e2e:live` `explorer` senaryosu.

## Geri al (Ctrl+Z) ve çoklu seçim (22.12.2026)
**Geri al:** `fileUndo.ts` son 30 işlemi bellekte tutar (yeniden adlandırma, taşıma, kopya/çoğaltma; çalışma klasörü değişince sıfırlanır, diske yazılmaz). Ters işlem: taşıma/adlandırma `renameItem(to, from)` ile (hedef doluysa ana süreç reddeder ve hata günlüğe yazılır), kopya **çöp kutusuna** gider; geri alma hiçbir zaman kalıcı silme istemez. Silme zaten çöp kutusuna gider, oluşturma "Sil" ile geri alınır. Kısayol Ctrl+Z (giriş alanında devre dışı) ve menü satırı.
**Çoklu seçim:** Ctrl/Cmd+tık ekler/çıkarır, Shift+tık aralık seçer, Ctrl+A tümünü seçer, Esc temizler. Seçili öğelere Kopyala/Kes/Yapıştır, toplu sürükle (Ctrl: kopya) ve toplu Sil (tek onay, çöp kutusu) uygulanır; seçilen klasörün içindeki öğe ayrıca işlenmez (`dropNested`). Yapıştırma sırayla çalışır (ad çakışması ve ağaç yenileme yarışmaz). Gerçek arayüz sınaması: `e2e:live` `explorer` senaryosu.

## Geri al: oluşturma, klavyeyle çoklu seçim, erişilebilirlik (22.12.2026)
Geri al artık yeni dosya/klasör oluşturmayı da kapsar (`kind: 'create'`, ters işlem çöp kutusu). **Önemli güvenlik notu:** `fs:createFile` var olan dosyaya dokunmadan başarı döner; bu yüzden oluşturma yalnız öğe önceden YOKSA kaydedilir, aksi halde geri alma kullanıcının var olan dosyasını çöpe atardı. Klavyeyle çoklu seçim: Shift+Yukarı/Aşağı aralık seçer, Ctrl+Boşluk odaktaki satırı ekler/çıkarır. Erişilebilirlik: ağaçta `aria-multiselectable="true"`, seçili satırlarda `aria-selected`, seçim sayısı gizli `aria-live="polite"` bölgesinden duyurulur.

## Özellikler, ad/yol kopyalama, kısayollar (22.12.2026)
Bağlam menüsüne **Adı kopyala**, **Özellikler** (boyut, son değişiklik, klasörde öğe sayısı; çıktı paneline yazılır) ve çoklu seçimde **Yolları kopyala / Göreli yolları kopyala** (satır satır) eklendi. Kısayollar: Alt+Enter Özellikler, Shift+Alt+C yolu kopyala (Ctrl ile göreli). Yeni IPC `fs:statItem` (electron/workspace/fs-ipc.cjs): salt okunur `lstat`, yalnız yerel ve çalışma klasörü içi (dışı reddedilir), dosya içeriği okunmaz, uzak (SSH) reddedilir; klasörde yalnız `readdir` sayısı döner. KVKK: veri cihazdan çıkmaz, kayıt tutulmaz.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[i18n]] · [[settings]] · [[ui-design]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[STATE]] · [[settings]]
- **Kullanıcı belgesi:** [[Editor-ve-Gezgin]] · [[Editor-and-Explorer]]
- **Denetleyen testler:** `file-tree-utils.test.cjs`, `explorer-smart.test.cjs`, `tree-visibility.test.cjs`, `fs-handlers.test.cjs`, `file-ops.test.cjs`, `panel-layout.test.cjs`, `file-undo.test.cjs`
- **İzlediği kod:** `src/services/fileTreeUtils.ts`, `src/components/FileTree.tsx`, `src/services/explorerSmart.ts`, `electron/workspace/fs-ipc.cjs`, `src/components/FileTypeIcon.tsx`, `src/components/SidebarSection.tsx`, `src/data/fileIconLoaders.ts`, `src/mockFiles.ts`, `src/services/brandIcons.ts`, `src/services/fileOps.ts`, `src/services/useFileMoves.ts`, `src/services/useFileOperations.ts`, `src/services/useWorkspaceOpen.ts`, `src/services/fileUndo.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Son devir notları:** [[20261222-183930-gezgin-ozellikler-kopyala-9e11|22.12.2026 · gezgin-ozellikler-kopyala]] · [[20261222-181315-gezgin-olustur-geri-al-klavye-a11y-0c56|22.12.2026 · gezgin-olustur-geri-al-klavye-a11y]] · [[20261222-172401-gezgin-geri-al-coklu-secim-b4f3|22.12.2026 · gezgin-geri-al-coklu-secim]]
- **İlgili kararlar (tahmini):** [[DECISIONS#22.12.2026 — Gezgin Geri al ve çoklu seçim|22.12.2026 — Gezgin Geri al ve çoklu seçim]] · [[DECISIONS#22.12.2026 — Gezgin Kopyala/Kes/Yapıştır uygulama içi panoyla|22.12.2026 — Gezgin Kopyala/Kes/Yapıştır uygulama içi p…]] · [[DECISIONS#22.12.2026 — Gezgin "Çoğalt" ve `fs copyItem` kanalı|22.12.2026 — Gezgin "Çoğalt" ve `fs:copyItem` kanalı]] · [[karar-2026-12#06.12.2026 — Electron modülleri `electron/<konu>/` altına taşındı|06.12.2026 — Electron modülleri `electron/<konu>/` altı…]] · [[karar-2026-12#06.12.2026 — Meta dosyaları ve satır sonu (electron taşıması sonrası)|06.12.2026 — Meta dosyaları ve satır sonu (electron taş…]]
- **Son sürümler (tahmini):** [[v1.34.0]] · [[v1.19.10]] · [[v1.19.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

**Bkz:** [[templates]] (şablondan yeni proje).

## Dosya oluşturma/silme servisi (18.12.2026)
`src/services/fileOps.ts` (`createOnDisk`, `deleteOnDisk`, `buildTargetPath`, `tabIdsUnder`): App.tsx'ten taşındı, davranış aynı (App.tsx 2594 → 2577 satır). Bağımlılıklar dışarıdan verilir; `scripts/tests/file-ops.test.cjs` ayırıcı/iç içe yol, kardeş klasör ("src" ≠ "srcx") eşlemesi, hata yolunda sekmenin kapanmaması (B-03), çöp kutusu başarısız + onay → kalıcı silme akışını sınar. Mock (klasörsüz) yolu App.tsx'te kaldı. Güvenlik ana süreçte (`fs:createFile/createFolder/deleteItem`) denetlenir; servis yetki vermez.

## Panel yerleşim kararları (18.12.2026)
`src/services/panelLayout.ts` (saf): `pickSidebarTab` (etkin sekmeye tekrar basınca kapat; `force` kısayolda kapatmaz, git'i çağıran yeniler), `zenToggle` (düzen kopyası saklanır/geri gelir), `closeInlineAi`, `aiToggleAction` (ajan penceresi açıksa odaklan), `isRightPanelOverlay` (editöre ≥300 px kalmıyorsa sağ panel üstüne biner). App.tsx yalnız durumu yazar ve yan etkileri (alışkanlık sayımı, git yenileme) tetikler; `scripts/tests/panel-layout.test.cjs` 21 denetimle sınar. Ölçüm: Ctrl+B senaryosu taşıma öncesi ve sonrası aynı (16 commit / 815 çizim). Panellerin JSX'i (LazyPanel sarmalayıcıları) bilinçli olarak App.tsx'te: prop yüzeyi çok geniş, saf mantık yok, getirisi düşük.

