---
action: explorer
purpose: Gezgin (dosya ağacı): görünüm seçenekleri, filtre, sürükle-bırak taşıma, bağlam menüsü, simge stilleri, güvenlik kuralları
reads: [CLAUDE, PROJECT, STATE, security-kvkk, i18n, settings, ui-design]
writes: [CHANGELOG, DECISIONS, STATE, settings]
watches: [src/services/fileTreeUtils.ts, src/components/FileTree.tsx, src/services/explorerSmart.ts, electron/workspace/fs-ipc.cjs, src/components/FileTypeIcon.tsx, src/components/SidebarSection.tsx, src/data/fileIconLoaders.ts, src/mockFiles.ts, src/services/brandIcons.ts, src/services/fileOps.ts, src/services/useFileMoves.ts, src/services/useFileOperations.ts, src/services/useWorkspaceOpen.ts, src/services/fileUndo.ts, src/services/bulkRename.ts, electron/workspace/zip.cjs]
enforcedBy: [scripts/tests/file-tree-utils.test.cjs, scripts/tests/explorer-smart.test.cjs, scripts/tests/tree-visibility.test.cjs, scripts/tests/fs-handlers.test.cjs, scripts/tests/file-ops.test.cjs, scripts/tests/panel-layout.test.cjs, scripts/tests/file-undo.test.cjs, scripts/tests/bulk-rename.test.cjs, scripts/tests/zip.test.cjs]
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

## Özellikler, ad/yol kopyalama, kısayollar (22.12.2026)
Bağlam menüsüne **Adı kopyala**, **Özellikler** (boyut, son değişiklik, klasörde öğe sayısı; çıktı paneline yazılır) ve çoklu seçimde **Yolları kopyala / Göreli yolları kopyala** (satır satır) eklendi. Kısayollar: Alt+Enter Özellikler, Shift+Alt+C yolu kopyala (Ctrl ile göreli). Yeni IPC `fs:statItem` (electron/workspace/fs-ipc.cjs): salt okunur `lstat`, yalnız yerel ve çalışma klasörü içi (dışı reddedilir), dosya içeriği okunmaz, uzak (SSH) reddedilir; klasörde yalnız `readdir` sayısı döner. KVKK: veri cihazdan çıkmaz, kayıt tutulmaz.

## İki dosyayı karşılaştır (23.12.2026)
Çoklu seçimde tam iki dosya seçiliyken menüde **Seçilenleri karşılaştır** (`expCompare`): `useFileOperations.handleCompare` iki dosyayı `fs:readFile` ile okur (çalışma klasörü sınırı ve ikili/büyük dosya reddi mevcut kanalda), açık sekmede kaydedilmemiş düzenleme varsa disk yerine o içerik kullanılır, mevcut fark sekmesi altyapısıyla (`DiffInfo`, kimlik `diff:compare:<a>|<b>`) yan yana fark açar. Git gerekmez, yeni IPC yok, veri cihazdan çıkmaz. İkili/çok büyük dosyada fark sekmesi uyarı notu gösterir.

## Dosya geçmişini göster (23.12.2026)
Sağ tık menüsüne **Dosya geçmişini göster** eklendi (yalnız dosyalarda); Git panelinde o dosyanın commit listesi açılır. Ayrıntı [[actions/git-github|git-github]].

## Toplu yeniden adlandırma (23.12.2026)
Aynı klasörden en az iki öğe seçiliyken sağ tık → **Toplu yeniden adlandır…** (en çok 200 öğe). `BulkRenameDialog` (AppDialogs.tsx, mevcut `Shell` kalıbı, yeni yüzey yok) desen ister: `{ad}` uzantısız ad, `{ext}` noktalı uzantı, `{n}` sıra, `{n:3}` sıfır dolgulu; ilk 12 satırlık canlı önizleme gösterir, hata varsa **Uygula kapalıdır**. Plan saf mantıktır (`src/services/bulkRename.ts`): boş ad, geçersiz karakter (`\ / : * ? " < > |`, denetim karakterleri), `.`/`..`, sonda nokta/boşluk, Windows ayrılmış adları (CON, NUL, COM1…), 200 karakter üstü, iki öğenin aynı ada gitmesi (büyük/küçük harfe duyarsız), klasörde seçili olmayan aynı adlı öğe → reddedilir. Uygulama: her öğe için mevcut `onRename` (ana süreç yolu ve çakışmayı yine doğrular, açık sekmeler yeni yola geçer, her biri Geri al yığınına yazılır). KVKK: yalnız dosya adları bellekte işlenir. Testler: `bulk-rename.test.cjs`, `e2e-live` gezgin senaryosu (gerçek diskte toplu-1/2/3.txt).

