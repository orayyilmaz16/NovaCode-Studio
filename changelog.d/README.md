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

- [[20261221-161806-sbom-release-599d|improve · SBOM her sürümde]] → [[versioning]] · [[git-github]] · [[release]]
- [[20261221-160213-snippet-aktar-f4b4|feat · Snippet dışa ve içe aktarma]] → [[testing]]
- [[20261221-154032-md-html-aktar-aa14|feat · Markdown'ı HTML olarak dışa aktar]] → [[preview]] · [[http-client]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
