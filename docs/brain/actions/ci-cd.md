---
action: ci-cd
purpose: GitHub Actions, audit, bundle bütçesi ve yayın hattı (sıradaki işler: details/ci-cd-yol-haritasi)
reads: [CLAUDE, AGENT, STATE, release]
writes: [AGENT, DECISIONS, CHANGELOG]
watches: [.github/actions/kur-node/action.yml, scripts/tests/workflow-hygiene.test.cjs, .github/workflows/, scripts/ci-timing.mjs, scripts/test-weights.json, scripts/merge-weights.mjs, scripts/changelog-gate.mjs, scripts/ci-trend.mjs, .github/zizmor.yml, scripts/size-report.mjs, scripts/size-baseline.json, scripts/ci-lint.mjs, scripts/ci-report.mjs, .github/labeler.yml, scripts/rollback-hint.sh, scripts/rollout-yml.mjs]
enforcedBy: [scripts/tests/workflow-hygiene.test.cjs, scripts/tests/repo-meta.test.cjs, scripts/tests/deps.test.cjs, scripts/tests/ci-timing.test.cjs, scripts/tests/merge-weights.test.cjs, scripts/tests/changelog-gate.test.cjs, scripts/tests/ci-trend.test.cjs, scripts/tests/size-report.test.cjs, scripts/tests/shard-budget.test.cjs, scripts/tests/ci-report.test.cjs, scripts/tests/render-diff.test.cjs, scripts/tests/rollback-hint.test.cjs, scripts/tests/release-environment.test.cjs, scripts/tests/rollout-yml.test.cjs, scripts/tests/release-environment.test.cjs]
triggers: ["ci", "actions", "workflow", "audit", "pipeline", "deploy"]
type: aksiyon
status: güncel
---
# Aksiyon: CI/CD

## Hat
`.github/workflows/ci-cd.yml`: `quality` (hijyen, tsc, git testleri, beyin kontrolü, audit, build, bundle bütçesi) → `version` (yalnız **etiket**: `scripts/release.mjs tag` → açıklamalı `vX.Y.Z` etiketi; **commit atmaz**, çünkü main korumalı; `concurrency: release-version`) → `build-desktop` (matris: Windows `.exe`, macOS `.dmg`+`.zip` x64/arm64, Linux `.AppImage`+`.deb`; her biri artifact yükler) → `release-desktop` (artifact'ları indirir, tek GitHub Release'e yükler; yarış yok).
`.github/workflows/security.yml`: CodeQL, gitleaks, dependency review, haftalık `npm audit`. Güncel iş listesi: [[STATE]].

## Kurallar
- Çalışma zamanı bağımlılıkları `npm audit --audit-level=moderate` (arayüz paketleri artık devDependencies; dist’e gömülü oldukları için tümü taranır), tümü `--audit-level=high`. Yalnız dev araç zincirini etkileyen `moderate` bulgu kabul edilir ([[DECISIONS]]).
- Tüm işlerde `timeout-minutes` var; PR koşuları `cancel-in-progress`.
- `chore(auto)` commit'leri patch sürüm alır; `docs/ci/test` sürüm çıkarmaz. Elle yükseltilmiş sürüm: [[release]].
- Döngü koruması: aynı hata iki kez tekrarlanırsa dur ve raporla ([[AGENT]] §8).
- CI yeşil olmadan "yayında" denmez.

## Güncelleyici için yayın dosyaları
`release-desktop` işi release'e `release/*.exe`, `release/*.blockmap` ve **`release/latest.yml`** yükler; `package.json` → `build.publish` (GitHub) ve `electron:build --publish never` gerekir. `latest.yml` eksikse kurulu uygulamalar güncelleme bulamaz. Ayrıntı: [[updates]].

## Sorun giderme
1. `gh run list` / `gh run view <id> --log-failed | tail -n 30`.
2. Kökü bul, tek düzeltme yap, doğrula. Üç doğrulama turunu aşma.
3. Karar ve kalıcı ders → [[DECISIONS]].

