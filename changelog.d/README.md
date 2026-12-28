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

- [[20261228-053129-guncelleme-kanali-beta-e428|fix · Beta güncelleme kanalı çalışıyor]] → [[updates]] · [[settings]] · [[versioning]]
- [[20261227-164418-ssh-sftp-kapali-mesaj-fc9a|fix · SFTP kapalıyken açık mesaj]] → [[i18n]] · [[remote-ssh]]
- [[20261227-162838-ssh-ajan-hata-68a9|fix · SSH ajanı kapalıyken doğru hata]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[remote-ssh]]
- [[20261227-161650-ssh-agac-butce-cd66|fix · Uzak klasör ağacı daha hızlı açılır]] → [[remote-ssh]] · [[search-palette]] · [[docs/brain/actions/audit|audit]]

Bağlam: [[MAP]]
<!-- vault:index:end -->
