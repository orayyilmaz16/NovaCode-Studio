---
type: ayrinti
parent: versioning
purpose: Beta kanalı (23.12.2026) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Beta kanalı (23.12.2026)

> Üst aksiyon: [[actions/versioning|versioning]].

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

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[versioning]]
- **Kardeş notlar:** [[marka-taramasi]] · [[versioning-beta-kanali-gercek-istemcide-ayar-okunmu]] · [[versioning-bulut-etiket]] · [[versioning-otomatik-yayin-onay-sorulmaz-28-12-2026]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
