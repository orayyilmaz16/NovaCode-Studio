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

- [[20261223-190333-onizleme-ters-kaydir-0c72|feat · Önizlemeden editöre kaydırma]] → [[preview]] · [[agent-board]] · [[docs/brain/actions/audit|audit]]
- [[20261223-190326-md-tablo-gorev-kopyala-7212|feat · Markdown önizleme]] → [[preview]] · [[sqlite-viewer]]
- [[20261223-190316-ayar-farki-aktar-2179|feat · Yalnız değişen ayarları dışa aktar]] → [[settings]] · [[source-control]]
- [[20261223-190305-tema-disa-ice-aktar-7689|feat · Tema dışa/içe aktarma]] → [[preview]] · [[settings]] · [[ui-design]]
- [[20261223-190246-sablon-klasore-yaz-8d97|feat · Şablonu klasöre yaz]] → [[templates]] · [[testing]]
- [[20261223-190233-mesajdan-sablon-8190|feat · Mesajdan şablon]] → [[templates]] · [[security-kvkk]]
- [[20261223-190220-parametreli-sablon-b008|feat · Parametreli şablonlar]] → [[templates]] · [[terminal]]
- [[20261223-190204-sohbet-ici-arama-c595|feat · Sohbet içinde arama]] → [[search-palette]] · [[source-control]]
- [[20261223-181611-eklenti-kod-degisimi-0ed7|improve · Eklenti kodu değişirse durur]] → [[extensions]]
- [[20261223-181607-terminal-bolme-sarma-acd1|feat · Terminali yan yana böl]] → [[terminal]] · [[search-palette]]
- [[20261223-181605-kapsam-akilli-ssh-5f53|improve · Arama kapsamı her kipte]] → [[remote-ssh]] · [[search-palette]]
- [[20261223-175551-md-icindekiler-kaydirma-ace7|feat · Markdown önizleme]] → [[preview]] · [[git-github]]
- [[20261223-175547-ayarlar-degistirilenler-77b7|feat · Ayarlar - Değiştirilenler]] → [[settings]] · [[source-control]] · [[search-palette]]
- [[20261223-175544-istem-sablonlari-4c68|feat · İstem şablonları]] → [[templates]] · [[terminal]]
- [[20261223-175240-terminal-cikti-kaydet-7c1e|feat · Terminal çıktısını kaydet]] → [[terminal]]
- [[20261223-175239-yalniz-degisenler-2d35|feat · Yalnız değişen dosyalar]] → [[explorer]] · [[git-github]]
- [[20261223-175238-diskle-karsilastir-c59c|feat · Diskle karşılaştır]] → [[search-palette]]
- [[20261223-175207-ssh-son-kullanim-d208|improve · Uzak sunucu]] → [[remote-ssh]] · [[explorer]]
- [[20261223-175205-defter-hucre-eylemleri-cabd|feat · Defter]] → [[notebook]] · [[preview]]
- [[20261223-175204-sqlite-csv-gecmis-3838|feat · SQLite]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[sqlite-viewer]] · [[agent-board]]
- [[20261223-164357-terminal-arama-cfdf|feat · Terminalde arama]] → [[terminal]] · [[search-palette]]
- [[20261223-164349-commit-turu-sablon-8909|feat · Commit türü ve şablon]] → [[templates]] · [[git-github]] · [[qa-agile]]
- [[20261223-164340-dal-karsilastirma-dbbd|feat · Dal karşılaştırma]] → [[source-control]] · [[git-github]] · [[remote-ssh]]
- [[20261223-164221-erisilebilirlik-duyuru-kontrast-ebf0|feat · Erişilebilirlik]] → [[docs/brain/actions/shortcuts|shortcuts]] · [[settings]]
- [[20261223-164218-baslarken-listesi-9121|feat · Başlarken listesi]] → [[docs/brain/actions/shortcuts|shortcuts]] · [[terminal]] · [[smart-welcome]]
- [[20261223-164214-kisayol-hizli-basvuru-86b7|feat · Kısayol hızlı başvurusu]] → [[docs/brain/actions/shortcuts|shortcuts]] · [[search-palette]] · [[smart-welcome]]
- [[20261223-163958-satir-metin-komutlari-34fc|feat · Satır ve metin komutları]] → [[search-palette]] · [[explorer]]
- [[20261223-163957-girinti-menusu-7d0a|feat · Girinti menüsü]]
- [[20261223-163956-sekme-baglam-menusu-25dc|feat · Sekme menüsü]]
- [[20261223-163953-son-klasorleri-unut-fe5c|feat · Son klasörleri yönet]] → [[explorer]] · [[smart-welcome]]
- [[20261223-163952-palet-dosya-satir-082e|feat · Dosya:satır ile hızlı aç]] → [[search-palette]]
- [[20261223-163951-arama-dosya-kapsami-2a65|feat · Aramada dosya kapsamı]] → [[preview]] · [[search-palette]] · [[terminal]]
- [[20261223-163127-eklenti-calisma-ortami-d4cb|feat · Eklentiler]] → [[extensions]] · [[remote-ssh]] · [[search-palette]]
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
