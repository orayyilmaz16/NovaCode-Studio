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

- [[20270101-103909-gorev-env-c577|feat · Görev ortam değişkenleri]]
- [[20270101-102156-silinen-dal-ipucu-ed03|improve · Silinen dal]] → [[git-github]] · [[source-control]] · [[http-client]]
- [[20270101-101026-eklenti-guven-ozeti-0c12|improve · Eklenti güven özeti]] → [[extensions]] · [[preview]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
