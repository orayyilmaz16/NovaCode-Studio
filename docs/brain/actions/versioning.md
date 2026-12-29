---
action: versioning
purpose: SemVer sürümleme otomasyonu: patch/minor/major kararı, sürüm notları, sürüm geçmişi, etiket ve GitHub Release
reads: [CLAUDE, AGENT, CHANGELOG, release, ci-cd]
writes: [CHANGELOG, VERSIONS, DECISIONS, AGENT]
watches: [scripts/release.mjs, scripts/release-draft.mjs, scripts/beta-release.mjs]
enforcedBy: [scripts/tests/release-draft.test.cjs, scripts/tests/release.test.cjs, scripts/tests/changelog-fragments.test.cjs, scripts/tests/release-beta.test.cjs, scripts/tests/update-channel.test.cjs]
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

## Ayrıntılar taşındı (24.12.2026)
Bulutta otomatik sürüm hazırlığı, etiket tamamlama/bot PR onayı, sürüm PR token'ı, PR şablonu. Düzey kuralı ve komutlar bu notta kalır. Ayrıntı: [[versioning-bulut-etiket]].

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

## Otomatik yayın: onay sorulmaz (28.12.2026)
**Kurucu kalıcı izni:** beta ve kararlı sürümler ayrı hatlarda, **onay sorulmadan** otomatik çıkar. Kararlı: mevcut otomasyon (Stop hook `prepare` → PR → CI → etiket + Release; elle `gh workflow run auto-release.yml`). Beta: `npm run beta:release` (`scripts/beta-release.mjs`): `origin/main`'den taze `beta/otomatik-<zaman>` dalı (birleştirme çakışması olmaz) → `prepare --channel beta` → `brain`/`top-docs`/`brain:check` → commit+push → `release-beta.yml` `dry_run=true` (karar doğrulanır) → `dry_run=false` → `ci-cd.yml` bitene kadar bekler → Release'in ön sürüm + `beta.yml` içerdiğini doğrular. Bekleyen madde yoksa beta çıkmaz (hata değil, bilgi). `--dry-run` yalnız hazırlığı gösterir. Yapay zekâ bir iş dilimini bitirince ve test gerekiyorsa betayı, tamamlanmış parti için kararlıyı sormadan çıkarır; sonucu (sürüm, CI, Release durumu) raporlar. Sınırlar değişmedi: MAJOR otomatik çıkmaz, `--force` yok, CI yeşil olmadan "yayında" denmez, beta dalı main'e birleşmez, etiket/Release silme ve geri alma yine onay ister.

## Haftalık otomatik beta (29.12.2026)
`.github/workflows/beta-haftalik.yml` her çarşamba 07:20 UTC'de `scripts/beta-release.mjs`'i çalıştırır (kalıcı izin 28.12.2026: beta onaysız). Yayınlanmamış changelog maddesi yoksa (çıkış kodu 2) sessizce atlar. Akış ve sınırlar aynı: `beta/otomatik-*` dalı main'e birleşmez, "latest" olmaz, MAJOR ve `--force` yok. `release-beta.yml` yalnız elle çalışır (değişmedi). Ayrıntı: `ci-cd.md` madde 12.

## Beta kanalı gerçek istemcide: ayar okunmuyordu (28.12.2026)
Kurulu 1.43.0'da Ayarlar → Güncelleme kanalı = Beta seçiliyken `v1.43.1-beta.1` bulunmadı. Neden: `updateService.checkForUpdates` kanalı `loadSettings().updateChannel` diye okuyordu, ama `loadSettings()` `{ values }` döndürür; değer hep `undefined`, yani `beta:false` gidiyor, uygulama kararlıyı denetliyordu (v1.36'dan beri; ana süreç ve `update.test.cjs` `beta` bayrağını doğru işlediği için testler yakalamadı). Düzeltme: `isBetaChannel()` (`loadSettings().values.updateChannel`), `reportIssue.ts` aynı; test `update-channel.test.cjs`. **Ders:** beta/kararlı yolunu uçtan uca (ayar → IPC bayrağı) sına; yalnız ana süreci sınamak yetmez. Beta güncellemeyi denemek için istemcinin düzeltmeli bir sürümde olması gerekir (1.43.0 ve `1.43.1-beta.1` hatalı).

### Gerçek istemcide doğrulandı (28.12.2026)
Kararlı `v1.43.1` (düzeltmeli) kurulduktan sonra kanal Beta yapıldı; `v1.43.2-beta.1` ön sürümü Güncelle'de teklif edildi, indirildi, kuruldu ve sürüm `1.43.2-beta.1` göründü (kullanıcı doğruladı). Kararlı kanalın betayı görmediği ayrıca denenmedi (`/releases/latest` = v1.43.1). **Ders:** beta dalına değişiklik parçası/sürüm notu eklenince `vault` testi üretilmiş blokları eskimiş sayar; beta dalında `npm run brain` çalıştırıp commit'le, yoksa kalite işi düşer ve Release çıkmaz (etiket silinip yeniden atıldı).

