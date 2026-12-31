---
type: ayrinti
parent: qa-automation
purpose: e2e-live notu (27.12.2026) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# e2e-live notu (27.12.2026)

> Üst aksiyon: [[actions/qa-automation|qa-automation]].

`e2e-live.cjs`: `realClick` fare hareketinden sonra 150 ms bekler (hover ile açılan eylem düğmeleri) ve `click` öğeyi tıklamadan önce `scrollIntoView` ile görünür alana getirir. **Kök neden (27.12.2026):** "Dal karşılaştır" bölümündeki 10 denetim, Git paneli listesi kaydırılmış olduğu için düğme kırpılmışken tıklandığından (nokta GitHub hesap kartına düşüyordu) başarısızdı; ürün hatası değil, test eksiğiydi (#798 öncesinde de vardı). Tam e2e 317/317, `E2E_ONLY=git` 59/59.

**Gerçek modelle ajan e2e (27.12.2026):** `E2E_ONLY=agentreal node scripts/e2e-live.cjs` gerçek Electron'da ana süreçteki ajan döngüsünü (`ai:run`, gerçek onay IPC'si) yerel `qwen2.5-coder:7b` ile sınar (Ollama ve model yoksa atlanır; `E2E_MODEL` ile değişir; varsayılan paketin parçası DEĞİL, çünkü model çıktısı deterministik değil ve yavaş). Sözleşme denetlenir, model kalitesi değil: komut onay ister, dosya etkisi kontrol noktasında listelenir ve geri alma depoyu komut öncesi temiz duruma döndürür, reddedilen komut dosyayı değiştirmez, `debug_inspect` onay ister ve depoyu değiştirmez. Ajan kipi çalışma klasörü ister: harness klasörü `openRecentFolder` ile açar (açılmazsa model araçsız düz sohbet eder). Komut istemde birebir verilir; model iki denemede de yapamazsa komut denetimleri atlanır (bilgi satırı). Ajan **penceresinin** (ayrı BrowserWindow) DOM'u bu bölümde gezilmez.

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[qa-automation]]
- **Kardeş notlar:** [[qa-automation-e2e-e2e-only-support-sorun-bildir-ve-yen]] · [[qa-automation-e2e-e2e-only-viewers-24-12-2026]] · [[qa-automation-erisilebilirlik-denetimi-axe-core-30-12-]] · [[qa-automation-erisilebilirlik-denetimi-npm-run-a11y-au]] · [[qa-e2e-senaryolari]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