## İş akışı iyileştirme akışı (30.12.2026, 1. dilim)
- Her işte `timeout-minutes` (9 işte eksikti; CodeQL 30, diğerleri 10–15). Test: `workflow-hygiene.test.cjs`.
- `kuyruk-bekci.yml` (saatlik): kuyrukta/onayda ≥ 120 dk ya da çalışırken ≥ 150 dk kalan koşuyu iptal eder, özete yazar; yalnız iptal (issue/dal yok); `kuru` girdisiyle yalnız listeler.
- `ci-failure-issue.yml`: iptal/atlanan koşuda iş hiç başlamaz.
- `security.yml` haftalık cron 05:00 → 05:11 (pazartesi 05:xx yığılması azaldı).
- **2. dilim (B1):** `.github/actions/kur-node` (Node 24 + isteğe bağlı npm önbelleği + `npm ci`) — 32 `setup-node` kullanımı tek eyleme taşındı; Node sürümü artık tek satırda değişir. Taşınmayanlar (5): `path:` checkout'lu backfill, `package-manager-cache:false` SBOM, `if`'li adımlar. Kural: eylem yalnız yol/sparse'sız checkout'tan SONRA.
- **3. dilim (A1, D2, D3):** `release-finalize` yedek yoklaması 10 dk → saatlik (asıl tetikleyiciler push + workflow_run; günde ~120 boş koşu az). A2 (atlanan PR iş akışları) bilinçli yapılmadı: atlanan koşu faturalanmaz, birleştirmek tetikleyici güvenliğini zayıflatırdı. Denetimler teste bağlandı: `run` içinde güvenilmeyen girdi gömülmez, çok işli iş akışında üst düzey write yok, `pull_request_target` kullanılmaz.
- **D4 gizli anahtar kapsamı (30.12.2026, değer yok):** `RELEASE_TOKEN` → auto-release, runtime-watch, test-weights (PR açar/CI tetikler); `PROJECT_TOKEN` → project-sync, qa-sweep (proje panosu); `REPO_META_TOKEN` → repo-meta (depo ayarı); `SECURITY_ALERTS_TOKEN` + `NOVA_SYNC_*` → yalnız health-monitor; `CSC_LINK`/`CSC_KEY_PASSWORD` → yalnız ci-cd masaüstü paketi (kod imzalama henüz yok, boş olabilir). Kural: yeni iş akışı gizli anahtarı ancak bu listeye eklenerek alır; en az yetkili (fine-grained) PAT; kurucu yılda bir yeniler (GitHub ayarları, kurucu işlemi).
- **D5:** her artifact yüklemesinde `retention-days` zorunlu (test), `security.yml` audit raporu 14 gün.
- **4. dilim (E1):** haftalık `ci-trend` issue'su artık tüm iş akışlarının sağlığını da yazar (`buildHealth`/`healthMd`: koşu, hata, iptal, atlanan, >24 sa takılı, dakika; çoğu atlanan = gürültü adayı). Kişisel veri yok.
- **5. dilim (B2/B3/D1 güvenli karşılıkları, 30.12.2026):** B2 (bot-PR composite) ve B3 (`ci-cd.yml` bölme) YAPILMADI: 7 bot hattı farklı belirteç/etiket/taslak/dal silme birleşimleri taşıyor ve uçtan uca denenemez (canlı sürüm/bağımlılık hattı); `ci-cd.yml` bölmesi zorunlu kontrol adlarını kırıp `main`'i kilitleyebilir. Yerine kazancın korunan kısmı teste bağlandı: PR açan her iş akışı ci-cd + security'yi tetikler, zorunlu kontrol adları iş adı olarak durur. D1: engelleme yayılmadı; `security.yml`'in 4 işine harden-runner YALNIZ izleme (audit) eklendi, adresler StepSecurity panelinde birikir; engelleme kararı panel verisine bakıp iş iş verilir (kurucu paneli).
- Sıradaki dilimler (yalnız veri/karar gelince): D1 engelleme (panel verisi), F1–F4, D1, E, F; (F: yeni özellikler).

## Otomasyon (2026-11)
Ayrıntı: [[details/ci-cd-otomasyon-2026-11|Otomasyon (2026-11)]] (taşındı 30.12.2026).

