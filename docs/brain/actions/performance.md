---
action: performance
purpose: Performans ölçümü ve sertleştirme: açılış/kapanış süresi, dosya işleme bütçesi, IPC gönderen koruması, Electron fuses, ek zaafiyet taraması
reads: [BRAIN, monitoring, audit, security-kvkk, explorer, testing, settings]
writes: [DECISIONS, AGENT]
watches: [scripts/perf-report.cjs, src/style.css, scripts/vite-i18n-split.mjs, src/services/appHelpers.ts, src/services/usePanelState.ts, electron/app/perf.cjs, scripts/render-bench.mjs, scripts/check-bundle.mjs, src/services/usePanelSizes.ts, src/services/useShellListeners.ts, src/services/usePanelActions.ts, src/services/useSaveFile.ts, src/services/shortcutHandler.ts]
enforcedBy: [scripts/tests/i18n-split.test.cjs, scripts/tests/app-helpers.test.cjs, scripts/tests/perf.test.cjs, scripts/tests/render-bench.test.cjs, scripts/tests/panel-sizes.test.cjs, scripts/tests/app-size.test.cjs, scripts/tests/shortcut-handler.test.cjs, scripts/tests/virtual-tree.test.cjs]
triggers: ["performans", "açılış süresi", "kapanış", "yavaş", "hız", "bench", "fuses", "ipc guard", "osv", "semgrep"]
type: aksiyon
---
# Aksiyon: Performans ölçümü ve sertleştirme

Ölçmeden hızlandırma tahmindir. Bu aksiyon önce ölçer, sonra bütçeyle korur. Paket boyutu bütçesi ve 6 saatlik izleme [[monitoring]]'dedir; kod içi sezgisel tarama [[actions/audit|audit]]'tedir.

## Ölçüm
- **Ölçüm 16.12.2026 (paketli, 3 koşu, Chrome + VS Code açık, işlemci %13):** pencere hazır en iyi 499 ms (soğuk 1230), sayfa yükü 248 ms, ertelenmiş modüller 101 ms, kapanış kancaları <1 ms; `perf-baseline.json` tabanı bu ölçümle yazıldı (tavan = 3 katı: 1498 / 744 / 302 ms).
- **Ölçüm 15.12.2026 (paketli, 7 koşu, makine %40 yük: Chrome + VS Code açık):** pencere hazır en iyi 527–769 ms (taban 697, tavan 2093), sayfa yükü 279–411 ms (tavan 1049), ertelenmiş modüller 107–122 ms, kapanış kancaları <2 ms; 2 koşuda sistem yükü yüzünden toplam süre 4–8 sn'ye çıktı (uygulama aşamaları aynı kaldı, gürültü). Dosya işleme (3 koşu): 10 MB okuma 22–25 ms, gezinme 36–112 ms, arama 218–270 ms (tavanlar 85/127/773). Paket bütçesi: ana JS 332 KB (gzip 102), açılış i18n 280 KB (gzip 99), CSS 201 KB; tüm parçalar bütçe içinde.

| Ne | Nasıl | Çıktı |
|---|---|---|
| Açılış/kapanış aşamaları | `NOVA_PERF=1` ya da `--nova-perf`: `electron/app/perf.cjs` işaretleri (`main-start`, `app-ready`, `window-created`, `ready-to-show`, `did-finish-load`, `deferred-modules-done`, `will-quit`, `quit-hooks-done`) ve kapanış kancası başına süre (`quit:<ad>`) | `userData/perf-startup.json` (ya da `NOVA_PERF_FILE`) |
| Paketli uygulama açılışı | `npm run perf:startup` (ölçüm örneği ayrı `--user-data-dir` ile açılır: açık NovaCode tek örnek kilidini tutarken ölçüm hiç yazılmıyordu, 15.12.2026) (`release/win-unpacked` bulunur ya da `--exe <yol>`); 3 çalışma, ilk = soğuk, en iyi ayrı; pencere ekran dışında açılır, `NOVA_PERF_EXIT=1` ile kendiliğinden kapanır | JSON + `scripts/perf-baseline.json` tavanı |
| Dosya işleme | `npm run perf` / `npm run perf:check`: 1.500 dosyalı sentetik ağaç gezinme, arama, 10 MB okuma | CI'da `ci-cd.yml` içinde bütçe kapısı |