## İçeri aktar (23.12.2026)
Sağ tık (klasör, dosya ya da boş alan) → **İçeri aktar…**: dosya/klasörler ana sürecin açtığı yerel seçiciyle seçilir ve hedef klasöre kopyalanır (`fs:importFiles`, `useFileOperations.handleImport`; her kopya Geri al yığınına yazılır, çöp kutusuna gider). **Neden sürükle-bırak değil:** OS'tan bırakılan yolu ana süreç doğrulayamaz; arayüz sahte yol gönderip makinedeki herhangi bir dosyayı çalışma klasörüne kopyalatabilirdi (okuma ilkeli). Seçici yalnız ana süreç tarafından açılabildiğinden kaynak kullanıcının bilinçli seçimidir. Sınırlar: hedef çalışma klasörü (kök dahil) içinde olmalı, yalnız yerel; var olanı ezmez (atlar), sembolik bağ ve gizli dosya (`SECRET_FILE`: .env, anahtar, kimlik bilgisi) kopyalanmaz, çalışma klasörünü kendi içine aktarmak atlanır, en çok 2000 öğe ve 500 MB. KVKK: veri cihazdan çıkmaz. Testler: `fs-handlers.test.cjs`.

## Zip'le / Zip'i çıkar (23.12.2026)
Sağ tık → **Zip'le** (bir ya da aynı klasörden birkaç öğe) ve **Zip'i çıkar** (tek `.zip` dosyası). Bağımlılık eklenmedi: `electron/workspace/zip.cjs` yalnız Node `zlib` ile küçük bir okuyucu/yazıcıdır (deflate/stored, CRC32). IPC: `fs:zipItems`, `fs:unzip` (`fs-ipc.cjs`); yalnız yerel, çalışma klasörü içi, uzak (SSH) reddedilir. **Zip'lerken:** `<ad>.zip` aynı klasöre yazılır, var olan ezilmez (`ad (2).zip`), sembolik bağ ve gizli dosya (`SECRET_FILE`) atlanır, en çok 5000 öğe / 500 MB. **Çıkarırken:** arşiv bellekte tümden doğrulanır, tek kötü girdi tüm arşivi reddettirir (kısmi çıkarma yok): zip-slip (`..`, mutlak yol, sürücü harfi, NUL, `.`), şifreli, zip64, bilinmeyen yöntem, bomba (öğe/toplam/tek dosya sınırı, oran ≥200x ve >1 MB, başlıkta yalan boyut `maxOutputLength` ile), CRC uyuşmazlığı; sembolik bağ girdisi atlanır, gizli dosya yazılmaz; hedef klasör arşivin yanında yeni (`<ad>`/`<ad> (2)`), dosyalar `wx` ile açılır; yol ikinci kez `path.relative` ile denetlenir. Her ikisi Geri al yığınına `create` olarak yazılır (çöp kutusu). KVKK: veri cihazdan çıkmaz. Testler: `zip.test.cjs` (gidiş-dönüş, Python `zipfile` ile çapraz doğrulama, saldırı girdileri), `fs-handlers.test.cjs`.

