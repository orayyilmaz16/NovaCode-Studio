---
action: explorer
purpose: Gezgin (dosya ağacı): görünüm seçenekleri, filtre, sürükle-bırak taşıma, bağlam menüsü, simge stilleri, güvenlik kuralları
reads: [CLAUDE, PROJECT, STATE, security-kvkk, i18n, settings, ui-design, remote-ssh, performance, editor-tools, git-github, testing]
writes: [CHANGELOG, DECISIONS, STATE, settings]
watches: [src/services/recentFolders.ts, src/services/fileTreeUtils.ts, src/components/FileTree.tsx, src/services/explorerSmart.ts, electron/workspace/fs-ipc.cjs, src/components/FileTypeIcon.tsx, src/components/SidebarSection.tsx, src/data/fileIconLoaders.ts, src/mockFiles.ts, src/services/brandIcons.ts, src/services/fileOps.ts, src/services/useFileMoves.ts, src/services/useFileOperations.ts, src/services/useWorkspaceOpen.ts, src/services/fileUndo.ts, src/services/bulkRename.ts, electron/workspace/zip.cjs, src/services/changedFilter.ts, src/i18n/uiTextWorkflow.ts, src/services/treeFilter.ts, src/services/changedNav.ts, src/i18n/uiTextEdExplorer.ts]
enforcedBy: [scripts/tests/recent-forget.test.cjs, scripts/tests/file-tree-utils.test.cjs, scripts/tests/explorer-smart.test.cjs, scripts/tests/tree-visibility.test.cjs, scripts/tests/fs-handlers.test.cjs, scripts/tests/file-ops.test.cjs, scripts/tests/panel-layout.test.cjs, scripts/tests/file-undo.test.cjs, scripts/tests/bulk-rename.test.cjs, scripts/tests/zip.test.cjs, scripts/tests/workflow-tools.test.cjs, scripts/tests/editor-explorer.test.cjs]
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

## Geçmiş ayrıntılar
17.11–22.12.2026 arası denetim düzeltmeleri, Akıllı Gezgin, ağaç yardımcıları, dosya işlemleri/çalışma alanı kancaları, Çoğalt, Kopyala/Kes/Yapıştır, Ctrl+sürükle, Geri al ve çoklu seçim bölümleri [[docs/brain/details/explorer-gecmis|explorer-gecmis]] notuna taşındı (içerik değişmedi). Kurallar ve güvenlik sınırları bu notta kalır.

## Güncel özellikler (özet)
Ayrıntı, güvenlik gerekçesi ve testler [[details/explorer-gecmis|explorer-gecmis]] içinde:
- **Dosya işlemleri:** Kopyala/Kes/Yapıştır, Çoğalt, Geri al, çoklu seçim, **toplu yeniden adlandırma** (`bulkRename.ts`), **iki dosyayı karşılaştır**, **dosya geçmişi**, **Özellikler**.
- **Dosya taşıma/aktarma:** **içeri aktar** (yalnız yerel seçici; sürükle-bırak bilerek yok), **Zip'le / Zip'i çıkar** (`electron/workspace/zip.cjs`, saldırı korumalı).
- **Görünüm:** sıralama (ad, tür, **son değiştirilen**, **boyut**; `fs:statMany`), satırlarda `content-visibility` ([[actions/performance|performance]]).
- **Uzak çalışma alanı:** kopya ve özellikler uzakta da çalışır ([[actions/remote-ssh|remote-ssh]]); güvenlik: [[actions/security-kvkk|security-kvkk]].

