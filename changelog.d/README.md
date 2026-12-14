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

- [[20261214-120531-panel-boyutu-akici-1b70|improve · Daha akıcı panel boyutlandırma]] → [[terminal]] · [[explorer]] · [[docs/brain/actions/audit|audit]]
- [[20261214-115834-dis-baglanti-dogrulama-5d88|fix · Dış bağlantılar]] → [[git-github]] · [[testing]] · [[docs/brain/actions/audit|audit]]
- [[20261214-115834-acilis-dil-paketi-b96b|improve · Daha hızlı açılış]] → [[mcp]] · [[search-palette]] · [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261214-102900-graph-gurultu-7d64|fix · Otomatik commit]] → [[obsidian]] · [[git-github]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
