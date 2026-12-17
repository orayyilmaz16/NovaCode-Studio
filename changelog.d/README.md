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

- [[20261217-104706-mermaid-diyagram-1e7f|feat · Mermaid diyagramları]] → [[preview]] · [[http-client]]
- [[20261217-104705-http-istemci-91b9|feat · REST istemcisi]] → [[http-client]] · [[terminal]]
- [[20261217-101842-app-bolme-agac-6745|improve · Altyapı]] → [[explorer]] · [[git-github]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
