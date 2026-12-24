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

- [[20261224-093058-git-bisect-rehberi-fee4|feat · Bisect rehberi]] → [[git-github]] · [[wiki]]
- [[20261224-093052-git-stash-yonetimi-980c|feat · Stash yönetimi]] → [[source-control]]
- [[20261224-093047-git-iki-surum-fark-c023|feat · İki sürüm karşılaştırma]] → [[source-control]] · [[versioning]]
- [[20261224-093042-git-arama-suzgec-9bd0|feat · Geçmişte arama ve süzgeç]] → [[source-control]] · [[versioning]] · [[git-github]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
