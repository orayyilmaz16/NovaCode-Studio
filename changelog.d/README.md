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

- [[20261230-165025-dis-adres-kararlilik-f7ea|fix · Güvenlik: dış bağlantı doğrulaması sıkılaştı]] → [[security-kvkk]] · [[testing]] · [[docs/brain/actions/audit|audit]]
- [[20261230-165022-yol-korumasi-symlink-dotdot-95bd|fix · Güvenlik: bağ/.. yol çözümü sertleştirildi]] → [[security-kvkk]] · [[source-control]] · [[testing]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
