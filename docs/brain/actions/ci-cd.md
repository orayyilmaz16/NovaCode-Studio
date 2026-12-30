---
action: ci-cd
purpose: GitHub Actions, audit, bundle bütçesi ve yayın hattı (sıradaki işler: details/ci-cd-yol-haritasi)
reads: [CLAUDE, AGENT, STATE, release]
writes: [AGENT, DECISIONS, CHANGELOG]
watches: [.github/workflows/, scripts/ci-timing.mjs, scripts/test-weights.json, scripts/merge-weights.mjs, scripts/changelog-gate.mjs, scripts/ci-trend.mjs, .github/zizmor.yml, scripts/size-report.mjs, scripts/size-baseline.json, scripts/ci-lint.mjs, scripts/ci-report.mjs, .github/labeler.yml, scripts/rollback-hint.sh, scripts/rollout-yml.mjs]
enforcedBy: [scripts/tests/repo-meta.test.cjs, scripts/tests/deps.test.cjs, scripts/tests/ci-timing.test.cjs, scripts/tests/merge-weights.test.cjs, scripts/tests/changelog-gate.test.cjs, scripts/tests/ci-trend.test.cjs, scripts/tests/size-report.test.cjs, scripts/tests/shard-budget.test.cjs, scripts/tests/ci-report.test.cjs, scripts/tests/render-diff.test.cjs, scripts/tests/rollback-hint.test.cjs, scripts/tests/release-environment.test.cjs, scripts/tests/rollout-yml.test.cjs, scripts/tests/release-environment.test.cjs]
triggers: ["ci", "actions", "workflow", "audit", "pipeline", "deploy"]
type: aksiyon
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

