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

- [[20261228-141144-yenilikler-otomatik-acilir-69f0|improve · Yenilikler]] → [[updates]] · [[settings]] · [[versioning]]
- [[20261228-140224-kurulum-ekrani-arka-plan-7d34|fix · Güncelleme ekranı]] → [[updates]] · [[http-client]]
- [[20261228-105349-beta-yenilikler-2eb8|fix · Yenilikler (beta)]] → [[updates]] · [[versioning]] · [[release]]
- [[20261228-105348-fark-indirme-ve-beta-notlari-b5d8|fix · Güncelleme indirmesi]] → [[updates]] · [[git-github]] · [[source-control]]
- [[20261228-102003-surum-secimi-ezilmesi-3f11|fix · Sürüm seçici]] → [[updates]] · [[docs/brain/actions/audit|audit]] · [[source-control]]
- [[20261228-093224-kurulum-penceresi-f0f1|improve · Kurulum penceresi]] → [[updates]] · [[settings]] · [[smart-welcome]]
- [[20261228-085721-guncelleme-ekrani-3b17|improve · Güncelleme ekranı]] → [[updates]] · [[motion]] · [[ui-design]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
