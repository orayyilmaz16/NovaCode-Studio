---
type: ayrinti
parent: versioning
purpose: Otomatik yayın: onay sorulmaz (28.12.2026) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Otomatik yayın: onay sorulmaz (28.12.2026)

> Üst aksiyon: [[actions/versioning|versioning]].

**Kurucu kalıcı izni:** beta ve kararlı sürümler ayrı hatlarda, **onay sorulmadan** otomatik çıkar. Kararlı: mevcut otomasyon (Stop hook `prepare` → PR → CI → etiket + Release; elle `gh workflow run auto-release.yml`). Beta: `npm run beta:release` (`scripts/beta-release.mjs`): `origin/main`'den taze `beta/otomatik-<zaman>` dalı (birleştirme çakışması olmaz) → `prepare --channel beta` → `brain`/`top-docs`/`brain:check` → commit+push → `release-beta.yml` `dry_run=true` (karar doğrulanır) → `dry_run=false` → `ci-cd.yml` bitene kadar bekler → Release'in ön sürüm + `beta.yml` içerdiğini doğrular. Bekleyen madde yoksa beta çıkmaz (hata değil, bilgi). `--dry-run` yalnız hazırlığı gösterir. Yapay zekâ bir iş dilimini bitirince ve test gerekiyorsa betayı, tamamlanmış parti için kararlıyı sormadan çıkarır; sonucu (sürüm, CI, Release durumu) raporlar. Sınırlar değişmedi: MAJOR otomatik çıkmaz, `--force` yok, CI yeşil olmadan "yayında" denmez, beta dalı main'e birleşmez, etiket/Release silme ve geri alma yine onay ister.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[versioning]]
- **Kardeş notlar:** [[marka-taramasi]] · [[versioning-beta-kanali-23-12-2026]] · [[versioning-beta-kanali-gercek-istemcide-ayar-okunmu]] · [[versioning-bulut-etiket]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
