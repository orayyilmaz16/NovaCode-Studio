---
action: performance
purpose: Performans ölçümü ve sertleştirme: açılış/kapanış süresi, dosya işleme bütçesi, IPC gönderen koruması, Electron fuses, ek zaafiyet taraması
reads: [BRAIN, monitoring, audit, security-kvkk, explorer, testing, settings]
writes: [DECISIONS, AGENT]
watches: [scripts/vite-i18n-split.mjs, src/services/appHelpers.ts, src/services/usePanelState.ts, electron/app/perf.cjs, scripts/render-bench.mjs, scripts/check-bundle.mjs, src/services/usePanelSizes.ts, src/services/useShellListeners.ts, src/services/usePanelActions.ts, src/services/useSaveFile.ts, src/services/shortcutHandler.ts]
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

## Güvenlik sertleştirme
- **IPC gönderen koruması** (`electron/security/ipc-guard.cjs`): `ipcMain.handle/on/once` kayıttan önce sarılır; ana pencerenin ana çerçevesi ve uygulamanın kendi adresi dışından gelen her kanal reddedilir (invoke hata, send sessiz, sendSync null). Reddedilen kanalın yalnız adı günlüğe gider.
- **Fuses:** `onlyLoadAppFromAsar`, ASAR bütünlük doğrulaması, `enableCookieEncryption`, `enableNodeOptionsEnvironmentVariable:false`. **Bilinçli istisna:** `runAsNode` ve `enableNodeCliInspectArguments` açık kalır; hata ayıklayıcı (`dev/debug.cjs`) `process.execPath`'i `ELECTRON_RUN_AS_NODE` + `--inspect-brk` ile başlatır.
- **Statik denetim:** `scripts/tests/electron-hardening.test.cjs` (`npm run harden:check`, `npm test` içinde): webPreferences, yasak ayarlar, pencere/gezinme kısıtı, ipc-guard sırası, `shell.openExternal` doğrulaması, fuses, CSP.
- **Güvenlik taraması** (`security.yml`, push + haftalık): OSV-Scanner (`package-lock.json`, SARIF → Code scanning) ve Semgrep (ERROR düzeyi, `--metrics=off`). **16.12.2026'dan beri ikisi de bloklar** (OSV `fail-on-vuln: true`, Semgrep `continue-on-error` yok): önceki koşularda OSV "No issues found", Semgrep 24 kural / 0 bulgu, Code scanning açık uyarı 0 olduğu için. Bu iki iş yalnız `push`/`schedule`'da çalışır (PR'da değil), yani `main`'e girdikten sonra kırılırsa `ci-failure` issue'su açılır.
- Electronegativity eklenmedi: kapsadığı ayarların çoğunu `electron-hardening.test.cjs` denetliyor; yarım bakımlı bir araç ek gürültü olur.

## KVKK
Ölçüm dosyası yalnız aşama adı ve süre taşır, yerelde kalır, gönderilmez; yol, kullanıcı adı, içerik yazılmaz. Kod önbelleği yalnız derlenmiş uygulama kodudur. Semgrep kural kayıtlarını indirir, kod göndermez (metrics kapalı); OSV yalnız paket adı/sürümü sorgular (Google OSV.dev, ABD; kişisel veri yok).

## Açık / sonraki
- `perf:startup` için ilk taban: paketli sürümde bir kez `npm run perf:startup -- --write-baseline` çalıştırıp `perf-baseline.json`'a işle.
- Açık iş kalmadı. İzleme: OSV/Semgrep blokajı ilk gerçek yeni bulguda nasıl davrandığı (yanlış pozitif çıkarsa Semgrep kuralı `--exclude-rule` ile daraltılır, blokaj kapatılmaz).
- **Bağımlılık (16.12.2026):** `semver` ReDoS (GHSA-rfgr-cjwv-66j6, 7.0.0–7.8.5) `electron-updater` ve `app-builder-lib` içindeydi; `npm audit fix --force` `electron-updater`'ı geriye (6.6.8) çekiyordu. Çözüm: `package.json` `overrides` içinde `"semver@^7": "^7.8.6"`. Bu açık CI'ı (`npm audit --omit=dev --audit-level=moderate`) kırıp v1.27.0 sürüm PR'ını da durdurmuştu. Yeni `overrides` satırı eklerken `npm install --ignore-scripts` ile `node_modules`'ı da eşitle (kilit güncel, `node_modules` eski kalınca `npm ls` "invalid" der).

**Paket bütçesi: Prettier worker (06.12.2026):** `prettier.worker-*.js` (~1,3 MB, gzip ~393 KB) gecikmeli yüklenen Web Worker parçasıdır (ilk biçimlendirmede iner, açılış yoluna girmez); `scripts/check-bundle.mjs` bu parça için ham 1500 KB / gzip 450 KB tavan uygular (`MAX_LAZY_WORKER_KB`, `MAX_LAZY_WORKER_GZIP_KB`), diğer parçalar 700 / 230 KB.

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

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[BRAIN]] · [[monitoring]] · [[docs/brain/actions/audit|audit]] · [[security-kvkk]] · [[explorer]] · [[testing]] · [[settings]]
- **Yazar:** [[DECISIONS]] · [[AGENT]]
- **Ayrıntı notları:** [[performance-gecmis]] · [[performance-ilk-render]] · [[performance-olcumler]]
- **Denetleyen testler:** `i18n-split.test.cjs`, `app-helpers.test.cjs`, `perf.test.cjs`, `render-bench.test.cjs`, `panel-sizes.test.cjs`, `app-size.test.cjs`, `shortcut-handler.test.cjs`, `virtual-tree.test.cjs`
- **İzlediği kod:** `scripts/vite-i18n-split.mjs`, `src/services/appHelpers.ts`, `src/services/usePanelState.ts`, `electron/app/perf.cjs`, `scripts/render-bench.mjs`, `scripts/check-bundle.mjs`, `src/services/usePanelSizes.ts`, `src/services/useShellListeners.ts`, `src/services/usePanelActions.ts`, `src/services/useSaveFile.ts`, `src/services/shortcutHandler.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[i18n]] (kod ×1, test ×1) · [[docs/brain/actions/shortcuts|shortcuts]] (kod ×1)
- **Açık işler:** [[20261222-155926-panel-eylemleri-kancasi-2820|22.12.2026 · panel-eylemleri-kancasi]]: kalan panel bayrakları ve dosya işlemleri (app-panel-boyutlari-prepush). · [[20261221-084149-app-panel-boyutlari-prepush-3ca9|21.12.2026 · app-panel-boyutlari-prepush]]: App.tsx bölmesi sürüyor (açık/kapalı panel bayrakları, dosya işlemleri).
- **Son devir notları:** [[20261223-145608-olcum-notlari-8a1b|23.12.2026 · olcum-notlari]] · [[20261223-144305-gezgin-sanallastirma-f923|23.12.2026 · gezgin-sanallastirma]] · [[20261223-112650-gezgin-buyuk-klasor-1c8e|23.12.2026 · gezgin-buyuk-klasor]]
- **İlgili kararlar (tahmini):** [[karar-2026-12#20.12.2026 — Kod tuvali, kapsam kapısı, rehber notlar|20.12.2026 — Kod tuvali, kapsam kapısı, rehber notlar]] · [[karar-2026-12#16.12.2026 — Semgrep zorunlu kontrol; LLM yerine kural tabanlı PR özeti|16.12.2026 — Semgrep zorunlu kontrol; LLM yerine kural …]] · [[karar-2026-12#16.12.2026 — Otonom sistem sıkılaştırma açık yamalama, PR güvenlik kapıları, taze dal, açık iş doğrulama, CI açılış ölçümü, hızlı test, bildirim zinciri|16.12.2026 — Otonom sistem sıkılaştırma: açık yamalama,…]] · [[karar-2026-12#16.12.2026 — semver açığı (CI kırığı) overrides ile; OSV/Semgrep blokajı açıldı; oturum geri yükleme testi|16.12.2026 — semver açığı (CI kırığı) overrides ile; OS…]] · [[karar-2026-12#14.12.2026 — Performans ve bütünlük turu dış bağlantı yardımcısı, denetimde doğrulanmış yanlış pozitifler, açılış dil paketi|14.12.2026 — Performans ve bütünlük turu: dış bağlantı …]]
- **Son sürümler (tahmini):** [[v1.30.2]] · [[v1.27.2]] · [[v1.27.1]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

- 21.12.2026: App.tsx bölmesi: dört panel boyutu (kenar çubuğu, terminal, önizleme, AI) ve kalıcı saklamaları `src/services/usePanelSizes.ts` kancasına taşındı (2561 → 2554 satır; anahtarlar/varsayılanlar aynı, `panel-sizes.test.cjs` sınar). Sıradaki dilimler: git yenileme dışındakiler, dosya işlemleri, açık/kapalı panel bayrakları.
- 17.12.2026: App.tsx bölmesi: dosya ağacı eşitleme `src/services/useTreeSync.ts` kancasına taşındı (2726 → 2635 satır, davranış aynı). Sıradaki dilimler: git yenileme, dosya işlemleri (taşı/yeniden adlandır/kaydet), panel durumları.

- 17.12.2026 (perf): `useWindowLayout` vw değerini 16 px adımlarla verir; kenar çubuğu/önizleme/YZ genişlikleri CSS `min()`/`vw` ile yazıldı (görünüm sıçramaz). Yeni `drag` senaryosu (40 ara boyutlu sürükleme): commit 40 → 12, çizim 3280 → 492 (−

- 17.12.2026 (perf): `useWindowLayout` vw değerini 16 px adımlarla verir; kenar çubuğu/önizleme/YZ genişlikleri CSS `min()`/`vw` ile yazıldı (görünüm sıçramaz). Yeni `drag` senaryosu (40 ara boyutlu sürükleme): commit 40 → 12, çizim 3280 → 492 (yaklaşık %85 az); taban ve tavan güncellendi. Eşik kararları (vw < 760 vb.) artık ±8 px yuvarlamayla verilir.

## 18.12–19.12.2026 ölçümleri
Komut paleti `memo` denemesi (ölçümle geri alındı), Monaco dil paketi ayıklama (yapılmaz) ve yüklü makinede ölçüm tekrarı: ayrıntı ve sayılar [[performance-olcumler]] içinde. Ders: ölçmeden `memo` ekleme; render ölçümü çizim SAYAR, makine yükünden bağımsızdır.
