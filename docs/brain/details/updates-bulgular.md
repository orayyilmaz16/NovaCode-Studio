---
type: ayrinti
parent: updates
purpose: Güncelleme sistemi: gerçek makine bulguları, düzeltmeler ve süre ölçümleri (28–29.12.2026)
status: güncel
---
# Güncelleme: gerçek makine bulguları ve ölçümler

> Üst aksiyon: [[actions/updates|updates]] (kurallar ve doğrulama orada). Bu not 29.12.2026'da aksiyondan taşınan ayrıntı bölümleridir; yeni bulgu buraya, yeni kural üst aksiyona yazılır.

## Beta.2 gerçek makine bulguları (28.12.2026)
Kullanıcı beta.2'den beta.1'e geri dönerken 153 MB indi ve hız düşük göründü. **Neden:** (1) sürüm seçici GitHub adresini `generic` sağlayıcıyla kullanır; `generic` çoklu aralık (multi-range) ister, GitHub dosya sunucusu ise bunu **501** ile reddeder (`curl -r 0-99,5000000-5000099` ile doğrulandı) → fark indirme çöker, tam pakete düşülür. Bu yüzden `singleRange()` seçili sürüm GitHub adresindeyse sağlayıcıyı tek aralığa zorlar. (2) Güncelleyici, indirme biter bitmez `current.blockmap`'i önbelleğe alır (kurulumdan önce); kurulmamış/geri alınmış bir indirmeden kalan blockmap kurulu `installer.exe` ile uyuşmaz ve sağlama hatasıyla tam pakete düşer. Bu yüzden `dropStaleBlockmap()` her indirmeden önce o dosyayı siler (eski blockmap kurulu sürümün yayınından alınır, ~168 KB; `installer.exe`'yi NSIS her kurulumda yazar). Ölçüm: beta.2↔beta.1 fark indirme yaklaşık **34 MB** (tam paket 153 MB). **Yenilikler:** `whatsNew.ts` ön sürümü bilmiyordu (`1.43.3-beta.2` ile `1.43.3` aynı sayılıyor, `v1.43.3-beta.N.md` dosyaları yüklenmiyordu) → betada güncelleme sonrası not çıkmıyordu; karşılaştırma `beta.N < kararlı` olacak biçimde düzeltildi, beta not dosyaları yüklenir. Beta'dan beta'ya geçişte yalnız yeni beta notu gösterilir; beta.2→beta.1 geri dönüşte not gösterilmez.

## Beta.3 bulgusu: arka planda inen güncellemede ekran yok (28.12.2026)
"Güncellemeyi otomatik indir" açıkken paket arka planda iner (`foreground` false); kullanıcı sonra "Yeniden başlat ve güncelle"ye basınca `startInstall` durumu `installing` yapıyor ama `foreground` true yapmıyordu, tam pencere `UpdateScreen` açılmıyordu. Düzeltme: `startInstall` `foreground: true` set eder. Yenilikler rozetinin masaüstünde çalıştığı gerçek Electron'da doğrulandı (kararlı 1.43.1→1.43.2: rozet + pencere); beta yolu birim testle doğrulandı.

## Yenilikler penceresi kendiliğinden açılır (28.12.2026)
Kurucu isteği (beta.3 denemesi): rozet yetmiyor, güncellemeden sonraki ilk açılışta pencere de açılsın. `ProductHost`: açılışta yeni bir bekleyen kayıt oluştuysa (`isNewPending`) ~1,8 sn sonra (açılış ekranı bitsin) pencere bir kez açılır; pencere açılınca rozet temizlenir (kapatılırsa rozet kalır). Aynı sürüm için tekrar açılmaz, geri dönüşte (beta.2→beta.1) açılmaz, "Güncellemeden sonra yenilikleri göster" kapalıysa açılmaz. Bu, 24.12.2026 "sessiz rozet" kararını kurucu isteğiyle değiştirir.

