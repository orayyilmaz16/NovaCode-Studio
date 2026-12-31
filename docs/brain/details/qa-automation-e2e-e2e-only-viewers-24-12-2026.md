---
type: ayrinti
parent: qa-automation
purpose: e2e `E2E_ONLY=viewers` (24.12.2026) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# e2e `E2E_ONLY=viewers` (24.12.2026)

> Üst aksiyon: [[actions/qa-automation|qa-automation]].

CSV (gerçek fareyle hücre seçme/kopyalama, süzme, dosyaya aktarma: görünen/tüm satır, formül önlemi, BOM), ≥ 5 MB JSON (parça görünümü → akışlı görüntüleyici, tembel sayfa "Daha fazla yükle (500 / 40000)", `C`/`V` ana süreç panosu, dosya değişince değer kopyalama reddi), görsel (renk seçici HEX panoda, yan yana karşılaştırma, 800% eşli kaydırma, üst üste kaydırıcı), SQLite (sütun süzme, `%` düz arama, panoya/dosyaya CSV, dosya boyutu değişmez). **Kayıt diyaloğu** yerel (OS) olduğundan tıklanamaz: `launch(recent, seed, pre)` üçüncü bağımsız değişkeniyle `--inspect=<rastgele port>` verilir ve `mainCall` Node denetçisinden (yalnız bu süreç, 127.0.0.1) `dialog.showSaveDialog`'u sınama süresince yerinde değiştirir; uygulama koduna sınama kancası **eklenmez**. Panoyu `Browser.grantPermissions` + `navigator.clipboard.readText` okur. Ağaç seçicilerinde gezgin de `role=tree` olduğundan JSON ağacı `aria-label` (dosya adı) ile ayrılır.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[qa-automation]]
- **Kardeş notlar:** [[qa-automation-e2e-e2e-only-support-sorun-bildir-ve-yen]] · [[qa-automation-e2e-live-notu-27-12-2026]] · [[qa-automation-erisilebilirlik-denetimi-axe-core-30-12-]] · [[qa-automation-erisilebilirlik-denetimi-npm-run-a11y-au]] · [[qa-e2e-senaryolari]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
