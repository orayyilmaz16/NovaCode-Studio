# Durum notu parçaları

`AGENT.md` → `## Durum` devir notları burada **dosya başına** tutulur (PR'lar AGENT.md'nin aynı satırında çakışmasın diye). Ekle:

```
npm run durum:add -- --slug kisa-ad --text "Ne yapıldı, ne DENENMEDİ, açık iş"
```

En yeni 10 not `AGENT.md` içindeki `<!-- durum:start/end -->` bloğuna `npm run docs:sync` ile basılır (Stop hook da çalıştırır); blok elle düzenlenmez. En eski notlar 30'un üstünde silinir. Bloğun altındaki eski elle notlar zamanla budanır.

<!-- vault:index:start -->
## Notlar (otomatik)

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
- [[20261212-094026-kasa-saglik-cebd|12.12.2026 · kasa-saglik]] → [[obsidian]]
- [[20261212-093316-obsidian-verimlilik-1c1d|12.12.2026 · obsidian-verimlilik]] → [[obsidian]] · [[brain-maintenance]]
- [[20261212-085511-obsidian-bagli-grafik-9cea|12.12.2026 · obsidian-bagli-grafik]] → [[obsidian]] · [[ci-cd]] · [[versioning]]
- [[20261212-084313-mcp-secici-kenar-75bf|12.12.2026 · mcp-secici-kenar]] → [[mcp]] · [[ui-design]] · [[extensions]]
- [[20261212-082823-guven-varsayilan-kisitli-0c3e|12.12.2026 · guven-varsayilan-kisitli]] → [[updates]] · [[settings]]
- [[20261212-080855-test-kosucu-ve-bolme-a54e|12.12.2026 · test-kosucu-ve-bolme]] → [[analytics]] · [[docs/brain/actions/audit|audit]] · [[git-github]]
- [[20261211-084712-sohbet-secici-dbb5|11.12.2026 · sohbet-secici]] → [[mcp]] · [[terminal]]
- [[20261211-044630-mcp-depo-ezme-8588|11.12.2026 · mcp-depo-ezme]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[mcp]]
- [[20261211-044420-mcp-oturum-14a5|11.12.2026 · mcp-oturum]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[mcp]]
- [[20261210-224156-durum-parcalari-8d46|10.12.2026 · durum-parcalari]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[git-github]]
- [[20261210-000008-eski-08-aaaa|10.12.2026 · eski-08]] → [[versioning]] · [[ci-cd]] · [[merge-conflicts]]
- [[20261210-000007-eski-07-aaaa|10.12.2026 · eski-07]] → [[docs/brain/actions/audit|audit]] · [[merge-conflicts]] · [[preview]]
- [[20261210-000006-eski-06-aaaa|10.12.2026 · eski-06]] → [[docs/brain/actions/audit|audit]]
- [[20261210-000005-eski-05-aaaa|10.12.2026 · eski-05]] → [[mcp]] · [[ui-design]] · [[testing]]
- [[20261210-000004-eski-04-aaaa|10.12.2026 · eski-04]] → [[mcp]] · [[security-kvkk]] · [[terminal]]
- [[20261210-000003-eski-03-aaaa|10.12.2026 · eski-03]] → [[docs/brain/actions/audit|audit]] · [[terminal]] · [[testing]]
- [[20261210-000002-eski-02-aaaa|10.12.2026 · eski-02]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[mcp]] · [[ui-design]]
- [[20261210-000001-eski-01-aaaa|10.12.2026 · eski-01]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[ui-design]] · [[smart-welcome]]
- [[20261210-000000-eski-00-aaaa|10.12.2026 · eski-00]] → [[i18n]] · [[testing]] · [[git-github]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
