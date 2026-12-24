---
action: updates
purpose: Uygulama güncelleme sistemi: denetle, indir (yüzde), yeniden başlat ve kur; sürüm notları; yayın hattı
reads: [CLAUDE, PROJECT, STATE, security-kvkk, ci-cd, release, i18n, settings, versioning]
writes: [CHANGELOG, DECISIONS, STATE, ci-cd]
watches: [src/services/tryActions.ts, electron/app/update.cjs, src/components/UpdateDialog.tsx, src/services/updateService.ts, src/services/useBackgroundUpdates.ts, src/services/whatsNew.ts, src/services/reportIssue.ts, src/components/ProductHost.tsx, src/components/WhatsNew.tsx, src/i18n/uiTextProduct.ts]
enforcedBy: [scripts/tests/try-actions.test.cjs, scripts/tests/update.test.cjs, scripts/tests/whats-new.test.cjs, scripts/tests/product-support.test.cjs]
triggers: ["güncelleme", "update", "electron-updater", "latest.yml", "sürüm notları", "yeniden başlat", "release"]
type: aksiyon
---
# Aksiyon: Güncelleme sistemi

Kullanıcı yüzü: **Yardım → Güncellemeleri denetle…** ve **Sürüm notları**, durum çubuğunda (sağ alt) güncelleme göstergesi, ayarlar → *Hakkında ve yedek* içinde iki ayar.

## Akış
`idle → checking → available → downloading (yüzde, MB, hız) → ready → "Yeniden başlat ve güncelle"` (`quitAndInstall`). Hata: `error` + kod (`network`, `no-release`, `checksum`, `failed`); `none` = güncel. Geliştirme sürümünde `unsupported` (kurulu uygulamada çalışır).
- **Gösterge:** `UpdateIndicator` yalnız anlamlı durumlarda görünür; indirirken mini ilerleme çubuğu + `%xx`; üzerine gelince `%xx (indirilen / toplam)`; tıklayınca `UpdateDialog`.
- **Pencere:** iki sekme (Güncelleme / Sürüm notları). Notlar GitHub API'den **markdown** olarak alınır ve `Markdown.tsx` ile güvenli çizilir (HTML basılmaz, görsel yok, yalnız https bağlantı).
- **Ayarlar:** `updateAutoCheck` (varsayılan açık: açılıştan 8 sn sonra ve 6 saatte bir sessiz denetim), `updateAutoDownload` (varsayılan **kapalı**). Kurulum her zaman kullanıcının "Yeniden başlat ve güncelle" onayıyla.

## Mimari
| Parça | Dosya |
|---|---|
| Motor | `electron/app/update.cjs` (`electron-updater`, GitHub Releases, SHA-512 doğrulama; durum makinesi; IPC `update:*`) |
| Köprü/tipler | `electron-preload.cjs` (`update.*`, `openLink`), `src/types.ts` (`UpdateState`, `ReleaseInfo`) |
| İstemci | `src/services/updateService.ts` (`useUpdate`, `checkForUpdates`…), `src/components/UpdateDialog.tsx`, `src/components/Markdown.tsx` |
| App bağı | `App.tsx` → Yardım menüsü, açılış denetimi, `UpdateIndicator` |

## Yayın hattı (zorunlu — yoksa güncelleyici çalışmaz)
- `package.json` → `build.publish` (GitHub, `orayyilmaz16/NovaCode-Studio`) olmalı: `electron-builder` kuruluma `app-update.yml` gömer ve `latest.yml` üretir. `electron:build` betiği `--publish never` ile çalışır (yayını CI yapar).
- `ci-cd.yml` → `release-desktop` release'e **`release/*.exe`, `release/*.blockmap`, `release/latest.yml`** yükler. `latest.yml` eksikse "no-release" hatası alınır. Etiket (`vX.Y.Z`) ile `package.json` sürümü uyumlu olmalı ([[release]]).
- İmzasız kurulum çalışır (Windows SmartScreen uyarısı verir); kod imzası eklenirse `publisherName` ayarlanır.

