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

- [[20261230-154351-kurulum-nls-kucult-1512|improve · Kurulum paketi küçüldü]] → [[i18n]]
- [[20261230-154350-acik-tema-flas-fced|fix · Açık temada açılış flaşı giderildi]] → [[settings]] · [[ui-design]]
- [[20261230-154349-editor-sekme-bellek-f90d|fix · Sekme kapatınca bellek sızıntısı giderildi]] → [[release]] · [[updates]] · [[versioning]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
