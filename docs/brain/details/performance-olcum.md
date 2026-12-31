---
type: ayrinti
parent: performance
purpose: Ölçüm (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Ölçüm

> Üst aksiyon: [[actions/performance|performance]].

- **Ölçüm 16.12.2026 (paketli, 3 koşu, Chrome + VS Code açık, işlemci %13):** pencere hazır en iyi 499 ms (soğuk 1230), sayfa yükü 248 ms, ertelenmiş modüller 101 ms, kapanış kancaları <1 ms; `perf-baseline.json` tabanı bu ölçümle yazıldı (tavan = 3 katı: 1498 / 744 / 302 ms).
- **Ölçüm 15.12.2026 (paketli, 7 koşu, makine %40 yük: Chrome + VS Code açık):** pencere hazır en iyi 527–769 ms (taban 697, tavan 2093), sayfa yükü 279–411 ms (tavan 1049), ertelenmiş modüller 107–122 ms, kapanış kancaları <2 ms; 2 koşuda sistem yükü yüzünden toplam süre 4–8 sn'ye çıktı (uygulama aşamaları aynı kaldı, gürültü). Dosya işleme (3 koşu): 10 MB okuma 22–25 ms, gezinme 36–112 ms, arama 218–270 ms (tavanlar 85/127/773). Paket bütçesi: ana JS 332 KB (gzip 102), açılış i18n 280 KB (gzip 99), CSS 201 KB; tüm parçalar bütçe içinde.

| Ne | Nasıl | Çıktı |
|---|---|---|
| Açılış/kapanış aşamaları | `NOVA_PERF=1` ya da `--nova-perf`: `electron/app/perf.cjs` işaretleri (`main-start`, `app-ready`, `window-created`, `ready-to-show`, `did-finish-load`, `deferred-modules-done`, `will-quit`, `quit-hooks-done`) ve kapanış kancası başına süre (`quit:<ad>`) | `userData/perf-startup.json` (ya da `NOVA_PERF_FILE`) |
| Paketli uygulama açılışı | `npm run perf:startup` (ölçüm örneği ayrı `--user-data-dir` ile açılır: açık NovaCode tek örnek kilidini tutarken ölçüm hiç yazılmıyordu, 15.12.2026) (`release/win-unpacked` bulunur ya da `--exe <yol>`); 3 çalışma, ilk = soğuk, en iyi ayrı; pencere ekran dışında açılır, `NOVA_PERF_EXIT=1` ile kendiliğinden kapanır | JSON + `scripts/perf-baseline.json` tavanı |
| Dosya işleme | `npm run perf` / `npm run perf:check`: 1.500 dosyalı sentetik ağaç gezinme, arama, 10 MB okuma | CI'da `ci-cd.yml` içinde bütçe kapısı |

Tavanlar `scripts/perf-baseline.json` içinde, ölçümün 3 katı (CI gürültüsü payı). Yeni taban: `node scripts/perf-bench.cjs fs --write-baseline`. İlk ölçüm (geliştirici makinesi): gezinme ~40 ms, arama ~250 ms, 10 MB okuma ~30 ms.

**Ortam tuzağı:** Windows Defender, yeni yazılan kod benzeri metni tararken ilk okumayı dakikalarca bekletebiliyor (10 MB'ta ~85 sn görüldü); log biçimli içerikte 16 ms. Bu uygulama sorunu değil; ölçümde büyük dosya log biçimiyle üretilir. Gerçek projede ilk açılışta benzer gecikme görürsen Defender dışlaması dene.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[performance]]
- **Kardeş notlar:** [[performance-29-12]] · [[performance-30-12]] · [[performance-acilis-gecmisi-require-kaynak-izleme-ve-]] · [[performance-gecmis]] · [[performance-guvenlik-acik]] · [[performance-i18n-dil-parcalama-23-12-2026-olcum]] · [[performance-ilk-render]] · [[performance-masaustu-terminal-bellek-denemesi-ve-pty]] · [[performance-olcumler]] · [[performance-performans-turu-30-12-2026]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
