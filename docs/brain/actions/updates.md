---
action: updates
purpose: Uygulama güncelleme sistemi: denetle, indir (yüzde), yeniden başlat ve kur; sürüm notları; yayın hattı
reads: [CLAUDE, PROJECT, STATE, security-kvkk, ci-cd, release, i18n, settings]
writes: [CHANGELOG, DECISIONS, STATE, ci-cd]
enforcedBy: [scripts/tests/update.test.cjs, scripts/tests/whats-new.test.cjs]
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

## Denetim düzeltmeleri (17.11.2026)
`NOVA_UPDATE_FEED` yalnız paketlenmemiş uygulamada geçerli.

**Geliştirme kanalında denetim yok (25.11.2026):** `electron/app/update.cjs` `update:check`: kanal `dev` (paketli değil ve NOVA_UPDATE_FEED yok) ise ağ isteği yapmaz, durum `unsupported` olur; eski "son yayınla karşılaştır" ve "yayın sayfasını aç" kaldırıldı. Kurulu (`stable`) uygulama: denetle → bulursa indir (varsayılan otomatik, kurulum kullanıcı onayıyla) → yoksa "güncelsin". `updDevNote` 8 dilde yenilendi. `update:releases` (Sürüm notları sekmesi) kullanıcı tıklamasıyla çalışmaya devam eder.

**Hakkında: son Electron/Chromium/Node.js (25.11.2026):** `update:runtime-latest` (`electron/app/update.cjs`) kurulu uygulamada `https://electronjs.org/headers/index.json` dizininden en yüksek kararlı Electron sürümünü ve onun `chrome`/`node` değerlerini döndürür (6 saat önbellek; 26.11.2026 itibarıyla geliştirme modunda da çalışır, yalnız sürüm bilgisi okunur). `SettingsPage.tsx` Hakkında satırında çalışan sürümün yanına `son: X` ekler (`aboutLatest`, 8 dil). KVKK: yalnız IP gider, kişisel veri yok; Hakkında açılınca tek istek.



**Otomatik Electron izleyici (26.11.2026):** `.github/workflows/runtime-watch.yml` günde 2 kez (03:37 ve 15:37 UTC) `scripts/runtime-watch.mjs` ile resmî dizinden son kararlı Electron sürümünü okur. package.json geride ise `auto/electron-X` dalında yükseltir, PR açar, `ci-cd.yml` ve `security.yml` (workflow_dispatch) tetiklenir, yeşilse auto-merge. Açık PR (Dependabot) varsa atlar. Chromium ve Node.js ayrı yükseltilemez; Electron ile gelir. Ayar: Actions → "Allow GitHub Actions to create and approve pull requests" açık olmalı.

**macOS/Linux (26.11.2026):** electron-updater `latest-mac.yml` (zip) ve `latest-linux.yml` (AppImage) kullanır. macOS'ta güncelleme için uygulama imzalı olmalı; imzasızsa denetim çalışır ama kurulum başarısız olabilir. .deb kurulumu otomatik güncellenmez.

