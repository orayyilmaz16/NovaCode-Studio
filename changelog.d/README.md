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

- [[20261224-084312-eklenti-workspace-search-b49e|feat · Eklenti API'sine `workspace.search`]] → [[extensions]] · [[explorer]] · [[performance]]
- [[20261224-084311-eklenti-sablonu-5630|feat · Eklenti şablonu oluştur]] → [[extensions]] · [[templates]] · [[search-palette]]
- [[20261224-084309-eklenti-yavas-yoksay-747b|feat · "Yavaş" eklenti uyarısını eklenti bazında kapat]] → [[extensions]] · [[settings]] · [[performance]]
- [[20261224-084308-eklenti-bellek-esikleri-28f9|feat · Eklenti bellek eşikleri ayarlanabilir]] → [[extensions]] · [[settings]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
