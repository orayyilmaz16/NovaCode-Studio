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

- [[20261221-172715-release-provenans-5724|improve · Release doğrulaması]] → [[testing]] · [[docs/brain/actions/audit|audit]] · [[release]]
- [[20261221-171212-elle-test-rehberi-0ccd|docs · Elle test rehberi ve gerçek SSH denetimi]] → [[remote-ssh]] · [[docs/brain/actions/audit|audit]] · [[devcontainer]]
- [[20261221-170057-ajan-cizelge-d9ff|improve · Ajan çalışma çizelgesi]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[preview]] · [[ui-design]]
- [[20261221-165549-uzak-arama-4376|feat · Uzak klasörde arama]] → [[remote-ssh]] · [[search-palette]] · [[terminal]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