## Son klasörleri yönetme (23.12.2026)
- **Ne:** Karşılama sayfasındaki ve boş Gezgin'deki "Son açılanlar" satırlarında X (o klasörü listeden çıkar; fare/odakla görünür, klavyeyle Tab) ve başlıkta X (listeyi temizle). IPC `workspace:recent-forget` (`fs-ipc.cjs`, preload `forgetRecentFolder`): dizge yol (≤4096) ya da `null` kabul eder, diğerini reddeder; yalnız `recent-folders.json` kaydını günceller, **diskteki klasöre dokunmaz**. İstemci: `recentFolders.ts` `forgetRecentFolder`. Metinler `uiTextExplorerNav.ts` (`expRecentRemove`, `expRecentClear`). Test: `recent-forget.test.cjs`.
- **Sonuç:** çıkarılan klasör `workspace:open` ile açılamaz (liste doğrulaması); klasör son oturum olarak kayıtlıysa bir sonraki açılışta otomatik geri yüklenmez, yeniden Klasör Aç diyaloğuyla seçilir.
- **KVKK:** bu bir **silme/unutma** özelliğidir: veri = klasör yolları (yerelde `userData`); amaç = kullanıcı geçmişi kontrolü; yeni veri toplanmaz, aktarım yok.

## Yalnız değişen dosyalar (23.12.2026, ikinci tur)
Görünüm seçenekleri (…) menüsünde **Yalnız değişen dosyalar** (✓): ağaç Git işaretleri (`gitDecor`) ile budanır; yalnız değişen dosyalar ve onlara giden klasörler kalır, klasörler açık gelir. Saf işlev `src/services/changedFilter.ts` (`pruneToChanged`, kaynak ağacı değiştirmez); içi henüz okunmamış (lazy) klasör, üst klasör işaretliyse korunur ve açılınca budanır. Git deposu yoksa ya da "Git işaretlerini göster" ayarı kapalıysa menü öğesi pasiftir (ipucu nedenini söyler); değişen dosya yoksa "Değişen dosya yok" notu çıkar. Görünüm yalnız oturumluk (`FileTree` durumu), **yeni ayar anahtarı yok**; filtre kutusu (Ctrl+F) bununla birlikte çalışır. Süzgeç açıkken filtre düğmesi etkin görünür. **KVKK:** yeni veri toplanmaz; mevcut Git durumu yalnız yerelde süzülür. Metinler `src/i18n/uiTextWorkflow.ts`. Test: `scripts/tests/workflow-tools.test.cjs`. Elle denenmedi: gerçek Electron'da menü ve sanal liste (500+ satır) davranışı.

