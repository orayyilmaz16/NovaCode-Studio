---
type: ayrinti
parent: updates
purpose: Güncelleme: denetim düzeltmeleri ve bağımlılık otopilotu ayrıntıları
status: güncel
---
# Güncelleme

> Üst aksiyon: [[actions/updates|updates]] (kurallar orada). Bu not tarihli ayrıntıdır; yeni kural üst aksiyona yazılır.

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

İlgili: [[docs/brain/actions/release|release]] · [[docs/brain/actions/ci-cd|ci-cd]] · [[docs/brain/actions/versioning|versioning]]

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[updates]]
- **Kardeş notlar:** [[gercek-makine-deneme-plani]] · [[updates-bulgular]] · [[updates-cokme-gunlugunden-sorun-bildirme-30-12-2]] · [[updates-kurulum-araligi-penceresi-28-12-2026]] · [[updates-sorun-bildir-ve-sessiz-yenilikler-rozeti]] · [[updates-surum-secici-belirli-surume-gec-eski-sur]] · [[updates-tam-pencere-guncelleme-ekrani-28-12-2026]] · [[updates-yenilikler-karsilamasi-06-12-2026]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
