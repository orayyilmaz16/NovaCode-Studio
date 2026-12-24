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

- [[20261224-090300-git-sayfalama-yurutme-biti-bcb8|improve · Büyük blok sayfalama ve yürütme biti]] → [[explorer]] · [[git-github]] · [[terminal]]
- [[20261224-090256-git-kenar-cubugu-satir-secimi-2cd1|feat · Fark editöründe satır seçimi]] → [[docs/brain/actions/shortcuts|shortcuts]] · [[source-control]]
- [[20261224-090252-git-cakisma-cozucu-8313|feat · Çakışma çözücü]] → [[merge-conflicts]] · [[agent-board]] · [[source-control]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
