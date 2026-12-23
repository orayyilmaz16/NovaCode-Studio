---
type: ayrinti
parent: performance
purpose: Performans geçmiş bölümleri (eski tarihli kararlar ve ölçümler)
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

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[performance]]
- **Kardeş notlar:** [[performance-olcumler]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
