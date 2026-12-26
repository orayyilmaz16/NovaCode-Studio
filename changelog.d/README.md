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

- [[20261226-130445-bagimlilik-guncelleme-1c20|improve · Bağımlılık güncellemesi]] → [[updates]] · [[docs/brain/actions/audit|audit]] · [[ci-cd]]
- [[20261226-130444-worktree-test-kisa-yol-46be|fix · Test düzeltmesi]] → [[git-github]] · [[testing]]
- [[20261226-124843-kasa-notlari-bolundu-2-c9cf|docs · Kasa notları bölündü (2)]] → [[monitoring]] · [[obsidian]] · [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261226-123949-ajan-degerlendirme-d948|feat · Ajan değerlendirmeleri]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[testing]]
- [[20261226-123151-ajan-degisiklik-inceleme-922b|feat · Ajanın değişikliklerini incele]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[git-github]] · [[terminal]]
- [[20261226-122117-sembol-baglami-e82c|feat · Sembol bağlamı (@refs)]] → [[brain-maintenance]] · [[search-palette]]
- [[20261226-094312-referans-kitaplik-627b|feat · Referans kitaplık]] → [[doc-sync]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
