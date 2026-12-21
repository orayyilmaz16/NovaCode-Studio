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

- [[20261221-152422-sbom-betigi-24c3|docs · SBOM betiği]]
- [[20261221-151920-coklu-imlec-linked-08c6|feat · Çoklu imleç tuşu ve bağlı düzenleme]] → [[settings]] · [[source-control]] · [[versioning]]
- [[20261221-151413-ajan-gecmis-arama-799a|improve · Ajan geçmişinde arama]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[search-palette]]
- [[20261221-144626-veri-akisi-ozeti-2eb3|improve · Veri akışı özeti]] → [[updates]] · [[settings]] · [[docs/brain/actions/audit|audit]]
- [[20261221-144039-palet-son-komutlar-ba2f|improve · Komut paleti son komutları öne alır]] → [[search-palette]] · [[preview]]
- [[20261221-143522-todo-ara-74e8|feat · TODO ve FIXME ara]] → [[search-palette]] · [[terminal]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
