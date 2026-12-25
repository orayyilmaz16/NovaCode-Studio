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

- [[20261225-063211-parquet-onizleme-60be|feat · Parquet önizleme]] → [[preview]]
- [[20261225-061056-terminal-kayit-f23d|feat · Terminal oturum kaydı]] → [[terminal]] · [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261225-061056-ajan-plan-test-2af6|feat · Ajan planı ve test üretme]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[preview]] · [[testing]]
- [[20261225-044519-json-yola-git-43c0|feat · Büyük JSON'da yola git]] → [[git-github]]
- [[20261224-192916-blok-yeniden-calistir-f39f|feat · Komutu yeniden çalıştır]] → [[terminal]] · [[preview]]
- [[20261224-192210-yenilikler-dene-6c9c|improve · Yenilikler'de deneme bağlantıları]] → [[updates]] · [[search-palette]] · [[settings]]
- [[20261224-192209-port-onizleme-e54d|feat · Porttan önizlemeye]] → [[preview]] · [[terminal]]
- [[20261224-191501-gezinti-izi-menusu-c060|feat · Gezinti izi menüsü]] → [[git-github]]
- [[20261224-190530-tema-duzenleyici-b6fd|feat · Tema düzenleyici]] → [[preview]] · [[settings]] · [[ui-design]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