## Beta kanalı yalnız beta önerir (28.12.2026)
Kurucu isteği: betadayken Güncelle kararlı sürümü teklif etmesin. `update:check` beta kanalında `betaOnly` işaretler; `update-available` olayında sürüm `-beta.N` değilse (ve sürüm seçiciyle sabitlenmemişse) durum `none` olur. Kararlıya geçiş: kanalı Kararlı yap ya da Sürümler sekmesinden seç (sabitleme her sürüme izin verir). Sınır: GitHub sağlayıcısı en yüksek sürümü seçer; kararlı sürüm tüm betalardan yeniyse o betalar görülmez (yeni bir beta çıkana kadar "güncel" der).

## Kurulum boyutu ve yeniden açılış süresi (28.12.2026)
Ölçüm (kurucunun makinesi): kapanıştan yeni editör açılana kadar `installMs` = **24,6 sn**. Sürenin çoğu sessiz NSIS kurulumu: eski sürümü kaldırır + ~600 MB / çok sayıda dosyayı açar (Defender her dosyayı tarar). Asıl neden: `app.asar` 230 MB'dı, çünkü `dependencies` içindeki arayüz paketleri (monaco-editor 76 MB, y-monaco 27 MB, lucide-react 22 MB, mermaid 16 MB, react-dom…) vite ile `dist`e zaten gömülü olduğu hâlde bir kez daha pakete giriyordu. **Düzeltme:** ana süreçte kullanılan paketler (`@lydell/node-pty`, `electron-updater`, `ssh2`, `ws`, `prettier`, `electron-is-dev`) `dependencies`te kaldı, geri kalan 20 arayüz paketi `devDependencies`e taşındı; `build.electronLanguages` yalnız 7 dil (en-US, tr, de, ru, ar, es, fr; Chromium'da az yok, en-US'e düşer). **Sonuç (yerel paket):** açılmış boyut 600→368 MB, `app.asar` 230→52 MB, locale 49→7 MB, kurulum dosyası 160,7→118,5 MB, `boot:check` geçti, `ws/ssh2/prettier/node-pty` paketten yükleniyor. Süre kazancı gerçek makinede yeni `installMs` ile ölçülür (`update-timing.json`). Koruma: `electron-layout.test.cjs` (ana süreç paketi dependencies'te olmalı, büyük arayüz paketleri olmamalı). Denetim: arayüz paketleri artık prod ağacında olmadığından CI/haftalık `npm audit` `--omit=dev` olmadan tüm ağacı moderate+ tarar (kapsam azalmadı). SBOM (`npm run sbom`) hâlâ yalnız ana süreç çalışma zamanı paketlerini listeler; arayüz paketleri `dist` içinde gömülüdür. Kurulum aralığı penceresi/ekran süresi değişmedi.

