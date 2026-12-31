---
type: ayrinti
parent: performance
purpose: Masaüstü terminal bellek denemesi ve PTY sızıntısı (30.12.2026) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Masaüstü terminal bellek denemesi ve PTY sızıntısı (30.12.2026)

> Üst aksiyon: [[actions/performance|performance]].

`npx electron scripts/memory-soak-desktop.cjs [--cycles 40] [--check] [--histo]`: gerçek ana süreç + gerçek PTY'yi yalıtılmış geçici profille açar (gerçek profile ve çalışan `electron:dev`'e dokunmaz), karşılama sayfasından geçici klasörü açar, her döngüde yeni terminal oturumu açıp sonlandırır; renderer (yığın/DOM/dinleyici) ve ana süreç (RSS; zorla GC sonrası yığın/harici) ölçer. `Ctrl+`` terminali yalnız **gösterir** (bileşen hep bağlı), bu yüzden web denemesindeki aç/kapa döngüsü terminali ölçmüyordu.
- **Bulunan ve düzeltilen sızıntı (ana süreç):** Windows'ta kabuk `taskkill` ile ya da kullanıcı `exit` yazarak ölünce `@lydell/node-pty` yalnız çıkış soketini kapatıyor; oturumun conout worker thread'i ve yerel tutamacı serbest kalmıyordu: **kapatılan her terminal ≈ 11 MB** (deneyde 20 oturumda +218 MB; uygulamada 25 döngüde +169 MB). `p.kill()` ölmüş sürece "AttachConsole failed" ile süreci düşürdüğünden (bkz. `kill()` notu) `releaseConout(p)` yalnız worker'ı bırakır (`onExit` içinde). Düzeltme sonrası RSS 158 → 150 MB (sabit). Test: `scripts/tests/pty-release.test.cjs`.
- **Renderer'daki aralıklı "büyüme" = test artefaktıydı (kök neden bulundu, 30.12.2026):** `--snapshot <klasör>` ile alınan yığın görüntülerinin `scripts/heap-detached.cjs` çözümlemesi, belgeden ayrılmış düğümleri `DocumentTimeline → CSSAnimation (geçiş) → silinen terminal sekmesi` zinciriyle tutulurken gösterdi (sekmedeki `transition-[transform,opacity]` çubuğu). Pencere görünmez/arka plandayken çerçeve çizilmediği için geçişler bitmiyor, kaldırılan öğeleri zaman çizelgesi tutuyordu. Pencere görünür + `setBackgroundThrottling(false)` ile 4/4 koşu temiz (DOM/dinleyici +0; önceden 6 koşunun 3'ünde +1650). Uygulama kodunda sızıntı yok, değişiklik gerekmedi. Betik artık bunu kendisi yapar; tavanlar (`--check`) görünür pencere gerektirdiği için CI kapısı değil, elle çalıştırılır.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[performance]]
- **Kardeş notlar:** [[performance-29-12]] · [[performance-30-12]] · [[performance-acilis-gecmisi-require-kaynak-izleme-ve-]] · [[performance-gecmis]] · [[performance-guvenlik-acik]] · [[performance-i18n-dil-parcalama-23-12-2026-olcum]] · [[performance-ilk-render]] · [[performance-olcum]] · [[performance-olcumler]] · [[performance-performans-turu-30-12-2026]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
