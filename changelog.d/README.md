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

- [[20261220-094513-obsidian-canl-tuvaller-bd79|improve · Proje beyni]] → [[obsidian]] · [[qa-agile]] · [[testing]]
- [[20261220-092242-tuval-okunurluk-1eb3|docs · Proje beyni]] → [[obsidian]] · [[settings]] · [[qa-agile]]
- [[20261220-091302-kasa-kod-tuvali-750a|docs · Proje beyni]] → [[ci-cd]] · [[qa-agile]] · [[wiki]]
- [[20261220-090538-pencere-bolme-cakisma-4d7c|fix · Pencere bölme]] → [[agent-board]] · [[merge-conflicts]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
