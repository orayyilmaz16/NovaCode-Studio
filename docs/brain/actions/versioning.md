---
action: versioning
purpose: SemVer sürümleme otomasyonu: patch/minor/major kararı, sürüm notları, sürüm geçmişi, etiket ve GitHub Release
reads: [CLAUDE, AGENT, CHANGELOG, release, ci-cd]
writes: [CHANGELOG, VERSIONS, DECISIONS, AGENT]
watches: [scripts/release.mjs]
enforcedBy: [scripts/tests/release.test.cjs, scripts/tests/changelog-fragments.test.cjs, scripts/tests/release-beta.test.cjs]
triggers: ["sürüm", "versiyon", "major", "minor", "patch", "bugfix", "etiket", "tag", "release", "changelog"]
type: aksiyon
---
# Aksiyon: Sürümleme

**İlke:** sürüm kararı insana bırakılmaz, **belgelenmiş değişiklikten** türer. Her sürüm; `package.json`, [[CHANGELOG]], `release-notes/vX.Y.Z.md`, [[VERSIONS]], `CLAUDE.md`/`AGENT.md` blokları ve GitHub etiketi/Release olarak tek akışta, tutarlı çıkar.

## Sürüm notu parçaları (`changelog.d/`, 11.12.2026)
PR'lar `CHANGELOG.md` `Unreleased` satırlarında sürekli çakışıyordu. Artık her değişiklik **kendi dosyasına** yazar: `npm run changelog:add -- --tag fix --slug kisa-ad --tr "**Başlık:** metin" --en "**Title:** text"` → `changelog.d/<zaman>-<ad>-<4hane>.md` (`### tr` + `### en`, aynı etiket). Dosya adları benzersiz olduğundan iki dal birleşirken çakışmaz.
- `release.mjs plan/prepare` parçaları `CHANGELOG.md` `Unreleased` maddeleriyle **birleştirir** (eski biçim çalışmaya devam eder); `prepare` sürüm bölümünü yazınca tükettiği parçaları **siler**.
- `doc-sync` parçayı da sürüm notu sayar; `[feat]/[breaking]/[security]` parçası README ve wiki kapılarını da tetikler.
- `sync-main`: main'de tüketilip silinmiş bir parça dalda düzenlenmişse atılır (maddeler artık sürüm bölümünde). Kod: `scripts/changelog-lib.mjs`, `changelog-add.mjs`. Test: `scripts/tests/changelog-fragments.test.cjs`.

## Düzey kuralı (SemVer; 27.11.2026 güncellemesi)
**Varsayılan PATCH. Büyük toplu güncelleme MINOR. MAJOR otomatik çıkmaz.** Aşağıdaki tablo etiket anlamını gösterir; otomatik düzey şöyle hesaplanır: `[breaking]` var → minor; `[feat]` sayısı ≥ 2 → minor; docs hariç madde sayısı ≥ 6 → minor; aksi halde patch (tek `[feat]` dahil). MAJOR yalnız `--level major` ile (kullanıcı onayı). Eşikler `scripts/release.mjs` içinde `MINOR_FEAT_COUNT` / `MINOR_ITEM_COUNT`.

| Tür | Ne zaman | Etiket | Örnek |
|---|---|---|---|
| **MAJOR** | Geriye uyumsuz değişiklik: ayar/veri biçimi bozulur, özellik kalkar, kullanıcıdan işlem gerekir | `[breaking]` | 1.4.2 → **2.0.0** |
| **MINOR** | Yeni, geriye uyumlu özellik | `[feat]` | 1.4.2 → **1.5.0** |
| **PATCH** | Hata düzeltmesi (bugfix), hız, iyileştirme, güvenlik | `[fix]` `[perf]` `[improve]` `[security]` | 1.4.2 → **1.4.3** |
| yok | Yalnız belge | `[docs]` | sürüm çıkmaz |

