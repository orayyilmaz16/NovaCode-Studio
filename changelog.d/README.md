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

- [[20261221-193839-e2e-live-e7a7|docs · Uçtan uca sınama]] → [[docs/brain/actions/audit|audit]]
- [[20261221-191701-md-baslik-anlamsal-0671|fix · Markdown önizleme]] → [[preview]]
- [[20261221-185938-cizelge-son-cubuk-17dc|fix · Ajan çizelgesi]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[preview]]
- [[20261221-175111-ajan-adim-cizelgesi-e6b2|feat · Ajan adım çizelgesi]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[preview]] · [[settings]]
- [[20261221-172715-release-provenans-5724|improve · Release doğrulaması]] → [[testing]] · [[docs/brain/actions/audit|audit]] · [[release]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
