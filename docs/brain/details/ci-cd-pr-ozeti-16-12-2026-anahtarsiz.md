---
type: ayrinti
parent: ci-cd
purpose: PR özeti (16.12.2026, anahtarsız) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# PR özeti (16.12.2026, anahtarsız)

> Üst aksiyon: [[actions/ci-cd|ci-cd]].

`pr-summary.yml` + `scripts/pr-summary.mjs`: PR farkını **kurallarla** inceler, projeye özgü riskleri tek PR yorumunda (`<!-- nova-pr-summary -->`, her push'ta güncellenir, madde kalmazsa silinir) özetler. **Bilgi amaçlıdır, engellemez** (`continue-on-error`). LLM, API anahtarı, ücret ve dış servis yok; yalnız `gh pr diff` çıktısı yerelde okunur (**KVKK: hiçbir veri dışarı çıkmaz**). Betik PR'ın değil **taban dalın** kopyasından çalışır; fork, taslak ve Dependabot PR'ı atlanır.
- **Kurallar:** SHA'ya sabitlenmemiş `uses:` (uyarı), workflow başına toplu yazma izni ve `write-all`, `continue-on-error`, `run:` içinde PR başlığı/gövdesi enjeksiyonu (uyarı), sert kapı belirteçlerinin (`fail-on-vuln`, `--error`, `exit 1`, `--audit-level`) eklenenden fazla silinmesi (uyarı), yeni bağımlılık satırı, yeni `ipcMain.handle` kanalı (yalnız ana süreç kodu), ≥ 3 kod dosyası değişip test değişmemesi, 40+ dosyalık PR.
- Tarayıcıların (CodeQL, Semgrep, OSV) görmediği sınıflara bakar; onların yerine geçmez. Gerçek 4 PR üzerinde denendi, gürültü azaltıldı (#467: 10 madde → 6). Test: `pr-summary.test.cjs`.
- **Neden LLM değil (16.12.2026):** önce Anthropic API'li bir sürüm yazılmıştı (`ANTHROPIC_API_KEY` gerektiriyordu); ücret, kodun ABD'ye gitmesi (KVKK) ve mevcut 5 taramanın zaten gerçek hataları yakalaması nedeniyle kurucu kararıyla kaldırıldı. Gerekirse git geçmişinde (#474).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[ci-cd]]
- **Kardeş notlar:** [[ci-cd-electron-chromium-ve-node-js-hep-guncel-]] · [[ci-cd-gecmis]] · [[ci-cd-guvenlik-kapilari-pr-da-hata-bildirimi-a]] · [[ci-cd-kurucu-adimlari]] · [[ci-cd-otomasyon-2026-11]] · [[ci-cd-otonom-akis-ozeti-25-11-2026]] · [[ci-cd-surum-hizlandirma-04-12-2026]] · [[ci-cd-yol-haritasi-kayit]] · [[ci-cd-yol-haritasi]] · [[ci-hizlandirma-29-12]] · [[kod-imzalama-arastirma]] · [[surum-geri-alma]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