## Son değiştirilen / boyut sıralaması (23.12.2026)
`treeSort` seçeneklerine `modified` (en yeni önde) ve `size` (en büyük önde) eklendi (klasörler önde kalır; bilinmeyenler sonda). Ağaç taramasına stat eklenmedi (büyük depolarda yavaşlatırdı): bu sıralama seçiliyken FileTree görünen ağaçtaki en çok 5000 yolun mtime/boyutunu `fs:statMany` ile ister. IPC yalnız yerel ve çalışma klasörü içi yolları yanıtlar, dışındakini sessizce atlar (varlık sızdırmaz), istek 5000 yolla sınırlı. Test: `fs-handlers.test.cjs`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[i18n]] · [[settings]] · [[ui-design]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[STATE]] · [[settings]]
- **Kullanıcı belgesi:** [[Editor-ve-Gezgin]] · [[Editor-and-Explorer]]
- **Ayrıntı notları:** [[explorer-gecmis]]
- **Denetleyen testler:** `file-tree-utils.test.cjs`, `explorer-smart.test.cjs`, `tree-visibility.test.cjs`, `fs-handlers.test.cjs`, `file-ops.test.cjs`, `panel-layout.test.cjs`, `file-undo.test.cjs`, `bulk-rename.test.cjs`, `zip.test.cjs`
- **İzlediği kod:** `src/services/fileTreeUtils.ts`, `src/components/FileTree.tsx`, `src/services/explorerSmart.ts`, `electron/workspace/fs-ipc.cjs`, `src/components/FileTypeIcon.tsx`, `src/components/SidebarSection.tsx`, `src/data/fileIconLoaders.ts`, `src/mockFiles.ts`, `src/services/brandIcons.ts`, `src/services/fileOps.ts`, `src/services/useFileMoves.ts`, `src/services/useFileOperations.ts`, `src/services/useWorkspaceOpen.ts`, `src/services/fileUndo.ts`, `src/services/bulkRename.ts`, `electron/workspace/zip.cjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Son devir notları:** [[20261223-110443-yer-imi-listesi-siralama-d7ee|23.12.2026 · yer-imi-listesi-siralama]] · [[20261223-104053-gezgin-zip-cf2e|23.12.2026 · gezgin-zip]] · [[20261223-103211-gezgin-iceri-aktar-a0ca|23.12.2026 · gezgin-iceri-aktar]]
- **İlgili kararlar (tahmini):** [[DECISIONS#23.12.2026 — Sohbet bağlamında gizli dosya koruması|23.12.2026 — Sohbet bağlamında gizli dosya koruması]] · [[DECISIONS#22.12.2026 — Gezgin Geri al ve çoklu seçim|22.12.2026 — Gezgin Geri al ve çoklu seçim]] · [[DECISIONS#22.12.2026 — Gezgin Kopyala/Kes/Yapıştır uygulama içi panoyla|22.12.2026 — Gezgin Kopyala/Kes/Yapıştır uygulama içi p…]] · [[DECISIONS#22.12.2026 — Gezgin "Çoğalt" ve `fs copyItem` kanalı|22.12.2026 — Gezgin "Çoğalt" ve `fs:copyItem` kanalı]] · [[karar-2026-12#06.12.2026 — Electron modülleri `electron/<konu>/` altına taşındı|06.12.2026 — Electron modülleri `electron/<konu>/` altı…]]
- **Son sürümler (tahmini):** [[v1.34.0]] · [[v1.19.10]] · [[v1.19.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

**Bkz:** [[templates]] (şablondan yeni proje).

## Dosya oluşturma/silme servisi (18.12.2026)
`src/services/fileOps.ts` (`createOnDisk`, `deleteOnDisk`, `buildTargetPath`, `tabIdsUnder`): App.tsx'ten taşındı, davranış aynı (App.tsx 2594 → 2577 satır). Bağımlılıklar dışarıdan verilir; `scripts/tests/file-ops.test.cjs` ayırıcı/iç içe yol, kardeş klasör ("src" ≠ "srcx") eşlemesi, hata yolunda sekmenin kapanmaması (B-03), çöp kutusu başarısız + onay → kalıcı silme akışını sınar. Mock (klasörsüz) yolu App.tsx'te kaldı. Güvenlik ana süreçte (`fs:createFile/createFolder/deleteItem`) denetlenir; servis yetki vermez.

## Panel yerleşim kararları (18.12.2026)
`src/services/panelLayout.ts` (saf): `pickSidebarTab` (etkin sekmeye tekrar basınca kapat; `force` kısayolda kapatmaz, git'i çağıran yeniler), `zenToggle` (düzen kopyası saklanır/geri gelir), `closeInlineAi`, `aiToggleAction` (ajan penceresi açıksa odaklan), `isRightPanelOverlay` (editöre ≥300 px kalmıyorsa sağ panel üstüne biner). App.tsx yalnız durumu yazar ve yan etkileri (alışkanlık sayımı, git yenileme) tetikler; `scripts/tests/panel-layout.test.cjs` 21 denetimle sınar. Ölçüm: Ctrl+B senaryosu taşıma öncesi ve sonrası aynı (16 commit / 815 çizim). Panellerin JSX'i (LazyPanel sarmalayıcıları) bilinçli olarak App.tsx'te: prop yüzeyi çok geniş, saf mantık yok, getirisi düşük.

