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

- [[20261224-085911-kim-nerede-rozeti-f0b8|feat · Ortak düzenlemede "bu dosyada" rozeti]] → [[explorer]] · [[collab-invite]] · [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261224-085908-csv-dosyaya-aktar-b6f4|feat · CSV dosyaya aktarma]] → [[data-viewers]] · [[notebook]]
- [[20261224-085902-gorsel-karsilastirma-b6b7|feat · Görsel karşılaştırma]] → [[data-viewers]]
- [[20261224-085858-sqlite-sutun-suzme-aca2|feat · SQLite sütun süzme]] → [[sqlite-viewer]] · [[explorer]] · [[data-viewers]]
- [[20261224-085847-json-akisli-okuma-a581|feat · Büyük JSON akışla açılır]] → [[docs/brain/actions/audit|audit]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
