---
type: ayrinti
parent: performance
purpose: Açılış geçmişi, require/kaynak izleme ve dev açılışı (24.12.2026) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Açılış geçmişi, require/kaynak izleme ve dev açılışı (24.12.2026)

> Üst aksiyon: [[actions/performance|performance]].

- **Açılış geçmişi (her zaman açık, yerel):** `electron/app/perf.cjs` son 30 açılışın yalnız ms değerlerini (`ready_ms`, `loaded_ms`, `deferred_ms`, `fcp_ms`, kapanış `quit_ms`) `userData/perf-history.json`a yazar; `npm run perf:report` (`--json`, `--file`) p50/p95/en iyi/en kötü gösterir. İlk açılış `cold` işaretlenir ve medyana girmez; bench/e2e ölçüm turları (`NOVA_PERF_EXIT=1`) geçmişi kirletmez. İlk boyama (FCP) renderer'ın kendi Performance API'sinden `executeJavaScript` ile okunur (yeni IPC/preload yüzeyi yok). Yazma hatası sessizce atlanır, açılışı/kapanışı bozmaz.
- **`NOVA_PERF=1` ek raporu:** `trackRequires` ana süreçte eşik (4 ms) üstü modül yüklemelerini `load:<dosya adı>` olarak, `did-finish-load` sonrası kaynak sayısını (`resources:N`) ve en yavaş 8 kaynağı `res:<dosya adı>` olarak yazar (tam yol yazılmaz). Ölçüm (dev Electron): ana süreçte hiçbir `require` 4 ms'yi aşmıyor (`app-ready` ≈ 180 ms); asıl süre renderer'da.
- **Bulgu ve düzeltme (electron:dev):** dev açılışında en yavaş kaynak `style.css` idi (≈3,2 sn): Tailwind 4 otomatik algılama tüm depoyu (docs, `.claude` ajan çalışma ağaçları, betikler) tarıyordu. `src/style.css` artık `@import "tailwindcss" source(none)` + `@source "../index.html"` + `@source "../src"`. Ölçüm (Vite + Electron, ekran dışı, sıcak önbellek, 3'er koşu): pencere hazır ≈ 5,1 sn → ≈ 4,45 sn (−%12); üretim CSS'i yalnız belge metinlerinden gelen sahte sınıfları yitirdi (219,9 → 216,1 KB; kaynakta kullanılan sınıf kaybı yok: fark listesi tam kelime aramasıyla doğrulandı). Bir sınıf yalnız `src` ve `index.html` dışında (ör. `electron/*.html`) üretilirse `@source` eklenmeli.
- **Denenip bırakılan:** Vite `server.warmup` (giriş + `style.css` + `App.tsx` ısıtma) uçtan uca 3 koşuda fark yaratmadı, bazen yavaşlattı; `optimizeDeps.include` sunucu hazır süresini 0,8 → 1,4 sn uzattı. İkisi de eklenmedi. Dev'de kalan süre Vite'ın ilk dönüştürme dalgasıdır (kaynak sayısı 184, en yavaşları `style.css` ≈1,9 sn, `@vite/client`).
- **KVKK:** geçmiş dosyasında yalnız sayı, sürüm ve gün düzeyinde tarih vardır; yol, kullanıcı adı, içerik yok; ağa gitmez, otomatik gönderilmez; saklama en yeni 30 kayıt (eskisi düşer); dosya kullanıcı veri klasöründe silinerek sıfırlanır.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[performance]]
- **Kardeş notlar:** [[performance-29-12]] · [[performance-30-12]] · [[performance-gecmis]] · [[performance-guvenlik-acik]] · [[performance-i18n-dil-parcalama-23-12-2026-olcum]] · [[performance-ilk-render]] · [[performance-masaustu-terminal-bellek-denemesi-ve-pty]] · [[performance-olcum]] · [[performance-olcumler]] · [[performance-performans-turu-30-12-2026]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
