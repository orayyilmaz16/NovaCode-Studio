---
type: ayrinti
parent: ci-cd
purpose: Sürüm hızlandırma (04.12.2026) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Sürüm hızlandırma (04.12.2026)

> Üst aksiyon: [[actions/ci-cd|ci-cd]].

Ölçüm (v1.17.0): merge → Release ≈ 8,5 dk. Kritik yol: kalite kapısı (~65 sn, `release_tag` koşusunda **yeniden**) → macOS paketi (~290 sn; Windows ~170, Linux ~110, paralel) → Release (~33 sn).
- **Paketleme kalite kapısını beklemez** (`build-desktop` yalnız `version`'a bağlı): etiketli commit PR'da ve main push'unda zaten kaliteden geçti; kalite işi paketlemeyle paralel koşar. **Yayın kapısı** `release-desktop` işindedir (`quality` + `build-desktop` yeşil olmadan Release çıkmaz): güvenlik gevşemedi, yalnız bekleme paralelleşti (~65 sn kazanç).
- **Önbellek:** `build-desktop` Electron ve electron-builder indirmelerini (`~/.cache/electron*`, `Library/Caches/electron*`, `AppData\Local\electron*`) `actions/cache` ile saklar (duman testiyle aynı anahtar).
- **Artefakt `compression-level: 0`:** exe/dmg/zip/AppImage/deb zaten sıkışık; yeniden sıkıştırma yalnız süre yiyordu (özellikle macOS yükleme ~26 sn).
- **PR duman testi akıllandı:** `package.json` yalnız `"version"` satırı, `package-lock.json` yalnız baştaki kök sürüm satırları değiştiyse (sürüm PR'ı) paketleme **atlanır**; bağımlılık/electron/`electron-*.cjs`/`public/`/workflow değişikliği paketler. macOS duman testi yalnız `--arm64` (runner mimarisi) derler; **gerçek release iki mimariyi (x64+arm64) derlemeye devam eder.**
- **`release-finalize`:** `package.json` main'e girince (`push`) anında etiket atar/Release'i tetikler; `GITHUB_TOKEN` merge'ünde push olayı olmadığından yedek cron 30 → 10 dk. Etiket zaten varsa hiçbir şey yapmaz (çift paketleme yok).
- **Bilinçli yapılmayanlar:** macOS x64/arm64'ü ayrı işlere bölmek `latest-mac.yml` çakışması yüzünden otomatik güncellemeyi bozar (tek dosyada iki mimari gerekir); imzalama/noter akışı değişmedi.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[ci-cd]]
- **Kardeş notlar:** [[ci-cd-electron-chromium-ve-node-js-hep-guncel-]] · [[ci-cd-gecmis]] · [[ci-cd-guvenlik-kapilari-pr-da-hata-bildirimi-a]] · [[ci-cd-kurucu-adimlari]] · [[ci-cd-otomasyon-2026-11]] · [[ci-cd-otonom-akis-ozeti-25-11-2026]] · [[ci-cd-pr-ozeti-16-12-2026-anahtarsiz]] · [[ci-cd-yol-haritasi-kayit]] · [[ci-cd-yol-haritasi]] · [[ci-hizlandirma-29-12]] · [[kod-imzalama-arastirma]] · [[surum-geri-alma]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