- Etiketsiz madde `[improve]` (patch) sayılır ve uyarı verir.
- Commit sinyali: `feat!:` / `BREAKING CHANGE:` → MINOR, tek `feat:` → PATCH. Otomatik commit'ler `chore(auto)` olduğu için asıl kaynak CHANGELOG etiketleridir.
- `--level minor|major` yalnız **yükseltir**, düşüremez (yanlışlıkla major'u patch'e çevirmesin).
- Madde yoksa sürüm çıkmaz. 0.x kullanılmaz; MAJOR kararını yalnız kullanıcı onaylı kırıcı değişiklik verir ([[DECISIONS]]'a yaz).

## Madde yazma (CLAUDE.md kuralının ayrıntısı)
```
## Unreleased
### tr
- [fix] **Kaydet düğmesi:** Boş dosyada kayıt hata veriyordu, düzeltildi.
### en
- [fix] **Save button:** Saving an empty file failed; fixed.
```
TR ve EN **aynı sırada, aynı etiketle**; sayı farklıysa uyarı. Metin kullanıcı diliyle, sade, abartısız. İç yapıyı (dosya adı, fonksiyon) değil kullanıcıya etkisini yaz. 8 dil arayüz metni kuralı ayrıdır ([[i18n]]).

## Otomasyon zinciri
| Adım | Nerede | Ne yapar |
|---|---|---|
| 1. Hatırlatma | `UserPromptSubmit` hook | Belgeleme ve madde yazma kuralını bağlama ekler ([[doc-sync]]) |
| 2. Denetim | `Stop` → `doc-sync.mjs stop` | Kod var, belge yok → tur bir kez engellenir |
| 3. **Sürüm hazırlığı** | `Stop` → `release.mjs prepare` | Düzeyi hesaplar; `package.json`+lock, `CHANGELOG.md` (kategorili yeni bölüm + boş Unreleased), `release-notes/vX.Y.Z.md` (TR+EN), [[VERSIONS]] satırı, `CLAUDE.md` sürüm bloğu, `AGENT.md` "Son sürüm" bloğu |
| 4. Commit + PR | `Stop` → `auto-commit.mjs` | `auto/*` dalı, PR, auto-merge |
| 5. Doğrulama | CI `quality` | `check-version.mjs` (sürüm ↔ lock ↔ notlar ↔ etiket), tsc, build, bütçe |
| 6. **Etiket** | CI `version` (main push) | `release.mjs tag`: etiket yoksa ve notlar varsa **açıklamalı etiket** `vX.Y.Z` |
| 7. **GitHub Release** | CI `release-desktop` | `.exe` + `latest.yml`, gövde = `release-notes/vX.Y.Z.md` |

**Neden sürüm yerelde (PR'da) hazırlanır?** `main` korumalı (PR + zorunlu kontrol). Eski akışta CI botu `chore(release)` commit'ini main'e atamıyor ("Changes must be made through a pull request"), etiketi ise yerel commit'e atıyordu; sonuç: v1.2.0/v1.3.0 etiketleri main geçmişinde değildir, `git describe` yanlış taban buluyor, sürümler takılıyordu (1.3.0'dan beri). Yeni akışta CI **commit atmaz**; yalnız etiket atar (etiket push'u kurala takılmaz). Taban etiket `git describe` ile değil, **en yüksek SemVer etiketi**yle bulunur (ata olması gerekmez).

## Bekleyen sürüm
`package.json` sürümü son etiketten büyükse sürüm **hazır ama etiketsiz** demektir (PR birleşmedi). Bu durumda yeni maddeler Unreleased'te bekler, ikinci bir sürüm bindirilmez; etiket atılınca bir sonraki sürüme girer (test: `release.test.cjs`).

## Komutlar
```
node scripts/release.mjs plan                 # ne olurdu? (değiştirmez)
node scripts/release.mjs prepare [--level L]  # sürümü hazırla (Stop hook yapar)
node scripts/release.mjs tag                  # CI: etiket kararı
node scripts/release.mjs history              # VERSIONS.md'de eksik etiket satırlarını tamamla
node scripts/release.mjs plan|prepare|tag --channel beta [--base X.Y.Z] [--dry-run]   # beta (ön sürüm) kanalı, aşağıda
node scripts/check-version.mjs                # tutarlılık denetimi
```
Kapatmak: `NOVA_RELEASE=off` (yalnız sürüm hazırlığı), `NOVA_DOCSYNC=off` (tüm zincir).

## Geri alma ve hatalar
- Yanlış sürüm hazırlandı, PR henüz birleşmedi: `release-notes/vX.Y.Z.md`'yi sil, `package.json`/lock/`CHANGELOG`'u önceki commit'ten geri al (`git revert`/`git checkout <sha> -- <dosya>`), sonra `prepare --level ...` ile yeniden.
- Etiket atıldı ama Release yok: Actions → `release-desktop` yeniden çalıştır. Etiketi **silme/yeniden yazma** yok (`--force` yasak); düzeltme yeni patch sürümüdür.
- `check-version` hatası "release-notes yok": `node scripts/release.mjs prepare` çalıştır.

## Doğrulama
`node scripts/tests/release.test.cjs` (düzey kuralları, çıktılar, bekleyen sürüm, etiket kararı, ata olmayan etiket), `node scripts/check-version.mjs`, `npm run brain:check`.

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

## Beta kanalı (23.12.2026)
Ayarlar → Güncelleme kanalı → Beta seçenlere `vX.Y.Z-beta.N` ön sürümleri ulaşır. **Kararlı hat bu etiketleri bilmez**: `SEMVER_TAG` yalnız `vX.Y.Z` eşler; `BETA_TAG` ayrıdır. Kod: `scripts/release.mjs` (`betaPlan`, `applyBetaPrepare`, `--channel beta`). Test: `release-beta.test.cjs`.
- **Sürüm numarası:** taban `X.Y.Z` = kararlı planın hesapladığı sonraki sürüm (ya da `--base`, son kararlı etiketten büyük olmalı); `N` = o taban için mevcut en yüksek beta etiketi + 1. Madde yoksa beta çıkmaz.
- **`prepare --channel beta` yalnız** `package.json` + lock ve `release-notes/vX.Y.Z-beta.N.md` yazar. `CHANGELOG.md`, `changelog.d/` parçaları (kararlı sürüme kalır), `VERSIONS.md`, `CLAUDE.md`/`AGENT.md`/`README`/`SECURITY` sürüm blokları (kararlı "güncel sürüm") **değişmez**. `--dry-run` (kararlı ve beta) hiçbir dosya yazmaz.
- **Kararlı akış korunur:** "son kararlı etiket", MINOR/PATCH hesabı, `history`, `dep-changelog` (`git describe --exclude "v*-*"`), `backfill-desktop` beta etiketlerini görmez. `package.json` betadayken kararlı plan "bekleyen sürüm" saymaz; kararlı `prepare` sürümü yeniden kararlı numaraya yazar. `top-docs` ön sürümde README/SECURITY'de kararlı sürümü (VERSIONS.md ilk satırı) gösterir. `check-version` ön sürümü kararlı etiketle karşılaştırmaz, yalnız `release-notes` ister.
- **Etiket kapısı:** `release.mjs tag` (kararlı; `ci-cd.yml` `version` işi ve `release-finalize.yml` bunu çağırır) `package.json` ön sürümse `release=false` verir; main'e yanlışlıkla beta sürümü girse bile "kararlı" yayına dönmez. Beta etiketi yalnız `tag --channel beta` ile ve yalnız `X.Y.Z-beta.N` biçimine atılır.
- **Akış:** (1) `beta/<ad>` dalı aç (main'de package.json hep kararlı kalır). (2) `node scripts/release.mjs prepare --channel beta`, commit + push. (3) Actions → *Beta (ön sürüm) etiketle ve yayınla* (`release-beta.yml`, yalnız elle, o dalda): varsayılan `dry_run=true` kararı yazar; `false` ise açıklamalı `vX.Y.Z-beta.N` etiketini dalın ucuna atar ve `ci-cd.yml`'i `release_tag` ile o dalda tetikler. `main`'de reddedilir. (4) Dalı main'e **birleştirme**; kararlı sürüm normal hatla (`auto-release`) çıkar, beta dalı silinir.
- **GitHub Release:** `ci-cd.yml` `release-desktop` etiketi `-` içeren sürümü `prerelease: true` ve `make_latest: false` ile çıkarır; `/releases/latest` ve kararlı kullanıcılar etkilenmez. Paketleme/yükleme `release/beta*.yml` dosyalarını da kapsar.
- **electron-updater doğrulaması (kurulu sürüm kaynağı, `GitHubProvider.js`):** electron-builder ön sürüm numarasından kanal adını türetir (`1.36.0-beta.1` → `beta.yml`, `beta-mac.yml`, `beta-linux.yml`; kararlı `latest*.yml`). Uygulama `allowPrerelease=true` iken Atom akışındaki en yeni Release'i seçer, etiketin ön ek kanalına (`beta`) bakıp `beta.yml`'i okur; kararlı etiket seçilirse `latest.yml`. Beta kullanıcısı (kurulu sürüm `-beta.N`) hem betaya hem sonraki kararlıya geçer, `alpha`'ya geçmez. Kararlı kullanıcıda `allowPrerelease=false` olduğundan `latest` etiketi kullanılır, beta görünmez. Elle doğrulama (canlıda): beta Release'te `beta.yml` var mı, pre-release işareti var mı, `/releases/latest` hâlâ kararlıyı gösteriyor mu.
- **Geri alma:** yanlış beta etiketi atıldıysa etiketi silme; Release'i GitHub'da taslağa/silmeye çek ve yeni `beta.N+1` çıkar (kararlı etiketlere `--force` yasağı geçerli). Hazırlanmış ama etiketlenmemiş beta için `package.json`/lock'u önceki commit'ten al, `release-notes/vX.Y.Z-beta.N.md`'yi sil.
- **KVKK:** yeni veri yok. Güncelleme denetiminde yine yalnız IP ve sürüm github.com'a gider (bkz. [[updates]]); beta kanalı seçimi kullanıcı ayarıdır, sunucuya yazılmaz.

## Beta: ilk yayın dersleri (23.12.2026)
v1.36.0-beta.1 etiketi CI kalitesinde kırıldı (vault beta notunu yetim saydı; `listNotes` artık atlıyor), Release çıkmadı; `beta.2` ile çıktı (ön sürüm, latest değil). Üç ders: (1) iş akışında satır içi `run: echo "a: b"` geçersiz YAML (test tüm iş akışlarını denetler); (2) `--publish never` yalnız `latest*.yml` üretir, ön sürüm adımı bunları `beta*.yml` olarak kopyalar; (3) `release-beta.yml` sorunu düzelince asıl yol budur, o zamana kadar etiket + `ci-cd.yml` dispatch ile elle çıkarıldı. Etiket atılan dal (`beta/*`) `-f` ile yeniden yazıldığında eski etiket eski işlemi gösterir; beta numarası her denemede artar, etiket silinmez.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[AGENT]] · [[CHANGELOG]] · [[release]] · [[ci-cd]]
- **Yazar:** [[CHANGELOG]] · [[VERSIONS]] · [[DECISIONS]] · [[AGENT]]
- **İlgili notlar:** [[SKILL|nova-release becerisi]]
- **Denetleyen testler:** `release.test.cjs`, `changelog-fragments.test.cjs`, `release-beta.test.cjs`
- **İzlediği kod:** `scripts/release.mjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[release]] (kod ×1, test ×2)
- **Açık işler:** [[20261223-150835-beta-kanali-279f|23.12.2026 · beta-kanali]]: ilk beta yayını (beta/ dalı, dry_run=false) kurucu onayı bekliyor; softprops make_latest …
- **Son devir notları:** [[20261223-160130-vault-beta-notlari-100b|23.12.2026 · vault-beta-notlari]] · [[20261223-155420-beta-workflow-yaml-1b3a|23.12.2026 · beta-workflow-yaml]]
- **İlgili kararlar (tahmini):** [[DECISIONS#23.12.2026 — Beta (ön sürüm) kanalı `vX.Y.Z-beta.N` ayrı hat, kararlı hat bozulmaz|23.12.2026 — Beta (ön sürüm) kanalı: `vX.Y.Z-beta.N` ay…]] · [[karar-2026-12#06.12.2026 — Depo About ve etiketleri (kurucu isteği)|06.12.2026 — Depo About ve etiketleri (kurucu isteği)]] · [[karar-2026-12#04.12.2026 — Release hattı hızlandırma (kurucu isteği)|04.12.2026 — Release hattı hızlandırma (kurucu isteği)]] · [[karar-2026-11#29.11.2026 (sürüm PR'ı için RELEASE_TOKEN)|29.11.2026 (sürüm PR'ı için RELEASE_TOKEN)]] · [[karar-2026-11#28.11.2026 (Sürüm hattı bot birleşmesi etiketi ve yayını tetiklemez)|28.11.2026 (Sürüm hattı: bot birleşmesi etiketi ve yayı…]]
- **Son sürümler (tahmini):** [[v1.33.0]] · [[v1.9.2]] · [[v1.9.1]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
