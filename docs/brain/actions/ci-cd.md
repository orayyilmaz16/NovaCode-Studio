---
action: ci-cd
purpose: GitHub Actions, audit, bundle bütçesi ve yayın hattı
reads: [CLAUDE, AGENT, STATE, release]
writes: [AGENT, DECISIONS, CHANGELOG]
watches: [.github/workflows/, scripts/ci-timing.mjs, scripts/test-weights.json, scripts/merge-weights.mjs, scripts/changelog-gate.mjs, scripts/ci-trend.mjs]
enforcedBy: [scripts/tests/repo-meta.test.cjs, scripts/tests/deps.test.cjs, scripts/tests/ci-timing.test.cjs, scripts/tests/merge-weights.test.cjs, scripts/tests/changelog-gate.test.cjs, scripts/tests/ci-trend.test.cjs]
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
- **Ayrıntı notları:** [[ci-cd-gecmis]] · [[kod-imzalama-arastirma]] · [[surum-geri-alma]]
- **Denetleyen testler:** `repo-meta.test.cjs`, `deps.test.cjs`, `ci-timing.test.cjs`, `merge-weights.test.cjs`, `changelog-gate.test.cjs`, `ci-trend.test.cjs`
- **İzlediği kod:** `.github/workflows/`, `scripts/ci-timing.mjs`, `scripts/test-weights.json`, `scripts/merge-weights.mjs`, `scripts/changelog-gate.mjs`, `scripts/ci-trend.mjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[qa-agile]] (test ×1) · [[obsidian]] (kod ×1) · [[wiki]] (kod ×1)
- **Açık işler:** [[20261229-133219-ci-hizlandirma-mac-bol-cee4|29.12.2026 · ci-hizlandirma-mac-bol]]: ilk betada latest-mac.yml'in 4 dosyayı listelediğini doğrula; sorunda eski tek macOS gird… · [[20261229-132604-ci-hizlandirma-dengeleme-5a9a|29.12.2026 · ci-hizlandirma-dengeleme]]: macOS mimari bölme (latest-mac.yml birleştirme) ve Release adımı süresi. · [[20261229-130325-ci-hizlandirma-3b-94ec|29.12.2026 · ci-hizlandirma-3b]]: ilk gerçek PR süresini ölç; sürüm koşusunda (10) vite build'i tek sefer yap. · [[20261229-124458-ci-hizlandirma-1-e6b5|29.12.2026 · ci-hizlandirma-1]]: her adımdan sonra süreyi başlangıçla karşılaştır. · [[20261229-093958-kod-imzalama-arastirma-c2d5|29.12.2026 · kod-imzalama-arastirma]]: kurucu kararı: SignPath Foundation başvurusu (MFA'lı hesap) ya da ücretli sertifika; onay…
- **Son devir notları:** [[20261229-162307-ci-liste-18-actionlint-934b|29.12.2026 · ci-liste-18-actionlint]] · [[20261229-161115-ci-liste-14-15-f5dc|29.12.2026 · ci-liste-14-15]] · [[20261229-160619-ci-liste-13-09f8|29.12.2026 · ci-liste-13]]
- **İlgili kararlar (tahmini):** [[DECISIONS#26.12.2026 — Açık işler pip-audit desteği (G52), IDE MCP kaynakları ve stdio köprüsü (G60)|26.12.2026 — Açık işler: pip-audit desteği (G52), IDE M…]] · [[karar-2026-12#24.12.2026 — Erişilebilirlik denetimi (a11y audit), özellik e2e'si, odak tuzağı sağlamlaştırma|24.12.2026 — Erişilebilirlik denetimi (a11y:audit), öze…]] · [[karar-2026-12#16.12.2026 — Semgrep zorunlu kontrol; LLM yerine kural tabanlı PR özeti|16.12.2026 — Semgrep zorunlu kontrol; LLM yerine kural …]]
- **Son sürümler (tahmini):** [[v1.44.5]] · [[v1.26.1]] · [[v1.24.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## CI hızlandırma planı (29.12.2026)
Plan 22 madde; sıra 1 → 3 → 10 → 2 → 8 → 13 → 12 → 15, her adım tek PR, kazanç ölçülemezse geri alınır, kapılar (çizim, bellek, güvenlik) gevşetilmez.
- **Başlangıç ölçümü:** PR ≈ 3,5 dk (kalite 211 sn: testler 110, çizim sayımı 37, bellek 34). Sürüm ≈ 10 dk (paket macOS 169 / Windows 128 / Linux 67 sn, Release 85, imza doğrulama 53).
- **Adım 1 (yapıldı):** `sure-ozeti` işi + `scripts/ci-timing.mjs` iş/adım sürelerini iş özetine yazar (bilgi, `continue-on-error`). Yerelde: `node scripts/ci-timing.mjs <run-id> --repo sahip/ad`.
- **Adım 3a (yapıldı):** `npm test -- --shard K/N` (`scripts/run-tests.mjs`; `parseShard`, `shardTests`): sıralı test listesi dönüşümlü bölünür. Gerçek süreyle (339 test, 1204 sn işlemci) 3 parça 413/386/405 sn, ideale (greedy 401) %3 yakın. Parça koşusu kararsız-test geçmişine yazmaz. Sıradaki: iş akışında test matrisi (3b) + `quality` kapı işine dönüşür (kontrol adı "Kalite, Güvenlik ve Performans" korunur, korumalı dal kuralı bozulmaz).
- **Adım 3b + 2 + 4 (yapıldı):** `quality` işi dört paralel işe bölündü: `hizli` (hijyen, tip, brain, audit, sürüm, build, bütçe, dosya performansı), `testler` (3 parça matrisi), `cizim`, `bellek`. `quality` (adı "Kalite, Güvenlik ve Performans" değişmedi, korumalı dalın zorunlu kontrolü) yalnız `needs` ile hepsini bekleyen kapıdır: biri başarısız ya da atlandıysa kırmızı. Yeni denetim = ilgili işe adım ekle. Ölçüm: önceki PR kalite işi 3 dk 20 sn–3 dk 43 sn (testler 101 sn, çizim 42, bellek 33; kurulum yalnız ~10 sn).
- **Sonuç (PR #859, gerçek koşu):** PR toplam 109 sn (önce 200–223 sn; bu PR ci-cd.yml'e dokunduğu için paketleme denetimi de koştu). İşler: hızlı kapı 33, çizim 51, bellek 58, testler 35/56/76 sn. Sürüm hattı zinciri `quality → version → paket → Release → doğrulama` olduğu için kalite süresi kısalınca sürüm süresi de ≈ 2,5 dk kısalır (tahmin ≈ 9,5 → ≈ 6,5 dk; gerçek sürüm koşusunda doğrulanacak).
- **Yapılmayanlar (ölçüm/risk):** madde 10 (`vite build` tek sefer): build 4 sn, kazanç yok. Madde 12 (macOS'u mimariye göre ikiye bölmek): `latest-mac.yml` iki mimariyi tek dosyada listeler, ayrı derlenirse biri ötekini ezer ve Intel/Apple Silicon güncellemesi bozulur; yapılacaksa önce yml birleştirme adımı yazılmalı. macOS'tan x64 ya da dmg'yi çıkarmak ürün kararıdır (kurucu). Madde 8 (yalnız belge PR'ında atlama): PR artık ≈ 1,5 dk, kazanç küçük, kapı anlamını riske atmaya değmez.
- **Açık:** test parçaları dengesiz (35/56/76 sn; ağır testler 3. parçada): ağırlık dosyası ya da süreye göre dağıtım ile ≈ 20 sn kazanılır. Madde 13/15 (Release adımı 56 sn, tetikleyici daraltma) ölçüm bekliyor.
- **Test parçaları dengelendi (29.12.2026):** `shardTests` artık `scripts/test-weights.json` (test başına sn; birkaç koşunun en düşüğü) ile en ağır önce en hafif parçaya dağıtır (LPT): ağırlık toplamı 211/212/212. Bilinmeyen (yeni) test medyan ağırlıkta sayılır, bu yüzden dosyayı elle güncellemek şart değil. Yenilemek için sessiz bir makinede `npm test -- --write-weights` (gürültülü koşu ağırlığı bozar; birkaç koşunun en düşüğünü al).
- **Madde 8 (yapıldı, dar kapsam):** `cizim` ve `bellek` işleri PR'da yalnız `src/`, `public/`, derleme/bağımlılık dosyaları, ilgili betikler ya da `ci-cd.yml` değiştiyse ölçer; yalnız belge/changelog/durum değişikliğinde build ve ölçüm adımları atlanır. İş yine "başarılı" biter, kapı bozulmaz. main push'unda her zaman tam koşar.
- **Madde 15 (inceleme, değişiklik yok):** push/PR'da koşan iş akışları ci-cd, security (CodeQL, ci-cd ile paralel ve darboğaz değil), pr-summary, dep-review, project-sync, docker/wiki-sync/repo-meta zaten `paths` ile dar. Geri kalanı zamanlanmış. Daraltılacak bir şey yok.
- **Madde 12 (denendi, geri alındı; 29.12.2026, v1.44.5):** macOS x64/arm64 ayrı işlere bölündü, `latest-mac.yml` parçaları birleştirildi (birleşim gerçek v1.44.4 dosyasıyla bayt bayt aynı, v1.44.5 Release'inde 4 dosya doğru çıktı). Ama kazanç yok: electron-builder adımı her mimaride ≈ 120 sn sürdü (ikisi birlikte de ≈ 121 sn); iş süresi 169 sn → 173/174 sn. Süre mimariye değil sabit işe (asar, dmg/zip paketleme) bağlı; bölmek macOS dakikasını ikiye katladı. Bu yüzden eski tek `macOS` girdisine dönüldü, birleştirme betiği silindi. Tekrar denemeden önce adım içi dökümü (dmg mi zip mi yavaş) ölç. Sürüm koşusu toplamı 398 sn (önce ≈ 10 dk): kazanç kalite paralelleştirmesinden.
- **macOS zip (29.12.2026):** deneyle ölçüldü (arm64): yalnız paketleme 12 sn, dmg 42 sn, zip 59 sn (sıkıştırma varsayılanda en uygun: `store` 27 sn ama 310 MB = 2,4×, `maximum` 356 sn). Zip yalnız otomatik güncelleme içindir ve macOS'ta imza olmadan çalışmaz, bu yüzden `CSC_LINK` yokken macOS yalnız dmg üretir (`--mac dmg`, iki mimari); imza gelince zip kendiliğinden geri döner. Beklenen kazanç ≈ 50–60 sn macOS paketinde. `latest-mac.yml` imzasız sürümlerde yalnız dmg listeler. Madde 10 (build 4 sn) ve 13 (Release adımı yükleme bant genişliğine bağlı) ölçümle elendi, değişiklik yok.
- **Düzeltme (v1.44.6 → v1.44.7):** `--mac dmg` mimari belirtilmeyince yalnız runner mimarisini (arm64) derledi; v1.44.6 Release'inde x64 dmg yoktu. Artık `--mac dmg --x64 --arm64`. Ders: macOS hedefini daraltırken mimarileri açık yaz; sürüm sonrası Release dosya listesini (mac x64 + arm64 dmg, `latest-mac.yml`) doğrula. v1.44.6 etiketi/Release'i silinmedi (silme onay ister); v1.44.7 eksiği kapatır.

## CI/CD iş listesi (29.12.2026, 17 madde; sıra A→D, her madde tek PR)
Kapsam: kod imzalama (10) kurucu başvurusunu bekler, onun dışında hepsi sırayla yapılır. Her adımın sonucu bu bölüme eklenir.
- **1 (yapıldı): Release dosya listesi kapısı.** `scripts/release-verify.mjs` `expectedAssets`/`missingAssets`: kararlı Release'te exe+blockmap, mac x64+arm64 dmg, AppImage, deb, `latest*.yml`, SBOM zorunlu; eksik dosya `verify-release` işinde başarısızlık sayılır ve mevcut akışla issue açar (sürümü engellemez). macOS zip listede yok (yalnız imzalı sürümlerde). Gerekçe: v1.44.6'da Intel dmg eksik çıktı, fark edilmedi.
- **4 (yapıldı): Kararsız test bildirimi.** `run-tests` kararsız (ilk denemede düşüp ikincide geçen) testleri CI iş özetine yazar (`flakySummaryMd`) ve `NOVA_FLAKY_OUT` dosyasına döker; `testler` işi main push'unda her test için tek bir "Kararsız test: <ad>" issue'su açar ya da yorumlar (tekrar sayısı yorumlardan okunur). PR'da açılmaz, kapıyı etkilemez (`continue-on-error`). İş `issues: write` izni yalnız bu iş için alır.
- **6 (yapıldı): PR süre bütçesi.** `ci-timing.mjs --budget <sn>` koşunun duvar saatini (ilk işin başı → son işin sonu) hesaplar, iş özetine yazar; aşarsa uyarı notu ve `::warning` ekler. `sure-ozeti` işi PR'da 240 sn bütçeyle çağırır (PR ≈ 2 dk iken); sürüm koşusunda bütçe yok. Yalnız bilgi, kapıyı etkilemez. Bütçe bilinçli yükselirse ci-cd.yml'deki `BUDGET` değeri güncellenir.
- **2 (yapıldı): Gece Windows + macOS testleri.** `.github/workflows/windows-tests.yml`: her gece 02:41 UTC (ve elle) tüm `npm test` Windows ve macOS'ta koşar; kırılırsa "Gece testleri başarısız: Windows/macOS" issue'su açılır/yorumlanır, yeşile dönünce kapanır. PR'ı ve sürümü engellemez. İlk koşuda çıkan platform farkları ayrı düzeltilir (Windows'ta geliştirme yapıldığı için en çok macOS'ta fark beklenir).
- **5 (ölçüldü, değişiklik yok): Windows paket işi.** Adımlar: `npm ci` 16–23 sn, `vite build` 7 sn, electron-builder (NSIS) 50–71 sn. Deney (4 koşu, Defender dışlaması var/yok): npm ci 16–20 sn / 16–19 sn, builder 50–62 sn / 53–63 sn; fark gürültü içinde, hosted runner'da Defender darboğaz değil. `node_modules` önbelleği de kazandırmaz (geri yükleme de dosya sayısına bağlı). Windows işi 138 sn ile en uzun paket işi ama sabit iş (NSIS sıkıştırma) baskın.
- **11 (zaten vardı): Actions güncelleme otomasyonu.** `.github/dependabot.yml` `github-actions` için haftalık, `dependabot-automerge.yml` SHA sabitli action'ları ana sürüm dahil CI yeşilse birleştirir. Yeni iş yok.
- **8 (yapıldı): Haftalık test ağırlığı yenileme.** `.github/workflows/test-weights.yml` (pazar 03:07 UTC + elle): testleri 3 kez koşar, `scripts/merge-weights.mjs` test başına en düşük süreyi alır ve mevcut dağılım gerçek yükte %15'ten fazla dengesizse `auto/test-weights-<tarih>` PR'ı açar (auto-release ile aynı token/CI tetikleme düzeni, CI yeşil olunca auto-merge). Dengeliyse PR açılmaz.
- **2 sonucu (ilk gece koşusu, elle tetiklendi):** Windows 339/339 yeşil. macOS'ta tek kırık: `debug.test.cjs` "ilk kesme noktasında durdu": macOS'ta `os.tmpdir()` `/var/...` sembolik bağıdır, hata ayıklayıcı gerçek yolu (`/private/var/...`) bildirir; test yolu birebir karşılaştırıyordu. Ürün hatası değil, test düzeltildi (`fs.realpathSync` ile karşılaştırma). Ders: macOS'ta geçici klasör yollarını karşılaştırırken `realpath` kullan.
- **3 (yapıldı): Yayın sonrası kurulum duman testi.** `ci-cd.yml` `kurulum-duman` işi (Release'ten sonra, `verify-release` ile paralel): Windows runner'da Release'teki `NovaCode-Studio-Setup-*.exe`'yi indirir, `/S /D=<klasör>` ile sessiz kurar ve kurulan uygulamayı `boot-check.cjs --exe` ile açıp kapatır. Başarısızlıkta "Yayın sonrası kurulum duman testi başarısız: <etiket>" issue'su; sürümü engellemez. Geçici profil, dış servise veri yok. İlk gerçek doğrulama bir sonraki sürüm koşusunda (NSIS `/D=` yolu ve `NovaCode Studio.exe` adı orada sınanır; kırılırsa adım düzeltilir, kapı değildir).
- **16 (yapıldı): Sürüm notu denetimi.** `scripts/changelog-gate.mjs` PR'da `src/`, `electron/`, `electron-main/preload.cjs` ya da `public/` (Monaco kopyası `public/vs` hariç) değişmiş ama `changelog.d/` parçası ya da `CHANGELOG.md` değişikliği yoksa `::warning` ve iş özeti notu üretir (`hizli` işi). Bilgi amaçlı, kapı değil: görünür değişiklik mi olduğuna insan karar verir.
- **17 (yapıldı): Runner dakikası özeti.** `ci-timing.mjs` iş özetine işletim sistemine göre (Linux/Windows/macOS) yukarı yuvarlanmış dakikaları ve çarpanlı eşdeğeri (Linux ×1, Windows ×2, macOS ×10) yazar. Açık kaynak depoda ücretsiz; depo özel olursa fatura tahmini bu satırdır.
- **9 (ölçüldü, değişiklik yok): Linux paketi.** Linux işi 81 sn (npm ci 5, derle 54) ve kritik yolda değil (en uzun paket işi Windows 138 / macOS 125 sn). Hızlandırmanın toplam sürüme etkisi sıfır; deb/AppImage ayırmaya gerek yok.
- **7 (yapıldı): CI süre trendi.** `.github/workflows/ci-trend.yml` (pazartesi 06:03 UTC + elle) `scripts/ci-trend.mjs` ile son 7 günün başarılı ci-cd koşularının ortanca/p90 süresini (PR, main push, elle tetikleme ayrı) ve en yavaş işlerin ortancasını çıkarır; "CI süre trendi" issue'suna (yoksa açar) yorum ekler. İlk elle ölçüm (3 gün): PR ortanca 2 dk 43 sn, push 3 dk 07 sn; en yavaş iş `Testler (3/3)` 67 sn, 1/3 53 sn, 2/3 45 sn: CI'daki gerçek süreler yerel ağırlıklarla uyuşmuyor, haftalık ağırlık yenileme (madde 8) bunu CI ölçümüyle düzeltir.
- **12 (yapıldı): Haftalık beta.** `.github/workflows/beta-haftalik.yml` (çarşamba 07:20 UTC + elle) `scripts/beta-release.mjs`'i CI'da çalıştırır; yayınlanmamış changelog maddesi varsa beta çıkar (çıkış kodu 2 = madde yok → sessiz atla). `release-beta.yml` hâlâ yalnız `workflow_dispatch` ile çalışır, ona dokunulmadı; zamanlayıcı yalnız betayı başlatan betiği çağırır. Beta dalı main'e birleşmez, "latest" olmaz. İlk gerçek koşu çarşamba (ya da elle tetiklenince); CI'da git kimliği ve `GITHUB_TOKEN` ile dal itme/`gh workflow run` çalışmalı, takılırsa düzeltilir.
- **13 (yapıldı): Geri alma kılavuzu.** [[details/surum-geri-alma|Sürüm geri alma kılavuzu]]: kurulu uygulama kendiliğinden eski sürüme dönmez, bu yüzden ileriye düzelt; yayılmayı `gh release edit --prerelease` ile durdur (geri alınabilir); etiket/Release silme, taslağa alma, aynı etiketi yeniden üretme onay ister.
- **14 (yapıldı): PR web önizleme paketi.** `hizli` işi PR'da derlenmiş `dist`'i `web-onizleme-pr` artifact'ı olarak yükler (7 gün); inceleyen indirip `npx serve dist` ile açar. Ayrı sunucu yok, sır yok (herkese açık derleme), kişisel veri yok.
- **15 (hazırlandı, kuyruk AÇILMADI): Birleştirme kuyruğu.** `ci-cd.yml` ve `security.yml`'e `merge_group:` tetikleyicisi eklendi (tek başına davranış değiştirmez; PR'a özgü işler atlanır, zorunlu kontroller kuyruk dalında da koşar). Kuyruğu açmak `main` koruma kuralıdır (Settings → Rules → main → "Require merge queue"); bu ayar auto-merge akışını etkilediği ve kurala dokunmak kurucuya ait olduğu için ben açmadım. Açılırsa: kuyrukta CI süresi ≈ 2 dk beklenir; auto-merge kuyruğa girer. Sorun çıkarsa kuralı kapatmak yeter, tetikleyiciler zararsızdır.
- **15 sonucu (yapılamaz): birleştirme kuyruğu.** `main-koruma` kuralına `merge_queue` eklenmek istendi; GitHub `Invalid rule 'merge_queue'` (422) döndü: kuyruk yalnız kuruluş (organization) depolarında var, kişisel hesap deposunda yok. Hiçbir kural değişmedi (yedek: oturum betik klasöründe), `merge_group` tetikleyicileri de geri alındı (ölü ayar). Depo bir kuruluşa taşınırsa yeniden denenir: `merge_group` tetikleyicisini `ci-cd.yml` ve `security.yml`'e ekle, ruleset'e `merge_queue` (SQUASH, ALLGREEN) ekle.
- **18 (yapıldı): İş akışı denetimi (actionlint).** `hizli` işi PR'da `actionlint` v1.7.12'yi çalıştırır (ikili sürüme ve sha256'ya sabit; kabuk/pyflakes denetimi kapalı): kırık workflow sözdizimi ve `${{ }}` ifade/tür hataları koşmadan yakalanır. Yerelde: actionlint'i indirip depo kökünde `actionlint` (mevcut 25 workflow temiz çıktı).
