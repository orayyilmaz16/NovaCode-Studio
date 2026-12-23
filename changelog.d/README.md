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

- [[20261223-164221-erisilebilirlik-duyuru-kontrast-ebf0|feat · Erişilebilirlik]] → [[docs/brain/actions/shortcuts|shortcuts]] · [[settings]]
- [[20261223-164218-baslarken-listesi-9121|feat · Başlarken listesi]] → [[docs/brain/actions/shortcuts|shortcuts]] · [[terminal]] · [[smart-welcome]]
- [[20261223-164214-kisayol-hizli-basvuru-86b7|feat · Kısayol hızlı başvurusu]] → [[docs/brain/actions/shortcuts|shortcuts]] · [[search-palette]] · [[smart-welcome]]
- [[20261223-161748-beta-yml-kopya-299e|docs · Sürüm]] → [[updates]] · [[versioning]] · [[release]]
- [[20261223-160129-vault-beta-notlari-c8bd|docs · Kasa]] → [[updates]] · [[versioning]] · [[obsidian]]
- [[20261223-155419-beta-workflow-yaml-0f13|docs · Sürüm]] → [[versioning]] · [[release]] · [[updates]]
- [[20261223-151603-i18n-dil-parcalama-2995|improve · Performans]] → [[performance]] · [[docs/brain/actions/audit|audit]] · [[ui-design]]
- [[20261223-150946-eklenti-sandbox-64f6|docs · Eklentiler]] → [[extensions]] · [[ui-design]] · [[settings]]
- [[20261223-150834-beta-kanali-a210|feat · Sürüm]] → [[updates]] · [[versioning]] · [[ci-cd]]
- [[20261223-145607-olcum-notlari-4392|docs · Performans notları]] → [[performance]] · [[i18n]] · [[docs/brain/actions/audit|audit]]
- [[20261223-144928-gezgin-gorev-menusu-096d|feat · Gezgin]] → [[explorer]]
- [[20261223-144304-gezgin-sanallastirma-ed13|improve · Performans]] → [[explorer]] · [[performance]] · [[docs/brain/actions/audit|audit]]
- [[20261223-143555-kasa-baglanti-bolme-fcdd|docs · Kasa]] → [[explorer]] · [[monitoring]] · [[remote-ssh]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
