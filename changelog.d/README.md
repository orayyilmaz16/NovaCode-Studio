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

- [[20261230-173439-onizleme-izin-sertlestirme-f04c|improve · Önizleme ve pencere izinleri sıkılaştı]] → [[preview]] · [[testing]] · [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261230-173438-onizleme-hizli-yenileme-efff|improve · Önizleme daha hızlı yenileniyor]] → [[preview]] · [[settings]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