## Test (gerçek yayın olmadan)
`NOVA_UPDATE_FEED=http://127.0.0.1:<port>` ile geliştirmede sahte `generic` besleme: `latest.yml` (sürüm 9.9.9, `sha512`, `size`) + yavaş akan dosya sunan küçük bir Node sunucusu. Gerekli: depo kökünde `dev-app-update.yml` (`provider: generic`, `url: …`; `.gitignore`'da). Doğrulanan: denetim, otomatik açılış denetimi, indirme yüzdeleri (0→100), `ready`, hazırken yeniden denetimin durumu bozmaması. `quitAndInstall` yalnız kurulu uygulamada denenir.

## KVKK
Denetim ve notlar `github.com` / `api.github.com`'a gider: IP, uygulama sürümü, platform (kişisel veri yok). Yalnız kullanıcı isteğiyle veya "açılışta denetle" açıkken. Ayar açıklamaları ve pencere altındaki not bunu belirtir. Envanter: [[security-kvkk]].

## Kanallar ve otomatik davranış
- `channel`: paketli uygulama = `stable` (electron-updater, gerçek güncelleme); geliştirme = `dev` (GitHub `/releases/latest` ile `semverGt` karşılaştırması, `releaseUrl` ile yayın sayfası açılır). `none` → "Son sürümdesiniz (v{v})".
- `updateAutoDownload` varsayılanı artık **açık**; kurulum yine kullanıcı onayıyla. Menüden denetim aşamaları (denetleniyor → bulundu → indiriyor) pencerede görünür.

## Sessiz yerinde güncelleme (06.12.2026)
`update:download` kullanıcı "İndir ve güncelle"ye basınca `installAfterDownload` kurar; indirme bitince (`ready`, %100) `startInstall` durumu `installing` yapar ve kısa bekleyişten (1,5 sn) sonra `quitAndInstall(true, true)` çağırır: NSIS `/S --updated --force-run` ile sihirbazsız kurar, yeni sürümü açar. Arka plan otomatik indirmesi `ready`de kullanıcı onayını bekler (`update:install` aynı yolu çalıştırır). 45 sn gözcü: uygulama kapanmadıysa `ready`ye döner, yeniden denenebilir; `quitAndInstall` hata verirse `error/failed`. Kaydedilmemiş sekmeler oturum taslağından (`persistSession`) geri gelir. Sınır: kurulum makine başınaysa Windows yine UAC isteyebilir; gerçek paketli doğrulama yeni bir yayın gerektirir. Test: `scripts/tests/update.test.cjs`.

## Yenilikler karşılaması (06.12.2026)
Güncellemeden sonraki ilk açılışta `WhatsNew.tsx` penceresi açılır. Mantık `src/services/whatsNew.ts`: `nova.lastSeenVersion` (yerel depo) ile `__APP_VERSION__` karşılaştırılır; `decide` → `first` (ilk kurulum: yalnız kaydet, gösterme), `show`, `same` (aynı/geri giden sürüm). Notlar derlemede gömülür (`import.meta.glob('release-notes/v*.md', ?raw)`, tembel parçalar): **ağ isteği yok**, çevrimdışı çalışır. İki dilli dosyadan arayüz diline göre bölüm seçilir (tr/az → Türkçe, diğerleri English). (önceki görülen, güncel] aralığındaki en çok 5 sürüm gösterilir; en yeni açık, eskiler katlanır. Önce `markSeen`, sonra notlar yüklenir: çökme/yeniden açılışta tekrarlanmaz. Çözümleme penceresi (oturum geri yükleme, analitik onayı, güncelleme penceresi) açıkken bekler. Ayar: `whatsNewOnUpdate` (varsayılan açık; pencerede onay kutusu + Ayarlar → Hakkında). Yalnız masaüstü uygulamasında (`window.electronAPI`). KVKK: saklanan tek veri son görülen sürüm numarası (cihazda, kişisel veri değil, ağa gitmez). Test: `scripts/tests/whats-new.test.cjs`. Not: geliştirme sunucusunda StrictMode efekti iki kez çalıştırır; yükleme sonucu iptal bayrağıyla atılmaz (aksi halde pencere hiç çıkmazdı).

## Açık yamalama (advisory, 16.12.2026)
`dep-advisory.yml` (günlük 03:41 UTC + elle + `ci-failure-issue`/`health-monitor` tetiklemesi) ve `dep-update.mjs advisory`. Neden: yeni npm açığı `npm audit` adımını ve tüm PR'ları kırar (16.12.2026 `semver` olayı); `npm audit fix --force` kırıcı sıçrama önerir (`electron-updater` geri sürüme), kullanılmaz.
- **Plan** (`planOverrides`, saf, testli): moderate+ danışmanlıkta, kilitte kurulu etkilenen sürümün **aynı major**'ında yamalı sürüm varsa `overrides` (`"semver@^7": "^7.8.6"`). Yamalı sürüm yoksa, paket doğrudan bağımlılıksa ya da aynı ada düz override varsa **atlanır**, elle bırakılır.
- **Doğrulama:** `npm install` → `npm audit` etkilenen sayıyı düşürmeli → `tsc` + `npm test` + `npm run build`; düşmezse hepsi geri alınır.
- **Sonuç:** doğrulandıysa `auto/deps-advisory-<tarih>` PR'ı + `ci-cd`/`security` elle tetikleme + auto-merge; çözülemezse tek issue "Bağımlılık açığı (otopilot): elle müdahale gerekli" (açık kalmayınca kapanır). `housekeeping` yalnız haftalık dalları (`auto/deps-2026-wNN`) kapatır.
- Uçtan uca denendi (override kaldırıldı, 6 → 0, 122 test + build geçti, sonuç aynı). Test: `deps.test.cjs`. KVKK: yalnız paket adı/sürümü npm'e gider.

## Güncelleme kanalı (23.12.2026)
Ayarlar → Hakkında → **Güncelleme kanalı**: Kararlı (varsayılan) ya da Beta. `updateService.checkForUpdates` ayarı denetim anında okur ve `update:check`'e `beta: true|false` geçirir; ana süreç yalnız `beta === true` iken `autoUpdater.allowPrerelease` açar (sürüm düşürme hiçbir kanalda açılmaz). **Durum (23.12.2026):** beta yayın hattı hazır ama henüz hiç beta yayınlanmadı: `release.mjs --channel beta`, `release-beta.yml` (elle) ve `ci-cd.yml` (pre-release, `beta*.yml`) kuruldu ([[versioning]] "Beta kanalı"); ilk `vX.Y.Z-beta.N` yayınlanana kadar beta seçmek fark yaratmaz. İlk beta yayını kurucu onayı gerektirir. KVKK: yeni veri yok; denetimde yine yalnız IP ve sürüm github.com'a gider. Test: `update.test.cjs`.

## Sorun bildir ve sessiz Yenilikler rozeti (24.12.2026)
- **Sorun bildir** (Yardım menüsü + palet): `reportIssue.ts` sürüm, işletim sistemi AİLESİ (Windows/macOS/Linux; sürüm/ayrıntı yok) ve kanalı (kararlı/beta/web/dev) `bug_report.yml` şablonunun `version` ve `platform` alanlarına ön doldurma adresi olarak yazar. `ProductHost` önce onay penceresi gösterir (tam olarak neyin yazılacağı, "otomatik gönderilmez", "herkese açık olur, gizli bilgi yazma"); adres yalnız "Taslağı tarayıcıda aç" tıklanınca açılır (`github:openExternal`, ana süreç izinli liste: github.com). Yol, kod, dosya adı, hesap, ham userAgent eklenmez; sürüm alanı yalnız sürüm biçimine uyan metni geçirir.
- **Yenilikler:** gömülü `release-notes/*.md` (derlemede `import.meta.glob`, `dist` içine girer; `build.files` ek kural istemez) tr/en bölümü arayüz diline göre `WhatsNew` penceresinde, Markdown `Markdown.tsx` ile çizilir (HTML basılmaz: dompurify gerektirmeyen React öğeleri). Pencere ARTIK ZORLA AÇILMAZ: güncellemeden sonraki ilk açılışta `noteLaunch` yalnız `nova.whatsNewPending` (iki sürüm numarası, yerel depo) yazar, durum çubuğunda "Yenilikler" rozeti (+ gizle düğmesi) görünür. Açma yolları: rozet, Yardım → Yenilikler, palet. `whatsNewOnUpdate` kapalıysa rozet çıkmaz. Menü/palet App'e bağlanmaz: `nova:whats-new` / `nova:report-issue` olayları `ProductHost`'a gider.
- **KVKK:** yeni IPC yok, yeni veri toplanmaz; bildirim GitHub'a ancak kullanıcı kendi hesabıyla gönderirse gider (içerik herkese açık). Rozet için saklanan tek ek veri sürüm numaraları (cihazda).
- **Elle denenmedi (gerçek Electron izni yoktu):** tarayıcıda taslak adresinin açılması, GitHub formunun `version`/`platform` ön doldurması, rozetin durum çubuğunda görünümü, RTL yerleşim. Test: `product-support.test.cjs` (adres, süzgeç, şablon uyumu, rozet mantığı, kablolama, 8 dil).

### "Denemek için tıkla" bağlantıları (24.12.2026)
Sürüm notunda (changelog/release-notes) `[Komut paletini dene](nova-try:palette)` biçiminde bağlantı yazılırsa Yenilikler penceresinde tıklanınca ilgili eylem başlar ve pencere kapanır. **Yalnız sabit liste** (`tryActions.ts`): `palette`, `quickopen`, `settings`, `snippets`, `themes`, `timeline`; liste dışı/biçimsiz kimlik hiçbir şey yapmaz, bağlantı ağa gitmez, veri taşımaz. GitHub Release sayfasında bu bağlantı çalışmaz (yalnız uygulama içinde anlamlı); bu yüzden notlarda kısa tutulur. Test: `try-actions.test.cjs`.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[ci-cd]] · [[release]] · [[i18n]] · [[settings]] · [[versioning]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[STATE]] · [[ci-cd]]
- **Kullanıcı belgesi:** [[Kurulum]] · [[Installation]]
- **Ayrıntı notları:** [[updates-gecmis]]
- **Denetleyen testler:** `try-actions.test.cjs`, `update.test.cjs`, `whats-new.test.cjs`, `product-support.test.cjs`
- **İzlediği kod:** `src/services/tryActions.ts`, `electron/app/update.cjs`, `src/components/UpdateDialog.tsx`, `src/services/updateService.ts`, `src/services/useBackgroundUpdates.ts`, `src/services/whatsNew.ts`, `src/services/reportIssue.ts`, `src/components/ProductHost.tsx`, `src/components/WhatsNew.tsx`, `src/i18n/uiTextProduct.ts` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[ui-design]] (kod ×2) · [[i18n]] (kod ×1)
- **Açık işler:** [[20261224-060916-urun-bakim-sorun-bildir-56f7|24.12.2026 · urun-bakim-sorun-bildir]]: gerçek Electron'da elle denenmedi (tarayıcıda taslak açma, GitHub formu ön doldurma, roze… · [[20261223-161749-beta-yml-kopya-2791|23.12.2026 · beta-yml-kopya]]: beta güncellemesinin gerçek istemcide (kararlı 1.35.0 → Ayarlar'dan beta kanalı) alınması…
- **Son devir notları:** [[20261224-192212-ozellik-dilim-11-dene-444d|24.12.2026 · ozellik-dilim-11-dene]]
- **İlgili kararlar (tahmini):** [[karar-2026-12#11.12.2026 — Sürüm notları parça dosyalarına (`changelog.d/`) taşındı; PR çakışma bildirimi|11.12.2026 — Sürüm notları parça dosyalarına (`changelo…]] · [[karar-2026-12#06.12.2026 — Sessiz yerinde güncelleme|06.12.2026 — Sessiz yerinde güncelleme]] · [[karar-2026-12#06.12.2026 — Güncelleme sonrası Yenilikler karşılaması|06.12.2026 — Güncelleme sonrası Yenilikler karşılaması]] · [[karar-2026-12#04.12.2026 — Release hattı hızlandırma (kurucu isteği)|04.12.2026 — Release hattı hızlandırma (kurucu isteği)]] · [[karar-2026-11#29.11.2026 (sürüm PR'ı için RELEASE_TOKEN)|29.11.2026 (sürüm PR'ı için RELEASE_TOKEN)]]
- **Son sürümler (tahmini):** [[v1.35.0]] · [[v1.33.0]] · [[v1.31.1]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