## Beta: ilk yayın dersleri (23.12.2026)
v1.36.0-beta.1 etiketi CI kalitesinde kırıldı (vault beta notunu yetim saydı; `listNotes` artık atlıyor), Release çıkmadı; `beta.2` ile çıktı (ön sürüm, latest değil). Üç ders: (1) iş akışında satır içi `run: echo "a: b"` geçersiz YAML (test tüm iş akışlarını denetler); (2) `--publish never` yalnız `latest*.yml` üretir, ön sürüm adımı bunları `beta*.yml` olarak kopyalar; (3) `release-beta.yml` sorunu düzelince asıl yol budur, o zamana kadar etiket + `ci-cd.yml` dispatch ile elle çıkarıldı. Etiket atılan dal (`beta/*`) `-f` ile yeniden yazıldığında eski etiket eski işlemi gösterir; beta numarası her denemede artar, etiket silinmez.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[AGENT]] · [[CHANGELOG]] · [[release]] · [[ci-cd]]
- **Yazar:** [[CHANGELOG]] · [[VERSIONS]] · [[DECISIONS]] · [[AGENT]]
- **İlgili notlar:** [[SKILL|nova-release becerisi]]
- **Ayrıntı notları:** [[versioning-bulut-etiket]]
- **Denetleyen testler:** `release-draft.test.cjs`, `release.test.cjs`, `changelog-fragments.test.cjs`, `release-beta.test.cjs`, `update-channel.test.cjs`
- **İzlediği kod:** `scripts/release.mjs`, `scripts/release-draft.mjs`, `scripts/beta-release.mjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[release]] (kod ×1, test ×2) · [[updates]] (test ×1)
- **Açık işler:** [[20261228-174205-beta-betik-duzeltme-a80e|28.12.2026 · beta-betik-duzeltme]]: betik tam akışıyla henüz bir kez uçtan uca bitmedi. · [[20261228-073201-beta-istemcide-dogrulandi-b05f|28.12.2026 · beta-istemcide-dogrulandi]]: kararlı kanalın betayı görmediği denenmedi; beta/ssh-duzeltmeleri ve beta/guncelleme-dene… · [[20261228-053129-beta-kanali-ayar-hatasi-ca7e|28.12.2026 · beta-kanali-ayar-hatasi]]: 1.43.0 ve v1.43.1-beta.1 bu hatayı taşıyor; beta güncellemenin gerçek istemcide denenmesi… · [[20261228-052029-beta-1-43-1-yayinda-70d9|28.12.2026 · beta-1-43-1-yayinda]]: Beta kanalından güncellemenin gerçek istemcide (Ayarlar → Güncelle) denenmesi; kararlı ka…
- **Son devir notları:** [[20261229-085918-auto-release-tetikleyici-3a05|29.12.2026 · auto-release-tetikleyici]]
- **İlgili kararlar (tahmini):** [[DECISIONS#29.12.2026 — auto-release changelog.d'yi de izler; performans denemeleri koda eklenmedi|29.12.2026 — auto-release changelog.d'yi de izler; perf…]] · [[DECISIONS#28.12.2026 — Beta ve kararlı sürümler onay sorulmadan otomatik çıkar|28.12.2026 — Beta ve kararlı sürümler onay sorulmadan o…]] · [[DECISIONS#28.12.2026 — Sürümler listesi yalnız kendi kanalının sürümlerini gösterir|28.12.2026 — Sürümler listesi yalnız kendi kanalının sü…]] · [[DECISIONS#28.12.2026 — Beta kanalı kararlı sürüm önermez|28.12.2026 — Beta kanalı kararlı sürüm önermez]] · [[DECISIONS#28.12.2026 — Sürüm seçici eski/belirli sürüme geçiş sürümün kendi Release klasöründen|28.12.2026 — Sürüm seçici: eski/belirli sürüme geçiş sü…]]
- **Son sürümler (tahmini):** [[v1.44.5]] · [[v1.44.2]] · [[v1.44.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->

## Sürüm notu taslağı (G57, 25.12.2026)
`npm run release:draft -- [from] [to]` (varsayılan: son etiket..HEAD): iki ref arasında **eklenen** `changelog.d` parçalarını (sonradan silinmiş olsalar da, eklendikleri işlemden) okur, aynı metni tekrar etmeden `release-notes` biçiminde TR + EN taslağı **stdout**'a yazar. Dosya yazmaz, ağa çıkmaz; ref'ler yalnız `[\w./~^-]` kalıbını geçer (seçenek enjeksiyonu yok). Taslak sürüm kararı değildir: gerçek not `release.mjs prepare` ile PR'da hazırlanır; bu komut geçmiş aralıkları ya da yayın öncesi kontrolü içindir. Yapay zekâ kullanmaz (parçalar zaten TR+EN yazılı), KVKK etkisi yok. Açık: parçasız (elle yazılmış eski `CHANGELOG.md`) aralıklar için çıktı boş kalır; PR başlığı/yorumundan türetme yok. Test: `release-draft.test.cjs`.

## Otomatik hazırlık tetikleyicisi (29.12.2026)
- `auto-release.yml` yalnız `package.json`, `package-lock.json` ve `CHANGELOG.md` değişince ya da günde bir kez (05:17 UTC) çalışıyordu. Sürüm notları `changelog.d/` parçalarına taşındığı için yalnız not ekleyen PR'lar (örn. #847) kararlı sürümü tetiklemiyor, ertesi sabaha kalıyordu. `changelog.d/**` tetikleyiciye eklendi; `chore(auto): release` commit'i yine atlanır (döngü yok).
