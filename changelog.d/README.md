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

- [[20261217-114621-cdp-kod-temizleme-43db|docs · Test betikleri]] → [[testing]]
- [[20261217-113318-erisilebilirlik-3425|improve · Erişilebilirlik]] → [[notebook]] · [[source-control]] · [[sqlite-viewer]]
- [[20261217-113317-yeniden-boyutlama-a69d|perf · Daha akıcı yeniden boyutlama]] → [[explorer]] · [[ui-design]] · [[terminal]]
- [[20261217-110239-sqlite-goruntuleyici-efc9|feat · SQLite görüntüleyici]] → [[sqlite-viewer]]
- [[20261217-105644-notebook-6704|feat · Jupyter defteri]] → [[notebook]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
