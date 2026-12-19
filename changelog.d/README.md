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

- [[20261219-031855-perf-olcum-tekrar-e1f4|docs · Performans notu]] → [[performance]] · [[docs/brain/actions/audit|audit]] · [[testing]]
- [[20261218-191839-devcontainer-docker-dogrulama-ccb1|improve · Dev Container]] → [[devcontainer]] · [[notebook]] · [[testing]]
- [[20261218-190429-kabul-sablon-denetim-9eab|improve · Denetim]] → [[templates]] · [[docs/brain/actions/audit|audit]] · [[qa-agile]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
