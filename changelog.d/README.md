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

- [[20270101-080547-commit-gizli-tarama-b0ce|feat · Gizli bilgi uyarısı]] → [[git-github]] · [[docs/brain/actions/audit|audit]] · [[doc-sync]]
- [[20270101-075539-ayar-arama-esanlam-8daf|improve · Ayar araması]] → [[settings]] · [[i18n]] · [[search-palette]]
- [[20270101-073745-npm-run-doctor-ada0|docs · Geliştirici aracı]] → [[docs/brain/actions/audit|audit]] · [[explorer]] · [[git-github]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
