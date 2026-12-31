---
type: ayrinti
parent: versioning
purpose: Bulutta sürüm hazırlığı, etiket tamamlama, token ve PR şablonu ayrıntıları
status: güncel
---
# Sürümleme: bulut hazırlığı ve etiket tamamlama

> Üst aksiyon: [[actions/versioning|versioning]] (kurallar ve doğrulama orada). Bu not o aksiyondan 24.12.2026'da taşınan ayrıntı bölümleridir; yeni ayrıntı buraya, yeni kural üst aksiyona yazılır.

## Bulutta otomatik sürüm hazırlığı (25.11.2026)
- `.github/workflows/auto-release.yml`: main'e `package.json`/lock/CHANGELOG değişikliği girince ve günde bir (05:17 UTC) çalışır. Önce `scripts/dep-changelog.mjs`: son etiketten beri Electron yığını (`electron`, `electron-builder`, `@electron/*`) veya çalışma zamanı `dependencies` yükseldiyse ve Unreleased boşsa tr+en maddesi ekler (`[security]` Electron, `[improve]` diğerleri; yalnız geliştirme araçları sürüm çıkarmaz). Sonra `release.mjs plan` → `prepare` → `auto/release-vX.Y.Z` dalı + PR (`chore(auto): release vX.Y.Z`) + ci-cd.yml elle tetiklenir (GITHUB_TOKEN PR'ında CI kendiliğinden başlamaz) + auto-merge.
- PR başlığı `chore(release)` ile BAŞLAMAMALI: ci-cd.yml `version` işi o önekli commit'te etiket atmaz.
- **Bir kez gerekli ayar:** Settings → Actions → General → "Allow GitHub Actions to create and approve pull requests". Kapalıyken iş "PR oluşturulamadı" uyarısıyla düşer; yerelde Stop hook (`release.mjs prepare`) çalışmaya devam eder.

**Sürüm hazırlığı artık yalnız bulutta (25.11.2026):** Actions'ın PR oluşturma izni açıldı; `auto-release.yml` her main push'unda/günlük sürümü hazırlayıp PR açar, CI yeşilse birleşir, `ci-cd.yml` etiket + Release üretir. Yerel Stop hook artık `release.mjs prepare` çalıştırmaz (`NOVA_RELEASE=local` ile açılır) ve elle sürüm PR'ı açılmaz; yalnız CHANGELOG Unreleased maddesi (tr+en, etiketli) yazılır.

## Etiket tamamlama ve bot PR'ı onayı (27.11.2026)
- **Sorun 1:** auto-release PR'ı `GITHUB_TOKEN` ile birleşince GitHub `push` olayı üretmez; `ci-cd.yml` `version` işi başlamaz, etiket ve Release çıkmaz (v1.9.1'de yaşandı, etiket elle atıldı).
  **Çözüm:** `.github/workflows/release-finalize.yml` her 30 dakikada, auto-release bitince ve elle çalışır; `release.mjs tag` etiketsiz sürüm derse açıklamalı etiketi atar ve `ci-cd.yml`'i `release_tag` ile tetikler. Etiket varsa işlem yapmaz.
- **Sorun 2:** bot PR'ının `pull_request` koşulları GitHub'da `action_required` ile onay bekler, PR `BLOCKED` kalır. **Bilinçli olarak otomatikleştirilmedi** (güvenlik kapısını botun kendi onaylaması reddedildi, 27.11.2026): her sürüm PR'ında Actions → koşu → "Approve and run" ya da `gh api -X POST repos/<repo>/actions/runs/<id>/approve` insan onayıyla yapılır. Kalıcı çözüm için repo ayarı: Settings → Actions → General → "Fork pull request workflows" altındaki onay gereksinimini kaldırmak ya da `auto-release` PR'ını bir PAT/GitHub App ile açmak (secret gerekir; kurucu kararı).
- **Eşzamanlı koşu (27.11.2026):** iki `auto-release` koşusu aynı `auto/release-vX.Y.Z` dalına yarışınca ikincisi `non-fast-forward` ile kırılıp `ci-failure` issue'su açıyordu. Artık adım idempotent: açık PR varsa ve çakışmıyorsa çıkar (yeni PR açmaz), çakışıyorsa PR'ı kapatıp dalı silerek güncel main'den yeniden üretir, PR'sız artık dal varsa siler.
- **Çakışma:** PR açıkken main ilerlerse (`DIRTY`) PR kapatılır, `gh workflow run auto-release.yml` ile yeniden üretilir; eski dal silinir.
- **Elle kurtarma:** `git tag -a vX.Y.Z -F release-notes/vX.Y.Z.md <main sha>` + `git push origin vX.Y.Z` + `gh workflow run ci-cd.yml --ref main -f release_tag=vX.Y.Z`.

## Sürüm PR'ı token'ı (29.11.2026)
`auto-release.yml`, `RELEASE_TOKEN` secret'ı varsa dalı ve PR'ı onunla açar (kontroller kendiliğinden başlar); yoksa `GITHUB_TOKEN` + elle `ci-cd.yml` tetikleme. Token kapsamı: yalnız bu repo, contents + pull requests yazma. Ayrıntı: [[DECISIONS]].

## PR şablonu ve sürüm notu
[[.github/pull_request_template|PR şablonu]] birleşince CI'ın otomatik patch sürüm ve release ürettiğini hatırlatır (`feat!:` ya da BREAKING ise major); sürüm notu yine `npm run changelog:add` ile yazılır.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[versioning]]
- **Kardeş notlar:** [[marka-taramasi]] · [[versioning-beta-kanali-23-12-2026]] · [[versioning-beta-kanali-gercek-istemcide-ayar-okunmu]] · [[versioning-otomatik-yayin-onay-sorulmaz-28-12-2026]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
