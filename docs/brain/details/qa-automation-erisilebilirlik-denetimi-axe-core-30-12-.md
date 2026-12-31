---
type: ayrinti
parent: qa-automation
purpose: Erişilebilirlik denetimi (axe-core, 30.12.2026) (ana nottan taşındı, 30.12.2026)
status: güncel
---
# Erişilebilirlik denetimi (axe-core, 30.12.2026)

> Üst aksiyon: [[actions/qa-automation|qa-automation]].

`npm run smoke:a11y` (`smoke-ui.cjs --a11y`): derlenmiş arayüzün karşılama ekranında axe-core ile WCAG 2.x A/AA (`wcag2a/2aa/21a/21aa`) kuralları koşar; sonuç `smoke-ui-out/result.json` içinde `a11y` (kural, etki, öğe sayısı, örnek seçici/HTML). `--a11y-strict` (CI `cizim` işi): kritik/ciddi **yeni** ihlal hatadır. Yeni bağımlılık `axe-core@4.14.1` (yalnız `devDependencies`, MPL-2.0, pakete girmez; neden: kontrast/ARIA kurallarını elle yazmak çok eksik kalırdı); ağ yok, veri toplanmaz.
- İlk koşu 3 ihlal buldu, 2'si düzeltildi: `ResizeHandle` (odaklanabilir `separator` → `aria-valuenow/min/max`, kapsayıcıdaki pay %) ve `FileTree` (öğesiz iken `role="tree"` geçersizdi, boşken kaldırıldı).
- **Bilinen istisna:** `label-content-name-mismatch` (komut paleti düğmesi, durum çubuğu Sorunlar düğmesi): görünür metin bitişik düğümlerle birleşiyor, axe adı eşleştiremiyor; adlar zaten anlamlı. Iki denemede (etikete metin eklemek) çözülmedi, geri alındı; `KNOWN` listesinde gerekçeli.
- **Kapsam (30.12.2026 genişletildi):** karşılama → yeni dosya (editör) → komut paleti → ayarlar (klavye kısayoluyla). Terminal paneli web derlemesinde açılmadığı için kapsam dışı (masaüstü gerekir).
- **İkinci bilinen istisna:** `nested-interactive` (editör sekmesi içinde sabitle/kapat düğmeleri; gezgin bölüm başlığında eylem düğmeleri). `tabIndex=-1` denendi, axe yine bildirdi ve klavye erişimini azalttığı için geri alındı. Gerçek çözüm: düğmeleri sekme/başlığın kardeşi yapmak (sekme çubuğu yeniden yapılandırması, görsel doğrulama ister), açık iş. Kazanım: sekme `Delete` ile kapanır (WAI-ARIA sekme deseni).

<!-- vault:links:start -->
## Bağlantılar (otomatik)

- **Üst aksiyon:** [[qa-automation]]
- **Kardeş notlar:** [[qa-automation-e2e-e2e-only-support-sorun-bildir-ve-yen]] · [[qa-automation-e2e-e2e-only-viewers-24-12-2026]] · [[qa-automation-e2e-live-notu-27-12-2026]] · [[qa-automation-erisilebilirlik-denetimi-npm-run-a11y-au]] · [[qa-e2e-senaryolari]]
- **Harita:** [[MAP]]
<!-- vault:links:end -->
