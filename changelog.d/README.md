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

- [[20261213-114158-kasa-bekci-1e5d|docs · Belge bakımı]] → [[docs/brain/actions/audit|audit]] · [[obsidian]]
- [[20261213-112119-mcp-izin-ve-giris-hatasi-8071|fix · MCP]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[mcp]] · [[docs/brain/actions/audit|audit]]
- [[20261213-111037-kasa-baglam-baglantilari-d5e2|docs · Belge akışı]] → [[versioning]] · [[docs/brain/actions/audit|audit]] · [[autopilot]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
