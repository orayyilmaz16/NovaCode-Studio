---
action: release
purpose: Değişiklikleri commitle, sürümü belirle, push et, CI'yı izle
reads: [CLAUDE, AGENT, CHANGELOG, ci-cd, versioning]
writes: [CHANGELOG, AGENT, DECISIONS]
watches: [scripts/release.mjs]
enforcedBy: [scripts/tests/release.test.cjs, scripts/tests/release-beta.test.cjs]
triggers: ["sürüm yükselt", "commitle", "push et", "release hazırla"]
type: aksiyon
status: güncel
---
# Aksiyon: Sürüm ve yayın

## Ön koşul
- [[testing]] doğrulaması yeşil (tsc, build, testler).
- `CHANGELOG.md` → `## Unreleased` altında `### tr` ve `### en` maddeleri yazıldı.

## Kurallar
- **Otomatik:** her Claude turu sonunda hook `chore(auto)` commit'ini `auto/<zaman>` dalına gönderir, PR açar; CI yeşilse birleşir. CI patch sürüm hesaplar. Ayrıntı: [[AGENT]] §3.
- **Sürüm düzeyi (patch/minor/major)** CHANGELOG maddelerinin etiketinden gelir (`[fix]`, `[feat]`, `[breaking]`…); hazırlığı `scripts/release.mjs prepare` yapar, etiketi PR birleşince CI atar. Ayrıntı: [[versioning]]. Zorlamak: `prepare --level minor|major`. MAJOR kararını [[DECISIONS]] içine yaz.
- Elle commit gerekirse: belirli dosyalar (`git add <dosya>`), asla körlemesine `-A`; `.env`, `dist/`, `release/` girmez. Mesaj: Conventional Commits, ≤72 karakter, emir kipi.
- `--force`, `reset --hard` yasak. Geri dönüş: `git revert <sha>`.

## Adımlar
1. `git status --short` ve `git diff --stat` ile değişikliği gör.
2. Türü belirle: `[fix]/[perf]/[improve]/[security]` patch, `[feat]` minor, `[breaking]` major, yalnız `[docs]` sürüm çıkarmaz. Görmek için `node scripts/release.mjs plan`.
3. Taslağı göster (sürüm, commit mesajı, dosyalar); elle akışta onay bekle.
4. Commit + push; CI'yı izle. Yeşil olmadan "yayında" deme.

## Çıktı
`CHANGELOG.md` Unreleased, [[AGENT]] **Durum** (tarihli, ≤10 satır), gerekirse [[DECISIONS]].

## Beta (ön sürüm) yayını
Kararlı hattan ayrıdır; ayrıntı ve gerekçe [[versioning]] "Beta kanalı". Özet: `beta/<ad>` dalında `node scripts/release.mjs prepare --channel beta` (önce `--dry-run`), push, sonra Actions → *Beta (ön sürüm) etiketle ve yayınla* (`release-beta.yml`, elle, varsayılan kuru koşu). Etiket `vX.Y.Z-beta.N`; Release pre-release işaretli, "latest" olmaz, `beta.yml` güncelleme dosyası yüklenir. Beta dalı main'e birleşmez. Yayından önce kurucu onayı iste.

## Eski sürümlere mac/linux
Actions → *Eski sürümlere macOS ve Linux paketi ekle* elle çalıştırılır (etiket listesi boş = hepsi). Etiketin kendi kodunu derler, yalnız dmg/zip/AppImage/deb yükler, Windows'a dokunmaz.

## Bilinen tuzak: boş CSC_LINK
Secret tanımsızken `CSC_LINK` boş string olarak gelir ve electron-builder (macOS) "not a file" ile düşer. `ci-cd.yml` build adımı boşsa `CSC_LINK`/`CSC_KEY_PASSWORD`'ü `unset` eder (26.11.2026, v1.9.0 macOS hatası).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Okur:** [[CLAUDE]] · [[AGENT]] · [[CHANGELOG]] · [[ci-cd]] · [[versioning]]
- **Yazar:** [[CHANGELOG]] · [[AGENT]] · [[DECISIONS]]
- **İlgili notlar:** [[SKILL|nova-release becerisi]]
- **Kullanıcı belgesi:** [[Kurulum]] · [[Installation]]
- **Denetleyen testler:** `release.test.cjs`, `release-beta.test.cjs`
- **İzlediği kod:** `scripts/release.mjs` (kod notun önüne geçerse AUDIT "kasa sağlığı" uyarır)
- **Komşu aksiyonlar:** [[versioning]] (kod ×1, test ×2)
- **İlgili kararlar (tahmini):** [[karar-2026-12#28.12.2026 — sürüm Sürüm seçici eski/belirli sürüme geçiş sürümün kendi Release klasöründen|28.12.2026 — [sürüm  Sürüm seçici: eski/belirli sürüme …]] · [[karar-2026-12#04.12.2026 — ci Release hattı hızlandırma (kurucu isteği)|04.12.2026 — [ci  Release hattı hızlandırma (kurucu ist…]] · [[karar-2026-11#29.11.2026 (sürüm PR'ı için RELEASE_TOKEN)|29.11.2026 (sürüm PR'ı için RELEASE_TOKEN)]] · [[karar-2026-11#27.11.2026 — sürüm Bütçe, paket bölme, auto-release idempotansı, senkron metriği izleyiciye bağlandı|27.11.2026 — [sürüm  Bütçe, paket bölme, auto-release i…]]
- **Son sürümler (tahmini):** [[v1.44.5]] · [[v1.33.2]] · [[v1.33.0]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