## Electron, Chromium ve Node.js hep güncel (25.11.2026)
Ayrıntı: [[details/ci-cd-electron-chromium-ve-node-js-hep-guncel-|Electron, Chromium ve Node.js hep güncel (25.11.2026)]] (taşındı 30.12.2026).

## Sürüm hızlandırma (04.12.2026)
Ayrıntı: [[details/ci-cd-surum-hizlandirma-04-12-2026|Sürüm hızlandırma (04.12.2026)]] (taşındı 30.12.2026).

## Otonom akış özeti (25.11.2026)
Ayrıntı: [[details/ci-cd-otonom-akis-ozeti-25-11-2026|Otonom akış özeti (25.11.2026)]] (taşındı 30.12.2026).

## Bağımlılık otopilotu (27.11.2026)
`dep-autopilot.yml` (haftalık rapor + güvenli güncelleme PR'ı + temizlik, major elle) ve `dep-review.yml` (PR fark yorumu + etiket). Ayrıntı ve kurallar: [[updates]] → "Bağımlılık otopilotu".

## Depo bilgileri: About, konu etiketleri, etiket açıklamaları (06.12.2026)
`repo-meta.yml` depo açıklamasını, konu etiketlerini ve etiket açıklamalarını koddan eşitler (`REPO_META_TOKEN`). Ayrıntı ve kurallar: [[details/ci-cd-gecmis|ci-cd-gecmis]].

## Güvenlik kapıları PR'da, hata bildirimi, açılış ölçümü (16.12.2026)
Ayrıntı: [[details/ci-cd-guvenlik-kapilari-pr-da-hata-bildirimi-a|Güvenlik kapıları PR'da, hata bildirimi, açılış ölçümü (16.12.2026)]] (taşındı 30.12.2026).

## PR özeti (16.12.2026, anahtarsız)
Ayrıntı: [[details/ci-cd-pr-ozeti-16-12-2026-anahtarsiz|PR özeti (16.12.2026, anahtarsız)]] (taşındı 30.12.2026).

## Yayın imzası doğrulama işi (22.12.2026)
`ci-cd.yml` `verify-release`: Release çıktıktan sonra imzaları sınar, sürümü engellemez, başarısızlıkta tek issue açar. Ayrıntı: [[docs/brain/actions/audit|audit]].

## PR şablonu
Her PR açıklaması [[.github/pull_request_template|PR şablonunu]] izler (değişiklik özeti, doğrulama: tsc/build/8 dil/changelog, QA ve duman maddeleri, güvenlik ve veri onay listesi, sürüm hatırlatması); katkı kuralı: [[CONTRIBUTING]].

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[AGENT]] · [[STATE]] · [[release]]
- **Yazar:** [[AGENT]] · [[DECISIONS]] · [[CHANGELOG]]
- **İlgili notlar:** [[pull_request_template|PR şablonu]]
- **Ayrıntı notları:** [[ci-cd-electron-chromium-ve-node-js-hep-guncel-]] · [[ci-cd-gecmis]] · [[ci-cd-guvenlik-kapilari-pr-da-hata-bildirimi-a]] · [[ci-cd-kurucu-adimlari]] · [[ci-cd-otomasyon-2026-11]] · [[ci-cd-otonom-akis-ozeti-25-11-2026]] · [[ci-cd-pr-ozeti-16-12-2026-anahtarsiz]] · [[ci-cd-surum-hizlandirma-04-12-2026]] · [[ci-cd-yol-haritasi-kayit]] · [[ci-cd-yol-haritasi]] · [[ci-hizlandirma-29-12]] · [[kod-imzalama-arastirma]] · [[surum-geri-alma]]
- **Denetleyen testler:** `workflow-hygiene.test.cjs`, `repo-meta.test.cjs`, `deps.test.cjs`, `ci-timing.test.cjs`, `merge-weights.test.cjs`, `changelog-gate.test.cjs`, `ci-trend.test.cjs`, `size-report.test.cjs`, `shard-budget.test.cjs`, `ci-report.test.cjs`, `render-diff.test.cjs`, `rollback-hint.test.cjs`, `release-environment.test.cjs`, `rollout-yml.test.cjs`, `release-environment.test.cjs`
- **İzlediği kod:** `.github/actions/kur-node/action.yml`, `scripts/tests/workflow-hygiene.test.cjs`, `.github/workflows/`, `scripts/ci-timing.mjs`, `scripts/test-weights.json`, `scripts/merge-weights.mjs`, `scripts/changelog-gate.mjs`, `scripts/ci-trend.mjs`, `.github/zizmor.yml`, `scripts/size-report.mjs`, `scripts/size-baseline.json`, `scripts/ci-lint.mjs`, `scripts/ci-report.mjs`, `.github/labeler.yml`, `scripts/rollback-hint.sh`, `scripts/rollout-yml.mjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[qa-agile]] (test ×1) · [[obsidian]] (kod ×1) · [[wiki]] (kod ×1)
- **Açık işler:** [[20261230-183803-is-akisi-dilim-5-ffcf|30.12.2026 · is-akisi-dilim-5]]: panel verisiyle D1 engelleme (kurucu paneli), F1–F4. · [[20261230-182817-is-akisi-dilim-4-49b4|30.12.2026 · is-akisi-dilim-4]]: B2 bot-PR composite, B3 ci-cd.yml bölme, D1 engelleme yayma, F1 geçici hata yeniden denem… · [[20261230-182114-is-akisi-dilim-3-ab54|30.12.2026 · is-akisi-dilim-3]]: B2 bot-PR composite, B3 ci-cd bölme, D1 engelleme yayma, E1/E3, F. · [[20261230-180544-is-akisi-dilim-2-6d5a|30.12.2026 · is-akisi-dilim-2]]: B2 bot-PR composite, A1 release-finalize olaya çevirme, A2, B3, D1–D5. · [[20261230-175620-is-akisi-dilim-1-d929|30.12.2026 · is-akisi-dilim-1]]: composite kur-node (B1), release-finalize olaya çevirme (A1), B2/B3, D1–D5.
- **Son devir notları:** [[20261231-034325-glob-gecici-cozum-9b98|31.12.2026 · glob-gecici-cozum]]
- **İlgili kararlar (tahmini):** [[DECISIONS#29.12.2026 — CI/CD güvenlik sertleştirmesi zizmor, Scorecard, npm audit signatures (yeni araçlar)|29.12.2026 — CI/CD güvenlik sertleştirmesi: zizmor, Sco…]] · [[karar-2026-12#26.12.2026 — Açık işler pip-audit desteği (G52), IDE MCP kaynakları ve stdio köprüsü (G60)|26.12.2026 — Açık işler: pip-audit desteği (G52), IDE M…]] · [[karar-2026-12#24.12.2026 — Erişilebilirlik denetimi (a11y audit), özellik e2e'si, odak tuzağı sağlamlaştırma|24.12.2026 — Erişilebilirlik denetimi (a11y:audit), öze…]] · [[karar-2026-12#16.12.2026 — Semgrep zorunlu kontrol; LLM yerine kural tabanlı PR özeti|16.12.2026 — Semgrep zorunlu kontrol; LLM yerine kural …]]
- **Son sürümler (tahmini):** [[v1.44.5]] · [[v1.26.1]] · [[v1.24.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## CI hızlandırma ve iş listesi (29.12.2026)
PR ≈ 3,5 dk → ≈ 2 dk, sürüm hattı ≈ 10 dk → ≈ 6,6 dk. Kalite işi paralel işlere bölündü (`hizli`, `testler` ×3, `cizim`, `bellek`; kapı `quality`), süre özeti/bütçe/trend, kararsız test issue'su, gece Windows+macOS testi, haftalık test ağırlığı ve beta, yayın sonrası dosya kapısı ve kurulum duman testi, actionlint. Ölçümler, denenip geri alınanlar (macOS mimari bölme), yapılamayanlar (merge queue kişisel hesapta yok): [[details/ci-hizlandirma-29-12|kayıtlar]]. Sıradaki işler: [[details/ci-cd-yol-haritasi|yol haritası]]. Geri alma: [[details/surum-geri-alma|kılavuz]]. Kod imzalama: [[details/kod-imzalama-arastirma|araştırma]].
