---
type: ayrinti
parent: ci-cd
purpose: Güvenlik kapıları PR'da, hata bildirimi, açılış ölçümü (16.12.2026) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Güvenlik kapıları PR'da, hata bildirimi, açılış ölçümü (16.12.2026)

> Üst aksiyon: [[actions/ci-cd|ci-cd]].

- **`security.yml`:** Semgrep artık PR'da da koşar (belirteç yazma izni istemez); OSV için PR farkı işi (`osv-scanner-pr`, yalnız PR'ın eklediği açıklar; Dependabot PR'ında atlanır, onu `dependency-review` kapsar). `main` push/zamanlanmış OSV ve Semgrep bloklayıcıdır. **Semgrep zorunlu kontrol (16.12.2026, kurucu onayıyla):** `main-koruma` ruleset'inde `Kalite, Güvenlik ve Performans` yanında `Statik kod taraması (Semgrep)` de zorunlu. İş belirteç yazma izni istemez ve `workflow_dispatch`'te de aynı adla rapor verir; `GITHUB_TOKEN` ile PR açan her iş akışı (`dep-autopilot`, `dep-advisory`, `runtime-watch`, `auto-fix`, `auto-release`, `docker`) `security.yml`'i dal için elle tetikler (yoksa kontrol gelmez, auto-merge bekler). **Yeni PR açan iş akışı eklenirse `gh workflow run security.yml --ref "$branch"` da eklenmeli.** Ağ hatasında yönetici bypass'ı var. Geri alma: ruleset'ten bağlamı çıkar.
- **`ci-failure-issue.yml`:** "Güvenlik Taraması" da izlenir (dal başına `Güvenlik taraması başarısız: <dal>`); bloklayıcı OSV/Semgrep `main`'de kırılırsa kimse habersiz kalmaz. Kırılan adım bağımlılık/`npm audit` ise `dep-advisory.yml` otomatik tetiklenir (son 60 dk içinde koşmuşsa tetiklenmez).
- **Açılış süresi:** `desktop-smoke` (Windows, bilgi) ve `build-desktop` (Windows, release) paketli uygulamayı `perf-bench.cjs startup --key startup_ci --summary --check` ile ölçer; iş özetine tablo yazar. Release işinde tavan (`perf-baseline.json` → `startup_ci`) aşılırsa yayın **durmaz**, tek bir `performance` issue'su açılır/güncellenir, temiz ölçümde kapanır. Ayrıntı: [[performance]].

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[ci-cd]]
- **Kardeş notlar:** [[ci-cd-electron-chromium-ve-node-js-hep-guncel-]] · [[ci-cd-gecmis]] · [[ci-cd-kurucu-adimlari]] · [[ci-cd-otomasyon-2026-11]] · [[ci-cd-otonom-akis-ozeti-25-11-2026]] · [[ci-cd-pr-ozeti-16-12-2026-anahtarsiz]] · [[ci-cd-surum-hizlandirma-04-12-2026]] · [[ci-cd-yol-haritasi-kayit]] · [[ci-cd-yol-haritasi]] · [[ci-hizlandirma-29-12]] · [[kod-imzalama-arastirma]] · [[surum-geri-alma]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
