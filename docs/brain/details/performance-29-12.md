---
type: ayrinti
parent: performance
purpose: Performans: 29.12.2026 ölçümleri ve bulguları (çizim gerilemesi, yazma senaryosu, çizim ve bellek kapıları, elenen denemeler)
status: güncel
---
# Performans: 29.12.2026 ölçümleri

> Üst aksiyon: [[actions/performance|performance]] (bütçeler ve kurallar orada). Bu not 29.12.2026'da aksiyondan taşınan ayrıntı bölümleridir; yeni ölçüm buraya, yeni kural üst aksiyona yazılır.

## Çizim sayısı gerilemesi bulundu ve giderildi (29.12.2026)
- `perf:render` aşımı CI'da `continue-on-error` olduğu için 6 gün fark edilmedi: kenar çubuğu çizimi 815 → 1805 (≈2,2 kat). Aynı makinede 18.12.2026 commit'i 815 verdi (taban doğru), `git bisect` ilk bozuk commit'i #636 (23.12.2026) buldu.
- Neden: `LandingPage` zaten `React.memo` idi ama `AppEditorColumn` ona her çizimde yeni satır içi `onForgetRecent` veriyordu; #636 ile karşılama ekranına Başlarken listesi/ipuçları eklenince ağırlaştı. Çözüm: `App.tsx` içinde `useEvent` ile kararlı `eLpForget`.
- Sonuç: sidebar 1805 → 965, resize 1810 → 970, drag 1086 → 582. Palet tabanı yeniden yazıldı (komut sayısı arttı; 9 → 13 commit, 1678 çizim). Kural: `memo`'lu bileşene satır içi fonksiyon/nesne verme, kararlı geri çağrı (`useEvent`) kullan.
- Denenip bırakılan: palet satırlarını `memo` yapmak (bench'te yazarak filtreleme var, satırlar gerçekten değişiyor; kazanç ölçülmedi).

## Taban ölçümü ve işe yaramayan denemeler (29.12.2026)
- **Paketli uygulama (kurulu 1.44.3-beta.3, yalıtılmış profil, 3 koşu):** pencere hazır 510–533 ms, sayfa yükü 290–330 ms, ertelenmiş modüller 106–147 ms, kapanış kancaları 0,3–0,6 ms, süreç toplamı 1,1–1,5 sn. Kullanıcı makinesinde görülen 1,1–1,6 sn `ready_ms` Windows'un yeni dosya taramasını içerir; uygulama tarafında kazanç kalmadı.
- **Dosya işleme tabanı:** gezinme ~23 ms (1.500 dosya), arama ~130 ms, 10 MB okuma ~22 ms.
- **Denenip bırakıldı (ölçülebilir kazanç yok):** (1) düz metin aramada dosya başına `includes` ön elemesi: eski 125–148 ms, yeni 114–141 ms, gürültü içinde (darboğaz `stat`+`readFile`, regex değil); (2) `UV_THREADPOOL_SIZE` 4 → 8/16: gezinme ve arama değişmedi. Ölçümde `perf` koşuları arasında %2 kata varan oynama var (Defender/disk önbelleği): karşılaştırma için her iki durumu art arda, en az 3'er koşuyla ölç.
- **Gerçek veriyle yeniden ölçüm (aynı gün, bu deponun kendisi, art arda 7'şer koşu):** düz metin ön elemesi eski ~270 ms / yeni ~270 ms (hiç eşleşmeyen sorguda da, `useEffect` gibi sık geçen sorguda da aynı); `UV_THREADPOOL_SIZE` 4 → 16 medyan 279 → 268 ms (fark yok). Karar: üçü de koda eklenmedi; darboğaz `stat`+`readFile` (disk/Defender), uygulama kodu değil.

## Yazma senaryosu çalışır hale geldi (29.12.2026)
- `perf:render` yazma senaryosu "atlandı (0/40)" ile hiç ölçülmüyordu: bench textarea'ya `.focus()` diyordu ama Monaco kendi odak durumunu izler (`hasTextFocus` false), tuşlar modele ulaşmıyordu. Düzeltme: `window.monaco.editor.getEditors()[0].focus()`.
- Ölçüm: 40 tuşta 42 commit, 358 çizim (**tuş başına 9 çizim**), tuş süresi (CDP gidiş-dönüş) p50 5 ms, p95 14 ms. `typing_commits/renders` tabana alındı (tavan 73 / 547); tuş süresi yalnız bilgi (makineye göre oynar).

## Çizim bütçesi artık CI kapısı (29.12.2026)
- `ci-cd.yml` "Renderer çizim sayımı" adımı `continue-on-error` değil, zorunlu. Gerekçe: çizim sayıları işletim sisteminden bağımsız ve deterministik (Windows ve Linux CI birebir aynı: sidebar 965, resize 970, drag 582, typing 358); tavan zaten ölçümün 1,5 katı. Önceden bilgi adımıydı ve 2,2 kat gerileme 6 gün fark edilmedi.
- Bilinçli büyümede (yeni özellik komut/bileşen ekler): `node scripts/render-bench.mjs --write-baseline` ile tabanı yaz ve PR açıklamasına nedenini yaz. Tavan aşılırsa önce gereksiz çizimi ara (kararsız geri çağrı, `memo`'lu bileşene satır içi nesne/fonksiyon).

## Ana süreç paketleme, arama iş parçacığı, bellek sızıntısı (29.12.2026, ölçüm)
- **Ana süreci tek dosyada paketlemek: yapılmadı.** Paketli zaman çizelgesi (sıcak): `main-start` 60 ms → `app-ready` 176 ms → `did-finish-load` 452 ms → `ready-to-show` 792 ms. Hiçbir ana süreç `require`'ı 4 ms'yi aşmıyor (V8 kod önbelleği zaten açık); `app-ready`'nin çoğu Electron/Chromium başlangıcı. En iyimser kazanç birkaç on ms (<%5), karşılığında IPC yolları, `electron-layout` testleri ve `build.files` düzeni risk altında. Gerçek dilim `did-finish-load` → `ready-to-show` (≈340 ms): arayüzün ilk render'ı (React ≈114 ms CPU, 9 commit/≈650 çizim, düzen+stil ≈200 ms). Monaco (≈113 ms CPU) ilk çizimden sonra boştayken `requestIdleCallback` ile ısınıyor (P-14), ilk çizimi geciktirmiyor.
- **Aramayı `worker_threads`'e taşımak: yapılmadı.** 1.698 dosyalı depoda arama sırasında ana süreç olay döngüsü gecikmesi: ortalama 1,1–1,3 ms, p99 ≤ 10,6 ms, en çok 21,6 ms (12'şer dosyalık gruplar arasında nefes alıyor; en fazla bir kare). Takılma kanıtı yok; ripgrep/worker karmaşıklığına değmez. Yeniden bak: 20.000 dosyalık kökte aynı ölçüm `> 100 ms` gecikme verirse.
- **Bellek sızıntısı denetimi eklendi:** `npm run perf:memory` (`scripts/memory-soak.mjs`, CI'da "Bellek sızıntısı denetimi" kapısı). 40 döngü (kenar çubuğu aç/kapat, palet aç/gez/kapat, yeniden boyutla), her ölçümde çöp toplama sonrası JS yığını, DOM düğümü ve olay dinleyicisi. Ölçülen büyüme (5. → 40. döngü): yığın 362–370 KB (≈10 KB/döngü), +28 düğüm, +1 dinleyici: sızıntı yok. Tavanlar ≈5 kat (2048 KB / 150 / 30); ≥ 60 KB/döngü sızıntıyı yakalar. Senaryo yalnız bu etkileşimleri kapsar; dosya açma/kapama, terminal ve AI paneli için döngü eklenebilir.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[performance]]
- **Kardeş notlar:** [[performance-30-12]] · [[performance-acilis-gecmisi-require-kaynak-izleme-ve-]] · [[performance-gecmis]] · [[performance-guvenlik-acik]] · [[performance-i18n-dil-parcalama-23-12-2026-olcum]] · [[performance-ilk-render]] · [[performance-masaustu-terminal-bellek-denemesi-ve-pty]] · [[performance-olcum]] · [[performance-olcumler]] · [[performance-performans-turu-30-12-2026]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Editör paketi: kullanılmayan `public/vs/language/` kaldırıldı (29.12.2026)
- **Bulgu:** `public/vs` (03.11.2026'da commit'lenen çevrimdışı Monaco kopyası) iki ayrı dil hizmeti işçisi taşıyordu: çalışan `vs/assets/*.worker-*.js` (kendi içinde tam, `vs/<ad>.worker-*.js` sarmalayıcı ile yüklenir) ve AMD biçimli `vs/language/{typescript,css,html,json}/` (≈7,8 MB; `ts.worker.js` tek başına 6,6 MB). Çalışma anında sunucu günlüğü: `language/` altından **hiçbir istek yok**.
- **Doğrulama (aynı betik, önce/sonra):** TS/CSS/JSON model işaretleri (dil hizmeti işçisi çalışmadan çıkmaz) ve konsol hataları. Önce: TS 2, CSS 1 (`Unknown property`), JSON 1, hata yok. `language/` silinince: birebir aynı. Hem Chrome'da (web derlemesi) hem **gerçek paketlenmiş Electron'da** (`--remote-debugging-port`, yalıtılmış profil) doğrulandı. Tam test 338/338.
- **Sonuç:** `dist` 42 → 34 MB, açılmış kurulum 368 → 360 MB; kurulum paketindeki çıkarma süresi ≈ −%2 (≈0,1 sn), indirme küçülür. Kazanç küçük; risk de ölçümle sıfıra yakın.
- **Not:** Monaco sürümü yükseltilir/kopya yenilenirse `language/` geri gelebilir; yeniden ekleniyorsa aynı "sunucu isteği" denemesiyle gerekliliği doğrula.
