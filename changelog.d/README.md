# Sürüm notu parçaları

Kullanıcıya görünen her değişiklik için **bu klasöre yeni bir dosya** ekle; `CHANGELOG.md`'nin `Unreleased` bölümünü elle düzenleme (PR'lar orada çakışıyordu).

```
npm run changelog:add -- --tag fix --slug kisa-ad --tr "**Başlık:** metin" --en "**Title:** text"
```

Dosya biçimi (`<zaman>-<ad>.md`):

```
### tr

- [fix] **Başlık:** metin

### en

- [fix] **Title:** text
```

Etiketler: `feat` `fix` `perf` `improve` `security` `breaking` `docs`. Sürüm hazırlanırken (`scripts/release.mjs prepare`) parçalar `CHANGELOG.md`'deki yayımlanmamış maddelerle birleşir ve **silinir**. Kural: `docs/brain/actions/versioning.md`.

<!-- vault:index:start -->
## Parçalar (otomatik)

- [[20261213-102119-kasa-hook-kod-haritasi-86af|docs · Belge akışı]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[autopilot]] · [[brain-maintenance]]
- [[20261213-004209-kasa-siralama-boot-a10c|docs · Geliştirici deneyimi]] → [[terminal]] · [[security-kvkk]] · [[performance]]
- [[20261213-003448-boot-check-ilk-kare-16a0|fix · Açılış denetimi]] → [[performance]]
- [[20261213-003117-kasa-testler-8439|docs · Kalite]] → [[extensions]] · [[docs/brain/actions/audit|audit]] · [[source-control]]
- [[20261213-002348-kasa-senkron-taslak-4223|docs · Belge akışı]] → [[autopilot]] · [[ci-cd]] · [[merge-conflicts]]
- [[20261212-100803-kasa-bolme-watches-fe88|docs · Belgeler]] → [[ci-cd]] · [[docs/brain/actions/audit|audit]] · [[doc-sync]]
- [[20261212-100802-mcp-durdur-yeniden-baslama-4b9c|fix · MCP sunucusu durdurma]] → [[mcp]]
- [[20261212-094027-kasa-saglik-0811|docs · Kasa sağlığı raporu]] → [[docs/brain/actions/audit|audit]] · [[monitoring]] · [[obsidian]]
- [[20261212-093318-obsidian-verimlilik-1665|docs · Belgeler Obsidian'da daha düzenli]] → [[obsidian]] · [[doc-sync]]
- [[20261212-085512-wiki-dil-gecisi-115f|docs · Wiki'de dil geçişi]] → [[wiki]] · [[i18n]] · [[motion]]
- [[20261212-084313-mcp-secici-ve-kenar-ayrinti-3c95|feat · MCP araçları ve eklentileri sohbette]] → [[mcp]] · [[docs/brain/actions/ai-assistant|ai-assistant]] · [[extensions]]
- [[20261212-082822-guven-varsayilan-kisitli-48a2|security · Klasör güveni varsayılanı güvenli]] → [[settings]]
- [[20261212-082028-ic-yapi-ve-acilis-denetimi-7ca0|improve · İç yapı ve güvenilirlik]] → [[versioning]] · [[release]] · [[updates]]
- [[20261211-084711-sohbet-slash-at-secici-425c|feat · Sohbette / ve @ seçici]] → [[mcp]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