## Otomasyon (2026-11)
- `scripts/auto-commit.mjs` (Stop hook): `auto/*` dalında kalır, `origin/main`'i birleştirir (çakışmada durur), açık PR yoksa açar ve `gh pr merge --auto --squash --delete-branch` ile CI yeşilse birleştirir; kapıları (`check-version`, tsc, `brain --check`) PR gövdesine yazar. `NOVA_AUTO_DRY=1` = kuru çalıştırma. `npm run sync` aynı betik. Commit konusu değişen alanları söyler (12.12.2026, `scripts/auto-commit-lib.mjs` `commitSubject`): `chore(auto): 16 files · electron, tests, ai, docs`; konu her zaman sayıyla başlar, böylece `auto-release.yml`'nin atladığı `chore(auto): release` önekiyle karışmaz (test: `autocommit-subject.test.cjs`). **Grafik gürültüsü (14.12.2026):** `.obsidian/graph.json`'da yönetilen anahtarlar (`colorGroups`, `search`, `showOrphans`, `hideUnresolved`, `showTags`) aynıysa yalnız yakınlaştırma/kuvvet değişmiştir; dosya commit'e girmez (`graphViewOnly`), çalışma ağacında kalır. Obsidian her oturumda `scale` yazdığı için boş PR açılıyordu (#442).
- Sürüm hazırlığı CI'da değil **PR içinde** yapılır (`scripts/release.mjs prepare`, Stop hook); ayrıntı ve gerekçe: [[versioning]].
- `scripts/check-version.mjs` (`npm run version:check`): semver, lock eşleşmesi, son etiketle karşılaştırma, hazır sürümde `release-notes/vX.Y.Z.md` varlığı, etiketsiz madde uyarısı, CHANGELOG Unreleased tr/en, `__APP_VERSION__`, `build.publish`. CI'da "Sürüm denetimi" adımı.
- **auto-commit düzeltmesi (27.11.2026):** `git add -N` (intent-to-add) kalıntısı `git stash push -u`'u "not uptodate" ile çökertiyordu; harcanmış dalda Stop hook "Auto-commit hatası" verip commit etmiyordu. `leaveSpentBranch` artık stash'siz geçer (`fetch origin main:main` + `git switch` değişiklikleri taşır); yedek stash yolu önce indeksi sıfırlar. Gizli dosya koruması `.env.example/.sample/.template` şablonlarına izin verir (gerçek `.env*`, `.pem`, `.key` engelli). Yeni `.sh` dosyalarına `update-index --chmod=+x`. Test: `scripts/tests/autocommit.test.cjs`. Kural: elle `git add -N` kullanma.
- `ci-failure-issue.yml`: main/auto/* CI hatasında `ci-failure` issue'su açar/günceller, yeşilde kapatır. `dependabot-automerge.yml`: yalnız aynı-major güncellemeleri otomatik birleştirir; major'lar elle.

Tarihli denetim, PR #66 inceleme ve masaüstü derleme güvenilirliği düzeltmeleri (17.11 ve 25.11.2026): [[details/ci-cd-gecmis|ci-cd-gecmis]].

## Electron, Chromium ve Node.js hep güncel (25.11.2026)
- Electron kendi Chromium ve Node.js sürümünü getirir; Electron yükselince ikisi de yükselir (uygulamanın Node/Chromium sürümü başka yerden ayarlanmaz).
- `dependabot.yml`: npm **günlük**; `electron`, `electron-builder`, `@electron/*` tek `electron-stack` grubunda birlikte yükselir.
- `dependabot-automerge.yml`: yalnız bu yığının PR'ları **ana sürüm dahil** auto-merge alır; diğer bağımlılıklarda eski kural (aynı ana sürüm, yalnız devDependencies/Actions) sürer. Birleşme CI yeşil olunca olur (tip, test, build, bütçe, PR'da Windows paketleme denetimi).
- CI araç Node sürümü 22 → 24 (LTS). Uygulamanın çalışma zamanı Node'u Electron'dan gelir.
- Sürüm: bağımlılık PR'ı CHANGELOG maddesi taşımaz; Electron yükseltmesi kullanıcıya bir sonraki sürümle (herhangi bir madde sürümü çıkarınca) ulaşır.

- Sürüm otomasyonu: `auto-release.yml` (bkz. versioning.md). Electron/çalışma zamanı bağımlılık yükseltmesi artık kendi sürümünü hazırlatır; ayar açıksa insan müdahalesi gerekmez.

## Sürüm hızlandırma (04.12.2026)
Ölçüm (v1.17.0): merge → Release ≈ 8,5 dk. Kritik yol: kalite kapısı (~65 sn, `release_tag` koşusunda **yeniden**) → macOS paketi (~290 sn; Windows ~170, Linux ~110, paralel) → Release (~33 sn).
- **Paketleme kalite kapısını beklemez** (`build-desktop` yalnız `version`'a bağlı): etiketli commit PR'da ve main push'unda zaten kaliteden geçti; kalite işi paketlemeyle paralel koşar. **Yayın kapısı** `release-desktop` işindedir (`quality` + `build-desktop` yeşil olmadan Release çıkmaz): güvenlik gevşemedi, yalnız bekleme paralelleşti (~65 sn kazanç).
- **Önbellek:** `build-desktop` Electron ve electron-builder indirmelerini (`~/.cache/electron*`, `Library/Caches/electron*`, `AppData\Local\electron*`) `actions/cache` ile saklar (duman testiyle aynı anahtar).
- **Artefakt `compression-level: 0`:** exe/dmg/zip/AppImage/deb zaten sıkışık; yeniden sıkıştırma yalnız süre yiyordu (özellikle macOS yükleme ~26 sn).
- **PR duman testi akıllandı:** `package.json` yalnız `"version"` satırı, `package-lock.json` yalnız baştaki kök sürüm satırları değiştiyse (sürüm PR'ı) paketleme **atlanır**; bağımlılık/electron/`electron-*.cjs`/`public/`/workflow değişikliği paketler. macOS duman testi yalnız `--arm64` (runner mimarisi) derler; **gerçek release iki mimariyi (x64+arm64) derlemeye devam eder.**
- **`release-finalize`:** `package.json` main'e girince (`push`) anında etiket atar/Release'i tetikler; `GITHUB_TOKEN` merge'ünde push olayı olmadığından yedek cron 30 → 10 dk. Etiket zaten varsa hiçbir şey yapmaz (çift paketleme yok).
- **Bilinçli yapılmayanlar:** macOS x64/arm64'ü ayrı işlere bölmek `latest-mac.yml` çakışması yüzünden otomatik güncellemeyi bozar (tek dosyada iki mimari gerekir); imzalama/noter akışı değişmedi.

## Otonom akış özeti (25.11.2026)
| Olay | Ne olur | Kapı |
|---|---|---|
| Dependabot günlük PR | Electron yığını (major dahil), GitHub Actions (major dahil), diğer npm patch/minor → auto-merge | Zorunlu kontrol `Kalite, Güvenlik ve Performans` + PR'da Windows paketleme |
| Diğer npm major | PR açık kalır | İnsan inceler |
| main'e bağımlılık/CHANGELOG girer | `auto-release.yml` madde yazar (gerekirse), sürümü hazırlar, PR açar, CI'ı tetikler, auto-merge | CI yeşil |
| Sürüm PR'ı birleşir | `ci-cd.yml` etiket atar → Windows kurulum + GitHub Release | Kalite işi yeşil |
| Herhangi bir PR birleşir | Dal otomatik silinir (`delete_branch_on_merge`) | — |
| Otomasyon/CI düşer | `ci-failure-issue.yml` issue açar, yeşilde kapatır (`CI başarısız: dal` / `Otomasyon başarısız: iş akışı`) | — |
İnsan müdahalesi yalnız: diğer npm major'ları, kırılan CI, KVKK/ürün kararları.


**Çok platformlu paketleme (26.11.2026, kurucu isteği):** `package.json` `build.mac` (dmg+zip, x64+arm64, `NovaCode-Studio-{sürüm}-mac-{arch}`), `build.linux` (AppImage+deb, x64). İmza: `CSC_LINK`/`CSC_KEY_PASSWORD` (+ macOS noterliği için `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID`) tanımsızsa imzasız üretilir; imzasız macOS'ta otomatik güncelleme ve Gatekeeper sorun çıkarır. `desktop-smoke` iş adı matrisle `Masaüstü paketleme denetimi (OS)` oldu; dal korumasında bu adı zorunlu kontrol olarak tanımlıysan güncelle. Güncelleyici: `latest.yml` (Win), `latest-mac.yml`, `latest-linux.yml`; Linux'ta yalnız AppImage kendini günceller, .deb elle.

## Bağımlılık otopilotu (27.11.2026)
`dep-autopilot.yml` (haftalık rapor + güvenli güncelleme PR'ı + temizlik, major elle) ve `dep-review.yml` (PR fark yorumu + etiket). Ayrıntı ve kurallar: [[updates]] → "Bağımlılık otopilotu".

## Depo bilgileri: About, konu etiketleri, etiket açıklamaları (06.12.2026)
`repo-meta.yml` depo açıklamasını, konu etiketlerini ve etiket açıklamalarını koddan eşitler (`REPO_META_TOKEN`). Ayrıntı ve kurallar: [[details/ci-cd-gecmis|ci-cd-gecmis]].

## Güvenlik kapıları PR'da, hata bildirimi, açılış ölçümü (16.12.2026)
- **`security.yml`:** Semgrep artık PR'da da koşar (belirteç yazma izni istemez); OSV için PR farkı işi (`osv-scanner-pr`, yalnız PR'ın eklediği açıklar; Dependabot PR'ında atlanır, onu `dependency-review` kapsar). `main` push/zamanlanmış OSV ve Semgrep bloklayıcıdır. **Semgrep zorunlu kontrol (16.12.2026, kurucu onayıyla):** `main-koruma` ruleset'inde `Kalite, Güvenlik ve Performans` yanında `Statik kod taraması (Semgrep)` de zorunlu. İş belirteç yazma izni istemez ve `workflow_dispatch`'te de aynı adla rapor verir; `GITHUB_TOKEN` ile PR açan her iş akışı (`dep-autopilot`, `dep-advisory`, `runtime-watch`, `auto-fix`, `auto-release`, `docker`) `security.yml`'i dal için elle tetikler (yoksa kontrol gelmez, auto-merge bekler). **Yeni PR açan iş akışı eklenirse `gh workflow run security.yml --ref "$branch"` da eklenmeli.** Ağ hatasında yönetici bypass'ı var. Geri alma: ruleset'ten bağlamı çıkar.
- **`ci-failure-issue.yml`:** "Güvenlik Taraması" da izlenir (dal başına `Güvenlik taraması başarısız: <dal>`); bloklayıcı OSV/Semgrep `main`'de kırılırsa kimse habersiz kalmaz. Kırılan adım bağımlılık/`npm audit` ise `dep-advisory.yml` otomatik tetiklenir (son 60 dk içinde koşmuşsa tetiklenmez).
- **Açılış süresi:** `desktop-smoke` (Windows, bilgi) ve `build-desktop` (Windows, release) paketli uygulamayı `perf-bench.cjs startup --key startup_ci --summary --check` ile ölçer; iş özetine tablo yazar. Release işinde tavan (`perf-baseline.json` → `startup_ci`) aşılırsa yayın **durmaz**, tek bir `performance` issue'su açılır/güncellenir, temiz ölçümde kapanır. Ayrıntı: [[performance]].

## PR özeti (16.12.2026, anahtarsız)
`pr-summary.yml` + `scripts/pr-summary.mjs`: PR farkını **kurallarla** inceler, projeye özgü riskleri tek PR yorumunda (`<!-- nova-pr-summary -->`, her push'ta güncellenir, madde kalmazsa silinir) özetler. **Bilgi amaçlıdır, engellemez** (`continue-on-error`). LLM, API anahtarı, ücret ve dış servis yok; yalnız `gh pr diff` çıktısı yerelde okunur (**KVKK: hiçbir veri dışarı çıkmaz**). Betik PR'ın değil **taban dalın** kopyasından çalışır; fork, taslak ve Dependabot PR'ı atlanır.
- **Kurallar:** SHA'ya sabitlenmemiş `uses:` (uyarı), workflow başına toplu yazma izni ve `write-all`, `continue-on-error`, `run:` içinde PR başlığı/gövdesi enjeksiyonu (uyarı), sert kapı belirteçlerinin (`fail-on-vuln`, `--error`, `exit 1`, `--audit-level`) eklenenden fazla silinmesi (uyarı), yeni bağımlılık satırı, yeni `ipcMain.handle` kanalı (yalnız ana süreç kodu), ≥ 3 kod dosyası değişip test değişmemesi, 40+ dosyalık PR.
- Tarayıcıların (CodeQL, Semgrep, OSV) görmediği sınıflara bakar; onların yerine geçmez. Gerçek 4 PR üzerinde denendi, gürültü azaltıldı (#467: 10 madde → 6). Test: `pr-summary.test.cjs`.
- **Neden LLM değil (16.12.2026):** önce Anthropic API'li bir sürüm yazılmıştı (`ANTHROPIC_API_KEY` gerektiriyordu); ücret, kodun ABD'ye gitmesi (KVKK) ve mevcut 5 taramanın zaten gerçek hataları yakalaması nedeniyle kurucu kararıyla kaldırıldı. Gerekirse git geçmişinde (#474).

## Yayın imzası doğrulama işi (22.12.2026)
`ci-cd.yml` `verify-release`: Release çıktıktan sonra imzaları sınar, sürümü engellemez, başarısızlıkta tek issue açar. Ayrıntı: [[docs/brain/actions/audit|audit]].

## PR şablonu
Her PR açıklaması [[.github/pull_request_template|PR şablonunu]] izler (değişiklik özeti, doğrulama: tsc/build/8 dil/changelog, QA ve duman maddeleri, güvenlik ve veri onay listesi, sürüm hatırlatması); katkı kuralı: [[CONTRIBUTING]].

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[AGENT]] · [[STATE]] · [[release]]
- **Yazar:** [[AGENT]] · [[DECISIONS]] · [[CHANGELOG]]
- **İlgili notlar:** [[pull_request_template|PR şablonu]]
- **Ayrıntı notları:** [[ci-cd-gecmis]] · [[ci-cd-kurucu-adimlari]] · [[ci-cd-yol-haritasi]] · [[ci-hizlandirma-29-12]] · [[kod-imzalama-arastirma]] · [[surum-geri-alma]]
- **Denetleyen testler:** `repo-meta.test.cjs`, `deps.test.cjs`, `ci-timing.test.cjs`, `merge-weights.test.cjs`, `changelog-gate.test.cjs`, `ci-trend.test.cjs`, `size-report.test.cjs`, `shard-budget.test.cjs`, `ci-report.test.cjs`, `render-diff.test.cjs`, `rollback-hint.test.cjs`, `release-environment.test.cjs`, `rollout-yml.test.cjs`, `release-environment.test.cjs`
- **İzlediği kod:** `.github/workflows/`, `scripts/ci-timing.mjs`, `scripts/test-weights.json`, `scripts/merge-weights.mjs`, `scripts/changelog-gate.mjs`, `scripts/ci-trend.mjs`, `.github/zizmor.yml`, `scripts/size-report.mjs`, `scripts/size-baseline.json`, `scripts/ci-lint.mjs`, `scripts/ci-report.mjs`, `.github/labeler.yml`, `scripts/rollback-hint.sh`, `scripts/rollout-yml.mjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[qa-agile]] (test ×1) · [[obsidian]] (kod ×1) · [[wiki]] (kod ×1)
- **Açık işler:** [[20261229-133219-ci-hizlandirma-mac-bol-cee4|29.12.2026 · ci-hizlandirma-mac-bol]]: ilk betada latest-mac.yml'in 4 dosyayı listelediğini doğrula; sorunda eski tek macOS gird… · [[20261229-132604-ci-hizlandirma-dengeleme-5a9a|29.12.2026 · ci-hizlandirma-dengeleme]]: macOS mimari bölme (latest-mac.yml birleştirme) ve Release adımı süresi. · [[20261229-130325-ci-hizlandirma-3b-94ec|29.12.2026 · ci-hizlandirma-3b]]: ilk gerçek PR süresini ölç; sürüm koşusunda (10) vite build'i tek sefer yap. · [[20261229-124458-ci-hizlandirma-1-e6b5|29.12.2026 · ci-hizlandirma-1]]: her adımdan sonra süreyi başlangıçla karşılaştır. · [[20261229-093958-kod-imzalama-arastirma-c2d5|29.12.2026 · kod-imzalama-arastirma]]: kurucu kararı: SignPath Foundation başvurusu (MFA'lı hesap) ya da ücretli sertifika; onay…
- **Son devir notları:** [[20261230-080739-e7-geri-alindi-1c96|30.12.2026 · e7-geri-alindi]] · [[20261230-075554-ci-yol-kapanis-e87e|30.12.2026 · ci-yol-kapanis]] · [[20261230-073620-ci-yol-b1-a553|30.12.2026 · ci-yol-b1]]
- **İlgili kararlar (tahmini):** [[DECISIONS#29.12.2026 — CI/CD güvenlik sertleştirmesi zizmor, Scorecard, npm audit signatures (yeni araçlar)|29.12.2026 — CI/CD güvenlik sertleştirmesi: zizmor, Sco…]] · [[DECISIONS#26.12.2026 — Açık işler pip-audit desteği (G52), IDE MCP kaynakları ve stdio köprüsü (G60)|26.12.2026 — Açık işler: pip-audit desteği (G52), IDE M…]] · [[karar-2026-12#24.12.2026 — Erişilebilirlik denetimi (a11y audit), özellik e2e'si, odak tuzağı sağlamlaştırma|24.12.2026 — Erişilebilirlik denetimi (a11y:audit), öze…]] · [[karar-2026-12#16.12.2026 — Semgrep zorunlu kontrol; LLM yerine kural tabanlı PR özeti|16.12.2026 — Semgrep zorunlu kontrol; LLM yerine kural …]]
- **Son sürümler (tahmini):** [[v1.44.5]] · [[v1.26.1]] · [[v1.24.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## CI hızlandırma ve iş listesi (29.12.2026)
PR ≈ 3,5 dk → ≈ 2 dk, sürüm hattı ≈ 10 dk → ≈ 6,6 dk. Kalite işi paralel işlere bölündü (`hizli`, `testler` ×3, `cizim`, `bellek`; kapı `quality`), süre özeti/bütçe/trend, kararsız test issue'su, gece Windows+macOS testi, haftalık test ağırlığı ve beta, yayın sonrası dosya kapısı ve kurulum duman testi, actionlint. Ölçümler, denenip geri alınanlar (macOS mimari bölme), yapılamayanlar (merge queue kişisel hesapta yok): [[details/ci-hizlandirma-29-12|kayıtlar]]. Sıradaki işler: [[details/ci-cd-yol-haritasi|yol haritası]]. Geri alma: [[details/surum-geri-alma|kılavuz]]. Kod imzalama: [[details/kod-imzalama-arastirma|araştırma]].
