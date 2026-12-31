---
type: ayrinti
parent: ci-cd
purpose: Otomasyon (2026-11) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Otomasyon (2026-11)

> Üst aksiyon: [[actions/ci-cd|ci-cd]].

- `scripts/auto-commit.mjs` (Stop hook): `auto/*` dalında kalır, `origin/main`'i birleştirir (çakışmada durur), açık PR yoksa açar ve `gh pr merge --auto --squash --delete-branch` ile CI yeşilse birleştirir; kapıları (`check-version`, tsc, `brain --check`) PR gövdesine yazar. `NOVA_AUTO_DRY=1` = kuru çalıştırma. `npm run sync` aynı betik. Commit konusu değişen alanları söyler (12.12.2026, `scripts/auto-commit-lib.mjs` `commitSubject`): `chore(auto): 16 files · electron, tests, ai, docs`; konu her zaman sayıyla başlar, böylece `auto-release.yml`'nin atladığı `chore(auto): release` önekiyle karışmaz (test: `autocommit-subject.test.cjs`). **Grafik gürültüsü (14.12.2026):** `.obsidian/graph.json`'da yönetilen anahtarlar (`colorGroups`, `search`, `showOrphans`, `hideUnresolved`, `showTags`) aynıysa yalnız yakınlaştırma/kuvvet değişmiştir; dosya commit'e girmez (`graphViewOnly`), çalışma ağacında kalır. Obsidian her oturumda `scale` yazdığı için boş PR açılıyordu (#442).
- Sürüm hazırlığı CI'da değil **PR içinde** yapılır (`scripts/release.mjs prepare`, Stop hook); ayrıntı ve gerekçe: [[versioning]].
- `scripts/check-version.mjs` (`npm run version:check`): semver, lock eşleşmesi, son etiketle karşılaştırma, hazır sürümde `release-notes/vX.Y.Z.md` varlığı, etiketsiz madde uyarısı, CHANGELOG Unreleased tr/en, `__APP_VERSION__`, `build.publish`. CI'da "Sürüm denetimi" adımı.
- **auto-commit düzeltmesi (27.11.2026):** `git add -N` (intent-to-add) kalıntısı `git stash push -u`'u "not uptodate" ile çökertiyordu; harcanmış dalda Stop hook "Auto-commit hatası" verip commit etmiyordu. `leaveSpentBranch` artık stash'siz geçer (`fetch origin main:main` + `git switch` değişiklikleri taşır); yedek stash yolu önce indeksi sıfırlar. Gizli dosya koruması `.env.example/.sample/.template` şablonlarına izin verir (gerçek `.env*`, `.pem`, `.key` engelli). Yeni `.sh` dosyalarına `update-index --chmod=+x`. Test: `scripts/tests/autocommit.test.cjs`. Kural: elle `git add -N` kullanma.
- `ci-failure-issue.yml`: main/auto/* CI hatasında `ci-failure` issue'su açar/günceller, yeşilde kapatır. `dependabot-automerge.yml`: yalnız aynı-major güncellemeleri otomatik birleştirir; major'lar elle.

Tarihli denetim, PR #66 inceleme ve masaüstü derleme güvenilirliği düzeltmeleri (17.11 ve 25.11.2026): [[details/ci-cd-gecmis|ci-cd-gecmis]].

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[ci-cd]]
- **Kardeş notlar:** [[ci-cd-electron-chromium-ve-node-js-hep-guncel-]] · [[ci-cd-gecmis]] · [[ci-cd-guvenlik-kapilari-pr-da-hata-bildirimi-a]] · [[ci-cd-kurucu-adimlari]] · [[ci-cd-otonom-akis-ozeti-25-11-2026]] · [[ci-cd-pr-ozeti-16-12-2026-anahtarsiz]] · [[ci-cd-surum-hizlandirma-04-12-2026]] · [[ci-cd-yol-haritasi-kayit]] · [[ci-cd-yol-haritasi]] · [[ci-hizlandirma-29-12]] · [[kod-imzalama-arastirma]] · [[surum-geri-alma]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
