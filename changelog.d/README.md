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

- [[20261228-161526-kurulum-boyutu-hizli-acilis-ad93|improve · Güncelleme hızı]] → [[updates]] · [[ui-design]]
- [[20261228-153046-kanal-aciklamasi-8ffd|improve · Güncelleme kanalı]] → [[updates]] · [[settings]] · [[i18n]]
- [[20261228-152127-beta-kanali-yalniz-beta-967e|improve · Güncelleme kanalı]] → [[updates]] · [[versioning]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