## Bağımlılık otopilotu (27.11.2026)
Üç katman, Dependabot (günlük) ve `runtime-watch.yml` (Electron) üzerine biner; çakışmaz: Electron yığını otopilot dışıdır (`.github/dep-autopilot.json` → `ignore`).
| Parça | Görev |
|---|---|
| `dep-autopilot.yml` (pzt 04:17 UTC + elle) | `scripts/dep-update.mjs`: **temizlik** (main'de zaten karşılanmış Dependabot PR'ı ve eski `auto/deps-*` PR'ı kapatılır) → **rapor** (`npm outdated` + `npm audit`; tek "Bağımlılık durumu (otopilot)" issue'su) → **güvenli güncelleme** (patch/minor, tek PR `auto/deps-<yıl>-w<hafta>`) |
| Doğrulama | `tsc --noEmit` + `npm test` + `npm run build`. Toplu düşerse paketler tek tek denenir, geçmeyen geri alınır ve raporlanır; hiçbiri geçmezse PR açılmaz. Geçerse `ci-cd.yml`+`security.yml` elle tetiklenir ve `gh pr merge --auto --squash` açılır (birleşmeyi zorunlu kontroller belirler) |
| Major | Otomatik uygulanmaz, issue'da listelenir. Actions → Bağımlılık otopilotu → Run workflow → `major=<paket>`: tek paketlik PR (`auto/deps-major-<paket>`, etiket `major-review`); doğrulama düşerse **taslak** PR, auto-merge yok |
| `dep-review.yml` (`pull_request`; Dependabot PR'ında yorum yerine iş özeti) | Dependabot/otopilot/Electron PR'larında `package.json` farkını (patch/minor/major, çalışma zamanı mı geliştirme mi) yapışkan yorum olarak yazar, `safe-update` / `major-review` etiketler. `pull_request_target` kullanır ama PR kodunu **çıkış yapmaz, çalıştırmaz** (yalnız API ile `package.json` okur) |
| Bildirim | Yeni issue ve içerik (parmak izi) değişince issue yorumu e-posta olarak gider; `auto/*` CI hatası zaten `ci-failure-issue.yml` ile issue açar. Bekleyen kalmayınca issue kendiliğinden kapanır |
- Çalışma zamanı `dependencies` yükselince birleşme `auto-release.yml` → `dep-changelog.mjs` ile sürüm notu ve patch sürüm üretir; yalnız geliştirme araçları sürüm çıkarmaz.
- Test: `scripts/tests/deps.test.cjs` (sınıflandırma, semver, başlık ayrıştırma). Elle deneme: `node scripts/dep-update.mjs report` (salt okunur).
- KVKK: yalnız paket adı/sürümü npm kayıt defterine gider; kişisel veri yok. Gerekli ayar: Actions → "Allow GitHub Actions to create and approve pull requests".

## Bağımlılık otopilotu: ayrıntılar (27.11.2026)
Dependabot (günlük) ve `runtime-watch.yml` (Electron) üzerine biner; çakışmaz: Electron yığını otopilot dışıdır (`.github/dep-autopilot.json` → `ignore`).

- **`dep-autopilot.yml`** (pazartesi 04:17 UTC + elle), `scripts/dep-update.mjs`: temizlik (main'de karşılanmış Dependabot PR'ı ve eski `auto/deps-*` PR'ı kapanır) → rapor (`npm outdated` + `npm audit`; tek "Bağımlılık durumu (otopilot)" issue'su) → güvenli (patch/minor) güncelleme, tek PR `auto/deps-<yıl>-w<hafta>`.
- **Doğrulama:** `tsc --noEmit` + `npm test` + `npm run build`. Toplu düşerse paketler tek tek denenir, geçmeyen geri alınır ve raporlanır; hiçbiri geçmezse PR açılmaz. Geçerse `ci-cd.yml` + `security.yml` elle tetiklenir ve `gh pr merge --auto --squash` açılır (birleşmeyi zorunlu kontroller belirler).
- **Major:** otomatik uygulanmaz, issue'da listelenir. Actions → Bağımlılık otopilotu → Run workflow → `major=<paket>`: tek paketlik PR (`auto/deps-major-<paket>`, etiket `major-review`); doğrulama düşerse taslak PR, auto-merge yok.
- **`dep-review.yml`:** Dependabot/otopilot/Electron PR'larında `package.json` farkını (patch/minor/major, çalışma zamanı mı geliştirme mi) yapışkan yorum olarak yazar, `safe-update` / `major-review` etiketler. `pull_request_target` kullanır ama PR kodunu çıkış yapmaz ve çalıştırmaz (yalnız API ile `package.json` okur).
- **Bildirim:** yeni issue ve içerik (parmak izi) değişince issue yorumu e-posta olarak gider; `auto/*` CI hatası zaten `ci-failure-issue.yml` ile issue açar. Bekleyen kalmayınca issue kendiliğinden kapanır.
- GITHUB_TOKEN ile açılan PR `pull_request_target`/`pull_request` iş akışlarını tetiklemez; bu yüzden otopilot PR gövdesine ek olarak `dep-review.mjs` yorumunu kendisi yazar. `dep-review.yml` Dependabot PR'ları için çalışır. gitleaks tam geçmiş taramasında Monaco derlenmiş dosyası yanlış alarmı `.gitleaksignore` ile dar izinlidir (27.11.2026).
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

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[PROJECT]] · [[STATE]] · [[security-kvkk]] · [[ci-cd]] · [[release]] · [[i18n]] · [[settings]]
- **Yazar:** [[CHANGELOG]] · [[DECISIONS]] · [[STATE]] · [[ci-cd]]
- **Kullanıcı belgesi:** [[Kurulum]] · [[Installation]]
- **Denetleyen testler:** `update.test.cjs`, `whats-new.test.cjs`
- **Açık işler:** [[20261216-122349-otonom-sikilastirma-578e|16.12.2026 · otonom-sikilastirma]]: ilk CI açılış ölçümünden sonra scripts/perf-baseline.json içine startup_ci tabanı yazılma…
- **İlgili kararlar (tahmini):** [[DECISIONS#11.12.2026 — Sürüm notları parça dosyalarına (`changelog.d/`) taşındı; PR çakışma bildirimi|11.12.2026 — Sürüm notları parça dosyalarına (`changelo…]] · [[karar-2026-12#06.12.2026 — Sessiz yerinde güncelleme|06.12.2026 — Sessiz yerinde güncelleme]] · [[karar-2026-12#06.12.2026 — Güncelleme sonrası Yenilikler karşılaması|06.12.2026 — Güncelleme sonrası Yenilikler karşılaması]] · [[karar-2026-12#04.12.2026 — Release hattı hızlandırma (kurucu isteği)|04.12.2026 — Release hattı hızlandırma (kurucu isteği)]] · [[karar-2026-11#29.11.2026 (sürüm PR'ı için RELEASE_TOKEN)|29.11.2026 (sürüm PR'ı için RELEASE_TOKEN)]]
- **Son sürümler (tahmini):** [[v1.26.2]] · [[v1.20.1]] · [[v1.19.7]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
