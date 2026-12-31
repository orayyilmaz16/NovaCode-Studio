---
type: ayrinti
parent: performance
purpose: Performans geçmiş bölümleri (eski tarihli kararlar ve ölçümler)
status: güncel
---
# performance: geçmiş ayrıntılar

> Üst aksiyon: [[actions/performance|performance]] (kurallar ve doğrulama orada). Bu not o aksiyonun eski tarihli bölümleridir; yeni ayrıntı buraya, yeni kural üst aksiyona yazılır.

## CI açılış ölçümü (16.12.2026)
`perf-bench.cjs startup` artık `--key <ad>` (taban bölümü) ve `--summary` (GITHUB_STEP_SUMMARY tablosu) alır. Yerel tavan `startup` (geliştirici makinesi), CI için ayrı `startup_ci` (GitHub Windows runner'ı yavaş ve gürültülü; tavan = en iyi ölçümün 3 katı). `startup_ci` tabanı 16.12.2026'da PR #467'nin Windows duman testinden yazıldı (en iyi pencere hazır 261 ms, tavan ×3 = 784 ms; tek koşu, bu yüzden gevşek). Yenilemek için yalnız CI sayısı kullanılır, yerel sayı değil. Aşım yayını durdurmaz, `performance` issue'su açar ([[ci-cd]]).

## Renderer ölçümü: çizim sayımı (16.12.2026)
`npm run perf:render` (`scripts/render-bench.mjs`, tavan `scripts/render-baseline.json`). Üretim derlemesini (minify kapalı, bileşen adları korunur) yerel sunucuyla açar, headless Chrome/Edge'i CDP ile sürer, React DevTools kancasıyla commit ve bileşen çizimi sayar. Senaryolar: açılış, 3 sn boşta, kenar çubuğu ×10, palet ×5, fare ×150, yeniden boyutlama ×10. Sayılar bayrak tabanlı tahmindir; amaç mutlak değer değil **gerilemeyi** yakalamaktır (tavan = ölçüm ×1,5 + 10; açılışta inen JS ×1,25 + 20). CI'da `quality` işinde bilgi amaçlıdır (`continue-on-error`, iş özetine tablo), yayını durdurmaz. Tarayıcı yoksa atlar. KVKK: yalnız sayılar, 127.0.0.1 ve geçici profil; kullanıcı verisi okunmaz.
- **İlk ölçüm bulguları:** boşta 0 commit (iyi); fare hareketi 0 çizim (iyi); açılış 8 commit / 548 çizim. Kenar çubuğu aç/kapa ve yeniden boyutlama commit başına ~150 çizim: `App.tsx` ham `vw` durumunu tutuyor, genişlik türevleri (`sbW`, `compactRight`) her kare App'i yeniden çiziyor ve çoğu çocuğa satır içi ok işlevi geçtiği için `React.memo` işe yaramıyor. Düzeltme (16.12.2026, ikinci tur): `Terminal` ve `LandingPage` `React.memo` + `useEvent` ile kararlı callback'ler; yeniden boyutlama 1510 → 820 çizim (%46), kenar çubuğu 1505 → 815, palet 1740 → 1074. Kalan yük `LazyPanel`/`ErrorBoundary` sarmalayıcıları ve App'in kendi çocukları; kalıcı çözüm App bölmesidir (`app-bolme-ve-olcum` durum notu, 15.12.2026). Taban bu sayılarla yenilendi.
- **Sınır:** yazma senaryosu çalışmıyor (Ctrl+N sonrası odak Monaco'nun `ime-text-area`'sında ama CDP ile metin girmedi: `char`, `Input.insertText` ve `text`'li `keyDown` denendi, üçü de sonuçsuz; kural gereği bırakıldı; `RB_DEBUG=1` odak durumunu yazar); betik bunu doğrular ve "atlandı" yazar, 0 çizimi gerçek diye raporlamaz. Çözüm için gerçek Electron'da ölçmek gerekir.
- **Açılış parçaları (inceleme, değişiklik yok):** Monaco `main.tsx` içinde bilerek `loader.init()` ile ısıtılır; `i18n-*` parçaları mount sonrası yüklenir. Ölçümdeki 6,5 MB sıkıştırmasız ve minify'sız derlemeye aittir, gerçek paket değildir.
- Not: raporda "Terminal×N" satırı lucide `Terminal` ikonunu da içerir (ad çakışması).

## App.tsx bölmesi, devam (21.12.2026)
`readText`, `isSqliteName`, `sepOf`, `remapPath`, `setNodeContent`, `customRunCommands` bileşenden `src/services/appHelpers.ts`'e, `findItem`/`getAllFiles` `fileTreeUtils.ts`'e taşındı (2551 → 2511 satır; testler `app-helpers.test.cjs`, `file-tree-utils.test.cjs`). Kalan: ~750 satırlık JSX gövdesi ve oturum/kapanış işleyicileri; bunlar bileşen durumuna sıkı bağlı, kancaya çıkarmak ancak `smoke:ui`/`smoke:matrix` ile yapılmalı (son koşu: 24/24 bulgusuz).

## App.tsx bölmesi ve boyut bütçesi (22.12.2026)
Panel eylemleri (ajan/YZ paneli, tam ekran, Zen, kenar çubuğu seçimi) `src/services/usePanelActions.ts` kancasına taşındı (davranış aynı; durum App.tsx'te kalır). `scripts/tests/app-size.test.cjs` App.tsx'i 2070 satırla (dosya işlemleri `useFileOperations.ts`'e, çalışma alanı açma `useWorkspaceOpen.ts`'e, kaydetme ve otomatik kayıt `useSaveFile.ts`'e, sekme grupları `useTabGroups.ts`'e taşındı) sınırlar ve çıkarılan modüllerin kullanıldığını denetler; bütçe elle yükseltilmez, yeni mantık önce kancaya/bileşene taşınır. Kaynak-metin testleri (layout-menu, mcp-sidebar) taşınan dosyaları da okur.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[performance]]
- **Kardeş notlar:** [[performance-29-12]] · [[performance-30-12]] · [[performance-acilis-gecmisi-require-kaynak-izleme-ve-]] · [[performance-guvenlik-acik]] · [[performance-i18n-dil-parcalama-23-12-2026-olcum]] · [[performance-ilk-render]] · [[performance-masaustu-terminal-bellek-denemesi-ve-pty]] · [[performance-olcum]] · [[performance-olcumler]] · [[performance-performans-turu-30-12-2026]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
 