---
type: ayrinti
parent: ci-cd
purpose: Electron, Chromium ve Node.js hep güncel (25.11.2026) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Electron, Chromium ve Node.js hep güncel (25.11.2026)

> Üst aksiyon: [[actions/ci-cd|ci-cd]].

- Electron kendi Chromium ve Node.js sürümünü getirir; Electron yükselince ikisi de yükselir (uygulamanın Node/Chromium sürümü başka yerden ayarlanmaz).
- `dependabot.yml`: npm **günlük**; `electron`, `electron-builder`, `@electron/*` tek `electron-stack` grubunda birlikte yükselir.
- `dependabot-automerge.yml`: yalnız bu yığının PR'ları **ana sürüm dahil** auto-merge alır; diğer bağımlılıklarda eski kural (aynı ana sürüm, yalnız devDependencies/Actions) sürer. Birleşme CI yeşil olunca olur (tip, test, build, bütçe, PR'da Windows paketleme denetimi).
- CI araç Node sürümü 22 → 24 (LTS). Uygulamanın çalışma zamanı Node'u Electron'dan gelir.
- Sürüm: bağımlılık PR'ı CHANGELOG maddesi taşımaz; Electron yükseltmesi kullanıcıya bir sonraki sürümle (herhangi bir madde sürümü çıkarınca) ulaşır.

- Sürüm otomasyonu: `auto-release.yml` (bkz. versioning.md). Electron/çalışma zamanı bağımlılık yükseltmesi artık kendi sürümünü hazırlatır; ayar açıksa insan müdahalesi gerekmez.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[ci-cd]]
- **Kardeş notlar:** [[ci-cd-gecmis]] · [[ci-cd-guvenlik-kapilari-pr-da-hata-bildirimi-a]] · [[ci-cd-kurucu-adimlari]] · [[ci-cd-otomasyon-2026-11]] · [[ci-cd-otonom-akis-ozeti-25-11-2026]] · [[ci-cd-pr-ozeti-16-12-2026-anahtarsiz]] · [[ci-cd-surum-hizlandirma-04-12-2026]] · [[ci-cd-yol-haritasi-kayit]] · [[ci-cd-yol-haritasi]] · [[ci-hizlandirma-29-12]] · [[kod-imzalama-arastirma]] · [[surum-geri-alma]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