Tavanlar `scripts/perf-baseline.json` içinde, ölçümün 3 katı (CI gürültüsü payı). Yeni taban: `node scripts/perf-bench.cjs fs --write-baseline`. İlk ölçüm (geliştirici makinesi): gezinme ~40 ms, arama ~250 ms, 10 MB okuma ~30 ms.

**Ortam tuzağı:** Windows Defender, yeni yazılan kod benzeri metni tararken ilk okumayı dakikalarca bekletebiliyor (10 MB'ta ~85 sn görüldü); log biçimli içerikte 16 ms. Bu uygulama sorunu değil; ölçümde büyük dosya log biçimiyle üretilir. Gerçek projede ilk açılışta benzer gecikme görürsen Defender dışlaması dene.

## Açılış paketi (ilk render) ölçümü (24.12.2026)
İlk indirilen küme 1141,0 → 1113,2 KB ham (341,5 → 333,4 KB gzip) NotebookView/DbView/DiffHunks tembelleşince; yöntem, kaynak dökümü ve aday listesi: [[details/performance-ilk-render|performance-ilk-render]].

## Kurulum paketi ölçümü (18.12.2026)
- NSIS kurulum: v1.26.1 146,4 MB → v1.29.1 152,5 MB (+6,1 MB: Mermaid parçaları ≈2,6 MB ham, Electron 45 ve yeni modüller). Web `dist` 35,8 MB (Mermaid payı 2,6 MB / 222 dosya). Ana paket (`index`) 380 KB, değişmedi.

## Açılış ve kapanış (yapılanlar)
- Zaten vardı: pencere `show:false` → `ready-to-show`, ağır modüller pencereden sonra (`registerDeferredModules`), React `lazy` panelleri, `manualChunks`.
- **V8 kod önbelleği:** paketli uygulamada `module.enableCompileCache(userData/v8-cache)`; ana süreç modüllerinin derlemesi ikinci açılıştan itibaren atlanır. İçerik anahtarlı, kullanıcı verisi yok.
- **Kapanış bütçesi:** `will-quit` kancaları süre ölçer (200 ms üstü uyarı basar) ve en geç 3 sn'de `app.exit(0)` ile süreç biter; takılan bir kanca asılı süreç bırakmaz. Kancalar zaten eşzamanlı sonlandırma (`taskkill /T /F`) kullanır.

## Dosya işleme
- Arama klasör gezintisi katman katman ve 8 klasör eşzamanlı (`search.cjs` `walk`); `MAX_FILES` sınırında yüzeydeki dosyalar önce sayılır.
- Zaten vardı: büyük dosyada minimap/katlama kapanır (EditorArea), izleyici debounce 150 ms + azami 1 sn, `node_modules` vb. izleme dışı, arama dosya başına 1 MB sınırı ve ReDoS bütçesi.
- Bilinçli yapılmadı: ripgrep paketlemek (yeni ikili bağımlılık, ~5 MB, imzalama/AV yükü) ve aramayı `worker_threads`'e taşımak (ReDoS zaten zaman bütçesiyle sınırlı; ölçümde ana süreç tıkanması görülürse yeniden bak).

## Ayrıntılar taşındı (24.12.2026)
Güvenlik sertleştirme ve açık/sonraki işler. Ayrıntı: [[performance-guvenlik-acik]].

## KVKK
Ölçüm dosyası yalnız aşama adı ve süre taşır, yerelde kalır, gönderilmez; yol, kullanıcı adı, içerik yazılmaz. Kod önbelleği yalnız derlenmiş uygulama kodudur. Semgrep kural kayıtlarını indirir, kod göndermez (metrics kapalı); OSV yalnız paket adı/sürümü sorgular (Google OSV.dev, ABD; kişisel veri yok).

## Geçmiş ayrıntılar
Eski tarihli bölümler [[docs/brain/details/performance-gecmis|performance-gecmis]] notuna taşındı (içerik değişmedi). Kurallar ve güncel kararlar bu notta kalır.

## Büyük klasörde çizim ve App.tsx bölmesi (23.12.2026)
**Gezgin satırları `content-visibility: auto` + `contain-intrinsic-size`:** ekran dışı satırların yerleşimi/çizimi atlanır; yükseklik sabit olduğundan kaydırma çubuğu zıplamaz. Ölçüm (e2e `E2E_ONLY=bigtree`, 3000 dosyalık klasör, tüm satırların yeniden yerleşimi): **156 ms → 67 ms**. **Not:** content-visibility tek başına gerçek sanallaştırma değildir; aynı gün üstüne pencereli çizim eklendi (aşağıdaki "Gezgin sanallaştırması" bölümü). Ağaç 5000 düğümle sınırlıdır (`MAX_TREE_NODES`). **App.tsx:** genel kısayol işleyicisi `src/services/shortcutHandler.ts`'e taşındı (`createShortcutHandler(get)`; App her tuşta güncel eylemleri verir), App 2069 → 2021 satır, bütçe 2030'a indi. Test: `shortcut-handler.test.cjs`, `app-size.test.cjs`.

## Gezgin sanallaştırması (23.12.2026)
Görünen satır sayısı `VIRTUAL_MIN` (400) üstüne çıkınca `FileTree` satırları **düz ve pencereli** çizer: `visible` (zaten düz liste) dilimlenir, üst/alt `padding` ekran dışı satırların yerini tutar, kaydırma/boyut `rAF` ile ölçülür (`listRef`, `win`). Satır başlığı `rowFor` ile tek yerde üretilir (iç içe çizim ve düz çizim aynı davranış). **Sınırlar:** yeni öğe/yeniden adlandırma girişi açıkken iç içe çizime dönülür (giriş kutusu konumu); küçük ağaçlar animasyonlu iç içe çizimde kalır (klasör aç/kapa animasyonu düz modda yok). Odak/etkin dosya satırı DOM'da değilse `revealRow` konumu hesaplayıp kaydırır (Home/End/ok tuşları, otomatik göster). Ölçüm (e2e `E2E_ONLY=bigtree`, 3000 dosya): DOM'daki satır sayısı 3000 → onlarca (ekran + taşma payı 12). Testler: `virtual-tree.test.cjs` (yapı), e2e (kaydırma, son/ilk dosya, tıklama, Home).

## i18n dil parçalama (23.12.2026, ölçüm)
Sözlüklerde yalnız tr kalır, diğer 7 dil dil başına tembel parça olur (ayrıntı ve çalışma zamanı: [[i18n]]). `npm run build` ölçümü (raw / gzip, kB):
- Açılış `i18n` parçası: önce 305,33 / 107,85, sonra 51,43 / 18,17.
- Açılışta ön yüklenen dört sözlük parçası toplamı (`i18n`, `i18n-ai`, `i18n-theme`, `i18n-later`; `index.html` hepsini modulepreload eder): önce 939,79 / 342,45, sonra (tr tabanı) 155,44 / 54,21; yani tr kullanıcısı ≈288 kB gzip daha az indirir.
- Dil paketleri (etkin dil için açılışta iner): en ≈43,8 gzip, ru ≈55,9 gzip (en büyüğü); toplam açılış en için ≈98, ru için ≈110 kB gzip (eski 342).
- Ayrıştırma maliyeti: açılış sözlüğü artık 7/8 küçük; ek iş yalnız dil paketi `import()` + `Object.assign` (ölçülmedi; gerçek uygulamada denenmedi).
- Bulgu (eski, çözülmedi): `index` girişi `i18n-theme` ve `i18n-later` parçalarını yan etkili `import` ile statik çekiyor (sözlükleri statik içe aktaran bileşenler üzerinden), bu yüzden "tembel" parçalar da açılışta iniyor. Bölme bunu hafifletti; asıl tembelleştirme ayrı iştir.

## Açılış geçmişi, require/kaynak izleme ve dev açılışı (24.12.2026)
- **Açılış geçmişi (her zaman açık, yerel):** `electron/app/perf.cjs` son 30 açılışın yalnız ms değerlerini (`ready_ms`, `loaded_ms`, `deferred_ms`, `fcp_ms`, kapanış `quit_ms`) `userData/perf-history.json`a yazar; `npm run perf:report` (`--json`, `--file`) p50/p95/en iyi/en kötü gösterir. İlk açılış `cold` işaretlenir ve medyana girmez; bench/e2e ölçüm turları (`NOVA_PERF_EXIT=1`) geçmişi kirletmez. İlk boyama (FCP) renderer'ın kendi Performance API'sinden `executeJavaScript` ile okunur (yeni IPC/preload yüzeyi yok). Yazma hatası sessizce atlanır, açılışı/kapanışı bozmaz.
- **`NOVA_PERF=1` ek raporu:** `trackRequires` ana süreçte eşik (4 ms) üstü modül yüklemelerini `load:<dosya adı>` olarak, `did-finish-load` sonrası kaynak sayısını (`resources:N`) ve en yavaş 8 kaynağı `res:<dosya adı>` olarak yazar (tam yol yazılmaz). Ölçüm (dev Electron): ana süreçte hiçbir `require` 4 ms'yi aşmıyor (`app-ready` ≈ 180 ms); asıl süre renderer'da.
- **Bulgu ve düzeltme (electron:dev):** dev açılışında en yavaş kaynak `style.css` idi (≈3,2 sn): Tailwind 4 otomatik algılama tüm depoyu (docs, `.claude` ajan çalışma ağaçları, betikler) tarıyordu. `src/style.css` artık `@import "tailwindcss" source(none)` + `@source "../index.html"` + `@source "../src"`. Ölçüm (Vite + Electron, ekran dışı, sıcak önbellek, 3'er koşu): pencere hazır ≈ 5,1 sn → ≈ 4,45 sn (−%12); üretim CSS'i yalnız belge metinlerinden gelen sahte sınıfları yitirdi (219,9 → 216,1 KB; kaynakta kullanılan sınıf kaybı yok: fark listesi tam kelime aramasıyla doğrulandı). Bir sınıf yalnız `src` ve `index.html` dışında (ör. `electron/*.html`) üretilirse `@source` eklenmeli.
- **Denenip bırakılan:** Vite `server.warmup` (giriş + `style.css` + `App.tsx` ısıtma) uçtan uca 3 koşuda fark yaratmadı, bazen yavaşlattı; `optimizeDeps.include` sunucu hazır süresini 0,8 → 1,4 sn uzattı. İkisi de eklenmedi. Dev'de kalan süre Vite'ın ilk dönüştürme dalgasıdır (kaynak sayısı 184, en yavaşları `style.css` ≈1,9 sn, `@vite/client`).
- **KVKK:** geçmiş dosyasında yalnız sayı, sürüm ve gün düzeyinde tarih vardır; yol, kullanıcı adı, içerik yok; ağa gitmez, otomatik gönderilmez; saklama en yeni 30 kayıt (eskisi düşer); dosya kullanıcı veri klasöründe silinerek sıfırlanır.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[BRAIN]] · [[monitoring]] · [[docs/brain/actions/audit|audit]] · [[security-kvkk]] · [[explorer]] · [[testing]] · [[settings]]
- **Yazar:** [[DECISIONS]] · [[AGENT]]
- **Ayrıntı notları:** [[performance-gecmis]] · [[performance-guvenlik-acik]] · [[performance-ilk-render]] · [[performance-olcumler]]
- **Denetleyen testler:** `i18n-split.test.cjs`, `app-helpers.test.cjs`, `perf.test.cjs`, `render-bench.test.cjs`, `panel-sizes.test.cjs`, `app-size.test.cjs`, `shortcut-handler.test.cjs`, `virtual-tree.test.cjs`
- **İzlediği kod:** `scripts/perf-report.cjs`, `src/style.css`, `scripts/vite-i18n-split.mjs`, `src/services/appHelpers.ts`, `src/services/usePanelState.ts`, `electron/app/perf.cjs`, `scripts/render-bench.mjs`, `scripts/check-bundle.mjs`, `src/services/usePanelSizes.ts`, `src/services/useShellListeners.ts`, `src/services/usePanelActions.ts`, `src/services/useSaveFile.ts`, `src/services/shortcutHandler.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[i18n]] (kod ×1, test ×1) · [[motion]] (kod ×1) · [[docs/brain/actions/shortcuts|shortcuts]] (kod ×1) · [[ui-design]] (kod ×1)
- **Açık işler:** [[20261229-071720-render-gerileme-886b|29.12.2026 · render-gerileme]]: perf:render CI'da continue-on-error, aşım sessiz geçiyor; ileride bilgilendirme olarak PR…
- **Son devir notları:** [[20261229-093200-cizim-kapisi-a952|29.12.2026 · cizim-kapisi]] · [[20261229-092220-yazma-senaryosu-fd41|29.12.2026 · yazma-senaryosu]] · [[20261229-080915-performans-taban-olcum-3ad9|29.12.2026 · performans-taban-olcum]]
- **İlgili kararlar (tahmini):** [[DECISIONS#29.12.2026 — auto-release changelog.d'yi de izler; performans denemeleri koda eklenmedi|29.12.2026 — auto-release changelog.d'yi de izler; perf…]] · [[karar-2026-12#24.12.2026 — Eklenti API ikinci tur bellek eşiği ayarı, "yavaş" yok-say, şablon (nova-ext init), workspace.search (yeni bağımlılık yok, veri cihazdan çıkmaz)|24.12.2026 — Eklenti API ikinci tur: bellek eşiği ayarı…]] · [[karar-2026-12#20.12.2026 — Kod tuvali, kapsam kapısı, rehber notlar|20.12.2026 — Kod tuvali, kapsam kapısı, rehber notlar]] · [[karar-2026-12#16.12.2026 — Semgrep zorunlu kontrol; LLM yerine kural tabanlı PR özeti|16.12.2026 — Semgrep zorunlu kontrol; LLM yerine kural …]] · [[karar-2026-12#16.12.2026 — Otonom sistem sıkılaştırma açık yamalama, PR güvenlik kapıları, taze dal, açık iş doğrulama, CI açılış ölçümü, hızlı test, bildirim zinciri|16.12.2026 — Otonom sistem sıkılaştırma: açık yamalama,…]]
- **Son sürümler (tahmini):** [[v1.37.1]] · [[v1.30.2]] · [[v1.27.2]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

- 21.12.2026: App.tsx bölmesi: dört panel boyutu (kenar çubuğu, terminal, önizleme, AI) ve kalıcı saklamaları `src/services/usePanelSizes.ts` kancasına taşındı (2561 → 2554 satır; anahtarlar/varsayılanlar aynı, `panel-sizes.test.cjs` sınar). Sıradaki dilimler: git yenileme dışındakiler, dosya işlemleri, açık/kapalı panel bayrakları.
- 17.12.2026: App.tsx bölmesi: dosya ağacı eşitleme `src/services/useTreeSync.ts` kancasına taşındı (2726 → 2635 satır, davranış aynı). Sıradaki dilimler: git yenileme, dosya işlemleri (taşı/yeniden adlandır/kaydet), panel durumları.

- 17.12.2026 (perf): `useWindowLayout` vw değerini 16 px adımlarla verir; kenar çubuğu/önizleme/YZ genişlikleri CSS `min()`/`vw` ile yazıldı (görünüm sıçramaz). Yeni `drag` senaryosu (40 ara boyutlu sürükleme): commit 40 → 12, çizim 3280 → 492 (−

- 17.12.2026 (perf): `useWindowLayout` vw değerini 16 px adımlarla verir; kenar çubuğu/önizleme/YZ genişlikleri CSS `min()`/`vw` ile yazıldı (görünüm sıçramaz). Yeni `drag` senaryosu (40 ara boyutlu sürükleme): commit 40 → 12, çizim 3280 → 492 (yaklaşık %85 az); taban ve tavan güncellendi. Eşik kararları (vw < 760 vb.) artık ±8 px yuvarlamayla verilir.

## 18.12–19.12.2026 ölçümleri
Komut paleti `memo` denemesi (ölçümle geri alındı), Monaco dil paketi ayıklama (yapılmaz) ve yüklü makinede ölçüm tekrarı: ayrıntı ve sayılar [[performance-olcumler]] içinde. Ders: ölçmeden `memo` ekleme; render ölçümü çizim SAYAR, makine yükünden bağımsızdır.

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
