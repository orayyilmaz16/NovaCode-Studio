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

- [[20261223-112649-gezgin-buyuk-klasor-e671|improve · Performans]] → [[explorer]] · [[performance]] · [[docs/brain/actions/audit|audit]]
- [[20261223-111650-kanal-ve-katilimci-7584|feat · Güncelleme ve ortak düzenleme]] → [[updates]] · [[collab-invite]] · [[versioning]]
- [[20261223-111409-uzak-kopya-ozellikler-c310|feat · Uzak çalışma alanı (SSH)]] → [[remote-ssh]]
- [[20261223-110442-yer-imi-listesi-siralama-014f|feat · Editör ve gezgin]] → [[explorer]] · [[editor-tools]] · [[git-github]]
- [[20261223-104052-gezgin-zip-641d|feat · Gezgin]] → [[explorer]]
- [[20261223-103210-gezgin-iceri-aktar-963b|feat · Gezgin]] → [[explorer]]
- [[20261223-102412-toplu-yeniden-adlandir-2811|feat · Gezgin]] → [[preview]] · [[explorer]] · [[agent-board]]
- [[20261223-101134-dosya-gecmisi-stash-onizleme-ff26|feat · Git]] → [[explorer]] · [[git-github]] · [[source-control]]
- [[20261223-100346-sekme-sabitleme-00b8|feat · Editör]]
- [[20261223-095634-ai-baglam-gizli-dosya-46db|fix · Yapay zekâ]] → [[brain-maintenance]] · [[explorer]]
- [[20261223-094530-git-satir-blame-baf7|feat · Git]] → [[git-github]]
- [[20261223-094008-kasa-notlari-bolme-18b3|docs · Kasa]] → [[explorer]] · [[testing]] · [[obsidian]]
- [[20261223-093857-dosya-karsilastir-a754|feat · Gezgin]] → [[explorer]] · [[source-control]] · [[git-github]]
- [[20261223-093040-yer-imleri-satir-sonu-90f9|feat · Editör]] → [[editor-tools]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
