---
type: katalog
purpose: GitHub Actions iş akışları: tetikleyici, zamanlama, zaman aşımı, gizli anahtar adları
kaynak-ozeti: dc50dffe03d0
---
# İş akışları kataloğu

> Üretilir (`npm run katalog`), **elle düzenleme**. Kaynak özeti `dc50dffe03d0`; kod değişip belge yenilenmezse `npm run brain:check` hata verir. Girişi: [[MAP]]. İçerikte değer, anahtar ya da e-posta yok.

33 iş akışı. Gizli anahtarın yalnız ADI yazılır.

| Dosya | Ad | Tetik | Cron | İş | Zaman aşımı | Gizli anahtar adları | Bot PR belirteci |
|---|---|---|---|---|---|---|---|
| `auto-fix.yml` | Otomatik düzeltme (mekanik kapı, ücretsiz) | workflow_dispatch | — | 1 | 1 | — | GITHUB_TOKEN |
| `auto-release.yml` | Otomatik sürüm hazırlığı | push, schedule, workflow_dispatch | `17 5 * * *` | 1 | 1 | APP_PRIVATE_KEY, RELEASE_TOKEN | RELEASE_TOKEN |
| `backfill-desktop.yml` | Eski sürümlere macOS ve Linux paketi ekle | workflow_dispatch | — | 2 | 2 | — | — |
| `beta-haftalik.yml` | Haftalık beta (ön sürüm) | schedule, workflow_dispatch | `20 7 * * 3` | 1 | 1 | — | — |
| `ci-cd.yml` | CI/CD - Kalite, Güvenlik, Sürüm, Masaüstü Release | push, pull_request, workflow_dispatch | — | 12 | 12 | CSC_KEY_PASSWORD, CSC_LINK | — |
| `ci-failure-issue.yml` | CI hata bildirimi (otomatik issue) | workflow_run | — | 1 | 1 | — | — |
| `ci-trend.yml` | CI süre trendi (haftalık) | schedule, workflow_dispatch | `3 6 * * 1` | 1 | 1 | — | — |
| `dep-advisory.yml` | Bağımlılık açığı otopilotu | schedule, workflow_dispatch | `41 3 * * *` | 1 | 1 | — | GITHUB_TOKEN |
| `dep-autopilot.yml` | Bağımlılık otopilotu | schedule, workflow_dispatch | `17 4 * * 1` | 1 | 1 | — | GITHUB_TOKEN |
| `dep-review.yml` | Bağımlılık PR incelemesi | pull_request | — | 1 | 1 | — | — |
| `dependabot-automerge.yml` | Dependabot güvenli güncellemeleri otomatik birleştir | pull_request | — | 1 | 1 | — | GITHUB_TOKEN |
| `docker.yml` | Docker - Derle, Test, Yayınla, Dağıt | push, pull_request, workflow_dispatch | — | 3 | 3 | — | GITHUB_TOKEN |
| `health-monitor.yml` | Sağlık ve güvenlik izleme | push, schedule, workflow_dispatch | `23 */6 * * *` | 1 | 1 | NOVA_SYNC_HEALTH_URL, NOVA_SYNC_METRICS_TOKEN, SECURITY_ALERTS_TOKEN | — |
| `kasa-bekci.yml` | Kasa bekçisi | schedule, workflow_dispatch | `43 5 * * 1` | 1 | 1 | — | — |
| `kuyruk-bekci.yml` | Takılı koşu bekçisi | schedule, workflow_dispatch | `19 * * * *` | 1 | 1 | — | — |
| `link-check.yml` | Dış bağlantı denetimi | schedule, workflow_dispatch | `17 6 * * 1` | 1 | 1 | — | — |
| `pr-conflict.yml` | PR çakışma bildirimi | push, schedule, workflow_dispatch | `43 6 * * *` | 1 | 1 | — | — |
| `pr-etiket.yml` | PR etiketleme | pull_request | — | 1 | 1 | — | — |
| `pr-summary.yml` | PR özeti | pull_request | — | 1 | 1 | — | — |
| `project-sync.yml` | Proje senkronu (issue ve PR → Projects) | pull_request, issues | — | 1 | 1 | PROJECT_TOKEN | — |
| `qa-sweep.yml` | Kalite taraması (otomatik) | schedule, workflow_dispatch | `17 3 * * *` | 1 | 1 | PROJECT_TOKEN | — |
| `release-beta.yml` | Beta (ön sürüm) etiketle ve yayınla | workflow_dispatch | — | 1 | 1 | — | — |
| `release-finalize.yml` | Sürüm etiketini tamamla | push, schedule, workflow_run, workflow_dispatch | `7 * * * *` | 1 | 1 | — | — |
| `repo-meta.yml` | Depo bilgileri (About ve etiketler) | push, schedule, workflow_dispatch | `23 5 * * 1` | 1 | 1 | REPO_META_TOKEN | — |
| `rollout.yml` | Kademeli yayın (elle) | workflow_dispatch | — | 1 | 1 | — | — |
| `runtime-watch.yml` | Electron, Chromium ve Node.js izleyici | schedule, workflow_dispatch | `37 3,15 * * *` | 1 | 1 | APP_PRIVATE_KEY, RELEASE_TOKEN | RELEASE_TOKEN |
| `scorecard.yml` | OpenSSF Scorecard (haftalık) | push, schedule, workflow_dispatch | `33 4 * * 2` | 1 | 1 | — | — |
| `security.yml` | Güvenlik Taraması | push, pull_request, schedule, workflow_dispatch | `11 5 * * 1` | 8 | 6 | — | — |
| `sprint-cadence.yml` | Sprint otomasyonu (haftalık) | schedule, workflow_dispatch | `5 5 * * 1` | 1 | 1 | — | — |
| `template-fresh.yml` | Şablon güncelliği | schedule, workflow_dispatch | `29 6 * * 1` | 1 | 1 | — | — |
| `test-weights.yml` | Test ağırlıklarını yenile (haftalık) | schedule, workflow_dispatch | `7 3 * * 0` | 1 | 1 | APP_PRIVATE_KEY, RELEASE_TOKEN | RELEASE_TOKEN |
| `wiki-sync.yml` | Wiki yayınla | push, workflow_dispatch | — | 1 | 1 | — | — |
| `windows-tests.yml` | Windows ve macOS testleri (gece) | schedule, workflow_dispatch | `41 2 * * *` | 2 | 2 | — | — |

## Zamanlama çakışması
Aynı dakika ve saatte çalışan iki zamanlı iş akışı yok.
