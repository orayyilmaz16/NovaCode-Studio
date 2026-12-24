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

- [[20261224-062234-kontrast-aa-c51b|improve · Kontrast]] → [[settings]] · [[docs/brain/actions/shortcuts|shortcuts]] · [[ui-design]]
- [[20261224-062233-terminal-ayirici-surukleme-5215|fix · Terminal]] → [[terminal]] · [[explorer]]
- [[20261224-062232-odak-tuzagi-esc-acaa|fix · Klavye]] → [[templates]] · [[search-palette]] · [[qa-agile]]
- [[20261224-062232-kaydedildi-duyurusu-50f0|fix · Ekran okuyucu]] → [[docs/brain/actions/shortcuts|shortcuts]]
- [[20261224-061708-terminal-renkli-html-kopya-3d21|feat · Komut çıktısını renkli HTML kopyala]] → [[wiki]] · [[agent-board]] · [[ui-design]]
- [[20261224-061707-agent-terminal-komut-blogu-menusu-dbf0|improve · Ajanlar penceresi terminali]] → [[terminal]] · [[docs/brain/actions/ai-assistant|ai-assistant]] · [[ui-design]]
- [[20261224-061706-terminal-komut-blogu-bos-istem-547b|fix · Komut bloğu işaretleri]] → [[terminal]]
- [[20261224-061706-terminal-bolme-duzeni-alt-ok-d41a|feat · Bölme düzeni klasöre göre saklanır, Alt+Ok ile bölmeler arası geçiş]] → [[terminal]] · [[motion]]
- [[20261224-061705-terminal-hatayi-ai-ye-sor-48f5|feat · Başarısız komutun çıktısını yapay zekâya sor]]
- [[20261224-061704-terminal-kabuk-entegrasyonu-9bbe|feat · Terminalde kabuk entegrasyonu (isteğe bağlı)]] → [[terminal]] · [[settings]]
- [[20261224-060914-katilimci-noktalari-sade-4b1a|improve · Ortak düzenleme]] → [[collab-invite]] · [[sync-deploy]]
- [[20261224-060912-yenilikler-sessiz-rozet-f274|improve · Yenilikler]] → [[updates]] · [[search-palette]]
- [[20261224-060909-sorun-bildir-taslak-7dcf|feat · Sorun bildir]] → [[git-github]] · [[docs/brain/actions/audit|audit]] · [[qa-agile]]
- [[20261224-060512-ssh-baglanti-penceresi-1c90|fix · Uzak bağlantı pencereleri düzeltildi]] → [[remote-ssh]]
- [[20261224-060511-ssh-uzak-gorsel-fc34|feat · Uzak görseller açılır]] → [[data-viewers]] · [[remote-ssh]]
- [[20261224-060511-ssh-ag-donusu-terminal-e919|improve · Ağ dönünce hemen yeniden bağlanma]] → [[terminal]] · [[remote-ssh]] · [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261224-060510-sftp-aktarim-surdur-10d3|feat · Kesilen aktarımı sürdürme]]
- [[20261224-060509-sftp-klasor-aktarimi-8bc1|feat · SFTP klasör aktarımı ve sürükle-bırak]] → [[remote-ssh]] · [[explorer]]
- [[20261224-060355-ai-sablon-tipleri-onay-penceresi-1bcd|improve · Şablon türleri ve onay penceresi]] → [[templates]] · [[settings]] · [[docs/brain/actions/shortcuts|shortcuts]]
- [[20261224-060354-md-dipnot-tablo-siralama-ef9c|feat · Markdown önizleme]] → [[preview]] · [[explorer]] · [[sqlite-viewer]]
- [[20261224-060353-tema-yuvalari-galeri-d775|feat · Tema galerisi]] → [[settings]] · [[ui-design]]
- [[20261224-060352-ai-komut-yoneticisi-arama-2ab9|feat · Komut yöneticisi ve oturumlar arası arama]] → [[templates]] · [[docs/brain/actions/ai-assistant|ai-assistant]] · [[search-palette]]
- [[20261224-060351-ayar-calisma-alani-ayari-e378|feat · Çalışma alanı ayarı]] → [[settings]] · [[preview]]
- [[20261224-060350-ai-ollama-model-yoneticisi-abcf|feat · Ollama model yöneticisi]] → [[settings]] · [[docs/brain/actions/ai-assistant|ai-assistant]]
- [[20261224-060350-ai-ajan-satir-satir-kabul-648a|feat · Ajan düzenlemelerinde satır satır kabul]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[qa-agile]]
- [[20261224-055217-gorsel-renk-exif-96b5|feat · Görsel görüntüleyici]] → [[data-viewers]] · [[explorer]] · [[agent-board]]
- [[20261224-055217-defter-md-html-0ead|feat · Defter]] → [[notebook]]
- [[20261224-055216-json-deger-jsonpath-08a0|feat · JSON görüntüleyici]] → [[data-viewers]]
- [[20261224-055215-csv-kopya-genislik-8bbb|feat · CSV görüntüleyici]] → [[data-viewers]] · [[agent-board]] · [[notebook]]
- [[20261224-055134-acilis-tembel-yukleme-4286|improve · Daha hafif açılış]] → [[notebook]] · [[source-control]] · [[sqlite-viewer]]
- [[20261224-055133-snippet-gizli-uyari-5161|improve · Snippet dışa/içe aktarmada gizli değer uyarısı]] → [[security-kvkk]]
- [[20261224-055132-degisen-gezinti-kisayol-8935|improve · Değişen dosya gezintisine kısayol]] → [[merge-conflicts]] · [[docs/brain/actions/shortcuts|shortcuts]] · [[agent-board]]
- [[20261224-055131-suzgec-dislama-klasor-377d|improve · Gezgin süzgecinde dışlama ve klasörler]] → [[explorer]]
- [[20261224-055131-arama-son-degisenler-36a8|feat · Aramada 'Son değişenler' kapsamı]] → [[search-palette]]
- [[20261224-055130-sekme-grubu-klasor-kapsami-8b2b|feat · Sekme gruplarında klasör kapsamı]] → [[http-client]]
- [[20261224-055129-degisen-dosya-gezinti-klasor-8d8f|fix · Değişen dosya gezintisi tamamlandı]] → [[git-github]]
- [[20261224-055127-buyuk-dosya-salt-okunur-8294|feat · Büyük dosyalar (5 MB ve üstü) artık açılıyor]]
- [[20261224-053617-git-satir-crlf-uyari-460a|improve · Satır sonu uyarısı]] → [[editor-tools]] · [[source-control]]
- [[20261224-053616-git-satir-mesaj-kalici-cb5a|fix · Satır işlemi mesajı kalıcı]]
- [[20261224-053613-git-satir-yeni-dosya-5720|feat · Yeni/silinen/izlenmeyen dosyada satır seçimi]] → [[explorer]] · [[source-control]]
- [[20261223-192933-git-head-karsilastir-8096|feat · Git HEAD ile karşılaştır]] → [[explorer]] · [[git-github]] · [[versioning]]
- [[20261223-192932-git-gecmis-sayfalama-abad|feat · Geçmişte daha fazla commit]] → [[source-control]] · [[merge-conflicts]] · [[git-github]]
- [[20261223-192931-git-satir-sahneleme-5c34|feat · Satır satır sahneleme]] → [[source-control]] · [[testing]] · [[git-github]]
- [[20261223-192930-git-yerel-oturumsuz-46b0|feat · Yerel Git hesapsız çalışır]] → [[git-github]] · [[source-control]] · [[brain-maintenance]]
- [[20261223-191450-ortak-katilimci-listesi-477f|feat · Ortak düzenleme]] → [[collab-invite]] · [[sync-deploy]] · [[git-github]]
- [[20261223-191445-defter-py-aktar-d5ca|feat · Defter]] → [[notebook]]
- [[20261223-191440-sqlite-gezinme-d213|feat · SQLite gezinme]] → [[explorer]] · [[sqlite-viewer]] · [[data-viewers]]
- [[20261223-191435-gorsel-goruntuleyici-8aed|feat · Görsel görüntüleyici]] → [[data-viewers]]
- [[20261223-191430-json-agaci-f380|feat · JSON ağacı]] → [[data-viewers]] · [[search-palette]]
- [[20261223-191426-csv-izgara-1fea|feat · CSV/TSV ızgarası]] → [[data-viewers]] · [[explorer]] · [[sqlite-viewer]]
- [[20261223-191421-ssh-yeniden-baglan-222f|feat · SSH yeniden bağlanma]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[remote-ssh]]
- [[20261223-191417-sftp-aktarma-9d7a|feat · SFTP aktarma]] → [[remote-ssh]]
- [[20261223-191229-ssh-gercek-e2e-0048|docs · Gerçek SSH uçtan uca sınama]] → [[remote-ssh]] · [[search-palette]] · [[testing]]
- [[20261223-191228-eklenti-dosya-izleme-189a|improve · Eklenti dosyası değişince anında durur]] → [[extensions]]
- [[20261223-191227-eklenti-saglik-olcumu-5778|feat · Eklenti sağlık ölçümü]] → [[monitoring]] · [[extensions]] · [[performance]]
- [[20261223-190333-onizleme-ters-kaydir-0c72|feat · Önizlemeden editöre kaydırma]] → [[preview]] · [[agent-board]] · [[docs/brain/actions/audit|audit]]
- [[20261223-190326-md-tablo-gorev-kopyala-7212|feat · Markdown önizleme]] → [[preview]] · [[sqlite-viewer]]
- [[20261223-190316-ayar-farki-aktar-2179|feat · Yalnız değişen ayarları dışa aktar]] → [[settings]] · [[source-control]]
- [[20261223-190305-tema-disa-ice-aktar-7689|feat · Tema dışa/içe aktarma]] → [[preview]] · [[settings]] · [[ui-design]]
- [[20261223-190246-sablon-klasore-yaz-8d97|feat · Şablonu klasöre yaz]] → [[templates]] · [[testing]]
- [[20261223-190233-mesajdan-sablon-8190|feat · Mesajdan şablon]] → [[templates]] · [[security-kvkk]]
- [[20261223-190220-parametreli-sablon-b008|feat · Parametreli şablonlar]] → [[templates]] · [[terminal]]
- [[20261223-190204-sohbet-ici-arama-c595|feat · Sohbet içinde arama]] → [[search-palette]] · [[source-control]]
- [[20261223-185822-terminal-genis-karakter-baglanti-14b3|fix · Terminal bağlantıları ve seçim]] → [[terminal]] · [[search-palette]]
- [[20261223-185820-terminal-bolme-duzeni-ad87|feat · Terminal bölme düzeni]] → [[terminal]] · [[explorer]]
- [[20261223-185819-terminal-komut-ciktisi-5d08|feat · Terminal komut çıktısı]] → [[terminal]]
- [[20261223-185653-degisen-dosyalar-kalici-8627|feat · Değişen dosyalar]] → [[search-palette]] · [[settings]]
- [[20261223-185652-arama-kapsam-onayarlari-e8a1|feat · Arama hızlı kapsamı]] → [[docs/brain/actions/ai-assistant|ai-assistant]] · [[git-github]] · [[search-palette]]
- [[20261223-185650-girinti-geri-alma-02df|fix · Girinti geri alma]] → [[i18n]] · [[settings]]
- [[20261223-185649-kaydedilmedi-geri-alma-0895|fix · Kaydedilmedi işareti]]
- [[20261223-185648-sekme-gruplari-1dc7|feat · Sekme grupları]] → [[search-palette]] · [[http-client]]
- [[20261223-185646-gezgin-tur-suzgeci-1a24|feat · Gezgin tür süzgeci]] → [[explorer]] · [[merge-conflicts]] · [[source-control]]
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
