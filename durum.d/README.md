# Durum notu parçaları

`AGENT.md` → `## Durum` devir notları burada **dosya başına** tutulur (PR'lar AGENT.md'nin aynı satırında çakışmasın diye). Ekle:

```
npm run durum:add -- --slug kisa-ad --text "Ne yapıldı, ne DENENMEDİ, açık iş"
```

En yeni 10 not `AGENT.md` içindeki `<!-- durum:start/end -->` bloğuna `npm run docs:sync` ile basılır (Stop hook da çalıştırır); blok elle düzenlenmez. En eski notlar 30'un üstünde silinir. Bloğun altındaki eski elle notlar zamanla budanır.

<!-- vault:index:start -->
## Notlar (otomatik)

- [[20261217-113319-canli-denetim-perf-81a9|17.12.2026 · canli-denetim-perf]] → [[performance]] · [[testing]]
- [[20261217-110618-notebook-sqlite-b70f|17.12.2026 · notebook-sqlite]] → [[explorer]] · [[testing]]
- [[20261217-104835-http-mermaid-892d|17.12.2026 · http-mermaid]] → [[preview]]
- [[20261217-101815-app-bolme-agac-6bff|17.12.2026 · app-bolme-agac]] → [[performance]]
- [[20261216-132008-semgrep-pr-inceleme-a4e5|16.12.2026 · semgrep-pr-inceleme]] → [[ci-cd]] · [[autopilot]]
- [[20261216-130826-app-render-ipc-4aec|16.12.2026 · app-render-ipc]] → [[performance]] · [[testing]] · [[docs/brain/actions/audit|audit]]
- [[20261216-125437-codeql-render-bench-ddab|16.12.2026 · codeql-render-bench]] → [[performance]] · [[ci-cd]]
- [[20261216-124244-renderer-olcum-2173|16.12.2026 · renderer-olcum]] → [[performance]] · [[testing]] · [[ci-cd]]
- [[20261216-122349-otonom-sikilastirma-578e|16.12.2026 · otonom-sikilastirma]] → [[ci-cd]] · [[updates]] · [[autopilot]] · [[testing]] · [[doc-sync]] · [[performance]]
- [[20261216-120509-denetim-temizligi-2567|16.12.2026 · denetim-temizligi]] → [[docs/brain/actions/audit|audit]] · [[ci-cd]]
- [[20261216-114850-guvenlik-performans-turu-e304|16.12.2026 · guvenlik-performans-turu]] → [[performance]] · [[docs/brain/actions/audit|audit]] · [[ci-cd]]
- [[20261215-133601-performans-denemesi-3ade|15.12.2026 · performans-denemesi]] → [[performance]]
- [[20261215-133258-app-bolme-ve-olcum-1651|15.12.2026 · app-bolme-ve-olcum]] → [[docs/brain/actions/audit|audit]]
- [[20261215-132024-menu-kurucu-tasima-dc6f|15.12.2026 · menu-kurucu-tasima]] → [[docs/brain/actions/audit|audit]]
- [[20261214-120532-performans-butunluk-turu-8a5d|14.12.2026 · performans-butunluk-turu]] → [[docs/brain/actions/audit|audit]]
- [[20261214-114956-mcp-bagli-hesap-kaldirildi-1db4|14.12.2026 · mcp-bagli-hesap-kaldirildi]] → [[mcp]]
- [[20261214-114653-mcp-gercek-belirtec-497f|14.12.2026 · mcp-gercek-belirtec]] → [[mcp]]
- [[20261214-112110-windows-kurulum-denemesi-8438|14.12.2026 · windows-kurulum-denemesi]] → [[testing]]
- [[20261214-103758-aciklar-temizlik-540b|14.12.2026 · aciklar-temizlik]] → [[testing]]
- [[20261213-114159-kasa-bekci-4415|13.12.2026 · kasa-bekci]] → [[obsidian]] · [[security-kvkk]] · [[testing]]
- [[20261213-112602-codeql-yorum-tarayici-c5de|13.12.2026 · codeql-yorum-tarayici]] → [[obsidian]] · [[testing]]
- [[20261213-112119-mcp-izin-giris-codeql-17bd|13.12.2026 · mcp-izin-giris-codeql]] → [[mcp]] · [[security-kvkk]] · [[testing]]
- [[20261213-111647-codeql-baglanti-duzeltme-f96e|13.12.2026 · codeql-baglanti-duzeltme]] → [[testing]] · [[ui-design]]
- [[20261213-111037-kasa-baglam-baglantilari-5bc5|13.12.2026 · kasa-baglam-baglantilari]] → [[obsidian]] · [[merge-conflicts]]
- [[20261213-102456-ci-test-tasinabilirlik-8013|13.12.2026 · ci-test-tasinabilirlik]] → [[testing]]
- [[20261213-102120-kasa-hook-kod-haritasi-73ea|13.12.2026 · kasa-hook-kod-haritasi]] → [[obsidian]] · [[doc-sync]]
- [[20261213-004130-kasa-siralama-bolme-taslak-f0df|13.12.2026 · kasa-siralama-bolme-taslak]] → [[obsidian]] · [[testing]] · [[brain-maintenance]]
- [[20261213-003448-boot-check-linux-f427|13.12.2026 · boot-check-linux]] → [[testing]] · [[ci-cd]]
- [[20261213-003116-kasa-testler-ve-ci-6483|13.12.2026 · kasa-testler-ve-ci]] → [[testing]] · [[docs/brain/actions/audit|audit]] · [[extensions]] · [[wiki]] · [[source-control]] · [[qa-agile]] · [[qa-automation]] · [[obsidian]] · [[ci-cd]]
- [[20261213-002347-kasa-senkron-taslak-5351|13.12.2026 · kasa-senkron-taslak]] → [[obsidian]] · [[merge-conflicts]] · [[doc-sync]]
- [[20261212-100801-kasa-bolme-mcp-duzeltme-6baf|12.12.2026 · kasa-bolme-mcp-duzeltme]] → [[mcp]] · [[testing]] · [[obsidian]]
- [[20261212-080855-test-kosucu-ve-bolme-a54e|12.12.2026 · test-kosucu-ve-bolme]] → [[analytics]] · [[docs/brain/actions/audit|audit]] · [[git-github]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
