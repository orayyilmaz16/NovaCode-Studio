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

- [[20261216-124243-renderer-olcum-terminal-memo-0047|improve · Performans]] → [[performance]] · [[terminal]] · [[docs/brain/actions/audit|audit]]
- [[20261216-122348-otonom-sikilastirma-0be7|docs · Otonom sistem]] → [[performance]] · [[source-control]] · [[git-github]]
- [[20261216-120658-denetim-temizligi-3f54|docs · Denetim ve belgeler]] → [[docs/brain/actions/audit|audit]] · [[doc-sync]] · [[ci-cd]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
