---
type: ayrinti
parent: explorer
purpose: Gezgin geçmiş bölümleri (17.11–22.12.2026): denetim düzeltmeleri, Akıllı Gezgin, dosya işlemleri kancaları, Kopyala/Kes/Yapıştır, Geri al
status: güncel
---
# Gezgin: geçmiş ayrıntılar

> Üst aksiyon: [[actions/explorer|explorer]] (kurallar, güvenlik sınırları ve doğrulama orada). Bu not o aksiyonun eski bölümleridir; yeni ayrıntı buraya, yeni kural üst aksiyona yazılır.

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

- **Üst aksiyon:** [[explorer]]
- **Kardeş notlar:** [[explorer-ozellikler]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