## Tür süzgeci ve kalıcı "yalnız değişenler" (23.12.2026, üçüncü tur)
- **Tür süzgeci:** filtre kutusu (Ctrl+F) artık `ext:ts`, `ext:ts,tsx`, `.md` yazımını anlar ve ad parçasıyla birleşir (`ext:ts auth`). Saf işlev `src/services/treeFilter.ts` (`parseTreeFilter`, `matchesExt`): eşleşme dosya adının sonuna bakar (`.test.ts`, `.gitignore` çalışır), büyük/küçük harf duyarsız, en çok 8 tür. Tür verilince eşleşmeyen dosya ve boş kalan klasörler gizlenir. Kutuya fare ile gelince ipucu (`eeFilterHelp`) söz dizimini anlatır.
- **Kalıcı görünüm:** "Yalnız değişen dosyalar" artık ayardır (`treeChangedOnly`, Dosyalar → Gezgin, varsayılan kapalı; Görünüm menüsü ve Ayarlar aynı değeri değiştirir). Güvenlik ağı: çalışma klasörü Git deposu değilse (ya da Git işaretleri kapalıysa) ayar açık olsa da ağaç **budanmaz** (`gitRepo` prop'u, App `gitStatus.isRepo`); menü öğesi o durumda pasiftir ama ayar açıksa kapatılabilir.
- **Gezinti komutları:** palette **Sonraki / Önceki değişen dosya** (`nova:changed-nav`, uçlarda sarar, `changedNav.ts`): yerel Git durumundan (App'in zaten tuttuğu `gitStatus`) alfabetik liste; silinen dosyalar ve izlenmeyen klasör kayıtları dışarıda. Dosya `nova:open-file` olayıyla açılır. GitHub oturumu yoksa (`git:status` kilitli) ya da depo değilse kutucuk ve ekran okuyucu duyurusu nedenini söyler. Kısayol atanmadı (kullanıcı Klavye Kısayolları'ndan değil, palette ile kullanır).
- **KVKK:** yeni veri toplanmaz, yeni IPC yok; Git durumu yalnız yerelde süzülür. Metinler `src/i18n/uiTextEdExplorer.ts` (8 dil). Test: `scripts/tests/editor-explorer.test.cjs`. Elle denenmedi: gerçek Electron'da tür süzgeci ve Görünüm menüsü; Git durumu e2e'de GitHub oturumu istediği için değişen dosyalar gezintisi gerçek Git deposunda denenemedi (birim testli).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[i18n]] · [[settings]] · [[ui-design]] · [[remote-ssh]] · [[performance]] · [[editor-tools]] · [[git-github]] · [[testing]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[STATE]] · [[settings]]
- **Kullanıcı belgesi:** [[Editor-ve-Gezgin]] · [[Editor-and-Explorer]]
- **Ayrıntı notları:** [[explorer-gecmis]]
- **Denetleyen testler:** `recent-forget.test.cjs`, `file-tree-utils.test.cjs`, `explorer-smart.test.cjs`, `tree-visibility.test.cjs`, `fs-handlers.test.cjs`, `file-ops.test.cjs`, `panel-layout.test.cjs`, `file-undo.test.cjs`, `bulk-rename.test.cjs`, `zip.test.cjs`, `workflow-tools.test.cjs`, `editor-explorer.test.cjs`
- **İzlediği kod:** `src/services/recentFolders.ts`, `src/services/fileTreeUtils.ts`, `src/components/FileTree.tsx`, `src/services/explorerSmart.ts`, `electron/workspace/fs-ipc.cjs`, `src/components/FileTypeIcon.tsx`, `src/components/SidebarSection.tsx`, `src/data/fileIconLoaders.ts`, `src/mockFiles.ts`, `src/services/brandIcons.ts`, `src/services/fileOps.ts`, `src/services/useFileMoves.ts`, `src/services/useFileOperations.ts`, `src/services/useWorkspaceOpen.ts`, `src/services/fileUndo.ts`, `src/services/bulkRename.ts`, `electron/workspace/zip.cjs`, `src/services/changedFilter.ts`, `src/i18n/uiTextWorkflow.ts`, `src/services/treeFilter.ts`, `src/services/changedNav.ts`, `src/i18n/uiTextEdExplorer.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[editor-tools]] (kod ×2, test ×2) · [[terminal]] (kod ×1, test ×1) · [[i18n]] (kod ×2) · [[search-palette]] (test ×1)
- **Son devir notları:** [[20261223-110443-yer-imi-listesi-siralama-d7ee|23.12.2026 · yer-imi-listesi-siralama]] · [[20261223-104053-gezgin-zip-cf2e|23.12.2026 · gezgin-zip]] · [[20261223-103211-gezgin-iceri-aktar-a0ca|23.12.2026 · gezgin-iceri-aktar]]
- **İlgili kararlar (tahmini):** [[DECISIONS#23.12.2026 — Editör + gezgin üçüncü tur tür süzgeci, sekme grupları, "Kaydedilmedi" geri alınca kalkar, girinti geri alma, arama önayarları, kalıcı "yalnız değişenler" (yeni bağımlılık/IPC yok, veri cihazdan çıkmaz)|23.12.2026 — Editör + gezgin üçüncü tur: tür süzgeci, s…]] · [[DECISIONS#23.12.2026 — Editör/gezgin/terminal ikinci tur diskle karşılaştır, yalnız değişen dosyalar, terminal çıktısını kaydet (yeni bağımlılık/IPC/ayar yok, veri cihazdan çıkmaz)|23.12.2026 — Editör/gezgin/terminal ikinci tur: diskle …]] · [[DECISIONS#23.12.2026 — Aksiyon notları büyüyünce tarihli bölümler `details/`e taşınır; ilişkiler `reads` ile kurulur|23.12.2026 — Aksiyon notları büyüyünce tarihli bölümler…]] · [[DECISIONS#23.12.2026 — Sohbet bağlamında gizli dosya koruması|23.12.2026 — Sohbet bağlamında gizli dosya koruması]] · [[DECISIONS#22.12.2026 — Gezgin Geri al ve çoklu seçim|22.12.2026 — Gezgin Geri al ve çoklu seçim]]

- **İlgili kararlar (tahmini):** [[DECISIONS#23.12.2026 — Terminal üçüncü tur tek komutun çıktısı (kopyala/kaydet, ana süreçte kayıt penceresi), 2-4 terminalli bölme (yan yana/alt alta, sürüklenen ayırıcı), hücre bazlı konumlar|23.12.2026 — Terminal üçüncü tur: tek komutun çıktısı (…]] · [[DECISIONS#23.12.2026 — Editör/gezgin/terminal ikinci tur diskle karşılaştır, yalnız değişen dosyalar, terminal çıktısını kaydet (yeni bağımlılık/IPC/ayar yok, veri cihazdan çıkmaz)|23.12.2026 — Editör/gezgin/terminal ikinci tur: diskle …]] · [[DECISIONS#23.12.2026 — Aksiyon notları büyüyünce tarihli bölümler `details/`e taşınır; ilişkiler `reads` ile kurulur|23.12.2026 — Aksiyon notları büyüyünce tarihli bölümler…]] · [[DECISIONS#23.12.2026 — Sohbet bağlamında gizli dosya koruması|23.12.2026 — Sohbet bağlamında gizli dosya koruması]] · [[DECISIONS#22.12.2026 — Gezgin Geri al ve çoklu seçim|22.12.2026 — Gezgin Geri al ve çoklu seçim]]
- **Son sürümler (tahmini):** [[v1.35.0]] · [[v1.34.0]] · [[v1.19.10]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

**Bkz:** [[templates]] (şablondan yeni proje).

## Dosya oluşturma/silme servisi (18.12.2026)
`src/services/fileOps.ts` (`createOnDisk`, `deleteOnDisk`, `buildTargetPath`, `tabIdsUnder`): App.tsx'ten taşındı, davranış aynı (App.tsx 2594 → 2577 satır). Bağımlılıklar dışarıdan verilir; `scripts/tests/file-ops.test.cjs` ayırıcı/iç içe yol, kardeş klasör ("src" ≠ "srcx") eşlemesi, hata yolunda sekmenin kapanmaması (B-03), çöp kutusu başarısız + onay → kalıcı silme akışını sınar. Mock (klasörsüz) yolu App.tsx'te kaldı. Güvenlik ana süreçte (`fs:createFile/createFolder/deleteItem`) denetlenir; servis yetki vermez.

## Panel yerleşim kararları (18.12.2026)
`src/services/panelLayout.ts` (saf): `pickSidebarTab` (etkin sekmeye tekrar basınca kapat; `force` kısayolda kapatmaz, git'i çağıran yeniler), `zenToggle` (düzen kopyası saklanır/geri gelir), `closeInlineAi`, `aiToggleAction` (ajan penceresi açıksa odaklan), `isRightPanelOverlay` (editöre ≥300 px kalmıyorsa sağ panel üstüne biner). App.tsx yalnız durumu yazar ve yan etkileri (alışkanlık sayımı, git yenileme) tetikler; `scripts/tests/panel-layout.test.cjs` 21 denetimle sınar. Ölçüm: Ctrl+B senaryosu taşıma öncesi ve sonrası aynı (16 commit / 815 çizim). Panellerin JSX'i (LazyPanel sarmalayıcıları) bilinçli olarak App.tsx'te: prop yüzeyi çok geniş, saf mantık yok, getirisi düşük.

