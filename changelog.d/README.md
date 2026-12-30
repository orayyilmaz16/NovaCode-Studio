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

- [[20261230-061947-docker-sabitleme-09bd|security · Sunucu imajı sabitlendi]] → [[analytics]] · [[devcontainer]] · [[preview]]
- [[20261230-053645-minimatch-tar-guncelleme-caea|security · Bağımlılık güvenliği]] → [[security-kvkk]] · [[updates]] · [[testing]]
- [[20261229-173617-sync-test-kararsiz-1ef5|fix · Test kararlılığı]] → [[sync-deploy]] · [[git-github]] · [[motion]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