## Sürümler listesi kanala göre (28.12.2026)
Kurucu isteği: beta kanalında yalnız beta, kararlı kanalda yalnız kararlı sürümler listelenir (`update:versions` `prerelease === beta`; `per_page=100`). Öbür kanala geçiş: Ayarlar → Güncelleme kanalı. Bu, aynı günkü önceki "her kanalda her sürüme geçiş" kararını daraltır (geri/belirli sürüme geçiş kendi kanalının içinde sürer). `update:switch` doğrulaması aynı kaldı (kanal dışı sürüm API'den doğrudan istenirse yine geçer; arayüz göstermez).

## Gerçek Electron denemesi (28.12.2026)
Yalıtılmış düzenek (kendi Vite portu, geçici profil, yerel sahte besleme, CDP ile tıklama ve ekran görüntüsü; kullanıcı kurulumuna dokunmaz, kurulum asla çalışmaz) ile denendi: (1) **güncelleme ekranı** gerçek indirmede göründü (yüzde, MB, hız, kalan süre, adımlar, "Arka planda sürdür"); (2) **sürüm seçici**: gerçek GitHub listesi (kararlı kanalda beta yok, beta kanalında var), seçilen sürümün kendi klasöründen `latest.yml`, geçersiz sürüm reddi, "Eski sürüme dönülecek" penceresi. **Bulunan hata:** sürüm seçildikten sonra arka plan/otomatik denetim araya girip durumu ezdi (üstüne otomatik indirme başladı); düzeltme: seçim onay beklerken 10 dk (`PIN_HOLD_MS`) denetim yok sayılır. Ayrıca `updScrNote` tr dil hatası düzeltildi. **Not:** `update:download` indirme bitene kadar yanıt vermez (arayüz beklemez, durum olaylarla gelir). Geliştirme kipinde güncelleyici `dev-app-update.yml` ister (yalnız deneme düzeneğine özgü; depoya eklenmez). **Hâlâ denenmedi:** paketli uygulamayla gerçek NSIS kurulumu (kurulu uygulamanın klasörüne yazar, çalışan editörü kapatır; bu yüzden kullanıcının gerçek güncellemesinde, beta ile denenir).

## Kurulum süresi ölçümü (29.12.2026)
- Gerçek NSIS (yalıtılmış appId): temiz kurulum 8,5 sn, güncelleme 10,4 sn; yalnız LZMA çıkarma 5,7 sn (taban). Kullanıcı makinesi: 32,5 sn (eski paket) → 23,9 sn (küçük paket) → 20,7 sn (Defender dışlamasıyla). Fark makineye özgü (disk/Defender).
- `update-timing.json` artık `quitMs` (güncelleme başladı → uygulama kapanışı) ve `installerMs` (kapanış → yeni sürüm süreci) da tutar; toplamı `installMs`. Kapanış anı eski uygulamada `will-quit` ile `update-install.json`'a `quitAt` olarak yazılır. Yalnız yerel tanılama, dışarı gitmez.
- Denenip elenenler: `compression: store` (fark-indirme modunda electron-builder yok sayıyor), yalnız asar değiştirme (gömülü asar bütünlük doğrulaması yüzünden güvenlik gevşetmeden olmaz), Chromium GPU dosyalarını silme (küçük kazanç, ekran riski).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[updates]]
- **Kardeş notlar:** [[gercek-makine-deneme-plani]] · [[updates-cokme-gunlugunden-sorun-bildirme-30-12-2]] · [[updates-gecmis]] · [[updates-kurulum-araligi-penceresi-28-12-2026]] · [[updates-sorun-bildir-ve-sessiz-yenilikler-rozeti]] · [[updates-surum-secici-belirli-surume-gec-eski-sur]] · [[updates-tam-pencere-guncelleme-ekrani-28-12-2026]] · [[updates-yenilikler-karsilamasi-06-12-2026]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Açık yamalama (advisory, 16.12.2026)
`dep-advisory.yml` (günlük 03:41 UTC + elle + `ci-failure-issue`/`health-monitor` tetiklemesi) ve `dep-update.mjs advisory`. Neden: yeni npm açığı `npm audit` adımını ve tüm PR'ları kırar (16.12.2026 `semver` olayı); `npm audit fix --force` kırıcı sıçrama önerir (`electron-updater` geri sürüme), kullanılmaz.
- **Plan** (`planOverrides`, saf, testli): moderate+ danışmanlıkta, kilitte kurulu etkilenen sürümün **aynı major**'ında yamalı sürüm varsa `overrides` (`"semver@^7": "^7.8.6"`). Yamalı sürüm yoksa, paket doğrudan bağımlılıksa ya da aynı ada düz override varsa **atlanır**, elle bırakılır.
- **Doğrulama:** `npm install` → `npm audit` etkilenen sayıyı düşürmeli → `tsc` + `npm test` + `npm run build`; düşmezse hepsi geri alınır.
- **Sonuç:** doğrulandıysa `auto/deps-advisory-<tarih>` PR'ı + `ci-cd`/`security` elle tetikleme + auto-merge; çözülemezse tek issue "Bağımlılık açığı (otopilot): elle müdahale gerekli" (açık kalmayınca kapanır). `housekeeping` yalnız haftalık dalları (`auto/deps-2026-wNN`) kapatır.
- Uçtan uca denendi (override kaldırıldı, 6 → 0, 122 test + build geçti, sonuç aynı). Test: `deps.test.cjs`. KVKK: yalnız paket adı/sürümü npm'e gider.
